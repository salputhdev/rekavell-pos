import type { PoolClient } from "pg";
import { isAlert, redact } from "../domain/audit";
export type Trail = {
  tenant: string;
  actor: string;
  action: string;
  aggregate: string;
  correlation: string;
  outlet?: string | null;
  operation?: string;
  actorName?: string;
  targetName?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  detail?: Record<string, unknown>;
};
// Runs inside the caller's transaction: no history, no change.
export async function audit(c: PoolClient, e: Trail) {
  const {
    rows: [row],
  } = await c.query(
    `insert into pos.audit_event(tenant_id,operation_id,actor_ref,outlet_id,action,occurred_at,redacted,correlation_id)
 values($1,$2,$3,$4,$5,now(),$6,$7) returning id`,
    [
      e.tenant,
      e.operation ?? null,
      e.actor,
      e.outlet ?? null,
      e.action,
      redact({
        ...e.detail,
        aggregate_id: e.aggregate,
        actor_name: e.actorName,
        target_name: e.targetName,
        before: e.before,
        after: e.after,
      }),
      e.correlation,
    ],
  );
  // Sending happens later in the worker. Mail trouble never reaches the caller.
  if (isAlert(e.action)) {
    if (!e.operation) throw Error("ALERT_WITHOUT_OPERATION");
    await c.query(
      `insert into pos.outbox(tenant_id,operation_id,outlet_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts)
 values($1,$2,$3,now(),$4,$5,'audit',1,'audit.recorded',1,'{}','ready',now(),0)`,
      [e.tenant, e.operation, e.outlet ?? null, e.correlation, row.id],
    );
    await c.query(
      "insert into public.pos_notify_tenant(tenant_id) values($1) on conflict do nothing",
      [e.tenant],
    );
  }
  return row.id as string;
}
