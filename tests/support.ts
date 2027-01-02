// FR-OPS: help from Rekavell is asked for, agreed to, limited and traceable.
import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { Client } from "pg";
import { start } from "../apps/api/server";
import { bill } from "../apps/worker/billing";
import { deliver, fanOut } from "../apps/worker/notify";
import { support } from "../apps/worker/support";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { ARCHIVE_DAYS } from "../packages/domain/billing";
import { stock } from "./exports";
import { inbox } from "./inbox";
import { ledger } from "./outlet-ledger";
import { people, select, type Account, type Scope } from "./people";
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const sink = await inbox(),
  app = await start(0),
  url = await app.getUrl(),
  account = people(admin, sink, url);
const one = async (sql: string, values: unknown[] = []) =>
  (await admin.query(sql, values)).rows[0];
async function refused(call: Promise<{ code: string }>, code: string) {
  const r = await call;
  assert.equal(r.code, code);
  return r as { code: string; details?: Record<string, unknown> };
}
const DESK = "/iam/support",
  PLATFORM = "/iam/platform",
  GRANTS = "/support-grants";
type Biz = Scope & { tenant_id: string };
async function business(a: Account, name: string) {
  const biz: Biz = await a.api(
    "/tenants",
    { name, profiles: ["retail"], timezone: "Asia/Jakarta", locale: "id-ID" },
    uuid(),
    201,
  );
  await select(a, biz);
  await a.elevate();
  return biz;
}
async function hire(
  boss: Account,
  who: Account,
  role: string,
  outlet_id: string,
) {
  await boss.api(
    "/invitations",
    { email: who.email, role, outlet_id },
    uuid(),
    201,
  );
  const m = await who.api("/invitations/accept", { token: await sink.next() });
  const scope: Scope = { membership_id: m.membership_id, outlet_id };
  await select(who, scope);
  return scope;
}
const enlist = (who: Account) =>
  admin.query("insert into public.pos_operator(subject_id) values($1)", [
    who.id,
  ]);
const read = (who: Account, path: string, code?: string, status = 403) =>
  code
    ? refused(who.api(path, undefined, uuid(), status), code)
    : who.api(path);
const sample: Record<string, unknown> = {};
try {
  const andi = await account("Andi"),
    beni = await account("Beni"),
    citra = await account("Citra"),
    dodi = await account("Dodi"),
    eka = await account("Eka"),
    oki = await account("Oki"),
    olga = await account("Olga");
  const A = await business(andi, "Toko Bantuan A"),
    B = await business(beni, "Toko Bantuan B"),
    t = A.tenant_id;
  await stock(admin, t, "Barang rahasia A");
  await stock(admin, B.tenant_id, "Barang rahasia B");
  const C = await hire(andi, citra, "manager", A.outlet_id);
  await hire(andi, eka, "cashier", A.outlet_id);
  const D = await hire(beni, dodi, "manager", B.outlet_id);
  const cabang = (await andi.api(
      "/outlets",
      { name: "Cabang", timezone: "Asia/Jakarta" },
      uuid(),
      201,
    )) as { outlet_id: string; location_id: string },
    branch = cabang.outlet_id;
  const before = (await one(
    "select count(*)::int n from public.pos_operator",
  )) as { n: number };
  assert.equal(before.n, 0);

  // Who gets in: on the list, by password, with a fresh code.
  await read(oki, PLATFORM, "FORBIDDEN");
  await enlist(oki);
  await enlist(olga);
  assert.equal((await oki.api("/session")).operator, true);
  assert.equal((await andi.api("/session")).operator, false);
  await read(oki, PLATFORM, "MFA_REQUIRED");
  await oki.elevate();
  await olga.elevate();
  await read(andi, PLATFORM, "FORBIDDEN");
  await admin.query(
    "insert into public.pos_pin_session(session_id,tenant_id,device_id,membership_id) values($1,$2,$2,$2)",
    [oki.sid, t],
  );
  await read(oki, PLATFORM, "PASSWORD_REQUIRED");
  await admin.query("delete from public.pos_pin_session where session_id=$1", [
    oki.sid,
  ]);

  // Tickets. A manager sees only their own, a cashier none.
  const open = async (who: Account, reason: string) =>
    (await who.api(DESK + "/tickets", { reason }, uuid(), 201))
      .ticket_id as string;
  const key = uuid();
  const first = await andi.api(
    DESK + "/tickets",
    { reason: "Printer diam" },
    key,
    201,
  );
  assert.deepEqual(
    await andi.api(DESK + "/tickets", { reason: "Printer diam" }, key, 201),
    first,
  );
  const ticket = first.ticket_id as string,
    urgent = await open(citra, "Sinkron berhenti");
  await refused(
    eka.api(DESK + "/tickets", { reason: "x" }, uuid(), 403),
    "SCOPE_DENIED",
  );
  await read(eka, DESK, "SCOPE_DENIED");
  const list = async (who: Account) => (await who.api(DESK)).tickets;
  assert.deepEqual(
    [(await list(andi)).length, (await list(citra)).length],
    [2, 1],
  );
  assert.equal((await list(beni)).length, 0);

  // Nothing opens without a recorded decision of this very owner.
  const soon = (minutes: number) =>
    new Date(Date.now() + minutes * 60_000 - 5_000).toISOString();
  const body = (more: Record<string, unknown> = {}) => ({
    ticket_id: ticket,
    scope: ["diagnostics", "masked_logs"],
    expires_at: soon(60),
    approver: A.membership_id,
    ...more,
  });
  const grant = (who: Account, more = {}, expected = 201, k = uuid()) =>
    who.api(GRANTS, body(more), k, expected);
  const ask = async (who: Account, more = {}, expected = 201) =>
    (
      await who.api(
        PLATFORM + "/requests",
        {
          ticket_id: ticket,
          scope: ["diagnostics", "masked_logs"],
          minutes: 60,
          reason: "Periksa antrean",
          emergency: false,
          ...more,
        },
        uuid(),
        expected,
      )
    ).request_id as string;
  const decide = (who: Account, id: string, approve = true, expected = 200) =>
    who.api(
      DESK + "/requests/" + id + "/decide",
      { approve },
      uuid(),
      expected,
    );
  await refused(grant(andi, {}, 403), "FORBIDDEN");
  await refused(grant(oki, {}, 403), "APPROVAL_REQUIRED");
  for (const scope of [["refund"], ["bank_account"], ["diagnostics", "x"], []])
    await refused(
      oki.api(GRANTS, body({ scope }), uuid(), 422),
      "INVALID_INPUT",
    );
  await refused(
    oki.api(
      PLATFORM + "/requests",
      {
        ticket_id: ticket,
        scope: ["diagnostics"],
        minutes: 1440,
        reason: "x",
        emergency: false,
      },
      uuid(),
      422,
    ),
    "INVALID_INPUT",
  );
  const stale = await ask(oki),
    request = await ask(oki);
  await refused(decide(andi, stale, true, 409), "REQUEST_CLOSED");
  await refused(grant(oki, {}, 403), "APPROVAL_REQUIRED");
  await refused(decide(beni, request, true, 404), "NOT_FOUND");
  await refused(decide(citra, request, true, 404), "NOT_FOUND");
  await decide(andi, request);
  await refused(decide(andi, request, false, 409), "REQUEST_CLOSED");
  await refused(grant(olga, {}, 403), "APPROVAL_REQUIRED");
  await refused(
    grant(oki, { approver: C.membership_id }, 403),
    "APPROVAL_REQUIRED",
  );
  await refused(
    grant(oki, { scope: ["configuration_read"] }, 403),
    "SCOPE_DENIED",
  );
  for (const expires_at of [soon(90), new Date(0).toISOString()])
    await refused(grant(oki, { expires_at }, 422), "INVALID_EXPIRY");
  // Two clicks and a repeated request still open one access.
  const k = uuid(),
    input = body();
  const made = await Promise.all([
    oki.api(GRANTS, input, k, 201),
    oki.api(GRANTS, input, k, 201),
  ]);
  assert.deepEqual(made[0], made[1]);
  await refused(
    oki.api(GRANTS, body({ scope: ["diagnostics"] }), k, 409),
    "OP_CONFLICT",
  );
  await refused(grant(oki, {}, 403), "APPROVAL_REQUIRED");
  await refused(
    oki.api(
      PLATFORM + "/requests",
      {
        ticket_id: ticket,
        scope: ["diagnostics"],
        minutes: 30,
        reason: "x",
        emergency: false,
      },
      uuid(),
      409,
    ),
    "GRANT_ACTIVE",
  );
  const g = made[0].grant_id as string;
  sample.GrantSupportInput = input;
  sample.GrantSupportResult = made[0];
  assert.equal(
    (
      await one(
        "select count(*)::int n from pos.outbox where event_type='support.granted' and aggregate_id=$1",
        [g],
      )
    ).n,
    1,
  );
  console.log(
    "PASS SUPPORT only listed staff with a fresh code, one access per recorded owner decision, never wider or longer, no refund or account scope",
  );

  // What it shows, and to whom.
  const at = (id: string, view: string) => `${PLATFORM}/grants/${id}/${view}`;
  const health = await oki.api(at(g, "diagnostics"));
  assert.equal(typeof health.health.queue, "number");
  const logs = await oki.api(at(g, "masked_logs"));
  assert(logs.events.length > 5);
  const seen = JSON.stringify([health, logs]);
  for (const bad of [
    "Barang rahasia",
    "Toko Bantuan B",
    "Andi",
    "Citra",
    andi.email,
    "@",
  ])
    assert(!seen.includes(bad), bad);
  assert(logs.events.every((e: { actor: string }) => /^.\*{3}$/.test(e.actor)));
  await read(oki, at(g, "configuration_read"), "SCOPE_DENIED");
  await read(oki, at(g, "receipts"), "NOT_FOUND", 404);
  await read(olga, at(g, "diagnostics"), "NOT_FOUND", 404);
  await read(andi, at(g, "diagnostics"), "FORBIDDEN");
  // The access belongs to one login, not to the account.
  const other = await oki.login();
  await read(other, at(g, "diagnostics"), "MFA_REQUIRED");
  await admin.query(
    "insert into public.pos_stepup(subject_id,session_id,expires_at) values($1,$2,now()+interval '10 minutes')",
    [oki.id, other.sid],
  );
  await read(other, at(g, "diagnostics"), "GRANT_EXPIRED");

  // Staff of Rekavell stay outside every merchant route.
  for (const path of [
    "/iam/team",
    "/outlets",
    "/audit-events",
    "/iam/alerts",
    "/iam/subscription",
    "/iam/registers",
    DESK,
  ])
    await read(oki, path, "SCOPE_DENIED");
  for (const path of [
    "/invitations",
    "/outlets",
    "/iam/subscription/pay",
    "/registers",
    "/memberships/" + A.membership_id + "/roles",
    DESK + "/tickets",
  ])
    await refused(oki.api(path, {}, uuid(), 403), "SCOPE_DENIED");
  assert.deepEqual((await oki.api("/session")).permissions, []);

  // Files: prepared by the worker, opened only through the grant.
  const file = async (who: Account, id: string, view = "diagnostics") =>
    (await who.api(PLATFORM + "/files", { grant_id: id, view }, uuid(), 201))
      .file_id as string;
  const link = (id: string) => PLATFORM + "/files/" + id;
  const doc = await file(oki, g);
  await read(oki, link(doc), "FILE_NOT_READY", 409);
  await support(t);
  assert.equal((await oki.api(link(doc))).view, "diagnostics");
  await read(olga, link(doc), "NOT_FOUND", 404);
  await read(beni, link(doc), "FORBIDDEN");
  await refused(
    oki.api(
      PLATFORM + "/files",
      { grant_id: g, view: "configuration_read" },
      uuid(),
      403,
    ),
    "SCOPE_DENIED",
  );

  // The owner ends it. Old data, old links and waiting work stop at once.
  await ledger(
    admin,
    t,
    {
      outlet: A.outlet_id,
      location: (
        await one(
          "select id from pos.stock_location where tenant_id=$1 and outlet_id=$2",
          [t, A.outlet_id],
        )
      ).id,
      member: C.membership_id,
    },
    cabang.location_id,
  );
  const allowance = () =>
    one(
      "select jsonb_agg(to_jsonb(o) order by id) rows from pos.offline_grant o where tenant_id=$1",
      [t],
    );
  const kept = await allowance();
  assert(kept.rows.length > 0);
  const queued = await file(oki, g, "masked_logs");
  const end = (id: string) => GRANTS + "/" + id + "/revoke";
  const reason = { reason: "Masalah selesai" };
  await refused(beni.api(end(g), reason, uuid(), 403), "FORBIDDEN");
  await refused(citra.api(end(g), reason, uuid(), 403), "FORBIDDEN");
  await refused(eka.api(end(g), reason, uuid(), 403), "SCOPE_DENIED");
  await refused(andi.api(end(uuid()), reason, uuid(), 404), "NOT_FOUND");
  await refused(andi.api(end(g), {}, uuid(), 422), "INVALID_INPUT");
  const rk = uuid(),
    revoked = await andi.api(end(g), reason, rk);
  assert.deepEqual(await andi.api(end(g), reason, rk), revoked);
  sample.RevokeGrantInput = reason;
  sample.RevokeGrantResult = revoked;
  await refused(andi.api(end(g), reason, uuid(), 409), "ALREADY_REVOKED");
  sample.Error = await read(oki, link(doc), "GRANT_EXPIRED");
  await read(oki, link(queued), "GRANT_EXPIRED");
  await read(oki, at(g, "diagnostics"), "GRANT_EXPIRED");
  await read(oki, at(g, "diagnostics"), "GRANT_EXPIRED");
  await refused(
    oki.api(
      PLATFORM + "/files",
      { grant_id: g, view: "diagnostics" },
      uuid(),
      403,
    ),
    "GRANT_EXPIRED",
  );
  assert.deepEqual(await support(t), { ended: 0, files: 0 });
  assert.deepEqual(
    (
      await admin.query(
        "select distinct state,content from pos.support_file where access_grant_id=$1",
        [g],
      )
    ).rows,
    [{ state: "expired", content: null }],
  );
  assert.deepEqual(await allowance(), kept);
  type Line = { action: string; target: string };
  const access = async (who: Account, id: string) =>
    (await list(who))
      .flatMap((x: { requests: { grant_id: string }[] }) => x.requests)
      .find((q: { grant_id: string }) => q.grant_id === id);
  const trail = async (who: Account, id: string) =>
    (await access(who, id)).trail.map((x: Line) => x.action + " " + x.target);
  assert.deepEqual(await trail(andi, g), [
    "support.opened diagnostics,masked_logs",
    "data.read diagnostics",
    "data.read masked_logs",
    "access.denied configuration_read",
    "access.denied diagnostics",
    "file.requested diagnostics",
    "file.read diagnostics",
    "access.denied file:configuration_read",
    "file.requested masked_logs",
    "support.revoked Andi",
    "access.denied file:diagnostics",
    "access.denied file:masked_logs",
  ]);
  const history = (
    await andi.api("/audit-events?limit=50&aggregate_id=" + g)
  ).items.map((x: { action: string; actor_name: string }) =>
    [x.action, x.actor_name].join(" "),
  );
  assert.deepEqual(history, [
    "support.revoked Andi",
    "support.granted Oki (Rekavell)",
  ]);
  console.log(
    "PASS SUPPORT own business only and masked, bound to one login, revocation stops views, old links and queued files, offline allowance unchanged, owner sees every read and refusal",
  );

  // Each other way an access ends, without anyone revoking it.
  async function fresh(who = oki, approver = andi, by = A.membership_id) {
    const id = await ask(who, { scope: ["diagnostics"], minutes: 30 });
    await decide(approver, id);
    const r = await grant(who, {
      scope: ["diagnostics"],
      expires_at: soon(30),
      approver: by,
    });
    await who.api(at(r.grant_id, "diagnostics"));
    return r.grant_id as string;
  }
  const over = async (who: Account, id: string) => {
    await read(who, at(id, "diagnostics"), "GRANT_EXPIRED");
    assert.equal((await access(andi, id)).state, "ended");
    assert.deepEqual(await support(t), { ended: 1, files: 0 });
    assert((await trail(andi, id)).includes("support.expired -"));
  };
  const g2 = await fresh(),
    late = await file(oki, g2);
  await admin.query(
    "update pos.access_grant set starts_at=now()-interval '2 hours',expires_at=now()-interval '1 second' where id=$1",
    [g2],
  );
  await over(oki, g2);
  await read(oki, link(late), "GRANT_EXPIRED");
  await refused(andi.api(end(g2), reason, uuid(), 409), "GRANT_EXPIRED");

  const g3 = await fresh();
  await admin.query(
    "update public.pos_operator set revoked_at=now() where subject_id=$1",
    [oki.id],
  );
  await read(oki, at(g3, "diagnostics"), "FORBIDDEN");
  assert.equal((await access(andi, g3)).state, "ended");
  await support(t);
  await admin.query(
    "update public.pos_operator set revoked_at=null where subject_id=$1",
    [oki.id],
  );
  await read(oki, at(g3, "diagnostics"), "GRANT_EXPIRED");

  // Signing out ends it, also for the next login of the same person.
  const second = await oki.login();
  await admin.query(
    "insert into public.pos_stepup(subject_id,session_id,expires_at) values($1,$2,now()+interval '10 minutes')",
    [oki.id, second.sid],
  );
  const g4 = await fresh(second);
  await second.signOut();
  await over(oki, g4);

  // An owner who loses the role takes their approval along.
  const fajar = await account("Fajar");
  const F = await hire(andi, fajar, "manager", A.outlet_id);
  const roles = (id: string, list: string[], version: string) =>
    andi.api("/memberships/" + id + "/roles", {
      roles: list,
      outlets: [A.outlet_id, branch],
      expected_version: version,
    });
  await roles(F.membership_id, ["owner"], "1");
  const fajar2 = await fajar.login();
  await select(fajar2, F);
  await fajar2.elevate();
  const g5 = await fresh(oki, fajar2, F.membership_id);
  const version = (
    await one("select version::text from pos.membership where id=$1", [
      F.membership_id,
    ])
  ).version;
  await roles(F.membership_id, ["cashier"], version);
  await over(oki, g5);
  // An approval nobody used within a day does not open anything.
  const old = await ask(oki);
  await decide(andi, old);
  await admin.query("alter table pos.support_request disable trigger guard");
  await admin.query(
    "update pos.support_request set created_at=now()-interval '25 hours' where id=$1",
    [old],
  );
  await admin.query("alter table pos.support_request enable trigger guard");
  await refused(grant(oki, {}, 403), "APPROVAL_REQUIRED");
  console.log(
    "PASS SUPPORT access ends by time, staff removal, sign-out and approver's lost role, unused approval lapses after a day",
  );

  // Emergency: the manager on site and a second colleague, one hour, health only.
  const rush = {
    ticket_id: urgent,
    scope: ["diagnostics"],
    minutes: 60,
    reason: "Pemilik tidak terhubung",
    emergency: true,
  };
  for (const more of [{ minutes: 240 }, { scope: ["masked_logs"] }])
    await refused(
      oki.api(PLATFORM + "/requests", { ...rush, ...more }, uuid(), 422),
      "INVALID_INPUT",
    );
  const calm = await ask(oki, { ticket_id: urgent, scope: ["diagnostics"] });
  await refused(decide(citra, calm, true, 403), "SCOPE_DENIED");
  const e = await ask(oki, rush);
  const sign = (who: Account, expected = 200) =>
    who.api(PLATFORM + "/requests/" + e + "/second", {}, uuid(), expected);
  const enter = (expected = 201) =>
    grant(
      oki,
      {
        ticket_id: urgent,
        scope: ["diagnostics"],
        approver: C.membership_id,
      },
      expected,
    );
  await refused(sign(oki, 403), "SELF_APPROVAL");
  await refused(sign(andi, 403), "FORBIDDEN");
  await refused(enter(403), "APPROVAL_REQUIRED");
  await decide(citra, e);
  await refused(enter(403), "APPROVAL_REQUIRED");
  await sign(olga);
  await refused(sign(olga, 409), "REQUEST_CLOSED");
  const g6 = (await enter()).grant_id as string;
  await oki.api(at(g6, "diagnostics"));
  await fanOut(t);
  await deliver(t);
  const warned = (await andi.api("/iam/alerts")).items.map(
    (x: { action: string }) => x.action,
  );
  assert(warned.includes("support.emergency"));
  assert(warned.includes("support.requested"));
  assert(
    sink.alerts.some(
      (m) => m.to === andi.email && /Akses darurat Rekavell/.test(m.text),
    ),
  );
  assert(
    !sink.alerts.some((m) => m.to === citra.email && /Rekavell/.test(m.text)),
  );
  const shut = (who: Account, expected = 200, id = urgent) =>
    who.api(
      (who === oki ? PLATFORM : DESK) + "/tickets/" + id + "/close",
      { note: "Selesai" },
      uuid(),
      expected,
    );
  const review = (who: Account, expected = 200) =>
    who.api(
      DESK + "/requests/" + e + "/review",
      { note: "Sesuai kebutuhan" },
      uuid(),
      expected,
    );
  await refused(review(andi, 409), "REQUEST_CLOSED");
  for (const who of [oki, andi, citra])
    await refused(shut(who, 409), "REVIEW_REQUIRED");
  // The manager who agreed can also end it.
  await citra.api(end(g6), reason);
  await refused(shut(citra, 409), "REVIEW_REQUIRED");
  await refused(review(citra, 403), "SCOPE_DENIED");
  await review(andi);
  await refused(review(andi, 409), "REQUEST_CLOSED");
  await refused(shut(beni, 404), "NOT_FOUND");
  await shut(oki);
  await refused(shut(andi, 409), "TICKET_CLOSED");
  await refused(
    oki.api(PLATFORM + "/requests", rush, uuid(), 409),
    "TICKET_CLOSED",
  );
  // Closing a normal ticket ends the access on it.
  const g7 = await fresh();
  await shut(oki, 200, ticket);
  await read(oki, at(g7, "diagnostics"), "GRANT_EXPIRED");
  await refused(grant(oki, {}, 409), "TICKET_CLOSED");
  // Nobody handles a ticket of a business they belong to.
  await enlist(beni);
  const own = await open(beni, "Tiket sendiri");
  await refused(
    beni.api(
      PLATFORM + "/requests",
      { ...rush, ticket_id: own, emergency: false },
      uuid(),
      403,
    ),
    "OPERATOR_IS_MEMBER",
  );
  await admin.query("delete from public.pos_operator where subject_id=$1", [
    beni.id,
  ]);
  console.log(
    "PASS SUPPORT emergency needs manager and a second colleague, one hour of health only, owner warned at once and must review before the ticket closes",
  );

  // The dashboard: totals, no documents.
  const board = () => oki.api(PLATFORM);
  const b0 = await board();
  const invoice = await beni.api(
    "/iam/subscription/invoices",
    {
      target_plan: "business",
      expected_version: (await beni.api("/iam/subscription")).version,
    },
    uuid(),
    201,
  );
  const row = (b: typeof b0) =>
    b.tenants.find((x: { tenant_id: string }) => x.tenant_id === B.tenant_id);
  const b1 = await board();
  assert.deepEqual(
    [row(b1).mrr, row(b1).unpaid, row(b1).unpaid_amount, b1.totals.mrr],
    [0, 1, 129000, b0.totals.mrr],
  );
  await beni.api("/iam/subscription/pay", { invoice_ref: invoice.invoice_ref });
  const b2 = await board();
  assert.deepEqual(
    [row(b2).mrr, row(b2).unpaid, b2.totals.mrr - b0.totals.mrr],
    [129000, 0, 129000],
  );
  assert.equal(b2.totals.paying, b0.totals.paying + 1);
  assert.equal(b2.totals.active, b0.totals.active);
  const text = JSON.stringify({ ...b2, tickets: [] });
  for (const bad of ["Barang rahasia", "@", "Andi", "TKT-"])
    assert(!text.includes(bad), bad);
  // A failed mail and a failing request both become visible.
  await admin.query(
    `create function public.qa_stop() returns trigger language plpgsql as $$begin raise exception 'test rollback';end$$;create trigger qa_stop before insert on pos.support_ticket for each row execute function public.qa_stop()`,
  );
  try {
    await refused(
      andi.api(DESK + "/tickets", { reason: "Gagal" }, uuid(), 503),
      "TEMPORARY_UNAVAILABLE",
    );
  } finally {
    await admin.query(
      "drop trigger qa_stop on pos.support_ticket;drop function public.qa_stop()",
    );
  }
  for (let i = 0; i < 40; i++) {
    if ((await board()).totals.service_errors > b2.totals.service_errors) break;
    await wait(50);
  }
  assert.equal(
    (await board()).totals.service_errors,
    b2.totals.service_errors + 1,
  );
  const mail = (
    await one(
      "select id from pos.notification_job where tenant_id=$1 and channel='email' and state='sent' limit 1",
      [t],
    )
  ).id;
  await admin.query(
    "insert into pos.delivery_attempt(tenant_id,notification_job_id,attempt_no,status,error_code) values($1,$2,99,'failed','NOTIFY_RETRYABLE')",
    [t, mail],
  );
  await admin.query(
    "update pos.notification_job set state='failed' where id=$1",
    [mail],
  );
  assert.equal((await board()).totals.errors, b2.totals.errors + 1);
  console.log(
    "PASS SUPPORT dashboard counts active and paying businesses, MRR, unpaid invoices, queue and failures without names or documents",
  );

  // Ninety days read only, then archived: staff out, owner in, payment reopens.
  const T = B.tenant_id;
  const state = async () =>
    (await one("select state from pos.subscription where tenant_id=$1", [T]))
      .state;
  await admin.query(
    "update pos.subscription set starts_at=now()-interval '60 days',ends_at=now()-interval '8 days' where tenant_id=$1",
    [T],
  );
  await bill(T);
  assert.equal(await state(), "readonly");
  const plan = await beni.api("/iam/subscription");
  const days = (v: string) =>
    Math.round((+new Date(v) - Date.now()) / 86400000);
  assert.equal(days(plan.archive_at), ARCHIVE_DAYS);
  const age = async (interval: string) => {
    await admin.query("alter table pos.audit_event disable trigger guard");
    await admin.query(
      "update pos.audit_event set occurred_at=now()-$2::interval where tenant_id=$1 and action='subscription.readonly'",
      [T, interval],
    );
    await admin.query("alter table pos.audit_event enable trigger guard");
    await bill(T);
  };
  await age("89 days 23 hours");
  assert.equal(await state(), "readonly");
  assert.equal((await dodi.api("/session")).permissions.length, 4);
  const guest = await account("Gita");
  await beni.api(
    "/invitations",
    { email: guest.email, role: "cashier", outlet_id: B.outlet_id },
    uuid(),
    201,
  );
  const code = await sink.next();
  await age("90 days");
  assert.equal(await state(), "archived");
  // By now the paid period ended months ago. The next one starts today.
  await admin.query(
    "update pos.subscription set starts_at=now()-interval '128 days',ends_at=now()-interval '98 days' where tenant_id=$1",
    [T],
  );
  await bill(T);
  const late2 = await dodi.api("/session");
  assert.deepEqual([late2.choices, late2.permissions], [[], []]);
  await refused(dodi.api("/session/scope", D, uuid(), 403), "SCOPE_DENIED");
  await refused(
    guest.api("/invitations/accept", { token: code }, uuid(), 403),
    "INVITATION_INVALID",
  );
  await refused(
    beni.api(
      "/invitations",
      { email: guest.email, role: "cashier", outlet_id: B.outlet_id },
      uuid(),
      409,
    ),
    "PLAN_READONLY",
  );
  await refused(
    beni.api(
      "/outlets",
      { name: "Baru", timezone: "Asia/Jakarta" },
      uuid(),
      409,
    ),
    "PLAN_READONLY",
  );
  await beni.api("/audit-events");
  await beni.api("/iam/team");
  const closed = await beni.api("/iam/subscription");
  assert.equal(closed.state, "archived");
  assert.equal(row(await board()).state, "archived");
  const back = await beni.api(
    "/iam/subscription/invoices",
    { target_plan: "business", expected_version: closed.version },
    uuid(),
    201,
  );
  await beni.api("/iam/subscription/pay", { invoice_ref: back.invoice_ref });
  const again = await beni.api("/iam/subscription");
  assert.equal(again.state, "active");
  assert(days(again.ends_at) >= 27);
  await select(dodi, D);
  assert.equal((await dodi.api("/session")).permissions.length, 4);
  assert.equal(
    (
      await one(
        "select count(*)::int n from pos.audit_event where tenant_id=$1 and action='subscription.archived'",
        [T],
      )
    ).n,
    1,
  );
  console.log(
    "PASS SUPPORT archive after 90 read-only days closes staff access and invitations, owner reads and pays, payment reopens with the same roles",
  );
  if (process.env.CONTRACT_SAMPLE)
    writeFileSync(process.env.CONTRACT_SAMPLE, JSON.stringify(sample));
} finally {
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
