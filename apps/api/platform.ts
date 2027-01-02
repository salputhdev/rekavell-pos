// Rekavell's own staff. They hold no membership, so every merchant route stays
// closed to them. Only the grants in support.ts show anything about a business.
import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { db, scoped } from "../../packages/db";
import { audit } from "../../packages/db/audit";
import {
  grantSupport,
  makeFile,
  requestAccess,
  secondAccess,
  views,
  type Ticket,
  type View,
} from "../../packages/domain/support";
import { elevated, identify, type Identity } from "./factor";
import { AccessError, parse, target } from "./organization";
import {
  LIVE,
  OLD,
  close,
  end,
  health,
  index,
  revoke,
  revokeGrantPath,
  ticket,
  tickets,
  trace,
  view,
  type Work,
} from "./support";

export const PLATFORM = "/iam/platform";
const GRANTS = "/support-grants",
  REQUESTS = PLATFORM + "/requests",
  FILES = PLATFORM + "/files";
const secondPath = /^\/iam\/platform\/requests\/([^/]+)\/second$/;
const closePath = /^\/iam\/platform\/tickets\/([^/]+)\/close$/;
const filePath = /^\/iam\/platform\/files\/([^/]+)$/;
const viewPath = /^\/iam\/platform\/grants\/([^/]+)\/([a-z_]+)$/;
// Revoking has one route for both sides. iam() decides who is asking.
export const platformPath = (path: string, method: string) =>
  method === "GET"
    ? path === PLATFORM || filePath.test(path) || viewPath.test(path)
    : [GRANTS, REQUESTS, FILES].includes(path) ||
      secondPath.test(path) ||
      closePath.test(path);
export const isOperator = async (subject: string) =>
  !!(
    await db.query(
      "select 1 from public.pos_operator where subject_id=$1 and revoked_at is null",
      [subject],
    )
  ).rowCount;
// Checked inside every transaction: the list, the login and a fresh code.
async function operator(c: PoolClient, p: Identity) {
  const user = await identify(c, p);
  const { rowCount } = await c.query(
    "select 1 from public.pos_operator where subject_id=$1 and revoked_at is null",
    [p.subject],
  );
  if (!rowCount) throw new AccessError(403, "FORBIDDEN");
  const pin = await c.query(
    "select 1 from public.pos_pin_session where session_id=$1",
    [p.sid],
  );
  if (pin.rowCount) throw new AccessError(403, "PASSWORD_REQUIRED");
  if (!(await elevated(c, p))) throw new AccessError(403, "MFA_REQUIRED");
  return user.name as string;
}
export async function placeOf(id: string) {
  const {
    rows: [r],
  } = await db.query(
    "select tenant_id from public.pos_support_index where id=$1",
    [target(id)],
  );
  if (!r) throw new AccessError(404, "NOT_FOUND");
  return r.tenant_id as string;
}
async function within<T>(
  p: Identity,
  id: string,
  fn: (c: PoolClient, tenant: string, name: string) => Promise<T>,
) {
  const t = await placeOf(id);
  return scoped(t, async (c) => {
    const name = await operator(c, p);
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [t]);
    // Staff with a job in this business could agree to their own request.
    const inside = await c.query(
      "select 1 from pos.membership where subject_id=$1 and state='active'",
      [p.subject],
    );
    if (inside.rowCount) throw new AccessError(403, "OPERATOR_IS_MEMBER");
    return fn(c, t, name);
  });
}
// Numbers per business, read one business at a time under its own policy.
async function overview(p: Identity) {
  const c = await db.connect();
  try {
    await c.query("begin");
    await operator(c, p);
    const { rows: all } = await c.query(
      "select tenant_id from public.pos_notify_tenant order by tenant_id",
    );
    const tenants: (Record<string, number> & {
        name: string;
        state: string;
      })[] = [],
      inbox: (Ticket & { business: string })[] = [];
    for (const { tenant_id } of all) {
      await c.query("select set_config('app.tenant_id',$1,true)", [tenant_id]);
      const {
        rows: [t],
      } = await c.query(
        `select t.id tenant_id,t.name,s.plan_code plan,s.state,s.ends_at,
 case when s.state='active' then coalesce((select p.price::int from pos.platform_invoice_term x join public.pos_plan p on p.code=x.plan_code and p.revision=x.plan_revision
 where x.plan_code=s.plan_code and x.applied_at is not null order by x.applied_at desc limit 1),0) else 0 end mrr,
 (select count(*)::int from pos.platform_invoice where state in ('open','overdue')) unpaid,
 (select coalesce(sum(amount),0)::float from pos.platform_invoice where state in ('open','overdue')) unpaid_amount
 from pos.tenant t join pos.subscription s on s.tenant_id=t.id`,
      );
      if (!t) continue;
      tenants.push({ ...t, ...(await health(c)) });
      for (const x of await tickets(c, { operator: p.subject, sid: p.sid }))
        inbox.push({ ...x, business: t.name as string });
    }
    const { rows: failures } = await c.query(
      "select method,code,sum(count)::int count from public.pos_service_error where hour>now()-interval '24 hours' group by 1,2 order by 3 desc,1,2 limit 20",
    );
    await c.query("commit");
    const sum = (k: string) => tenants.reduce((n, t) => n + Number(t[k]), 0);
    return {
      totals: {
        // A business works until its grace period ends.
        active: tenants.filter((t) =>
          ["trial", "active", "grace"].includes(t.state),
        ).length,
        paying: tenants.filter((t) => t.state === "active").length,
        mrr: sum("mrr"),
        queue: sum("queue"),
        oldest_seconds: Math.max(0, ...tenants.map((t) => t.oldest_seconds)),
        errors:
          sum("dead_events") + sum("failed_mails") + sum("payments_to_check"),
        service_errors: failures.reduce((n, f) => n + f.count, 0),
      },
      failures,
      tenants: tenants.sort((a, b) => a.name.localeCompare(b.name, "id")),
      tickets: inbox.sort(
        (a, b) =>
          Number(a.state === "closed") - Number(b.state === "closed") ||
          +new Date(b.created_at) - +new Date(a.created_at),
      ),
    };
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
// Finds the grant for this login, or records the refusal where the owner sees it.
async function use(
  c: PoolClient,
  t: string,
  p: Identity,
  grant: string,
  kind: string,
  what: string,
) {
  const {
    rows: [g],
  } = await c.query(
    `select g.id,${LIVE} and q.session_ref=$3 live,g.scope ? $4 allowed from pos.access_grant g join pos.support_request q on q.access_grant_id=g.id
 where g.id=$1 and g.operator_ref=$2 for share of g,q`,
    [grant, p.subject, p.sid, kind],
  );
  if (!g) throw new AccessError(404, "NOT_FOUND");
  if (g.live && g.allowed) return null;
  // Repeated tries within a minute are one line.
  const told = await c.query(
    "select 1 from pos.access_audit where access_grant_id=$1 and action='access.denied' and target_ref=$2 and created_at>now()-interval '1 minute'",
    [grant, what],
  );
  if (!told.rowCount) await trace(c, t, grant, "access.denied", what);
  return new AccessError(403, g.live ? "SCOPE_DENIED" : "GRANT_EXPIRED");
}
// A refusal must be saved, so it comes back as a value and is thrown after commit.
async function saved<T>(call: Promise<T | AccessError>) {
  const r = await call;
  if (r instanceof AccessError) throw r;
  return r as T;
}
const read = (p: Identity, grant: string, kind: string) =>
  saved(
    within(p, grant, async (c, t) => {
      if (!(views as readonly string[]).includes(kind))
        throw new AccessError(404, "NOT_FOUND");
      const no = await use(c, t, p, grant, kind, kind);
      if (no) return no;
      await trace(c, t, grant, "data.read", kind);
      return { grant_id: grant, view: kind, ...(await view(c, kind as View)) };
    }),
  );
const download = (p: Identity, id: string) =>
  saved(
    within(p, id, async (c, t) => {
      const {
        rows: [f],
      } = await c.query(
        "select access_grant_id grant_id,kind,state from pos.support_file where id=$1",
        [id],
      );
      if (!f) throw new AccessError(404, "NOT_FOUND");
      const no = await use(c, t, p, f.grant_id, f.kind, "file:" + f.kind);
      if (no) return no;
      const {
        rows: [ready],
      } = await c.query(
        "select content from pos.support_file where id=$1 and state='ready'",
        [id],
      );
      if (!ready) throw new AccessError(409, "FILE_NOT_READY");
      await trace(c, t, f.grant_id, "file.read", f.kind);
      return ready.content as Record<string, unknown>;
    }),
  );
async function ask(
  c: PoolClient,
  t: string,
  p: Identity,
  name: string,
  data: unknown,
): Promise<Work> {
  const input = parse(requestAccess, data);
  const k = await ticket(c, input.ticket_id);
  if (k.state === "closed") throw new AccessError(409, "TICKET_CLOSED");
  const { rows } = await c.query(
    `select q.id,g.id grant_id,${LIVE} live from pos.support_request q left join pos.access_grant g on g.id=q.access_grant_id
 where q.support_ticket_id=$1 and q.ended_at is null`,
    [k.id],
  );
  if (rows.some((r) => r.live)) throw new AccessError(409, "GRANT_ACTIVE");
  // A new request replaces the one that nobody used yet.
  for (const r of rows)
    if (r.grant_id) await end(c, t, r.grant_id, "support.expired", "-");
    else
      await c.query(
        "update pos.support_request set ended_at=now() where id=$1",
        [r.id],
      );
  const {
    rows: [q],
  } = await c.query(
    `insert into pos.support_request(tenant_id,support_ticket_id,operator_ref,operator_name,scope,minutes,reason,emergency)
 values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [
      t,
      k.id,
      p.subject,
      name,
      JSON.stringify(input.scope),
      input.minutes,
      input.reason,
      input.emergency,
    ],
  );
  await index(c, t, q.id);
  await c.query(
    "update pos.support_ticket set state='working' where id=$1 and state='open'",
    [k.id],
  );
  return {
    result: { request_id: q.id },
    action: "support.requested",
    name: k.ticket_no,
    aggregate: q.id,
    detail: {
      scope: input.scope,
      minutes: input.minutes,
      reason: input.reason,
      emergency: input.emergency,
    },
  };
}
// The second pair of eyes for an emergency. Never the one who asked.
async function second(
  c: PoolClient,
  p: Identity,
  name: string,
  id: string,
  data: unknown,
): Promise<Work> {
  parse(secondAccess, data);
  const {
    rows: [q],
  } = await c.query(
    `select q.operator_ref,q.operator_name,q.emergency,t.ticket_no,
 q.ended_at is null and q.access_grant_id is null and q.approved is not false and q.second_ref is null and not ${OLD} open
 from pos.support_request q join pos.support_ticket t on t.id=q.support_ticket_id where q.id=$1 for update of q`,
    [id],
  );
  if (!q) throw new AccessError(404, "NOT_FOUND");
  if (!q.emergency || !q.open) throw new AccessError(409, "REQUEST_CLOSED");
  if (q.operator_ref === p.subject) throw new AccessError(403, "SELF_APPROVAL");
  await c.query(
    "update pos.support_request set second_ref=$2,second_name=$3,second_at=now() where id=$1",
    [id, p.subject, name],
  );
  return {
    result: { request_id: id },
    action: "support.seconded",
    name: q.ticket_no,
    aggregate: id,
    detail: { operator: q.operator_name },
  };
}
// RC2 names the approver. Their recorded decision counts, not the name alone.
async function grant(
  c: PoolClient,
  t: string,
  p: Identity,
  data: unknown,
): Promise<Work> {
  const input = parse(grantSupport, data);
  const k = await ticket(c, input.ticket_id);
  if (k.state === "closed") throw new AccessError(409, "TICKET_CLOSED");
  const {
    rows: [q],
  } = await c.query(
    `select q.*,clock_timestamp()+q.minutes*interval '1 minute' latest,$4::timestamptz>clock_timestamp() ahead,
 $4::timestamptz<=clock_timestamp()+q.minutes*interval '1 minute' fits from pos.support_request q
 join pos.membership m on m.id=q.decided_by_id and m.state='active' and m.authz_version=q.approver_version
 where q.support_ticket_id=$1 and q.operator_ref=$2 and q.decided_by_id=$3 and q.approved and q.access_grant_id is null
 and q.ended_at is null and (not q.emergency or q.second_ref is not null) and not ${OLD} for update of q`,
    [k.id, p.subject, input.approver, input.expires_at],
  );
  if (!q) throw new AccessError(403, "APPROVAL_REQUIRED");
  // The second approver must still work here too.
  if (q.emergency) {
    const still = await c.query(
      "select 1 from public.pos_operator where subject_id=$1 and revoked_at is null",
      [q.second_ref],
    );
    if (!still.rowCount) throw new AccessError(403, "APPROVAL_REQUIRED");
  }
  if (!input.scope.every((s) => q.scope.includes(s)))
    throw new AccessError(403, "SCOPE_DENIED");
  if (!q.ahead || !q.fits)
    throw new AccessError(422, "INVALID_EXPIRY", { latest: q.latest });
  const {
    rows: [g],
  } = await c.query(
    `insert into pos.access_grant(tenant_id,support_ticket_id,operator_ref,approved_by_id,scope,starts_at,expires_at)
 values($1,$2,$3,$4,$5,clock_timestamp(),$6) returning id grant_id,expires_at`,
    [
      t,
      k.id,
      p.subject,
      input.approver,
      JSON.stringify(input.scope),
      input.expires_at,
    ],
  );
  await c.query(
    "update pos.support_request set access_grant_id=$2,session_ref=$3 where id=$1",
    [q.id, g.grant_id, p.sid],
  );
  await index(c, t, g.grant_id);
  await trace(c, t, g.grant_id, "support.opened", input.scope.join(","));
  return {
    result: g,
    action: q.emergency ? "support.emergency" : "support.granted",
    name: k.ticket_no,
    aggregate: g.grant_id,
    detail: {
      operator: q.operator_name,
      second: q.second_name,
      scope: input.scope,
      expires_at: g.expires_at,
      reason: q.reason,
    },
  };
}
async function file(
  c: PoolClient,
  t: string,
  p: Identity,
  data: unknown,
): Promise<Work | AccessError> {
  const input = parse(makeFile, data);
  const no = await use(
    c,
    t,
    p,
    input.grant_id,
    input.view,
    "file:" + input.view,
  );
  if (no) return no;
  const {
    rows: [f],
  } = await c.query(
    "insert into pos.support_file(tenant_id,access_grant_id,kind,state) values($1,$2,$3,'queued') returning id file_id,state",
    [t, input.grant_id, input.view],
  );
  await index(c, t, f.file_id);
  await trace(c, t, input.grant_id, "file.requested", input.view);
  return { result: f, action: "", name: "", aggregate: f.file_id };
}
export async function platform(
  p: Identity,
  path: string,
  data: unknown,
  requestKey: string | undefined,
  correlation: string,
  reading: boolean,
): Promise<Record<string, unknown>> {
  if (reading) {
    const shown = path.match(viewPath),
      stored = path.match(filePath);
    if (shown) return read(p, target(shown[1]), shown[2]);
    if (stored) return download(p, target(stored[1]));
    return overview(p);
  }
  const seconding = path.match(secondPath),
    closing = path.match(closePath),
    revoking = path.match(revokeGrantPath);
  // Nobody else learns whether an ID or a form is right.
  if (!(await isOperator(p.subject))) throw new AccessError(403, "FORBIDDEN");
  const id =
    (seconding ?? closing ?? revoking)?.[1] ??
    (path === FILES
      ? parse(makeFile, data).grant_id
      : parse(path === GRANTS ? grantSupport : requestAccess, data).ticket_id);
  return saved(
    within(p, id, async (c, t, name) => {
      const key = parse(z.uuid(), requestKey),
        hash = createHash("sha256")
          .update(JSON.stringify([path, p.sid, data]))
          .digest("hex");
      const {
        rows: [prior],
      } = await c.query("select * from pos.operation where id=$1", [key]);
      if (prior) {
        if (prior.input_digest !== hash || prior.actor_ref !== p.subject)
          throw new AccessError(409, "OP_CONFLICT");
        return prior.result;
      }
      const w = seconding
        ? await second(c, p, name, id, data)
        : closing
          ? await close(c, t, await ticket(c, id), data, name)
          : revoking
            ? await revoke(c, t, id, data, name, () => true)
            : path === FILES
              ? await file(c, t, p, data)
              : path === GRANTS
                ? await grant(c, t, p, data)
                : await ask(c, t, p, name, data);
      if (w instanceof AccessError) return w;
      await c.query(
        `insert into pos.operation(tenant_id,id,actor_ref,action,input_digest,status,result,completed_at)
 values($1,$2,$3,$4,$5,'committed',$6,now())`,
        [t, key, p.subject, path, hash, w.result],
      );
      // Files have their own trail. They change nothing in the business.
      if (w.action)
        await audit(c, {
          tenant: t,
          operation: key,
          actor: p.subject,
          actorName: name + " (Rekavell)",
          targetName: w.name,
          action: w.action,
          aggregate: w.aggregate,
          before: w.before,
          after: w.after,
          detail: w.detail,
          correlation,
        });
      if (path === GRANTS)
        await c.query(
          `insert into pos.outbox(tenant_id,operation_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts)
 values($1,$2,now(),$3,$4,'access_grant',1,'support.granted',1,$5,'ready',now(),0)`,
          [t, key, correlation, w.aggregate, w.result],
        );
      return w.result;
    }),
  );
}
