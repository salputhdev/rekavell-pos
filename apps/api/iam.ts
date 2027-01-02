import { createHash, randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { db, scoped } from "../../packages/db";
import {
  acceptance,
  invitations,
  roles,
  revoke,
  permissions,
} from "../../packages/domain/iam";
import {
  activateOutlet,
  archiveOutlet,
  createOutlet,
  listOutlets,
} from "../../packages/domain/outlet";
import { activate, addOutlet, archive, list, manage } from "./outlet";
import { audit } from "../../packages/db/audit";
import { follow, readAudit, resend } from "../../packages/domain/audit";
import { again, followed, history, inboxOf } from "./audit";
import { measure } from "../../packages/db/plan";
import {
  changePlan,
  orderPlan,
  payInvoice,
  planNext,
} from "../../packages/domain/billing";
import {
  advance,
  change as changeTo,
  getPlan,
  invoice,
  next,
  order,
  overview,
  system,
} from "./billing";
import { archived, checked } from "./scope";
import { type Identity, identify, elevated, factor } from "./factor";
import { AccessError, parse, target } from "./organization";
import {
  REGISTERS,
  WRITER,
  registers,
  seal,
  seen,
  takeOver,
  terminal,
  terminalPath,
  type Client,
  type Here,
} from "./terminal";
import { PIN, choose } from "./pin";
import { PLATFORM, placeOf, platform, platformPath } from "./platform";
import {
  TICKETS,
  help,
  revokeGrantPath,
  supportPath,
  tickets,
} from "./support";
import { sendInvite } from "./mail";

const rolePath = /^\/memberships\/([^/]+)\/roles$/;
const revokePath = /^\/sessions\/([^/]+)\/revoke$/;
const filePath = /^\/iam\/files\/([^/]+)$/;
const activatePath = /^\/iam\/outlets\/([^/]+)\/activate$/;
const archivePath = /^\/outlets\/([^/]+)\/archive$/;
const followPath = /^\/iam\/alerts\/([^/]+)\/follow$/;
const resendPath = /^\/iam\/deliveries\/([^/]+)\/resend$/;
const planPath = /^\/subscriptions\/([^/]+)$/;
const changePath = /^\/subscriptions\/([^/]+)\/change$/;
const PLAN = "/iam/subscription";
export const PAY_PATH = PLAN + "/pay";
export function iamPath(path: string, method: string) {
  if (
    terminalPath(path, method) ||
    supportPath(path, method) ||
    platformPath(path, method)
  )
    return true;
  return method === "GET"
    ? [
        "/iam/team",
        "/iam/outlets",
        "/outlets",
        "/audit-events",
        "/iam/alerts",
        PLAN,
      ].includes(path) ||
        filePath.test(path) ||
        planPath.test(path)
    : [
        "/invitations",
        "/invitations/accept",
        "/iam/mfa/enroll",
        "/iam/mfa/verify",
        PIN,
        "/outlets",
        PLAN + "/invoices",
        PLAN + "/next",
        PAY_PATH,
      ].includes(path) ||
        changePath.test(path) ||
        followPath.test(path) ||
        resendPath.test(path) ||
        activatePath.test(path) ||
        archivePath.test(path) ||
        rolePath.test(path) ||
        revokePath.test(path);
}
export const supportMade = (path: string) =>
  [
    TICKETS,
    "/support-grants",
    PLATFORM + "/requests",
    PLATFORM + "/files",
  ].includes(path);
function requireAccess(value: unknown, code = "SCOPE_DENIED"): asserts value {
  if (!value) throw new AccessError(403, code);
}
function digest(s: string) {
  return createHash("sha256").update(s).digest("hex");
}
async function active(p: Identity, c: PoolClient | typeof db) {
  return (
    await c.query(
      "select * from public.pos_scope where session_id=$1 order by seq desc limit 1",
      [p.sid],
    )
  ).rows[0];
}
async function member(c: PoolClient, id: string) {
  const {
    rows: [m],
  } = await c.query(
    "select * from pos.membership where id=$1 and state='active' for update",
    [id],
  );
  requireAccess(m);
  return m;
}
async function owner(c: PoolClient, id: string) {
  return !!(
    await c.query(
      "select 1 from pos.role_assignment where membership_id=$1 and role_code='owner' and outlet_id is null and revoked_at is null and permissions ? 'iam.manage'",
      [id],
    )
  ).rowCount;
}
async function stillOwner(
  c: PoolClient,
  p: Identity,
  scope: { membership_id: string; authz_version: string },
) {
  const { rowCount } = await c.query(
    `select 1 from pos.membership m where id=$1 and subject_id=$2 and state='active' and authz_version=$3
 and not exists(select 1 from pos.session_revocation where membership_id=m.id and session_ref=$4) for share`,
    [scope.membership_id, p.subject, scope.authz_version, p.sid],
  );
  return (
    !!rowCount &&
    (await owner(c, scope.membership_id)) &&
    (await elevated(c, p))
  );
}
async function outlet(c: PoolClient, id: string) {
  requireAccess(
    (
      await c.query(
        "select 1 from pos.outlet where id=$1 and archived_at is null for share",
        [id],
      )
    ).rowCount,
  );
}
async function grant(
  c: PoolClient,
  t: string,
  id: string,
  o: string | null,
  role: keyof typeof permissions,
) {
  await c.query(
    "insert into pos.role_assignment(tenant_id,membership_id,outlet_id,role_code,permissions) values($1,$2,$3,$4,$5)",
    [t, id, o, role, JSON.stringify(permissions[role])],
  );
}
async function cancelReports(c: PoolClient, id: string, sid?: string) {
  // Cancel only jobs issued by that session on single-session revocation.
  await c.query(
    `update pos.file_grant g set revoked_at=now() from pos.report_job j
 where j.id=g.report_job_id and g.membership_id=$1 and g.revoked_at is null
 and ($2::text is null or j.watermark->>'session'=$2)`,
    [id, sid ?? null],
  );
  await c.query(
    `update pos.report_job set state='expired',file_key=null where requested_by_id=$1
 and state in ('queued','running','ready') and ($2::text is null or watermark->>'session'=$2)`,
    [id, sid ?? null],
  );
}
async function team(c: PoolClient) {
  const members = (
    await c.query(`select m.id,m.display_name,m.version::text,m.authz_version::text,
 coalesce(jsonb_agg(jsonb_build_object('role',r.role_code,'outlet_id',r.outlet_id)) filter(where r.id is not null),'[]') as roles
 from pos.membership m left join pos.role_assignment r on r.membership_id=m.id and r.revoked_at is null
 where m.state='active' group by m.tenant_id,m.id order by m.created_at`)
  ).rows;
  const sessions = (
    await c.query(`select h.id,h.membership_id from pos.active_handle h join public.session s on s.id=h.session_ref
 where s."expiresAt">now() and not exists(select 1 from pos.session_revocation x where x.session_ref=h.session_ref)`)
  ).rows;
  return { members, sessions };
}
async function change(c: PoolClient, t: string, target: string, data: unknown) {
  const input = parse(roles, data);
  const m = await member(c, target);
  if (m.version !== input.expected_version)
    throw new AccessError(409, "VERSION_STALE");
  const wasOwner = await owner(c, target),
    isOwner = input.roles.includes("owner");
  const outlets = (
    await c.query(
      "select id from pos.outlet where archived_at is null order by id for share",
    )
  ).rows.map((r) => r.id);
  requireAccess(input.outlets.every((id) => outlets.includes(id)));
  if (wasOwner && !isOwner) {
    const remaining = await c.query(
      `select 1 from pos.role_assignment r join pos.membership m on r.membership_id=m.id
 where m.id<>$1 and m.state='active' and r.role_code='owner' and r.outlet_id is null and r.revoked_at is null and r.permissions ? 'iam.manage' for share of m,r`,
      [target],
    );
    if (!remaining.rowCount) throw new AccessError(409, "LAST_OWNER");
  }
  // Owner is always tenant-wide. Explicitly replacing that role requires the complete list.
  if (wasOwner || isOwner)
    requireAccess(input.outlets.length === outlets.length);
  const {
    rows: [old],
  } = await c.query(
    `select coalesce(array_agg(distinct role_code order by role_code),'{}') roles from pos.role_assignment
 where membership_id=$1 and revoked_at is null and (outlet_id is null or outlet_id=any($2::uuid[]))`,
    [target, input.outlets],
  );
  await c.query(
    `update pos.role_assignment set revoked_at=now() where membership_id=$1 and revoked_at is null and ($3 or outlet_id=any($2::uuid[]))`,
    [target, input.outlets, wasOwner || isOwner],
  );
  if (isOwner) await grant(c, t, target, null, "owner");
  else
    for (const id of input.outlets)
      for (const role of input.roles) await grant(c, t, target, id, role);
  const {
    rows: [result],
  } = await c.query(
    "update pos.membership set authz_version=authz_version+1 where id=$1 returning id membership_id,version::text,authz_version::text",
    [target],
  );
  await c.query(
    `insert into pos.session_revocation(tenant_id,membership_id,session_ref,authz_version,reason)
 select $1,$2,id,$3,'ROLE_CHANGED' from public.session where "userId"=$4 and "expiresAt">now() on conflict do nothing`,
    [t, target, result.authz_version, m.subject_id],
  );
  await c.query(
    "update pos.staff_invitation set cancelled_at=now() where issuer_id=$1 and consumed_at is null and cancelled_at is null",
    [target],
  );
  await cancelReports(c, target);
  return {
    result,
    name: m.display_name,
    // Several outlets have no single place, so only owners are warned.
    outlet: input.outlets.length === 1 ? input.outlets[0] : null,
    before: { roles: old.roles },
    after: { roles: input.roles },
    detail: { roles: input.roles, outlets: input.outlets },
  };
}
async function accept(
  c: PoolClient,
  t: string,
  token: string,
  p: Identity,
  user: { email: string; name: string },
) {
  const {
    rows: [i],
  } = await c.query(
    `select * from pos.staff_invitation where digest=$1 and email=$2 and consumed_at is null
 and cancelled_at is null and expires_at>clock_timestamp() for update`,
    [digest(token), user.email.toLowerCase()],
  );
  requireAccess(i, "INVITATION_INVALID");
  const issuer = await member(c, i.issuer_id);
  requireAccess(
    issuer.authz_version === i.issuer_version && (await owner(c, i.issuer_id)),
  );
  await outlet(c, i.outlet_id);
  const {
    rows: [m],
  } = await c.query(
    `insert into pos.membership(tenant_id,subject_id,display_name,authz_version,state)
 values($1,$2,$3,1,'active') on conflict do nothing returning id membership_id,authz_version::text,version::text`,
    [t, p.subject, user.name],
  );
  if (!m) throw new AccessError(409, "ALREADY_MEMBER");
  await grant(c, t, m.membership_id, i.outlet_id, i.role_code);
  await c.query(
    "insert into public.pos_staff_index(subject_id,tenant_id) values($1,$2)",
    [p.subject, t],
  );
  await c.query(
    "update pos.staff_invitation set consumed_at=now() where id=$1",
    [i.id],
  );
  return {
    result: m,
    name: user.name,
    outlet: i.outlet_id,
    detail: { role: i.role_code },
  };
}
async function download(
  c: PoolClient,
  id: string,
  access: {
    membership_id: string;
    outlet_id: string;
    authz_version: string;
    permissions: string[];
  },
  p: Identity,
) {
  requireAccess(access.permissions.includes("report.download"));
  const {
    rows: [file],
  } = await c.query(
    `select j.id,b.content from pos.file_grant g join pos.report_job j on j.id=g.report_job_id
 join pos.iam_file b on b.job_id=j.id and b.tenant_id=j.tenant_id
 where g.id=$1 and g.membership_id=$2 and j.requested_by_id=$2 and j.outlet_id=$3
 and g.revoked_at is null and g.expires_at>clock_timestamp() and j.state='ready' and j.file_key is not null
 and j.watermark->>'authz_version'=$4 and j.watermark->>'session'=$5 for share of g,j`,
    [id, access.membership_id, access.outlet_id, access.authz_version, p.sid],
  );
  requireAccess(file);
  return file;
}
export async function iam(
  p: Identity,
  path: string,
  data: unknown,
  requestKey: string | undefined,
  correlation: string,
  read = false,
  client: Client = {},
) {
  if (path === PIN) return choose(p, data, correlation, client.cookie);
  if (path.startsWith("/iam/mfa/")) return factor(p, path, data);
  const shared = path.match(revokeGrantPath);
  if (
    platformPath(path, read ? "GET" : "POST") ||
    // The business that gave the access uses its own rights to end it.
    (shared && (await active(p, db))?.tenant_id !== (await placeOf(shared[1])))
  )
    return platform(p, path, data, requestKey, correlation, read);
  const token =
    path === "/invitations/accept" ? parse(acceptance, data).token : null;
  const initial = token ? null : await active(p, db);
  const t = token ? parse(z.uuid(), token.split(".")[0]) : initial?.tenant_id;
  requireAccess(t);
  const draft = path.match(activatePath),
    closing = path.match(archivePath),
    closingAlert = path.match(followPath),
    resending = path.match(resendPath);
  let alertsOpen: Awaited<ReturnType<typeof inboxOf>> = { items: [] };
  const outletWork = path === "/outlets" || draft || closing;
  const changing = path.match(changePath),
    reading = path.match(planPath);
  const planWork = path.startsWith(PLAN) || changing || reading;
  const deviceWork = terminalPath(path, read ? "GET" : "POST");
  const supportWork = supportPath(path, read ? "GET" : "POST");
  const done = await scoped(t, async (c) => {
    const user = await identify(c, p);
    // Every IAM writer uses the same lock, including competing last-owner changes.
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [t]);
    requireAccess(
      (
        await c.query(
          "select 1 from pos.tenant where state in ('active','trial') for share",
        )
      ).rowCount,
    );
    // Time may already have ended a period or started a planned change.
    if (planWork || outletWork || deviceWork || path === "/iam/outlets")
      await advance(c, system(t, correlation));
    let actorName = user.name,
      o: string | null = null,
      from: Here | null = null,
      helped: Parameters<typeof help>[1] | undefined;
    const attempt = () => {
      // An outlet retry may come from a new login or another selected outlet.
      const origin = outletWork || planWork ? [] : [p.sid, o];
      return {
        k: parse(z.uuid(), requestKey),
        hash: digest(JSON.stringify([path, ...origin, data])),
      };
    };
    const desk = () => ({
      tenant: t,
      outlet: o!,
      member: initial!.membership_id,
      sid: p.sid,
      client,
    });
    const replay = async () => {
      const { k, hash } = attempt();
      const {
        rows: [prior],
      } = await c.query("select * from pos.operation where id=$1", [k]);
      if (
        prior &&
        (prior.input_digest !== hash ||
          prior.actor_ref !== p.subject ||
          prior.action !== path ||
          prior.status !== "committed")
      )
        throw new AccessError(409, "OP_CONFLICT");
      return prior;
    };
    if (!token) {
      const latest = await active(p, c);
      requireAccess(latest?.seq === initial.seq);
      const all = await checked(c, p, t);
      const access = all.find(
        (a) =>
          a.membership_id === latest.membership_id &&
          a.outlet_id === latest.outlet_id &&
          a.authz_version === latest.authz_version,
      );
      // Archiving the selected outlet ends this scope, so its retry has none.
      if (!access && closing && (await stillOwner(c, p, latest))) {
        const prior = await replay();
        if (prior) return prior.result;
      }
      requireAccess(access);
      const m = await member(c, access.membership_id);
      actorName = m.display_name;
      o = access.outlet_id;
      from = await seen(c, t, client.cookie, m.id, p.sid);
      const file = path.match(filePath);
      if (file) return download(c, parse(z.uuid(), file[1]), access, p);
      if (read && path === "/outlets")
        return list(
          c,
          [m.id, access.authz_version].join(),
          all.filter((a) => a.membership_id === m.id).map((a) => a.outlet_id),
          parse(listOutlets, data),
        );
      const chief = await owner(c, m.id);
      if (path === "/iam/alerts" || closingAlert) {
        // Managers follow up at their own outlets, owners everywhere.
        requireAccess(
          chief
            ? access.permissions.includes("iam.manage")
            : access.permissions.includes("document.read"),
          chief ? "MFA_REQUIRED" : "SCOPE_DENIED",
        );
        alertsOpen = await inboxOf(
          c,
          m.id,
          all
            .filter(
              (a) =>
                a.membership_id === m.id &&
                a.permissions.includes("document.read"),
            )
            .map((a) => a.outlet_id),
          chief,
        );
        if (read)
          return {
            ...alertsOpen,
            membership_id: access.membership_id,
            outlet_id: access.outlet_id,
          };
      } else if (supportWork) {
        // A manager can ask for help and sees only what they asked for.
        requireAccess(
          access.permissions.includes(chief ? "iam.manage" : "document.read"),
          chief ? "MFA_REQUIRED" : "SCOPE_DENIED",
        );
        if (read)
          return {
            owner: chief,
            tickets: await tickets(c, chief ? {} : { member: m.id }),
            membership_id: access.membership_id,
            outlet_id: access.outlet_id,
          };
        helped = {
          tenant: t,
          member: m.id,
          version: access.authz_version,
          name: m.display_name,
          chief,
        };
      } else if (deviceWork) {
        const manager = access.permissions.includes("register.manage");
        const shared = path === REGISTERS || path === WRITER;
        requireAccess(
          manager || (shared && access.permissions.includes("checkout.use")),
          chief ? "MFA_REQUIRED" : "SCOPE_DENIED",
        );
        if (read)
          return {
            ...(await registers(c, desk(), from, manager)),
            membership_id: access.membership_id,
            outlet_id: access.outlet_id,
          };
        // Repeating it changes nothing, so it needs no operation or history.
        if (path === WRITER)
          return takeOver(c, t, access.outlet_id, client, data);
      } else {
        requireAccess(chief);
        requireAccess(await elevated(c, p), "MFA_REQUIRED");
        requireAccess(access.permissions.includes("iam.manage"));
      }
      if (path === "/audit-events")
        return history(
          c,
          {
            tenant: t,
            subject: p.subject,
            sid: p.sid,
            member: m.id,
            name: actorName,
            outlet: access.outlet_id,
            correlation,
          },
          parse(readAudit, data),
        );
      if (read && reading) return getPlan(c, target(reading[1]));
      if (read && path === PLAN)
        return {
          ...(await overview(c)),
          membership_id: access.membership_id,
          outlet_id: access.outlet_id,
        };
      if (path === "/iam/team" || path === "/iam/outlets")
        return {
          ...(path === "/iam/team" ? await team(c) : await manage(c)),
          membership_id: access.membership_id,
          outlet_id: access.outlet_id,
        };
    }
    const { k, hash } = attempt();
    const prior = await replay();
    if (prior) return prior.result;
    const role = path.match(rolePath),
      session = path.match(revokePath);
    let result: Record<string, unknown>,
      action: string,
      targetName: string,
      place: string | null | undefined,
      before: Record<string, unknown> | undefined,
      after: Record<string, unknown> | undefined,
      aggregate: string | undefined,
      detail: Record<string, unknown> = {};
    if (token) {
      const a = await accept(c, t, token, p, user);
      result = a.result;
      targetName = a.name;
      o = a.outlet;
      action = "membership.changed";
      detail = a.detail;
      before = { roles: [] };
      after = { roles: [a.detail.role] };
    } else if (closingAlert) {
      const input = parse(follow, data);
      const id = target(closingAlert[1]);
      const a = await followed(c, id, alertsOpen);
      result = { audit_id: id };
      action = "alert.followed";
      targetName = a.target_name ?? "";
      aggregate = a.aggregate_id;
      place = a.outlet_id;
      detail = { alert: a.action, through: id, note: input.note };
    } else if (resending) {
      parse(resend, data);
      result = await again(c, target(resending[1]));
      action = "";
      targetName = "";
    } else if (deviceWork) {
      const a = await terminal(c, desk(), path, data);
      result = a.result;
      action = a.action;
      targetName = a.name;
      aggregate = a.aggregate;
      before = a.before;
      after = a.after;
      detail = a.detail ?? {};
      for (const s of a.ended ?? [])
        await cancelReports(c, s.membership_id, s.session_ref);
    } else if (helped) {
      const a = await help(c, helped, path, data);
      result = a.result;
      action = a.action;
      targetName = a.name;
      aggregate = a.aggregate;
      before = a.before;
      after = a.after;
      place = null;
      detail = a.detail ?? {};
    } else if (planWork) {
      // These write their own history, the same way the worker does.
      const who = { tenant: t, actor: p.subject, name: actorName, correlation };
      if (changing)
        result = await changeTo(
          c,
          who,
          target(changing[1]),
          parse(changePlan, data),
        );
      else if (path === PLAN + "/next")
        result = await next(c, who, parse(planNext, data));
      else if (path === PAY_PATH) {
        const i = await invoice(c, parse(payInvoice, data).invoice_ref);
        if (!["open", "overdue"].includes(i.state))
          throw new AccessError(
            409,
            i.state === "paid" ? "INVOICE_USED" : "INVOICE_VOID",
          );
        result = { reference: t + "." + i.invoice_no, amount: i.amount };
      } else result = await order(c, who, parse(orderPlan, data));
      action = "";
      targetName = "";
    } else if (path === "/outlets") {
      const input = parse(createOutlet, data);
      const a = await addOutlet(c, t, input);
      result = a;
      o = a.outlet_id;
      action = "outlet.created";
      targetName = input.name;
      detail = { location_id: a.location_id, timezone: input.timezone };
    } else if (draft) {
      const input = parse(activateOutlet, data);
      o = target(draft[1]);
      const a = await activate(c, t, o, input);
      result = a.result;
      action = "outlet.activated";
      targetName = a.name;
      before = { status: "draft", cutoff: a.before };
      after = { status: "active", cutoff: input.cutoff };
    } else if (closing) {
      const input = parse(archiveOutlet, data);
      o = target(closing[1]);
      const a = await archive(c, o, input);
      result = a.result;
      action = "outlet.archived";
      targetName = a.name;
      before = { status: a.before };
      after = { status: "archived" };
      detail = { reason: input.reason };
    } else if (path === "/invitations") {
      const input = parse(invitations, data);
      await outlet(c, input.outlet_id);
      o = input.outlet_id;
      // Staff cannot enter an archived business, so nobody is invited to it.
      if (await archived(c)) throw new AccessError(409, "PLAN_READONLY");
      if (input.email === user.email.toLowerCase())
        throw new AccessError(409, "ALREADY_MEMBER");
      await c.query(
        "update pos.staff_invitation set cancelled_at=now() where email=$1 and consumed_at is null and cancelled_at is null",
        [input.email],
      );
      const code = t + "." + randomBytes(32).toString("hex");
      const {
        rows: [i],
      } = await c.query(
        `insert into pos.staff_invitation(tenant_id,email,outlet_id,role_code,issuer_id,issuer_version,digest,expires_at)
 values($1,$2,$3,$4,$5,$6,$7,now()+interval '24 hours') returning id invitation_id,expires_at`,
        [
          t,
          input.email,
          o,
          input.role,
          initial.membership_id,
          initial.authz_version,
          digest(code),
        ],
      );
      await sendInvite(input.email, code);
      result = i;
      action = "staff.invited";
      targetName = "";
      aggregate = i.invitation_id;
      detail = {
        invitation_id: i.invitation_id,
        role: input.role,
        email: input.email,
      };
    } else if (role) {
      const a = await change(c, t, parse(z.uuid(), role[1]), data);
      result = a.result;
      action = "membership.changed";
      targetName = a.name;
      detail = a.detail;
      before = a.before;
      after = a.after;
      place = a.outlet;
    } else if (session) {
      const input = parse(revoke, data);
      const {
        rows: [h],
      } = await c.query(
        `select h.* from pos.active_handle h join public.session s on s.id=h.session_ref where h.id=$1 and s."expiresAt">now()`,
        [parse(z.uuid(), session[1])],
      );
      requireAccess(h);
      const m = await member(c, h.membership_id);
      const {
        rows: [r],
      } = await c.query(
        `insert into pos.session_revocation(tenant_id,membership_id,session_ref,authz_version,reason)
 values($1,$2,$3,$4,$5) on conflict do nothing returning created_at revoked_at`,
        [t, m.id, h.session_ref, m.authz_version, input.reason],
      );
      if (!r) throw new AccessError(409, "ALREADY_REVOKED");
      await cancelReports(c, m.id, h.session_ref);
      result = r;
      action = "session.revoked";
      targetName = m.display_name;
      detail = { membership_id: m.id, session_id: h.id, reason: input.reason };
    } else throw new AccessError(404, "NOT_FOUND");
    await c.query(
      `insert into pos.operation(tenant_id,id,actor_ref,outlet_id,action,input_digest,status,result,completed_at)
 values($1,$2,$3,$4,$5,$6,'committed',$7,now())`,
      [t, k, p.subject, o, path, hash, result],
    );
    // A resend only adds a delivery attempt. Its operation row names the actor.
    if (action)
      await audit(c, {
        tenant: t,
        operation: k,
        actor: p.subject,
        actorName,
        targetName,
        outlet: place === undefined ? o : place,
        action,
        aggregate:
          aggregate ??
          (outletWork
            ? o!
            : String(result.membership_id ?? detail.membership_id)),
        before,
        after,
        detail: {
          membership_id: result.membership_id,
          ...(from && { terminal: from.snapshot.register.name }),
          ...detail,
        },
        correlation,
      });
    if (action === "membership.changed")
      await c.query(
        `insert into pos.outbox(tenant_id,operation_id,outlet_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts)
 values($1,$2,$3,now(),$4,$5,'membership',$6,'membership.changed',1,$7,'ready',now(),0)`,
        [
          t,
          k,
          o,
          correlation,
          result.membership_id,
          result.authz_version,
          {
            membership_id: result.membership_id,
            authz_version: result.authz_version,
          },
        ],
      );
    if (action === "outlet.archived")
      await c.query(
        `insert into pos.outbox(tenant_id,operation_id,outlet_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts)
 values($1,$2,$3,now(),$4,$3,'outlet',$5,'outlet.archived',1,$6,'ready',now(),0)`,
        [t, k, o, correlation, result.version, { outlet_id: o }],
      );
    if (action === "register.paired")
      await c.query(
        `insert into pos.outbox(tenant_id,operation_id,outlet_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts)
 values($1,$2,$3,now(),$4,$5,'register',$6,'register.paired',1,$7,'ready',now(),0)`,
        [
          t,
          k,
          o,
          correlation,
          result.register_id,
          result.epoch,
          {
            register_id: result.register_id,
            device_id: result.device_id,
            epoch: result.epoch,
          },
        ],
      );
    if (outletWork) await measure(c, t);
    if (role || session || closing || action === "device.blocked")
      await c.query("select pg_notify('pos_access',$1)", [t]);
    return result;
  });
  return deviceWork ? seal(t, path, done, client) : done;
}
