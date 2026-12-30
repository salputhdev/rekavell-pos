// Prove that sample data is identical after every reset, whatever ran before.
import assert from "node:assert/strict";
import type { Client } from "pg";
import { a, b, labRegisters, now } from "./fixtures";
import { scenarios, type Stage } from "./scenario";
import { db } from "../packages/db/index";
async function dump(c: Client) {
  const tables = (
    await c.query(
      "select relname from pg_class where relnamespace='pos'::regnamespace and relkind='r' order by 1",
    )
  ).rows.map((r) => r.relname as string);
  const out: Record<string, string[]> = {};
  for (const t of tables) {
    const { rows } = await c.query(
      `select to_jsonb(r)::text row from pos.${t} r order by 1`,
    );
    if (rows.length) out[t] = rows.map((r) => r.row);
  }
  return out;
}
const one = async (c: Client, sql: string, args: unknown[] = []) =>
  (await c.query(sql, args)).rows[0];
const lab = await scenarios();
const again = await scenarios();
try {
  // Row for row, across interleaved order, mutation and a fresh build.
  const first: Partial<Record<Stage, Awaited<ReturnType<typeof dump>>>> = {};
  for (const stage of ["received", "opening", "opening", "received"] as const) {
    const t = await lab.open(stage);
    const seen = await dump(t.admin);
    if (first[stage]) assert.deepEqual(seen, first[stage]);
    first[stage] = seen;
    // Leave as much damage as possible for the next case.
    await t.admin.query(
      "update pos.stock_balance set on_hand=0,reserved=0,carrying_value=0",
    );
    await t.admin.query("update pos.variant set sku='rusak'");
    await t.admin.query("truncate pos.tenant cascade");
    await t.close();
  }
  for (const stage of ["opening", "received"] as const) {
    const t = await again.open(stage);
    assert.deepEqual(await dump(t.admin), first[stage]);
    await t.close();
  }
  assert(Object.keys(first.received!).length >= 25);
  for (const rows of Object.values(first.received!))
    for (const row of rows)
      assert.equal(
        new Date(JSON.parse(row).created_at).getTime(),
        new Date(now).getTime(),
        row,
      );
  console.log(
    `PASS 4 resets after damage and 2 fresh builds, ${Object.keys(first.received!).length} tables identical row for row`,
  );

  // Two cases open at once do not see each other.
  const [x, y] = await Promise.all([lab.open("opening"), lab.open("opening")]);
  await x.admin.query("update pos.stock_balance set on_hand=1");
  assert.equal(
    (await one(y.admin, "select on_hand::int n from pos.stock_balance")).n,
    24,
  );
  await x.close();

  // UAT opening state, read as the application role.
  const c = y.runtime;
  const enter = (t: string) =>
    c.query("select set_config('app.tenant_id',$1,false)", [t]);
  assert.equal((await c.query("select 1 from pos.tenant")).rowCount, 0);
  await assert.rejects(
    c.query("update pos.stock_balance set on_hand=1"),
    /permission denied/,
  );
  await enter(a);
  const codes = async (t: string, col = "code") =>
    (await c.query(`select ${col} v from pos.${t} order by 1`)).rows.map(
      (r) => r.v,
    );
  assert.deepEqual(await codes("register"), ["A1", "A2", "T1"]);
  assert.equal(labRegisters.A3, "T1");
  assert.deepEqual(await codes("variant", "sku"), ["001"]);
  assert.deepEqual(await codes("barcode"), ["0000123", "PB1", "PB12"]);
  assert.equal(
    (await c.query("select 1 from pos.barcode where code='123'")).rowCount,
    0,
  );
  assert.deepEqual(
    await one(
      c,
      `select b.on_hand::int stock,b.carrying_value::int value,
       (l.qty*l.factor)::int ordered,(select count(*)::int from pos.receipt_line) receipts,
       (select sum(denomination*pieces)::int from pos.opening_count) cash
       from pos.stock_balance b cross join pos.po_line l`,
    ),
    { stock: 24, value: 48000, ordered: 60, receipts: 0, cash: 200000 },
  );
  // UAT-10 basket: one box and two pieces.
  assert.deepEqual(
    await one(
      c,
      `select sum(x.qty*u.factor)::int units,sum(x.qty*r.amount)::int total
       from (values('PB12',1),('PB1',2)) x(code,qty)
       join pos.barcode b on b.code=x.code
       join pos.unit_conversion u on u.id=b.unit_conversion_id
       join pos.price_rule r on r.unit_conversion_id=u.id and r.enabled`,
    ),
    { units: 14, total: 43000 },
  );
  // Same SKU and barcode, different business and price.
  await enter(b);
  assert.deepEqual(await codes("register"), ["B1"]);
  assert.deepEqual(await codes("variant", "sku"), ["001"]);
  assert.deepEqual(await codes("barcode"), ["0000123"]);
  assert.deepEqual(await codes("price_rule", "amount"), ["9000"]);
  assert.equal((await c.query("select 1 from pos.stock_balance")).rowCount, 0);
  await y.close();

  // The next 36 units come from the receipt, not from a larger opening.
  const z = await lab.open("received");
  assert.deepEqual(
    (
      await z.admin.query(
        `select m.kind,m.qty_delta::int qty,d.kind document,g.delivery_ref
         from pos.stock_move m join pos.document d on d.id=m.document_id and d.tenant_id=m.tenant_id
         left join pos.goods_receipt g on g.document_id=d.id and g.tenant_id=d.tenant_id order by m.posting_seq`,
      )
    ).rows,
    [
      { kind: "opening", qty: 24, document: "stock", delivery_ref: null },
      { kind: "receipt", qty: 36, document: "receipt", delivery_ref: "SJ-001" },
    ],
  );
  assert.deepEqual(
    await one(
      z.admin,
      `select on_hand::int stock,(carrying_value/on_hand)::int average,
       (l.qty*l.factor-r.good)::int remaining
       from pos.stock_balance cross join pos.po_line l cross join pos.receipt_line r`,
    ),
    { stock: 60, average: 2300, remaining: 24 },
  );
  await z.close();
  console.log(
    "PASS parallel cases, two businesses, leading zeros, UAT basket 14 units Rp43.000, 24 + 36 from receipt",
  );
} finally {
  await lab.close();
  await again.close();
  await db.end();
}
