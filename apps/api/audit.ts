import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import type { z } from "zod";
import { audit } from "../../packages/db/audit";
import { alerts, type readAudit } from "../../packages/domain/audit";
import { AccessError } from "./organization";
// Rows from before FR-AUD have no aggregate_id. Derive it the same way.
const AGGREGATE = `coalesce(a.redacted->>'aggregate_id',a.redacted->>'membership_id',a.redacted->>'invitation_id',a.document_id::text,a.outlet_id::text,a.tenant_id::text)::uuid`;
const FOLLOWED = `exists(select 1 from pos.audit_event f join pos.audit_event h on h.id=(f.redacted->>'through')::uuid
 where f.action='alert.followed' and f.redacted->>'alert'=a.action and f.redacted->>'aggregate_id'=${AGGREGATE}::text and a.created_at<=h.created_at)`;
const short = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);
export async function history(
  c: PoolClient,
  who: {
    tenant: string;
    subject: string;
    sid: string;
    member: string;
    name: string;
    outlet: string;
    correlation: string;
  },
  q: z.infer<typeof readAudit>,
) {
  const bound = createHash("sha256")
    .update(
      JSON.stringify([
        who.tenant,
        who.member,
        q.sort,
        q.outlet_id ?? null,
        q.aggregate_id ?? null,
      ]),
    )
    .digest("hex")
    .slice(0, 32);
  const [after, check] = q.cursor?.split(".") ?? [];
  if (q.cursor && (check !== bound || !/^[0-9a-f-]{36}$/.test(after)))
    throw new AccessError(422, "INVALID_CURSOR");
  const up = q.sort === "created_at";
  const { rows } = await c.query(
    `select a.id audit_id,a.occurred_at,coalesce(m.id,a.tenant_id) actor_id,${AGGREGATE} aggregate_id,a.action,a.correlation_id::text request_id,
 coalesce(a.redacted->>'actor_name',m.display_name,'Sistem') actor_name,a.redacted->>'target_name' target_name,
 a.outlet_id,o.name outlet_name,a.redacted->'before' as before,a.redacted->'after' as after,
 a.redacted-'{actor_name,target_name,before,after,aggregate_id,session}'::text[] detail,
 (select coalesce(jsonb_agg(jsonb_build_object('job_id',j.id,'recipient',r.display_name,'state',j.state,
 'attempts',(select count(*) from pos.delivery_attempt d where d.notification_job_id=j.id),
 'error',(select error_code from pos.delivery_attempt d where d.notification_job_id=j.id order by attempt_no desc limit 1)) order by r.display_name,j.id),'[]')
 from pos.notification_job j left join pos.membership r on r.id::text=j.recipient_ref where j.audit_event_id=a.id and j.channel='email') deliveries
 from pos.audit_event a left join pos.membership m on m.subject_id=a.actor_ref left join pos.outlet o on o.id=a.outlet_id
 where ($1::uuid is null or a.outlet_id=$1) and ($2::uuid is null or ${AGGREGATE}=$2)
 and ($3::uuid is null or (a.created_at,a.id)${up ? ">" : "<"}(select created_at,id from pos.audit_event where id=$3))
 order by a.created_at ${up ? "" : "desc"},a.id ${up ? "" : "desc"} limit $4`,
    [q.outlet_id ?? null, q.aggregate_id ?? null, after ?? null, q.limit + 1],
  );
  const items = rows.slice(0, q.limit);
  // Reading the history is itself recorded, once per login, filter and ten minutes.
  const session = short(who.sid + bound);
  const seen = await c.query(
    "select 1 from pos.audit_event where action='audit.read' and actor_ref=$1 and redacted->>'session'=$2 and created_at>now()-interval '10 minutes'",
    [who.subject, session],
  );
  if (!seen.rowCount)
    await audit(c, {
      tenant: who.tenant,
      actor: who.subject,
      actorName: who.name,
      outlet: q.outlet_id ? null : who.outlet,
      action: "audit.read",
      aggregate: who.tenant,
      correlation: who.correlation,
      detail: {
        session,
        filter_outlet: q.outlet_id,
        filter_aggregate: q.aggregate_id,
      },
    });
  return {
    items,
    next_cursor:
      rows.length > q.limit
        ? items[items.length - 1].audit_id + "." + bound
        : null,
  };
}
// Equal warnings about the same subject are one line with a count.
export async function inboxOf(
  c: PoolClient,
  member: string,
  outlets: string[],
  owner: boolean,
) {
  const { rows } = await c.query(
    `select (array_agg(a.id order by a.created_at desc))[1] audit_id,a.action,${AGGREGATE} aggregate_id,count(*)::int count,
 max(a.occurred_at) occurred_at,min(a.occurred_at) first_at,
 (array_agg(a.redacted->>'actor_name' order by a.created_at desc))[1] actor_name,
 (array_agg(a.redacted->>'target_name' order by a.created_at desc))[1] target_name,
 (array_agg(o.name order by a.created_at desc))[1] outlet_name
 from pos.notification_job j join pos.audit_event a on a.id=j.audit_event_id left join pos.outlet o on o.id=a.outlet_id
 where j.channel='app' and j.recipient_ref=$1 and ($3 or a.outlet_id=any($2::uuid[])) and a.action=any($4) and not ${FOLLOWED}
 group by a.action,${AGGREGATE} order by max(a.created_at) desc limit 100`,
    [member, outlets, owner, alerts],
  );
  return { items: rows };
}
// The caller may only close a warning that is in their own list.
export async function followed(
  c: PoolClient,
  id: string,
  list: Awaited<ReturnType<typeof inboxOf>>,
) {
  const {
    rows: [a],
  } = await c.query(
    `select a.action,${AGGREGATE} aggregate_id,a.outlet_id,a.redacted->>'target_name' target_name from pos.audit_event a where id=$1`,
    [id],
  );
  const open =
    a &&
    list.items.find(
      (x) => x.action === a.action && x.aggregate_id === a.aggregate_id,
    );
  if (!open) throw new AccessError(404, "NOT_FOUND");
  return a as {
    action: string;
    aggregate_id: string;
    outlet_id: string | null;
    target_name: string | null;
  };
}
// Sends the same job again. No new event, job or history line.
export async function again(c: PoolClient, id: string) {
  const {
    rows: [job],
  } = await c.query(
    "select id,state from pos.notification_job where id=$1 and channel='email' for update",
    [id],
  );
  if (!job) throw new AccessError(404, "NOT_FOUND");
  if (!["sent", "failed"].includes(job.state))
    throw new AccessError(409, "NOTIFY_RETRYABLE");
  await c.query(
    "update pos.notification_job set state='queued',next_attempt_at=now() where id=$1",
    [id],
  );
  return { job_id: id, state: "queued" };
}
