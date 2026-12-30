import { a } from "./fixtures";
import { db, guard, scoped } from "../packages/db/index";
import assert from "node:assert/strict";
import { Client } from "pg";
import { z } from "zod";
assert.equal(process.env.FIXTURE_MODE, "isolated");
const c = new Client({
  connectionString: z.url().parse(process.env.MIGRATION_URL),
});
await c.connect();
try {
  await guard();
  const q = await c.query("select id from pos.tenant order by id");
  assert.equal(q.rowCount, 2);
  const result = [];
  for (const { id } of q.rows) {
    result.push(
      await scoped(
        id,
        async (client) =>
          (
            await client.query(
              "select id,status,result from pos.operation order by id",
            )
          ).rows,
      ),
    );
  }
  const ledger = await scoped(
    a,
    async (client) =>
      (
        await client.query(
          "select (select sum(case direction when 'in' then amount else -amount end)::int from pos.cash_move) cash,on_hand::int qty,carrying_value::int value,(select count(*)::int from pos.outbox where state!='sent') pending,(select count(*)::int from pos.consumer_inbox) receipts from pos.stock_balance",
        )
      ).rows,
  );
  assert.deepEqual(ledger, [
    { cash: 200000, qty: 60, value: 138000, pending: 0, receipts: 2 },
  ]);
  assert.equal(result.flat().length, 6);
  assert(result.flat().every((row) => row.status === "committed"));
  assert.equal(result.flat()[0].status, "committed");
  console.log(JSON.stringify([q.rows, result, ledger]));
} finally {
  await c.end();
  await db.end();
}
