import type { PoolClient } from "pg";
import { USED } from "../../packages/db/plan";
import { AccessError } from "./organization";
// New shifts, outlets and registers stop here after the grace period. Closing,
// syncing old sales, paying the invoice and exporting never call this.
export async function commercial(c: PoolClient) {
  const {
    rows: [s],
  } = await c.query(
    "select state from pos.subscription where state<>'archived' for share",
  );
  if (!s || s.state === "readonly") throw new AccessError(409, "PLAN_READONLY");
}
export async function quota(
  c: PoolClient,
  feature: "outlets" | "registers",
): Promise<{ used: number; limit: number | null }> {
  const {
    rows: [r],
  } = await c.query(
    `select (${USED[feature]}) used,e.enabled,e.quota::int,s.next_plan is not null and s.change_at<=now() due
 from (select 1) x left join pos.subscription s on s.state<>'archived'
 left join pos.entitlement e on e.subscription_id=s.id and e.feature_code=$1`,
    [feature],
  );
  // A due change that still waits for an outlet must not grow further.
  const limit = !r.enabled
    ? 0
    : r.due
      ? Math.min(r.used, r.quota ?? r.used)
      : r.quota;
  return { used: r.used, limit };
}
// Locks the usage row, then counts. Two requests cannot both take the last slot.
export async function seat(
  c: PoolClient,
  feature: "outlets" | "registers",
  code: string,
) {
  await commercial(c);
  await c.query(
    `select 1 from pos.quota_usage u join pos.entitlement e on e.id=u.entitlement_id
 join pos.subscription s on s.id=e.subscription_id and s.state<>'archived' where e.feature_code=$1 for update of u`,
    [feature],
  );
  const { used, limit } = await quota(c, feature);
  if (limit !== null && used >= limit) throw new AccessError(409, code);
}
