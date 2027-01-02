// Help from Rekavell inside one business. Callers hold the business lock, so a
// revocation and a read by the operator never overlap.
import type { PoolClient } from "pg";
import {
  APPROVAL_HOURS,
  closeTicket,
  decideAccess,
  openTicket,
  reviewAccess,
  revokeGrant,
  type Ticket,
  type View,
} from "../../packages/domain/support";
import { AccessError, parse, target } from "./organization";
import { STATE } from "./outlet";
import { quota } from "./quota";

export const SUPPORT = "/iam/support";
export const TICKETS = SUPPORT + "/tickets";
export const closePath = /^\/iam\/support\/tickets\/([^/]+)\/close$/;
const decidePath = /^\/iam\/support\/requests\/([^/]+)\/decide$/;
const reviewPath = /^\/iam\/support\/requests\/([^/]+)\/review$/;
export const revokeGrantPath = /^\/support-grants\/([^/]+)\/revoke$/;
export const supportPath = (path: string, method: string) =>
  method === "GET"
    ? path === SUPPORT
    : path === TICKETS ||
      [closePath, decidePath, reviewPath, revokeGrantPath].some((r) =>
        r.test(path),
      );

// The one rule for "may still look". It ends with the clock, a revocation, the
// operator's login or job, and with the rights of whoever agreed.
export const LIVE = `(g.revoked_at is null and q.ended_at is null and g.expires_at>clock_timestamp()
 and exists(select 1 from pos.membership a where a.id=g.approved_by_id and a.state='active' and a.authz_version=q.approver_version)
 and exists(select 1 from public.session s where s.id=q.session_ref and s."userId"=g.operator_ref and s."expiresAt">clock_timestamp())
 and exists(select 1 from public.pos_operator p where p.subject_id=g.operator_ref and p.revoked_at is null))`;
export const OLD = `q.created_at<=clock_timestamp()-interval '${APPROVAL_HOURS} hours'`;
const REQUEST_STATE = `case when g.id is not null then case when ${LIVE} then 'active' else 'ended' end
 when q.ended_at is not null then 'closed' when q.approved=false then 'denied' when ${OLD} then 'lapsed'
 when q.approved and (not q.emergency or q.second_ref is not null) then 'approved' else 'waiting' end`;

// Both sides read the same list. "viewer" only marks the operator's own rows.
export async function tickets(
  c: PoolClient,
  viewer: { operator?: string; sid?: string; member?: string },
): Promise<Ticket[]> {
  const { rows } = await c.query(
    `select t.id ticket_id,t.ticket_no,t.reason,t.state,m.display_name opened_by,t.created_at,
 (select coalesce(json_agg(r order by r.created_at desc),'[]') from (
  select q.id request_id,q.operator_name,coalesce(q.operator_ref=$1,false) mine,coalesce(q.second_ref=$1,false) seconder,q.scope,q.minutes,q.reason,q.emergency,q.created_at,
  ${REQUEST_STATE} state,q.approved,q.decided_by_id approver_id,a.display_name approver_name,q.second_name,
  date_trunc('second',clock_timestamp()+q.minutes*interval '1 minute') latest,
  g.id grant_id,coalesce(q.session_ref=$2,false) here,g.starts_at,g.expires_at,g.revoked_at,q.ended_at,q.reviewed_at,q.review_note,
  (select coalesce(json_agg(json_build_object('action',x.action,'target',x.target_ref,'at',x.occurred_at) order by x.created_at),'[]')
   from (select * from pos.access_audit where access_grant_id=g.id order by created_at desc limit 100) x) trail,
  (select coalesce(json_agg(json_build_object('file_id',f.id,'view',f.kind,'state',f.state) order by f.created_at),'[]') from pos.support_file f where f.access_grant_id=g.id) files
  from pos.support_request q left join pos.access_grant g on g.id=q.access_grant_id left join pos.membership a on a.id=q.decided_by_id
  where q.support_ticket_id=t.id order by q.created_at desc limit 20) r) requests
 from pos.support_ticket t join pos.membership m on m.id=t.opened_by_id
 where $3::uuid is null or t.opened_by_id=$3 order by t.state='closed',t.created_at desc limit 50`,
    [viewer.operator ?? null, viewer.sid ?? null, viewer.member ?? null],
  );
  return rows;
}
export async function trace(
  c: PoolClient,
  tenant: string,
  grant: string,
  action: string,
  place: string,
) {
  await c.query(
    "insert into pos.access_audit(tenant_id,access_grant_id,action,target_ref,occurred_at) values($1,$2,$3,$4,now())",
    [tenant, grant, action, place],
  );
}
// Lets the next request find the business. Row level security needs it first.
export const index = (c: PoolClient, tenant: string, id: string) =>
  c.query("insert into public.pos_support_index(id,tenant_id) values($1,$2)", [
    id,
    tenant,
  ]);
export async function ticket(c: PoolClient, id: string) {
  const {
    rows: [t],
  } = await c.query(
    "select id,ticket_no,state,opened_by_id from pos.support_ticket where id=$1 for update",
    [id],
  );
  if (!t) throw new AccessError(404, "NOT_FOUND");
  return t as {
    id: string;
    ticket_no: string;
    state: Ticket["state"];
    opened_by_id: string;
  };
}
// Files go with the grant. The offline allowance of a till is not touched.
export async function end(
  c: PoolClient,
  tenant: string,
  grant: string,
  action: "support.revoked" | "support.expired",
  by: string,
) {
  const {
    rows: [q],
  } = await c.query(
    "update pos.support_request set ended_at=now() where access_grant_id=$1 and ended_at is null returning id",
    [grant],
  );
  if (!q) return;
  await c.query(
    "update pos.support_file set state='expired',content=null where access_grant_id=$1 and state<>'expired'",
    [grant],
  );
  await trace(c, tenant, grant, action, by);
  await c.query("select pg_notify('pos_access',$1)", [tenant]);
}
export type Work = {
  result: Record<string, unknown>;
  action: string;
  name: string;
  aggregate: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  detail?: Record<string, unknown>;
};
export async function revoke(
  c: PoolClient,
  tenant: string,
  id: string,
  data: unknown,
  name: string,
  may: (g: { approved_by_id: string }) => boolean,
): Promise<Work> {
  const { reason } = parse(revokeGrant, data);
  const {
    rows: [g],
  } = await c.query(
    `select g.id,g.approved_by_id,g.revoked_at,${LIVE} live,t.ticket_no,q.operator_name from pos.access_grant g
 join pos.support_request q on q.access_grant_id=g.id join pos.support_ticket t on t.id=g.support_ticket_id where g.id=$1 for update of g,q`,
    [id],
  );
  if (!g) throw new AccessError(404, "NOT_FOUND");
  if (!may(g)) throw new AccessError(403, "FORBIDDEN");
  if (g.revoked_at) throw new AccessError(409, "ALREADY_REVOKED");
  if (!g.live) throw new AccessError(409, "GRANT_EXPIRED");
  const {
    rows: [r],
  } = await c.query(
    "update pos.access_grant set revoked_at=clock_timestamp() where id=$1 returning revoked_at",
    [id],
  );
  await end(c, tenant, id, "support.revoked", name);
  return {
    result: { grant_id: id, revoked_at: r.revoked_at },
    action: "support.revoked",
    name: g.ticket_no,
    aggregate: id,
    detail: { operator: g.operator_name, reason },
  };
}
export async function close(
  c: PoolClient,
  tenant: string,
  t: Awaited<ReturnType<typeof ticket>>,
  data: unknown,
  name: string,
): Promise<Work> {
  const { note } = parse(closeTicket, data);
  if (t.state === "closed") throw new AccessError(409, "TICKET_CLOSED");
  const { rows } = await c.query(
    `select q.access_grant_id grant_id,q.emergency and q.access_grant_id is not null and q.reviewed_at is null unseen,${LIVE} live
 from pos.support_request q left join pos.access_grant g on g.id=q.access_grant_id where q.support_ticket_id=$1 and (q.ended_at is null or q.emergency)`,
    [t.id],
  );
  if (rows.some((r) => r.unseen)) throw new AccessError(409, "REVIEW_REQUIRED");
  for (const { grant_id, live } of rows)
    if (grant_id && live) {
      await c.query(
        "update pos.access_grant set revoked_at=clock_timestamp() where id=$1",
        [grant_id],
      );
      await end(c, tenant, grant_id, "support.revoked", name);
    } else if (grant_id) await end(c, tenant, grant_id, "support.expired", "-");
  await c.query(
    "update pos.support_request set ended_at=now() where support_ticket_id=$1 and ended_at is null",
    [t.id],
  );
  await c.query("update pos.support_ticket set state='closed' where id=$1", [
    t.id,
  ]);
  return {
    result: { ticket_id: t.id, state: "closed" },
    action: "support.closed",
    name: t.ticket_no,
    aggregate: t.id,
    before: { status: t.state },
    after: { status: "closed" },
    detail: { note },
  };
}
async function request(c: PoolClient, id: string) {
  const {
    rows: [q],
  } = await c.query(
    `select q.*,t.opened_by_id,t.ticket_no,${REQUEST_STATE} state from pos.support_request q join pos.support_ticket t on t.id=q.support_ticket_id
 left join pos.access_grant g on g.id=q.access_grant_id where q.id=$1 for update of q`,
    [id],
  );
  if (!q) throw new AccessError(404, "NOT_FOUND");
  return q;
}
// The business side. An owner decides everything. A manager only sees tickets
// they opened, and may only agree to an emergency there.
export async function help(
  c: PoolClient,
  who: {
    tenant: string;
    member: string;
    version: string;
    name: string;
    chief: boolean;
  },
  path: string,
  data: unknown,
): Promise<Work> {
  if (path === TICKETS) {
    const { reason } = parse(openTicket, data);
    const {
      rows: [t],
    } = await c.query(
      `insert into pos.support_ticket(tenant_id,ticket_no,opened_by_id,reason,state)
 select $1,'TKT-'||to_char(now() at time zone 'Asia/Jakarta','YYYYMM')||'-'||lpad((count(*)+1)::text,4,'0'),$2,$3,'open' from pos.support_ticket returning id,ticket_no`,
      [who.tenant, who.member, reason],
    );
    await index(c, who.tenant, t.id);
    return {
      result: { ticket_id: t.id, ticket_no: t.ticket_no, state: "open" },
      action: "support.ticket",
      name: t.ticket_no,
      aggregate: t.id,
      detail: { reason },
    };
  }
  const closing = path.match(closePath),
    deciding = path.match(decidePath),
    reviewing = path.match(reviewPath),
    revoking = path.match(revokeGrantPath);
  if (closing) {
    const t = await ticket(c, target(closing[1]));
    if (!who.chief && t.opened_by_id !== who.member)
      throw new AccessError(404, "NOT_FOUND");
    return close(c, who.tenant, t, data, who.name);
  }
  if (revoking)
    return revoke(
      c,
      who.tenant,
      target(revoking[1]),
      data,
      who.name,
      (g) => who.chief || g.approved_by_id === who.member,
    );
  const q = await request(c, target((deciding ?? reviewing)![1]));
  if (!who.chief && q.opened_by_id !== who.member)
    throw new AccessError(404, "NOT_FOUND");
  const about = { operator: q.operator_name, emergency: q.emergency };
  if (deciding) {
    const { approve } = parse(decideAccess, data);
    if (!who.chief && !q.emergency) throw new AccessError(403, "SCOPE_DENIED");
    if (q.state !== "waiting" || q.approved !== null)
      throw new AccessError(409, "REQUEST_CLOSED");
    await c.query(
      "update pos.support_request set approved=$2,decided_at=now(),decided_by_id=$3,approver_version=$4 where id=$1",
      [q.id, approve, who.member, who.version],
    );
    return {
      result: { request_id: q.id, approved: approve },
      action: approve ? "support.approved" : "support.denied",
      name: q.ticket_no,
      aggregate: q.id,
      detail: { ...about, scope: q.scope, minutes: q.minutes },
    };
  }
  // The review is the owner's, also when the owner agreed to it personally.
  const { note } = parse(reviewAccess, data);
  if (!who.chief) throw new AccessError(403, "SCOPE_DENIED");
  if (!q.emergency || q.state !== "ended" || q.reviewed_at)
    throw new AccessError(409, "REQUEST_CLOSED");
  await c.query(
    "update pos.support_request set reviewed_at=now(),reviewed_by_id=$2,review_note=$3 where id=$1",
    [q.id, who.member, note],
  );
  return {
    result: { request_id: q.id, reviewed: true },
    action: "support.reviewed",
    name: q.ticket_no,
    aggregate: q.id,
    detail: { ...about, note },
  };
}

// Everything that waits or went wrong, as numbers only.
export async function health(c: PoolClient) {
  const {
    rows: [h],
  } = await c.query(
    `select (select count(*)::int from pos.outbox where event_type='audit.recorded' and state='ready')
 +(select count(*)::int from pos.notification_job where state in ('queued','sending'))
 +(select count(*)::int from pos.report_job where state in ('queued','running'))
 +(select count(*)::int from pos.support_file where state='queued') queue,
 coalesce(extract(epoch from now()-least(
 (select min(created_at) from pos.outbox where event_type='audit.recorded' and state='ready'),
 (select min(created_at) from pos.notification_job where state in ('queued','sending')),
 (select min(created_at) from pos.report_job where state in ('queued','running')),
 (select min(created_at) from pos.support_file where state='queued')))::int,0) oldest_seconds,
 (select count(*)::int from pos.outbox where state='dead' and created_at>now()-interval '30 days') dead_events,
 (select count(*)::int from pos.notification_job j where state='failed' and created_at>now()-interval '30 days' and 'NOTIFY_RETRYABLE'=
 (select error_code from pos.delivery_attempt d where d.notification_job_id=j.id order by attempt_no desc limit 1)) failed_mails,
 (select count(*)::int from pos.platform_inbox where outcome='review' and created_at>now()-interval '30 days') payments_to_check`,
  );
  return h as {
    queue: number;
    oldest_seconds: number;
    dead_events: number;
    failed_mails: number;
    payments_to_check: number;
  };
}
// What a grant shows. Read only, without buyers, contacts, prices or receipts.
export async function view(c: PoolClient, kind: View) {
  const rows = async (sql: string) => (await c.query(sql)).rows;
  const terminals = () =>
    rows(`select r.code terminal,o.name outlet,case when d.revoked_at is not null then 'blocked' when s.activated_at is not null then 'active' when d.id is not null then 'setup' else 'unpaired' end state,
 b.printer_test_at is not null printer_tested,(select count(*)::int from pos.sync_operation y where y.device_id=d.id and y.state in ('received','gap','conflict')) waiting_sync
 from pos.register r join pos.outlet o on o.id=r.outlet_id left join pos.device_binding b on b.register_id=r.id and b.unpaired_at is null
 left join pos.device d on d.id=b.device_id left join pos.device_epoch e on e.binding_id=b.id and e.closed_at is null left join pos.terminal s on s.device_epoch_id=e.id
 where r.archived_at is null order by o.name,r.code`);
  if (kind === "diagnostics")
    return { health: await health(c), terminals: await terminals() };
  if (kind === "masked_logs")
    return {
      events:
        await rows(`select a.occurred_at,a.action,o.name outlet,a.correlation_id request_id,
 left(coalesce(a.redacted->>'actor_name',m.display_name,'Sistem'),1)||'***' actor
 from pos.audit_event a left join pos.outlet o on o.id=a.outlet_id left join pos.membership m on m.subject_id=a.actor_ref
 order by a.created_at desc,a.id limit 100`),
    };
  const [business] = await rows(
    "select timezone,locale,profiles,(select details->'enabled' from pos.onboarding_step where step_key='modules') modules from pos.tenant",
  );
  const [plan] = await rows(
    "select plan_code,state,ends_at from pos.subscription",
  );
  return {
    business,
    plan: {
      ...plan,
      outlets: await quota(c, "outlets"),
      registers: await quota(c, "registers"),
    },
    outlets: await rows(
      `select o.code,o.name,o.timezone,to_char(o.cutoff,'HH24:MI') cutoff,${STATE} state from pos.outlet o order by o.created_at,o.id`,
    ),
    terminals: await terminals(),
    roles: await rows(
      "select role_code,count(distinct membership_id)::int people from pos.role_assignment where revoked_at is null group by 1 order by 1",
    ),
  };
}
