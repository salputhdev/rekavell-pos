import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { Client } from "pg";
import { start } from "../apps/api/server";
import { PAYMENT_PATH, sign } from "../apps/api/platform-payment";
import { bill } from "../apps/worker/billing";
import { deliver, fanOut } from "../apps/worker/notify";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { stock } from "./exports";
import { inbox } from "./inbox";
import { ledger } from "./outlet-ledger";
import { people, select, type Account } from "./people";
assert(localOrg(process.env.MIGRATION_URL!));
const connect = async () => {
  const c = new Client({ connectionString: process.env.MIGRATION_URL });
  await c.connect();
  return c;
};
const admin = await connect(),
  rival = await connect();
const sink = await inbox(),
  app = await start(0),
  url = await app.getUrl(),
  account = people(admin, sink, url);
const one = async (sql: string, values: unknown[] = []) =>
  (await admin.query(sql, values)).rows[0];
const count = async (sql: string, values: unknown[] = []) =>
  (await one("select count(*)::int n from " + sql, values)).n as number;
async function refused(
  call: Promise<{ code: string; details?: { counts?: unknown } }>,
  code: string,
  counts?: unknown,
) {
  const r = await call;
  assert.equal(r.code, code);
  if (counts) assert.deepEqual(r.details!.counts, counts);
  return r;
}
const PLAN = "/iam/subscription";
type Biz = { tenant_id: string; membership_id: string; outlet_id: string };
async function business(a: Account, name: string, profiles = ["retail"]) {
  const biz: Biz = await a.api(
    "/tenants",
    { name, profiles, timezone: "Asia/Makassar", locale: "id-ID" },
    uuid(),
    201,
  );
  await select(a, biz);
  await a.elevate();
  return biz;
}
const view = (a: Account) => a.api(PLAN);
const order = async (
  a: Account,
  target_plan: string,
  keep?: string[],
  expected = 201,
) =>
  a.api(
    PLAN + "/invoices",
    { target_plan, expected_version: (await view(a)).version, keep },
    uuid(),
    expected,
  );
// What the payment provider sends. Every field can be changed per case.
async function pay(
  biz: Biz,
  invoice: { invoice_ref: string; amount: number },
  more: Record<string, unknown> = {},
  signature?: string | ((raw: string) => string),
) {
  const body = JSON.stringify({
    event_id: uuid(),
    reference: biz.tenant_id + "." + invoice.invoice_ref,
    provider_ref: uuid(),
    amount: invoice.amount,
    currency: "IDR",
    status: "paid",
    ...more,
  });
  const r = await fetch(url + PAYMENT_PATH, {
    method: "POST",
    headers: {
      "X-Platform-Signature":
        typeof signature === "string" ? signature : (signature ?? sign)(body),
    },
    body,
  });
  return { status: r.status, ...(await r.json()) } as {
    status: number;
    outcome?: string;
    code?: string;
  };
}
// Moves the whole subscription back, as if that much time had passed.
const pass = (t: string, interval: string) =>
  admin.query(
    `with a as (update pos.subscription set starts_at=starts_at-$2::interval,ends_at=ends_at-$2::interval,change_at=change_at-$2::interval where tenant_id=$1)
 update pos.platform_invoice set due_at=due_at-$2::interval where tenant_id=$1`,
    [t, interval],
  );
const outlet = async (a: Account, name: string, expected = 201) =>
  a.api("/outlets", { name, timezone: "Asia/Makassar" }, uuid(), expected);
const names = async (a: Account) =>
  (await view(a)).outlets.map((o: { name: string }) => o.name);
const sub = (t: string) =>
  one(
    "select plan_code plan,state,starts_at,ends_at,next_plan,version::text from pos.subscription where tenant_id=$1",
    [t],
  );
const days = (from: Date, to: Date) => Math.round((+to - +from) / 86400000);
const date = (d: Date) => new Date(+d + 8 * 3600000).toISOString().slice(0, 10);
try {
  const a = await account("Andi"),
    b = await account("Beni");
  const A = await business(a, "Toko Paket A"),
    B = await business(b, "Toko Paket B", ["retail", "services"]),
    t = A.tenant_id;

  // Trial: 14 days and 10 outlets come from the price list.
  const first = await view(a);
  assert.deepEqual(
    [first.plan, first.state, first.usage.outlets, first.usage.registers],
    ["trial", "trial", { used: 1, limit: 10 }, { used: 0, limit: 10 }],
  );
  assert.equal(days(new Date(), new Date(first.ends_at)), 14);
  assert.equal(days(new Date(first.ends_at), new Date(first.grace_until)), 7);
  assert.deepEqual(
    first.offers.map((o: { code: string; amount: number; kind: string }) => [
      o.code,
      o.amount,
      o.kind,
    ]),
    [
      ["starter", 59000, "start"],
      ["business", 129000, "start"],
      ["professional", 249000, "start"],
    ],
  );
  const plan = await a.api("/subscriptions/" + first.subscription_id);
  assert.equal(plan.register_limit, 10);
  for (const id of [uuid(), (await view(b)).subscription_id, "x"])
    await refused(
      a.api("/subscriptions/" + id, undefined, uuid(), 404),
      "NOT_FOUND",
    );
  const stranger = await a.login();
  await select(stranger, A);
  for (const [path, body] of [
    [PLAN],
    ["/subscriptions/" + first.subscription_id],
    [PLAN + "/invoices", { target_plan: "starter", expected_version: "1" }],
  ] as const)
    await refused(stranger.api(path, body, uuid(), 403), "MFA_REQUIRED");
  for (const bad of [
    { target_plan: "trial" },
    { target_plan: "enterprise" },
    { target_plan: "starter", amount: 1 },
    { target_plan: "starter", keep: [] },
  ])
    await a.api(
      PLAN + "/invoices",
      { expected_version: first.version, ...bad },
      uuid(),
      422,
    );
  await a.api(
    PLAN + "/invoices",
    { target_plan: "starter", expected_version: "99" },
    uuid(),
    409,
  );
  // One profile on Starter. Another plan is always open.
  await refused(order(b, "starter", undefined, 409), "PLAN_CAP", {
    profiles: 1,
  });
  console.log(
    "PASS BILLING trial of 14 days with 10 outlets, prices from data, owner proof, foreign subscription 404, profile limit",
  );

  // Choose which outlets stay, then pay.
  const dago = (await outlet(a, "Dago")).outlet_id as string;
  const riau = (await outlet(a, "Riau")).outlet_id as string;
  assert.equal(
    (
      await one(
        "select max(used)::int used from pos.quota_usage where tenant_id=$1",
        [t],
      )
    ).used,
    3,
  );
  const conflict = await refused(
    order(a, "professional", undefined, 409),
    "PLAN_CAP",
    { outlets: 1 },
  );
  for (const keep of [[dago, riau], [A.outlet_id, B.outlet_id], [uuid()]])
    await order(a, "professional", keep, 422);
  await order(a, "professional", [A.outlet_id, dago, riau], 409);
  const replaced = await order(a, "business", [A.outlet_id]);
  const bought = await order(a, "professional", [A.outlet_id, dago]);
  assert.equal(bought.amount, 249000);
  const target = (i: { invoice_ref: string }, plan: string, day: string) => ({
    target_plan: plan,
    effective_date: day,
    invoice_ref: i.invoice_ref,
  });
  const change = "/subscriptions/" + first.subscription_id + "/change";
  const today = first.today as string;
  await refused(
    a.api(change, target(bought, "professional", today), uuid(), 409),
    "INVOICE_UNPAID",
  );
  await refused(
    a.api(change, target(replaced, "business", today), uuid(), 409),
    "INVOICE_VOID",
  );
  // Nothing but a signed message with the exact amount counts as payment.
  const old = Math.floor(Date.now() / 1000) - 301;
  for (const s of [
    "",
    "t=1,v1=00",
    (raw: string) => sign(raw, old),
    (raw: string) => sign(raw + " "),
  ])
    assert.equal((await pay(A, bought, {}, s)).status, 401);
  assert.equal((await pay(B, bought)).status, 404);
  assert.equal((await pay(A, bought, { currency: "USD" })).status, 422);
  assert.equal(
    (await pay(A, bought, { amount: bought.amount - 1 })).outcome,
    "review",
  );
  assert.equal((await pay(A, replaced)).outcome, "review");
  assert.equal((await sub(t)).state, "trial");
  assert.equal((await view(a)).outlets.length, 3);
  // Two notices for one payment, at the same moment, with their own event IDs.
  const provider_ref = uuid();
  const [x, y] = await Promise.all([
    pay(A, bought, { provider_ref }),
    pay(A, bought, { provider_ref }),
  ]);
  assert.deepEqual([x.outcome, y.outcome].sort(), ["paid", "repeated"]);
  const paid = await sub(t);
  assert.deepEqual(
    [paid.plan, paid.state, days(new Date(), paid.ends_at) >= 28],
    ["professional", "active", true],
  );
  assert(days(new Date(), paid.ends_at) <= 31);
  // A second real payment is kept for review, not turned into a second month.
  assert.equal((await pay(A, bought)).outcome, "review");
  const event_id = uuid();
  const again = { event_id, provider_ref };
  assert.equal((await pay(A, bought, again)).outcome, "repeated");
  assert.equal((await pay(A, bought, again)).outcome, "repeated");
  assert.equal(
    (await pay(A, bought, { event_id, provider_ref: uuid() })).status,
    409,
  );
  assert.deepEqual(await sub(t), paid);
  assert.deepEqual(await names(a), ["Outlet Utama", "Dago"]);
  const input = target(bought, "professional", today);
  const confirmed = await a.api(change, input);
  assert.equal(confirmed.effective_date, today);
  assert.deepEqual(await sub(t), paid);
  await refused(outlet(a, "Lebih", 409), "OUTLET_LIMIT");
  const trace = await one(
    `select (select count(*)::int from pos.outbox where tenant_id=$1 and event_type='entitlement.changed') events,
 (select count(*)::int from pos.platform_invoice_term where tenant_id=$1 and applied_at is not null) applied,
 (select count(*)::int from pos.platform_inbox where tenant_id=$1 and outcome='review') review,
 (select count(*)::int from pos.audit_event where tenant_id=$1 and action='outlet.archived' and outlet_id=$2) archived,
 (select string_agg(used||'/'||quota,',' order by feature_code) from pos.quota_usage u join pos.entitlement e on e.id=u.entitlement_id
 where u.tenant_id=$1 and period_key=to_char((select ends_at from pos.subscription where tenant_id=$1) at time zone 'UTC','YYYY-MM-DD')) used`,
    [t, riau],
  );
  assert.deepEqual(trace, {
    events: 1,
    applied: 1,
    review: 3,
    archived: 1,
    used: "2/2,0/6",
  });
  console.log(
    "PASS BILLING outlets chosen before paying, unsigned, late, foreign, wrong amount and void payments change nothing, two notices extend one period, double payment kept for review",
  );

  // Renewal. At most one period ahead.
  await admin.query(
    "update pos.subscription set starts_at='2099-01-31 03:00+08',ends_at='2099-02-28 03:00+08' where tenant_id=$1",
    [t],
  );
  await refused(order(a, "professional", undefined, 409), "ALREADY_RENEWED");
  await admin.query(
    `update pos.subscription set starts_at=now()+interval '3 days'-interval '1 month',ends_at=now()+interval '3 days' where tenant_id=$1`,
    [t],
  );
  await Promise.all([bill(t), bill(t)]);
  await bill(t);
  const due = (await view(a)).invoices[0];
  assert.deepEqual(
    [due.kind, due.state, due.amount, due.plan],
    ["renew", "open", 249000, "professional"],
  );
  assert.equal(
    await count("pos.platform_invoice where tenant_id=$1 and state='open'", [
      t,
    ]),
    1,
  );
  const before = await sub(t);
  const ref = uuid();
  await Promise.all([
    pay(A, due, { provider_ref: ref }),
    pay(A, due, { provider_ref: ref }),
  ]);
  const renewed = await sub(t);
  assert(days(before.ends_at, renewed.ends_at) <= 31);
  assert(+renewed.ends_at > +before.ends_at);
  await bill(t);
  assert.equal(
    await count("pos.platform_invoice where tenant_id=$1 and state='open'", [
      t,
    ]),
    0,
  );
  console.log(
    "PASS BILLING one renewal invoice 7 days ahead, two notices add one month to the paid end",
  );

  // Month ends: 31 January, 28 February, 31 March.
  const ends: string[] = [];
  await admin.query(
    "update pos.subscription set starts_at='2099-01-31 03:00+08',ends_at='2099-02-28 03:00+08' where tenant_id=$1",
    [t],
  );
  for (let n = 0; n < 2; n++) {
    await admin.query(
      `insert into pos.platform_invoice(tenant_id,subscription_id,invoice_no,amount,due_at,state)
 values($1,$2,$3,1,now()+interval '9 days','open')`,
      [t, first.subscription_id, "RKV-209901-000" + n],
    );
    await admin.query(
      `insert into pos.platform_invoice_term(tenant_id,invoice_id,kind,plan_code,plan_revision,limits)
 select $1,id,'renew','professional',1,'{"outlets":2,"registers":6,"profiles":null}' from pos.platform_invoice where invoice_no=$2`,
      [t, "RKV-209901-000" + n],
    );
    await pay(A, { invoice_ref: "RKV-209901-000" + n, amount: 1 });
    ends.push(date((await sub(t)).ends_at));
  }
  assert.deepEqual(ends, ["2099-03-31", "2099-04-30"]);
  await admin.query(
    `update pos.subscription set starts_at=now()-interval '15 days',ends_at=(now()-interval '15 days')+interval '1 month',state='active' where tenant_id=$1`,
    [t],
  );

  // Downgrade waits for the next period and for the outlets that close.
  await refused(order(a, "starter", undefined, 409), "DOWNGRADE_BLOCKED", {
    outlets: 1,
  });
  const lower = await order(a, "starter", [A.outlet_id]);
  const s1 = await view(a);
  await refused(
    a.api(change, target(lower, "starter", today), uuid(), 422),
    "INVALID_EFFECTIVE_DATE",
  );
  const planned = await a.api(change, target(lower, "starter", s1.end_day));
  assert.equal(planned.effective_date, s1.end_day);
  const s2 = await view(a);
  assert.deepEqual(
    [s2.plan, s2.next_plan, s2.usage.outlets.limit, s2.outlets.length],
    ["professional", "starter", 2, 2],
  );
  const step = async (action: string, expected = 200) =>
    a.api(
      PLAN + "/next",
      { action, expected_version: (await view(a)).version },
      uuid(),
      expected,
    );
  await step("keep");
  assert.equal((await view(a)).next_plan, null);
  await refused(step("keep", 409), "CHANGE_PENDING");
  assert.equal((await pay(A, lower)).outcome, "review");
  const firm = await order(a, "starter", [A.outlet_id]);
  await a.api(change, target(firm, "starter", s1.end_day));
  assert.equal((await pay(A, firm)).outcome, "paid");
  const s3 = await view(a);
  assert.deepEqual([s3.plan, s3.settled], ["professional", true]);
  assert(days(new Date(s1.ends_at), new Date(s3.ends_at)) >= 28);
  for (const go of [
    step("stop", 409),
    step("keep", 409),
    order(a, "business", undefined, 409),
  ])
    await refused(go, "CHANGE_PENDING");
  // An open shift at the closing outlet holds the change back.
  await stock(admin, t, "Pulpen");
  const place = async (id: string) =>
    (await one("select id from pos.stock_location where outlet_id=$1", [id]))
      .id as string;
  await a.api("/iam/outlets/" + dago + "/activate", {
    expected_version: "1",
    cutoff: "04:00",
  });
  const books = await ledger(
    admin,
    t,
    { outlet: dago, location: await place(dago), member: A.membership_id },
    await place(A.outlet_id),
  );
  for (const k of ["orders", "grants", "stock", "transfers"] as const)
    await books[k](false);
  await books.report("2026-12-31");
  await pass(t, "20 days");
  await bill(t);
  const s4 = await view(a);
  assert.deepEqual(
    [s4.plan, s4.change_due, s4.usage.outlets, s4.outlets.length],
    ["professional", true, { used: 2, limit: 2 }, 2],
  );
  await refused(
    a.api(change, target(firm, "starter", s1.end_day), uuid(), 409),
    "DOWNGRADE_BLOCKED",
    { shifts: 1 },
  );
  // Even a larger quota gives no new outlet while the change is overdue.
  const room = (n: number) =>
    admin.query(
      "update pos.entitlement set quota=$2 where tenant_id=$1 and feature_code='outlets'",
      [t, n],
    );
  await room(3);
  await refused(outlet(a, "Lebih", 409), "OUTLET_LIMIT");
  await room(2);
  const rows = async () => {
    const all: Record<string, unknown[]> = {};
    for (const table of [
      "shift",
      "sales_order",
      "document",
      "day_close",
      "stock_move",
    ])
      all[table] = (
        await admin.query(
          `select * from pos.${table} where tenant_id=$1 order by id`,
          [t],
        )
      ).rows;
    return all;
  };
  await books.shifts(false);
  const kept = await rows();
  await bill(t);
  const s5 = await view(a);
  assert.deepEqual(
    [s5.plan, s5.state, s5.next_plan, s5.usage.outlets],
    ["starter", "active", null, { used: 1, limit: 1 }],
  );
  assert.deepEqual(await rows(), kept);
  const shelf = (await a.api("/iam/outlets")).items.find(
    (o: { outlet_id: string }) => o.outlet_id === dago,
  );
  assert.deepEqual(
    [shelf.state, shelf.reports, shelf.last_report],
    ["archived", 1, "2026-12-31"],
  );
  await refused(outlet(a, "Lebih", 409), "OUTLET_LIMIT");
  console.log(
    "PASS BILLING downgrade scheduled for the paid end, cancellable until paid, held by an open shift, then archives only the chosen outlet and keeps its records and reports",
  );

  // Upgrade: only the difference for the days left, active on payment.
  const s6 = await view(a);
  const offer = s6.offers.find((o: { code: string }) => o.code === "business");
  const upper = await order(a, "business");
  assert.equal(offer.kind, "upgrade");
  assert.equal(upper.amount, offer.amount);
  assert(upper.amount > 0 && upper.amount <= 70000);
  const key = uuid();
  const settle = (k = key) =>
    a.api(PLAN + "/pay", { invoice_ref: upper.invoice_ref }, k);
  assert.deepEqual(await settle(), { outcome: "paid" });
  assert.deepEqual(await settle(), { outcome: "paid" });
  await refused(
    a.api(PLAN + "/pay", { invoice_ref: upper.invoice_ref }, uuid(), 409),
    "INVOICE_USED",
  );
  await refused(
    b.api(PLAN + "/pay", { invoice_ref: upper.invoice_ref }, uuid(), 404),
    "NOT_FOUND",
  );
  const s7 = await view(a);
  assert.deepEqual(
    [s7.plan, s7.usage.registers.limit, s7.ends_at],
    ["business", 3, s6.ends_at],
  );
  console.log(
    "PASS BILLING upgrade charges the shown difference, starts on payment and keeps the paid end",
  );

  // A planned downgrade that is not paid stays on the old plan during grace.
  const unpaid = await order(a, "starter");
  const s9 = await view(a);
  await a.api(change, target(unpaid, "starter", s9.end_day));
  const gap = days(new Date(), new Date(s9.ends_at)) + 2;
  await pass(t, gap + " days");
  const s10 = await view(a);
  assert.deepEqual(
    [s10.plan, s10.state, s10.invoices[0].state],
    ["business", "grace", "overdue"],
  );
  await pay(A, unpaid);
  const s11 = await view(a);
  assert.deepEqual([s11.plan, s11.state], ["starter", "active"]);
  assert(days(new Date(s10.ends_at), new Date(s11.ends_at)) <= 31);
  await pay(A, await order(a, "business"));

  // Arrears: grace keeps working, then only old work can be finished.
  await pass(t, "60 days");
  await admin.query(
    "update pos.subscription set ends_at=now()-interval '1 day' where tenant_id=$1",
    [t],
  );
  assert.equal((await view(a)).state, "grace");
  await admin.query(
    "update pos.entitlement set quota=3 where tenant_id=$1 and feature_code='outlets'",
    [t],
  );
  const draft = await outlet(a, "Saat tenggang");
  await pass(t, "7 days");
  assert.equal((await view(a)).state, "readonly");
  await refused(outlet(a, "Ditolak", 409), "PLAN_READONLY");
  await refused(
    a.api(
      "/iam/outlets/" + draft.outlet_id + "/activate",
      { expected_version: "1", cutoff: "04:00" },
      uuid(),
      409,
    ),
    "PLAN_READONLY",
  );
  // Settling and reading stay open.
  await a.api("/audit-events");
  await a.api("/iam/team");
  await a.api("/outlets/" + draft.outlet_id + "/archive", {
    expected_version: "1",
    reason: "Batal",
  });
  await fanOut(t);
  await deliver(t);
  const warned = (await a.api("/iam/alerts")).items.map(
    (i: { action: string }) => i.action,
  );
  for (const action of [
    "subscription.grace",
    "subscription.readonly",
    "payment.review",
    "invoice.due",
  ])
    assert(warned.includes(action), action);
  // Back after a gap: a new month from today, not from the missed date.
  const back = await order(a, "business");
  await pay(A, back);
  const s8 = await sub(t);
  assert.equal(s8.state, "active");
  assert(days(new Date(), s8.ends_at) >= 28);
  await refused(outlet(a, "Kembali", 409), "OUTLET_LIMIT");
  console.log(
    "PASS BILLING grace for 7 days, then no new outlet while history, archive, alerts and payment stay open, payment reopens from today",
  );

  // Stopping ends at the paid date without grace.
  await step("stop");
  assert.equal((await view(a)).next_plan, "stop");
  await step("keep");
  await step("stop");
  await admin.query(
    "update pos.subscription set starts_at=now()-interval '40 days',ends_at=now()-interval '1 hour',change_at=now()-interval '1 hour' where tenant_id=$1",
    [t],
  );
  await bill(t);
  assert.deepEqual(
    [(await sub(t)).state, (await sub(t)).next_plan],
    ["readonly", null],
  );

  // A paid start that an open shift still holds does not lose the money.
  const extra = (await outlet(b, "Cabang B")).outlet_id as string;
  await b.api("/iam/outlets/" + extra + "/activate", {
    expected_version: "1",
    cutoff: "04:00",
  });
  await stock(admin, B.tenant_id, "Sabun");
  const shop = await ledger(
    admin,
    B.tenant_id,
    { outlet: extra, location: await place(extra), member: B.membership_id },
    await place(B.outlet_id),
  );
  for (const k of ["orders", "grants", "stock", "transfers"] as const)
    await shop[k](false);
  // One of the two closing outlets is free. It must wait for the other.
  await outlet(b, "Cabang C");
  const starting = await order(b, "business", [B.outlet_id]);
  await pay(B, starting);
  const held = await view(b);
  assert.deepEqual(
    [held.state, held.invoices[0].state, held.invoices[0].applied],
    ["trial", "paid", false],
  );
  await refused(order(b, "professional", undefined, 409), "CHANGE_PENDING");
  const go = "/subscriptions/" + held.subscription_id + "/change";
  await refused(
    b.api(go, target(starting, "business", held.today), uuid(), 409),
    "PLAN_CAP",
    { shifts: 1 },
  );
  assert.equal((await view(b)).outlets.length, 3);
  await shop.shifts(false);
  const moved = await b.api(go, target(starting, "business", held.today));
  assert.equal(moved.effective_date, held.today);
  assert.deepEqual(
    [(await view(b)).plan, (await names(b)).length],
    ["business", 1],
  );
  console.log(
    "PASS BILLING stop ends at the paid date, a paid plan waits for an open shift and then starts",
  );

  // UAT-52: the last slot, two requests, one winner. Nothing is charged.
  await admin.query(
    "update pos.entitlement set quota=2 where tenant_id=$1 and feature_code='outlets'",
    [B.tenant_id],
  );
  const bills = await count("pos.platform_invoice where tenant_id=$1", [
    B.tenant_id,
  ]);
  await rival.query("begin");
  await rival.query("lock table pos.outlet in share row exclusive mode");
  const send = (name: string) =>
    fetch(url + "/api/v1/outlets", {
      method: "POST",
      headers: {
        origin: process.env.APP_ORIGIN!,
        cookie: b.cookie,
        "Content-Type": "application/json",
        "X-CSRF-Token": b.csrf,
        "Idempotency-Key": uuid(),
      },
      body: JSON.stringify({ name, timezone: "Asia/Makassar" }),
    }).then((r) => r.status);
  const race = Promise.all([send("Satu"), send("Dua")]);
  for (let i = 0; i < 100; i++) {
    if ((await count("pg_locks where not granted")) >= 2) break;
    await wait(50);
  }
  await rival.query("commit");
  assert.deepEqual((await race).sort(), [201, 409]);
  assert.equal(
    await count("pos.outlet where tenant_id=$1 and archived_at is null", [
      B.tenant_id,
    ]),
    2,
  );
  assert.equal(
    await count("pos.platform_invoice where tenant_id=$1", [B.tenant_id]),
    bills,
  );
  // Platform money never enters the store's books.
  for (const table of ["cash_move", "payment_attempt", "provider_inbox"])
    assert.equal(
      await count(`pos.${table} where tenant_id=any($1)`, [[t, B.tenant_id]]),
      0,
      table,
    );
  console.log(
    "PASS BILLING last slot taken once without a new invoice, no store cash or QRIS rows",
  );
  writeFileSync(
    process.env.CONTRACT_SAMPLE!,
    JSON.stringify({
      ChangePlanInput: input,
      ChangePlanResult: confirmed,
      GetPlanResult: plan,
      Error: conflict,
    }),
  );
} finally {
  sink.close();
  await app.close();
  await db.end();
  await rival.end();
  await admin.end();
}
