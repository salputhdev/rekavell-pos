// Moves subscriptions along with the clock: switch, grace, read-only, renewal
// invoice. Requests do the same step themselves, so this only adds punctuality.
import { advance, system } from "../api/billing";
import { db, scoped } from "../../packages/db";
export function bill(tenant: string) {
  return scoped(tenant, async (c) => {
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [
      tenant,
    ]);
    await advance(c, system(tenant));
  });
}
export async function billAll() {
  const { rows } = await db.query(
    "select tenant_id from public.pos_notify_tenant",
  );
  for (const { tenant_id } of rows)
    try {
      await bill(tenant_id);
    } catch {
      console.error("BILLING_RETRY");
    }
}
