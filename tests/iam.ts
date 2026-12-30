import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { io } from "socket.io-client";
import { Client } from "pg";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import { auth, start } from "../apps/api/server";
import { publish } from "../apps/worker/iam-export";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { inbox } from "./inbox";
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const sink = await inbox(),
  app = await start(0),
  url = await app.getUrl(),
  origin = process.env.APP_ORIGIN!;
async function account(name: string) {
  const body = { name, email: uuid() + "@example.org", password: uuid() };
  const { user } = await auth.api.signUpEmail({ body });
  const link = await sink.next();
  assert.equal(
    (await fetch(link.replace(origin, url), { redirect: "manual" })).status,
    303,
  );
  async function login() {
    const r = await fetch(url + "/api/auth/sign-in/email", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, 200);
    const cookie = r.headers.get("set-cookie")!.split(";")[0];
    const csrf = (
      await fetch(url + "/api/v1/session", { headers: { cookie } })
    ).headers.get("x-csrf-token")!;
    const {
      rows: [s],
    } = await admin.query(
      'select id from public.session where "userId"=$1 order by "createdAt" desc limit 1',
      [user.id],
    );
    async function api(
      path: string,
      data?: unknown,
      key = uuid(),
      expected = 200,
    ) {
      const res = await fetch(url + "/api/v1" + path, {
        method: data === undefined ? "GET" : "POST",
        headers: {
          origin,
          cookie,
          "Content-Type": "application/json",
          "X-CSRF-Token": csrf,
          "Idempotency-Key": key,
        },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      assert.equal(res.status, expected, path + " " + result.code);
      assert.match(res.headers.get("cache-control")!, /no-store/);
      return result;
    }
    async function elevate() {
      const { uri } = await api("/iam/mfa/enroll", { password: body.password });
      const otp = createOTP(
        base32.decode(new URL(uri).searchParams.get("secret")!),
      );
      if (Date.now() % 30000 > 29000) await wait(1100);
      const code = await otp.totp();
      const { recovery } = await api("/iam/mfa/verify", { code });
      assert.equal(recovery.length, 32);
      const other = await login();
      await other.api("/iam/mfa/verify", { code: recovery });
      await other.api("/iam/mfa/verify", { code: recovery }, uuid(), 403);
      await api("/iam/mfa/verify", { code }, uuid(), 403);
      await api("/iam/mfa/enroll", { password: body.password }, uuid(), 409);
    }
    return {
      cookie,
      api,
      elevate,
      sid: s.id,
      login,
      id: user.id,
      email: body.email,
    };
  }
  return login();
}
type Account = Awaited<ReturnType<typeof account>>;
type Scope = { membership_id: string; outlet_id: string };
async function select(a: Account, scope: Scope) {
  return a.api("/session/scope", {
    membership_id: scope.membership_id,
    outlet_id: scope.outlet_id,
  });
}
async function business(a: Account, name: string) {
  const biz = await a.api(
    "/tenants",
    { name, profiles: ["retail"], timezone: "Asia/Jakarta", locale: "id-ID" },
    uuid(),
    201,
  );
  await select(a, biz);
  await a.api("/iam/team", undefined, uuid(), 403);
  await a.elevate();
  await a.api("/iam/team");
  const {
    rows: [product],
  } = await admin.query(
    "insert into pos.product(tenant_id,code,name,kind) values($1,'001',$2,'retail') returning id",
    [biz.tenant_id, name],
  );
  await admin.query(
    "insert into pos.variant(tenant_id,product_id,sku,name,base_unit,tracking,offline_allowed) values($1,$2,'001',$3,'pcs','none',false)",
    [biz.tenant_id, product.id, name],
  );
  return biz;
}
async function job(a: Account, t: string, s: Scope) {
  const session = await a.api("/session");
  const {
    rows: [j],
  } = await admin.query(
    `insert into pos.report_job(tenant_id,requested_by_id,outlet_id,report_key,filters,as_of,watermark,state)
 values($1,$2,$3,'iam-catalog','{}',now(),$4,'queued') returning id`,
    [
      t,
      s.membership_id,
      s.outlet_id,
      { session: a.sid, subject: a.id, authz_version: session.authz_version },
    ],
  );
  return j.id as string;
}
async function socketFor(a: Account) {
  const socket = io(url, {
    extraHeaders: { cookie: a.cookie, origin },
    transports: ["websocket"],
    reconnection: false,
    timeout: 3000,
  });
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  return socket;
}
try {
  const a = await account("Andi"),
    b = await account("Beni"),
    clerk = await account("Citra");
  const A = await business(a, "Toko A"),
    B = await business(b, "Toko B");
  const t = A.tenant_id;
  const rolePath = (id: string) => "/memberships/" + id + "/roles";
  const assign = (role: string[], version = "1") => ({
    roles: role,
    outlets: [A.outlet_id],
    expected_version: version,
  });
  const conflict = await a.api(
    rolePath(A.membership_id),
    assign([]),
    uuid(),
    409,
  );
  assert.equal(conflict.code, "LAST_OWNER");
  await a.api("/iam/pin", { pin: "000000" }, uuid(), 403);
  await b.api(rolePath(A.membership_id), assign([]), uuid(), 403);
  const inv = { role: "manager", outlet_id: A.outlet_id, email: clerk.email };
  await a.api("/invitations", { ...inv, outlet_id: B.outlet_id }, uuid(), 403);
  await a.api("/invitations", { ...inv, role: "owner" }, uuid(), 422);
  const k = uuid();
  const initial = await a.api("/invitations", inv, k, 201);
  assert.deepEqual(await a.api("/invitations", inv, k, 201), initial);
  await a.api("/invitations", { ...inv, role: "cashier" }, k, 409);
  const expired = { token: await sink.next() };
  await admin.query(
    "update pos.staff_invitation set expires_at=now()-interval '1 minute' where id=$1",
    [initial.invitation_id],
  );
  await clerk.api("/invitations/accept", expired, uuid(), 403);
  const invited = await a.api("/invitations", inv, uuid(), 201);
  const code = { token: await sink.next() };
  await b.api("/invitations/accept", code, uuid(), 403);
  const once = uuid();
  const [staff, copy] = await Promise.all(
    [1, 2].map(() => clerk.api("/invitations/accept", code, once)),
  );
  assert.deepEqual(staff, copy);
  await clerk.api("/invitations/accept", code, uuid(), 403);
  const cscope = { membership_id: staff.membership_id, outlet_id: A.outlet_id };
  const selected = await select(clerk, cscope);
  const session = await clerk.api("/session");
  assert(session.permissions.includes("report.download"));
  await clerk.api("/iam/team", undefined, uuid(), 403);
  await clerk.api(
    rolePath(staff.membership_id),
    assign(["owner"]),
    uuid(),
    403,
  );
  console.log(
    "PASS IAM MFA enrollment, one-time proof and recovery, PIN denied, last owner, issuer checks, expired invite, wrong email, deduplication and replay",
  );
  const resource = "/iam/files/";
  const file = await publish(t, await job(clerk, t, cscope));
  assert(file);
  assert.deepEqual((await clerk.api(resource + file)).content, [
    { sku: "001", name: "Toko A" },
  ]);
  await b.api(resource + file, undefined, uuid(), 403);
  const other = await publish(B.tenant_id, await job(b, B.tenant_id, B));
  assert.deepEqual((await b.api(resource + other)).content, [
    { sku: "001", name: "Toko B" },
  ]);
  const foreign = await a.api(
    "/invitations",
    { ...inv, email: b.email, role: "cashier" },
    uuid(),
    201,
  );
  assert(foreign.invitation_id);
  const second = await b.api("/invitations/accept", {
    token: await sink.next(),
  });
  await select(b, {
    membership_id: second.membership_id,
    outlet_id: A.outlet_id,
  });
  assert.deepEqual((await b.api("/session")).permissions, ["checkout.use"]);
  await b.api(resource + file, undefined, uuid(), 403);
  assert.equal((await b.api("/session")).onboarding, null);
  await b.api(resource + other, undefined, uuid(), 403);
  await b.api("/iam/team", undefined, uuid(), 403);
  await select(b, B);
  console.log(
    "PASS IAM same SKU, private files, account owner B / cashier A, no cross-tenant or cross-session download",
  );
  const pending = await job(clerk, t, cscope);
  const socket = await socketFor(clerk);
  const updates = await Promise.allSettled(
    [1, 2].map(() => a.api(rolePath(staff.membership_id), assign(["cashier"]))),
  );
  const ok = updates.find((r) => r.status === "fulfilled");
  assert(ok?.status === "fulfilled");
  const stale = updates.find((r) => r.status === "rejected");
  assert(
    stale?.status === "rejected" &&
      stale.reason.actual === 409 &&
      stale.reason.message.includes("VERSION_CONFLICT"),
  );
  const change = ok.value;
  assert.equal(change.authz_version, "2");
  for (let i = 0; i < 40 && socket.connected; i++) await wait(50);
  assert(!socket.connected);
  socket.close();
  assert.equal(await publish(t, pending), null);
  assert.equal(
    (
      await admin.query("select state from pos.report_job where id=$1", [
        pending,
      ])
    ).rows[0].state,
    "expired",
  );
  await clerk.api(resource + file, undefined, uuid(), 403);
  await clerk.api("/session/scope", cscope, uuid(), 403);
  assert.deepEqual((await clerk.api("/session")).permissions, []);
  const c2 = await clerk.login();
  await select(c2, cscope);
  assert.deepEqual((await c2.api("/session")).permissions, ["checkout.use"]);
  const team = await a.api("/iam/team");
  const handle = team.sessions.find(
    (s: { membership_id: string }) => s.membership_id === staff.membership_id,
  );
  assert(handle && !JSON.stringify(team).includes(c2.sid));
  const path = "/sessions/" + handle.id + "/revoke";
  const reason = { reason: "Pergantian staf" };
  await b.api(path, reason, uuid(), 403);
  const rk = uuid(),
    revoked = await a.api(path, reason, rk);
  assert.deepEqual(await a.api(path, reason, rk), revoked);
  assert.deepEqual((await c2.api("/session")).choices, []);
  await c2.api("/session/scope", cscope, uuid(), 403);
  const {
    rows: [audit],
  } = await admin.query(
    "select redacted from pos.audit_event where operation_id=$1",
    [rk],
  );
  assert.equal(audit.redacted.target_name, "Citra");
  assert.equal(audit.redacted.reason, reason.reason);
  assert.equal(
    (
      await admin.query(
        "select 1 from pos.outbox where aggregate_id=$1 and event_type='membership.changed'",
        [staff.membership_id],
      )
    ).rowCount,
    2,
  );
  console.log(
    "PASS IAM concurrent writes, stale version, socket disconnect, queued job cancelled, existing grant denied, session revoked, audit name + reason, outbox",
  );
  const promote = await a.api(
    rolePath(staff.membership_id),
    assign(["owner"], "2"),
  );
  assert.equal(promote.authz_version, "3");
  const c3 = await clerk.login();
  await select(c3, cscope);
  await c3.api("/iam/team", undefined, uuid(), 403);
  await c3.elevate();
  const race = await Promise.allSettled([
    a.api(rolePath(A.membership_id), assign(["cashier"])),
    c3.api(rolePath(staff.membership_id), assign(["cashier"], "3")),
  ]);
  assert.equal(race.filter((r) => r.status === "fulfilled").length, 1);
  const err = race.find((r) => r.status === "rejected");
  assert(
    err?.status === "rejected" && err.reason.message.includes("LAST_OWNER"),
  );
  assert.equal(
    (
      await admin.query(
        "select 1 from pos.role_assignment where tenant_id=$1 and revoked_at is null and role_code='owner'",
        [t],
      )
    ).rowCount,
    1,
  );
  console.log(
    "PASS IAM two simultaneous self-demotions retain one active owner",
  );
  const {
    rows: [branch],
  } = await admin.query(
    "insert into pos.outlet(tenant_id,code,name,timezone,cutoff) values($1,'DUA','Cabang Dua','Asia/Jakarta','00:00') returning id",
    [B.tenant_id],
  );
  const d = await account("Dewi");
  await b.api(
    "/invitations",
    { email: d.email, role: "cashier", outlet_id: B.outlet_id },
    uuid(),
    201,
  );
  const dewi = await d.api("/invitations/accept", { token: await sink.next() });
  const setRole = {
    roles: ["manager"],
    outlets: [branch.id],
    expected_version: "1",
  };
  await b.api(
    rolePath(dewi.membership_id),
    { ...setRole, outlets: [A.outlet_id] },
    uuid(),
    403,
  );
  await b.api(
    rolePath(dewi.membership_id),
    { ...setRole, roles: ["platform"] },
    uuid(),
    422,
  );
  const op = uuid();
  const applied = await b.api(rolePath(dewi.membership_id), setRole, op);
  assert.deepEqual(
    applied,
    await b.api(rolePath(dewi.membership_id), setRole, op),
  );
  const fresh = await d.login();
  await select(fresh, {
    membership_id: dewi.membership_id,
    outlet_id: B.outlet_id,
  });
  assert.deepEqual((await fresh.api("/session")).permissions, ["checkout.use"]);
  await select(fresh, {
    membership_id: dewi.membership_id,
    outlet_id: branch.id,
  });
  assert((await fresh.api("/session")).permissions.includes("report.download"));
  await fresh.api("/iam/team", undefined, uuid(), 403);
  await admin.query(
    "update public.pos_stepup set expires_at=now()-interval '1 minute' where session_id=$1",
    [b.sid],
  );
  await b.api("/iam/team", undefined, uuid(), 403);
  await b.api(rolePath(dewi.membership_id), setRole, op, 403);
  const testpass = uuid();
  for (let n = 0; n < 5; n++)
    await fresh.api("/iam/mfa/enroll", { password: testpass }, uuid(), 403);
  await fresh.api("/iam/mfa/enroll", { password: testpass }, uuid(), 429);
  console.log(
    "PASS IAM independent outlet permissions, wrong outlet and platform role denied, step-up expiry blocks replay, MFA attempt limit",
  );
  writeFileSync(
    process.env.CONTRACT_SAMPLE!,
    JSON.stringify({
      InviteStaffInput: inv,
      InviteStaffResult: invited,
      ChangeRolesInput: assign(["cashier"]),
      ChangeRolesResult: change,
      RevokeSessionInput: reason,
      RevokeSessionResult: revoked,
      GetSessionResult: session,
      SelectScopeResult: selected,
      Error: conflict,
    }),
  );
} finally {
  sink.close();
  await app.close();
  await db.end();
  await admin.end();
}
