import { Client } from "pg";
import assert from "node:assert/strict";
const url = new URL(process.env.MIGRATION_URL!);
assert.equal(process.env.FIXTURE_MODE, "isolated");
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.port, "55432");
assert.equal(url.search, "");
assert(["/qa", "/rekavell"].includes(url.pathname));
const c = new Client({ connectionString: url.href });
const fixtures =
  "pos.tenant,pos.outlet,pos.register,pos.product,pos.variant,pos.unit_conversion,pos.barcode,pos.membership,pos.role_assignment,pos.stock_location,pos.stock_balance,pos.stock_move,pos.supplier,pos.purchase_order,pos.po_line,pos.drawer,pos.device,pos.pair_token,pos.device_binding,pos.device_epoch,pos.shift,pos.opening_count,pos.cash_move,pos.goods_receipt,pos.receipt_line";
await c.connect();
try {
  if (process.argv[2] === "grant") {
    assert.equal(
      (await c.query("select count(*)::int n from pos.tenant")).rows[0].n,
      0,
    );
    await c.query(
      "grant insert on " +
        fixtures +
        " to pos_runtime; grant update on pos.tenant,pos.role_assignment,pos.stock_balance,pos.purchase_order to pos_runtime",
    );
  } else {
    await c.query(
      "revoke insert on " +
        fixtures +
        " from pos_runtime; revoke update on pos.tenant,pos.role_assignment,pos.stock_balance,pos.purchase_order from pos_runtime;grant update(version) on pos.tenant,pos.role_assignment to pos_runtime",
    );
    assert.equal(
      (
        await c.query(
          "select has_table_privilege('pos_runtime','pos.tenant','insert') yes",
        )
      ).rows[0].yes,
      false,
    );
    console.log("PASS fixture grants revoked");
  }
} finally {
  await c.end();
}
