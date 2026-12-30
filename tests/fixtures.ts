import assert from "node:assert/strict";
import { scoped, db } from "../packages/db/index";
import type { PoolClient } from "pg";
export const uid = (n: number) =>
  "80000000-0000-4000-a000-" + String(n).padStart(12, "0");
export const a = uid(1),
  b = uid(2);
export function isolated() {
  assert.equal(process.env.FIXTURE_MODE, "isolated");
  assert.equal(new URL(process.env.DATABASE_URL!).hostname, "127.0.0.1");
}
export async function grant(subject: string) {
  isolated();
  const choices = [];
  for (const t of [a, b]) {
    const row = await scoped(
      t,
      async (c) =>
        (
          await c.query(
            `with m as (insert into pos.membership(tenant_id,subject_id,display_name,authz_version,state) values($1,$2,'QA',1,'active') returning id)
 insert into pos.role_assignment(tenant_id,membership_id,outlet_id,role_code,permissions) select $1,m.id,o.id,'qa','["draft.write","document.read"]' from m cross join pos.outlet o where o.code=$3 returning membership_id,outlet_id`,
            [t, subject, t === a ? "A" : "B"],
          )
        ).rows[0],
    );
    choices.push(row);
  }
  return choices;
}
// Test clock: 28 December 2026, 09.00 WIB. Every seeded row carries it.
export const now = "2026-12-28T02:00:00Z";
type Db = Pick<PoolClient, "query">;
async function insert(
  c: Db,
  table: string,
  values: { id: string } & Record<string, unknown>,
) {
  // Fixture constants only. No table or column comes from a request.
  const data = { created_at: now, ...values };
  const keys = Object.keys(data);
  await c.query(
    `insert into pos.${table}(${keys.join(",")}) values(${keys.map((_, i) => "$" + (i + 1)).join(",")})`,
    Object.values(data),
  );
  return values.id;
}
// Outlets and registers from the PRD. The lab prototype called T1 "A3".
export const labRegisters = { A3: "T1" };
const shops = [
  { tenant: a, name: "Usaha A", outlets: { A: ["A1", "A2"], T: ["T1"] } },
  { tenant: b, name: "Usaha B", outlets: { B: ["B1"] } },
];
const outletIds: Record<string, number> = { A: 11, T: 12, B: 13 };
const registerIds: Record<string, number> = { A1: 21, A2: 22, T1: 23, B1: 24 };
// Two businesses that deliberately share product, SKU and barcode.
export async function base(c: Db, tenant: string) {
  const shop = shops.find((x) => x.tenant === tenant)!;
  const own = { tenant_id: tenant };
  await insert(c, "tenant", {
    id: tenant,
    name: shop.name,
    locale: "id",
    timezone: "Asia/Jakarta",
    profiles: "[]",
    state: "trial",
  });
  for (const [code, registers] of Object.entries(shop.outlets)) {
    const outlet_id = await insert(c, "outlet", {
      ...own,
      id: uid(outletIds[code]),
      code,
      name: code,
      timezone: "Asia/Jakarta",
      cutoff: "00:00",
    });
    for (const register of registers)
      await insert(c, "register", {
        ...own,
        id: uid(registerIds[register]),
        outlet_id,
        code: register,
      });
  }
  const product_id = await insert(c, "product", {
    ...own,
    id: uid(31),
    code: "P01",
    name: "Pulpen biru",
    kind: "retail",
  });
  const variant_id = await insert(c, "variant", {
    ...own,
    id: uid(32),
    product_id,
    sku: "001",
    name: "Pulpen biru",
    base_unit: "pcs",
    tracking: "none",
    offline_allowed: false,
  });
  const unit_conversion_id = await insert(c, "unit_conversion", {
    ...own,
    id: uid(33),
    variant_id,
    unit_code: "pcs",
    factor: 1,
  });
  await insert(c, "barcode", {
    ...own,
    id: uid(34),
    unit_conversion_id,
    code: "0000123",
  });
}
export async function seed(c: Db, receive: boolean) {
  let id = 200;
  const add = (table: string, values: Record<string, unknown>) =>
    insert(c, table, { tenant_id: a, id: uid(id++), ...values });
  const {
    rows: [{ outlet_id, register_id, variant_id }],
  } = await c.query(
    "select outlet_id,r.id register_id,v.id variant_id from pos.register r cross join pos.variant v where r.code='A1'",
  );
  async function doc(kind: string) {
    const operation_id = await add("operation", {
      actor_ref: "QA",
      outlet_id,
      action: kind,
      input_digest: kind,
      status: "committed",
      completed_at: now,
      result: {},
    });
    const document_id = await add("document", {
      operation_id,
      outlet_id,
      kind,
      doc_no: kind,
      occurred_at: now,
      business_date: "2026-12-28",
      timezone: "Asia/Jakarta",
    });
    return { operation_id, document_id };
  }
  const unit_conversion_id = await add("unit_conversion", {
    variant_id,
    unit_code: "box",
    factor: 12,
  });
  await add("barcode", { unit_conversion_id, code: "PB12" });
  await add("barcode", { unit_conversion_id: uid(33), code: "PB1" });
  const location_id = await add("stock_location", {
    outlet_id,
    code: "S",
    kind: "sale",
  });
  const stock_balance_id = await add("stock_balance", {
    location_id,
    variant_id,
    on_hand: 24,
    reserved: 0,
    granted: 0,
    carrying_value: 48000,
    posting_seq: 1,
  });
  const move = {
    stock_balance_id,
    variant_id,
    location_id,
    line_no: 1,
    occurred_at: now,
    reason: "QA",
  };
  await add("stock_move", {
    ...move,
    document_id: (await doc("stock")).document_id,
    kind: "opening",
    posting_seq: 1,
    qty_delta: 24,
    value_delta: 48000,
    unit_cost: 2000,
  });
  const supplier_id = await add("supplier", {
    code: "S01",
    name: "Pemasok sintetis",
  });
  const purchase_order_id = await add("purchase_order", {
    document_id: (await doc("po")).document_id,
    supplier_id,
    outlet_id,
    state: "approved",
  });
  const po_line_id = await add("po_line", {
    purchase_order_id,
    line_no: 1,
    unit_conversion_id,
    qty: 5,
    factor: 12,
    unit_cost: 30000,
    closed_qty: 0,
  });
  const drawer_id = await add("drawer", { outlet_id, code: "A1" });
  const device_id = await add("device", {
    key_ref: "fixture-key",
    label: "A1",
  });
  const pair_token_id = await add("pair_token", {
    register_id,
    token_digest: "used",
    expires_at: "2026-12-28T02:05:00Z",
    used_at: now,
  });
  const axes = { device_id, register_id, drawer_id, outlet_id };
  const binding_id = await add("device_binding", {
    ...axes,
    pair_token_id,
    paired_at: now,
  });
  const device_epoch_id = await add("device_epoch", {
    ...axes,
    binding_id,
    epoch: 1,
  });
  const cashier_id = await add("membership", {
    subject_id: "qa-only",
    display_name: "QA",
    authz_version: 1,
    state: "active",
  });
  const shift_id = await add("shift", {
    outlet_id,
    register_id,
    drawer_id,
    device_epoch_id,
    cashier_id,
    business_date: "2026-12-28",
    timezone: "Asia/Jakarta",
    opened_at: now,
    state: "open",
  });
  await add("opening_count", { shift_id, denomination: 100000, pieces: 2 });
  await add("cash_move", {
    ...(await doc("cash")),
    shift_id,
    line_no: 1,
    direction: "in",
    category: "opening",
    amount: 200000,
    occurred_at: now,
  });
  if (receive) {
    const { document_id } = await doc("receipt");
    const goods_receipt_id = await add("goods_receipt", {
      document_id,
      purchase_order_id,
      delivery_ref: "SJ-001",
      stock_location_id: location_id,
      received_at: now,
    });
    await add("receipt_line", {
      purchase_order_id,
      goods_receipt_id,
      po_line_id,
      line_no: 1,
      good: 36,
      damaged: 0,
      landed_cost: 90000,
    });
    await add("stock_move", {
      ...move,
      document_id,
      kind: "receipt",
      posting_seq: 2,
      qty_delta: 36,
      value_delta: 90000,
      unit_cost: 2500,
    });
    await c.query(
      "update pos.stock_balance set on_hand=on_hand+36,carrying_value=carrying_value+90000,posting_seq=2",
    );
    await c.query("update pos.purchase_order set state='partial'");
  }
  const result = (
    await c.query(`select on_hand::int qty, carrying_value::int total,(carrying_value/on_hand)::int avg,(p.qty*p.factor-coalesce(sum(r.good),0))::int remaining,
 (select sum(amount)::int from pos.cash_move) cash,(select sum(qty_delta)::int from pos.stock_move) moves,
 (select sum(value_delta)::int from pos.stock_move) valuation from pos.stock_balance cross join pos.po_line p left join pos.receipt_line r on p.id=r.po_line_id group by on_hand,carrying_value,p.qty,p.factor`)
  ).rows[0];
  assert.deepEqual(
    result,
    receive
      ? {
          qty: 60,
          total: 138000,
          avg: 2300,
          remaining: 24,
          cash: 200000,
          moves: 60,
          valuation: 138000,
        }
      : {
          qty: 24,
          total: 48000,
          avg: 2000,
          remaining: 60,
          cash: 200000,
          moves: 24,
          valuation: 48000,
        },
  );
  return result;
}
export async function fixtures() {
  isolated();
  const checks = await db.query(
    `select c.relname,pg_get_expr(p.polqual,c.oid) as read,pg_get_expr(p.polwithcheck,c.oid) as write from pg_class c join pg_policy p on p.polrelid=c.oid where c.relnamespace='pos'::regnamespace and c.relforcerowsecurity and c.relrowsecurity and p.polcmd='*'`,
  );
  assert.equal(checks.rowCount, 142);
  assert.equal(new Set(checks.rows.map((r) => r.relname)).size, 142);
  const same = await db.connect();
  try {
    for (const r of checks.rows) {
      assert.match(r.read, /app.tenant_id/);
      assert.equal(r.write, r.read);
      assert.match(r.relname, /^[a-z_0-9]+$/);
      assert.equal(
        (await same.query("select 1 from pos." + r.relname + " limit 1"))
          .rowCount,
        0,
      );
    }
    for (const op of ["commit", "rollback"]) {
      await same.query("begin");
      await same.query("select set_config('app.tenant_id',$1,true)", [a]);
      assert.equal(
        (await same.query("select id from pos.tenant")).rows[0].id,
        a,
      );
      await same.query(op);
      assert.equal((await same.query("select id from pos.tenant")).rowCount, 0);
    }
  } finally {
    same.release();
  }
  const foreign = await scoped(
    b,
    async (c) => (await c.query("select id from pos.outlet")).rows[0].id,
  );
  await assert.rejects(
    scoped(a, (c) =>
      c.query(
        "insert into pos.register(tenant_id,outlet_id,code) values($1,$2,'foreign')",
        [a, foreign],
      ),
    ),
    { code: "23503" },
  );
  console.log(
    "PASS 142 policies read + write, no context, same connection commit/rollback, foreign FK",
  );
  const first = Math.random() > 0.5;
  await scoped(a, async (c) => {
    const previous = new Map();
    for (const flag of [first, !first, !first, first]) {
      await c.query("savepoint reset");
      const snapshot = await seed(c, flag);
      if (previous.has(flag)) assert.deepEqual(snapshot, previous.get(flag));
      previous.set(flag, snapshot);
      await c.query("rollback to reset");
      assert.equal(
        (await c.query("select 1 from pos.stock_balance")).rowCount,
        0,
      );
    }
    console.log(
      "PASS 4 resets, clock",
      now,
      "order",
      first ? "receipt-first" : "opening-first",
      await seed(c, true),
    );
  });
}
