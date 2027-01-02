// Turns audit.recorded into one job per event, channel and recipient, then
// sends the e-mail jobs. Every step can stop halfway and run again.
import type { PoolClient } from "pg";
import { db, scoped } from "../../packages/db";
import { sendAlert } from "../api/mail";
export const ATTEMPTS = 6;
// Owners see the whole business. A manager only sees the outlet they manage.
const RECIPIENTS = `select distinct m.id,m.subject_id from pos.membership m
 join pos.role_assignment r on r.membership_id=m.id and r.revoked_at is null
 where m.state='active' and ((r.role_code='owner' and r.outlet_id is null)
 or (r.role_code='manager' and r.outlet_id=$1))`;
export function fanOut(tenant: string) {
  return scoped(tenant, async (c) => {
    const { rows } = await c.query(
      `select o.id,a.id audit,a.outlet_id from pos.outbox o join pos.audit_event a on a.id=o.aggregate_id
 where o.event_type='audit.recorded' and o.state='ready' and o.next_attempt_at<=now()
 order by o.created_at limit 100 for update of o skip locked`,
    );
    for (const e of rows) {
      await c.query(
        "insert into pos.consumer_inbox(tenant_id,outbox_id,consumer) values($1,$2,'notify') on conflict do nothing",
        [tenant, e.id],
      );
      await c.query(
        `insert into pos.notification_job(tenant_id,audit_event_id,channel,recipient_ref,state,next_attempt_at)
 select $2,$3,channel,p.id::text,case channel when 'app' then 'sent' else 'queued' end,now()
 from (${RECIPIENTS}) p cross join (values('app'),('email')) v(channel)
 on conflict(tenant_id,audit_event_id,channel,recipient_ref) do nothing`,
        [e.outlet_id, tenant, e.audit],
      );
      await c.query(
        "update pos.outbox set state='sent',attempts=attempts+1 where id=$1",
        [e.id],
      );
    }
    return rows.length;
  });
}
type Job = {
  id: string;
  audit_event_id: string;
  recipient_ref: string;
  version: string;
};
async function claim(c: PoolClient) {
  // 'sending' with an old deadline is a worker that died. Take it over.
  const {
    rows: [job],
  } = await c.query<Job>(
    `update pos.notification_job set state='sending',next_attempt_at=now()+interval '1 minute' where id=(
 select id from pos.notification_job where channel='email' and state in ('queued','sending') and next_attempt_at<=now()
 order by next_attempt_at,id limit 1 for update skip locked) returning id,audit_event_id,recipient_ref,version::text`,
  );
  if (!job) return null;
  const {
    rows: [event],
  } = await c.query(
    `select a.action,a.occurred_at,a.outlet_id,t.name business,o.name outlet from pos.audit_event a
 join pos.tenant t on t.id=a.tenant_id left join pos.outlet o on o.id=a.outlet_id where a.id=$1`,
    [job.audit_event_id],
  );
  // Rights may have ended after the job was written.
  const {
    rows: [person],
  } = await c.query(
    `select u.email from (${RECIPIENTS}) p join public."user" u on u.id=p.subject_id and u."emailVerified" where p.id=$2`,
    [event.outlet_id, job.recipient_ref],
  );
  return { job, event, email: person?.email as string | undefined };
}
async function settle(
  tenant: string,
  job: Job,
  status: "sent" | "failed" | "blocked",
  code: string | null,
) {
  await scoped(tenant, async (c) => {
    // A worker that lost its turn must not overwrite the newer result.
    const mine = await c.query(
      "select 1 from pos.notification_job where id=$1 and state='sending' and version=$2 for update",
      [job.id, job.version],
    );
    if (!mine.rowCount) return;
    const {
      rows: [{ n, round }],
    } = await c.query(
      `select count(*)::int+1 n,(count(*) filter(where created_at>coalesce((select max(created_at) from pos.delivery_attempt
 where notification_job_id=$1 and status<>'failed'),'-infinity')))::int+1 round from pos.delivery_attempt where notification_job_id=$1`,
      [job.id],
    );
    await c.query(
      "insert into pos.delivery_attempt(tenant_id,notification_job_id,attempt_no,status,error_code) values($1,$2,$3,$4,$5)",
      [tenant, job.id, n, status, code],
    );
    // Five seconds, doubling, then stop and wait for a person.
    const again = status === "failed" && round % ATTEMPTS !== 0;
    await c.query(
      `update pos.notification_job set state=$2,next_attempt_at=now()+5*power(2,$3::int)*interval '1 second' where id=$1`,
      [
        job.id,
        again ? "queued" : status === "sent" ? "sent" : "failed",
        (round - 1) % ATTEMPTS,
      ],
    );
  });
}
export async function deliver(tenant: string, send = sendAlert) {
  let count = 0;
  for (; count < 100; count++) {
    const next = await scoped(tenant, claim);
    if (!next) break;
    const { job, event, email } = next;
    if (!email) {
      await settle(tenant, job, "blocked", "ACCESS_REVOKED");
      continue;
    }
    try {
      await send(email, job.id, event);
    } catch {
      await settle(tenant, job, "failed", "NOTIFY_RETRYABLE");
      continue;
    }
    await settle(tenant, job, "sent", null);
  }
  return count;
}
export async function notifyAll() {
  const { rows } = await db.query(
    "select tenant_id from public.pos_notify_tenant",
  );
  for (const { tenant_id } of rows)
    try {
      await fanOut(tenant_id);
      await deliver(tenant_id);
    } catch {
      console.error("NOTIFY_RETRY");
    }
}
