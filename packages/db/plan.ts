import type { PoolClient } from "pg";
import type { Limits } from "../domain/billing";
// Callers hold the business lock and run inside its tenant scope.
export async function entitle(
  c: PoolClient,
  tenant: string,
  subscription: string,
  limits: Limits,
) {
  for (const feature of ["outlets", "registers", "profiles"] as const)
    await c.query(
      `insert into pos.entitlement(tenant_id,subscription_id,feature_code,quota,enabled) values($1,$2,$3,$4,true)
 on conflict(tenant_id,subscription_id,feature_code) do update set quota=excluded.quota,enabled=true`,
      [tenant, subscription, feature, limits[feature]],
    );
}
// Registers of an archived outlet do not use a slot.
export const USED = {
  outlets: "select count(*)::int from pos.outlet where archived_at is null",
  registers:
    "select count(*)::int from pos.register r join pos.outlet o on o.id=r.outlet_id where r.archived_at is null and o.archived_at is null",
  profiles:
    "select coalesce(max(jsonb_array_length(profiles)),0)::int from pos.tenant",
};
// One usage row per feature and paid period, always equal to the real count.
export async function measure(c: PoolClient, tenant: string) {
  for (const feature of ["outlets", "registers"] as const)
    await c.query(
      `insert into pos.quota_usage(tenant_id,entitlement_id,period_key,used)
 select $1,e.id,to_char(s.ends_at at time zone 'UTC','YYYY-MM-DD'),(${USED[feature]})
 from pos.subscription s join pos.entitlement e on e.subscription_id=s.id and e.feature_code=$2 where s.state<>'archived'
 on conflict(tenant_id,entitlement_id,period_key) do update set used=excluded.used where pos.quota_usage.used<>excluded.used`,
      [tenant, feature],
    );
}
export async function openTrial(c: PoolClient, tenant: string) {
  const {
    rows: [p],
  } = await c.query(
    "select * from public.pos_plan where code='trial' and effective_at<=now() order by revision desc limit 1",
  );
  const {
    rows: [s],
  } = await c.query(
    `insert into pos.subscription(tenant_id,plan_code,state,starts_at,ends_at)
 values($1,'trial','trial',now(),now()+$2*interval '1 day') returning id`,
    [tenant, p.trial_days],
  );
  await entitle(c, tenant, s.id, p);
  await measure(c, tenant);
  // The worker finds businesses through this list.
  await c.query(
    "insert into public.pos_notify_tenant(tenant_id) values($1) on conflict do nothing",
    [tenant],
  );
}
