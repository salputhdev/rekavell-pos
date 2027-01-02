// Open and settled books for one outlet. Shifts, orders, offline grants and
// transfers have no service yet, so their rows are synthetic.
import { randomUUID } from "node:crypto";
import type { Client } from "pg";
type Db = Pick<Client, "query">;
export async function ledger(
  admin: Client,
  tenant: string,
  at: { outlet: string; location: string; member: string },
  elsewhere: string,
) {
  const put = async (
    table: string,
    values: Record<string, unknown>,
    c: Db = admin,
  ) => {
    const row = { tenant_id: tenant, id: randomUUID(), ...values },
      keys = Object.keys(row);
    const { rows } = await c.query(
      `insert into pos.${table}(${keys.join(",")}) values(${keys.map((_, i) => "$" + (i + 1)).join(",")}) returning id`,
      Object.values(row),
    );
    return rows[0].id as string;
  };
  const now = new Date(),
    outlet_id = at.outlet,
    timezone = "Asia/Makassar",
    business_date = "2026-12-31";
  let n = 0;
  async function doc(kind: string, c: Db = admin, outlet = outlet_id) {
    const operation_id = await put(
      "operation",
      {
        actor_ref: "QA",
        action: kind,
        input_digest: kind,
        status: "committed",
        completed_at: now,
        result: {},
        outlet_id: outlet,
      },
      c,
    );
    return put(
      "document",
      {
        operation_id,
        outlet_id: outlet,
        kind,
        doc_no: String(++n),
        occurred_at: now,
        business_date,
        timezone,
      },
      c,
    );
  }
  async function till(code: string) {
    const register_id = await put("register", { outlet_id, code }),
      drawer_id = await put("drawer", { outlet_id, code }),
      device_id = await put("device", { key_ref: code, label: code });
    const pair_token_id = await put("pair_token", {
      register_id,
      token_digest: code,
      expires_at: now,
      used_at: now,
    });
    const axes = { register_id, drawer_id, outlet_id };
    const binding_id = await put("device_binding", {
      ...axes,
      device_id,
      pair_token_id,
      paired_at: now,
    });
    const device_epoch_id = await put("device_epoch", {
      ...axes,
      device_id,
      binding_id,
      epoch: 1,
    });
    return {
      ...axes,
      device_epoch_id,
      cashier_id: at.member,
      business_date,
      timezone,
      opened_at: now,
      state: "open",
    };
  }
  const toggle =
    (table: string, id: string, open: string, closed: string) =>
    async (on: boolean) => {
      await admin.query(
        `update pos.${table} set state=$2${table === "shift" ? ",closed_at=" + (on ? "null" : "now()") : ""} where id=$1`,
        [id, on ? open : closed],
      );
    };
  const first = await till("K1"),
    second = await till("K2");
  const shift_id = await put("shift", first);
  const price_version_id = await put("price_version", {
      revision: 1,
      state: "live",
    }),
    catalog_version_id = await put("catalog_version", {
      revision: 1,
      state: "live",
    });
  const order = await put("sales_order", {
    document_id: await doc("sale"),
    outlet_id,
    shift_id,
    price_version_id,
    channel: "counter",
    state: "held",
    subtotal: 0,
    discount: 0,
    tax: 0,
    service_fee: 0,
    rounding: 0,
    total: 0,
  });
  const grant = await put("offline_grant", {
    device_epoch_id: first.device_epoch_id,
    shift_id,
    catalog_version_id,
    price_version_id,
    issued_at: now,
    expires_at: new Date(+now + 7200000),
    receipt_limit: 100,
    amount_limit: 5000000,
    used_count: 0,
    used_amount: 0,
    state: "active",
  });
  const {
    rows: [variant],
  } = await admin.query("select id from pos.variant where tenant_id=$1", [
    tenant,
  ]);
  const goods = { variant_id: variant.id, location_id: at.location };
  const balance = await put("stock_balance", {
    ...goods,
    on_hand: 12,
    reserved: 0,
    granted: 0,
    carrying_value: 24000,
    posting_seq: 1,
  });
  await put("stock_move", {
    ...goods,
    stock_balance_id: balance,
    document_id: await doc("opening"),
    line_no: 1,
    kind: "opening",
    posting_seq: 1,
    qty_delta: 12,
    value_delta: 24000,
    unit_cost: 2000,
    occurred_at: now,
    reason: "QA",
  });
  const {
    rows: [other],
  } = await admin.query(
    "select outlet_id from pos.stock_location where id=$1",
    [elsewhere],
  );
  const transit_id = await put("stock_location", {
    outlet_id: other.outlet_id,
    code: "TRANSIT",
    kind: "transit",
  });
  const move = async (origin_id: string, destination_id: string, c?: Db) =>
    put(
      "transfer",
      {
        // The sending outlet owns the document.
        document_id: await doc(
          "transfer",
          c,
          origin_id === at.location ? outlet_id : other.outlet_id,
        ),
        origin_id,
        destination_id,
        transit_id,
        state: "in_transit",
      },
      c,
    );
  const out = await move(at.location, elsewhere);
  const inbound = toggle(
    "transfer",
    await move(elsewhere, at.location),
    "partial",
    "received",
  );
  await inbound(false);
  return {
    shifts: toggle("shift", shift_id, "counting", "closed"),
    orders: toggle("sales_order", order, "open", "completed"),
    // A revoked grant still holds stock until it is settled.
    grants: toggle("offline_grant", grant, "revoked", "closed"),
    transfers: toggle("transfer", out, "disputed", "received"),
    incoming: inbound,
    stock: async (on: boolean) => {
      await admin.query(
        "update pos.stock_balance set on_hand=$2,carrying_value=$3 where id=$1",
        [balance, on ? 1 : 0, on ? 2000 : 0],
      );
    },
    openShift: async (c: Db) => {
      const id = await put("shift", second, c);
      return () => toggle("shift", id, "open", "closed")(false);
    },
    sendGoods: async (c: Db) => {
      // Nothing here touches the receiving outlet itself, only its location.
      const id = await move(elsewhere, at.location, c);
      return () => toggle("transfer", id, "approved", "cancelled")(false);
    },
    report: (day: string) =>
      put("day_close", {
        outlet_id,
        business_date: day,
        totals: { net: 1670000 },
        closed_by_id: at.member,
      }),
  };
}
