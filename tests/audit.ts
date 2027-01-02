import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Client } from "pg";
import { start } from "../apps/api/server";
import { ATTEMPTS, deliver, fanOut, notifyAll } from "../apps/worker/notify";
import { db, scoped } from "../packages/db";
import { audit } from "../packages/db/audit";
import { localOrg } from "../packages/db/local";
import { inbox } from "./inbox";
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
  return r;
}
async function business(a: Account, name: string) {
  const biz = await a.api(
    "/tenants",
    { name, profiles: ["retail"], timezone: "Asia/Jakarta", locale: "id-ID" },
    uuid(),
    201,
  );
  await select(a, biz);
  return biz as Scope & { tenant_id: string };
}
type Row = {
  audit_id: string;
  action: string;
  aggregate_id: string;
  actor_name: string;
  outlet_id: string | null;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  detail: Record<string, unknown>;
  deliveries: { job_id: string; recipient: string; state: string }[];
};
try {
  const a = await account("Andi"),
    b = await account("Beni"),
    citra = await account("Citra"),
    dodi = await account("Dodi"),
    eka = await account("Eka");
  const A = await business(a, "Toko Audit A"),
    B = await business(b, "Toko Audit B"),
    t = A.tenant_id;
  await refused(a.api("/audit-events", undefined, uuid(), 403), "MFA_REQUIRED");
  await a.elevate();
  await b.elevate();
  const second = (
    await a.api(
      "/outlets",
      { name: "Cabang Dua", timezone: "Asia/Jakarta" },
      uuid(),
      201,
    )
  ).outlet_id as string;
  await a.api("/iam/outlets/" + second + "/activate", {
    expected_version: "1",
    cutoff: "04:00",
  });
  async function hire(who: Account, role: string, outlet_id: string) {
    await a.api(
      "/invitations",
      { email: who.email, role, outlet_id },
      uuid(),
      201,
    );
    const m = await who.api("/invitations/accept", {
      token: await sink.next(),
    });
    const scope = { membership_id: m.membership_id as string, outlet_id };
    await select(who, scope);
    return scope;
  }
  const C = await hire(citra, "manager", A.outlet_id),
    D = await hire(dodi, "manager", second),
    E = await hire(eka, "cashier", A.outlet_id);
  const version = async (id: string) =>
    (await one("select version::text from pos.membership where id=$1", [id]))
      .version;
  const assign = async (
    id: string,
    roles: string[],
    outlets = [A.outlet_id],
    key = uuid(),
    expected = 200,
  ) =>
    a.api(
      "/memberships/" + id + "/roles",
      { roles, outlets, expected_version: await version(id) },
      key,
      expected,
    );
  const totals = async () =>
    one(
      `select (select count(*)::int from pos.audit_event where tenant_id=$1) audits,
 (select count(*)::int from pos.notification_job where tenant_id=$1) jobs,
 (select count(*)::int from pos.outbox where tenant_id=$1) events`,
      [t],
    );
  const read = async (query = ""): Promise<Row[]> =>
    (await a.api("/audit-events?limit=200" + query)).items;

  // No history, no change.
  const before = await totals();
  await admin.query(
    `create function public.qa_stop() returns trigger language plpgsql as $$begin raise exception 'test rollback';end$$;create trigger qa_stop before insert on pos.audit_event for each row execute function public.qa_stop()`,
  );
  const lost = uuid();
  try {
    await refused(
      assign(E.membership_id, ["manager"], undefined, lost, 503),
      "TEMPORARY_UNAVAILABLE",
    );
  } finally {
    await admin.query(
      "drop trigger qa_stop on pos.audit_event;drop function public.qa_stop()",
    );
  }
  assert.deepEqual(await totals(), before);
  assert.deepEqual(
    await one(
      "select array_agg(role_code) roles,(select count(*)::int from pos.operation where id=$2) n from pos.role_assignment where membership_id=$1 and revoked_at is null",
      [E.membership_id, lost],
    ),
    { roles: ["cashier"], n: 0 },
  );
  console.log("PASS AUDIT failed history cancels the change it describes");

  // One change keeps both values. Prices have no service yet, so the shared
  // writer is called the way FR-PRC will call it.
  const item = uuid();
  await scoped(t, (c) =>
    audit(c, {
      tenant: t,
      actor: a.id,
      actorName: "Andi",
      targetName: "Pulpen biru",
      outlet: A.outlet_id,
      action: "price.changed",
      aggregate: item,
      correlation: uuid(),
      before: { price: "3000", version: "1" },
      after: { price: "3500", version: "2" },
      detail: { approver_email: "atasan@contoh.id", pin: "123456" },
    }),
  );
  const [price, ...rest] = await read("&aggregate_id=" + item);
  assert.equal(rest.length, 0);
  assert.deepEqual(
    [price.before, price.after, price.detail],
    [
      { price: "3000", version: "1" },
      { price: "3500", version: "2" },
      { approver_email: "a***@contoh.id", pin: "[dirahasiakan]" },
    ],
  );
  await assign(E.membership_id, ["manager"]);
  await assign(E.membership_id, ["cashier"]);
  const [back, up] = await read("&aggregate_id=" + E.membership_id);
  assert.deepEqual(
    [up.before, up.after, back.before, back.after],
    [
      { roles: ["cashier"] },
      { roles: ["manager"] },
      { roles: ["manager"] },
      { roles: ["cashier"] },
    ],
  );
  const opened = (await read("&aggregate_id=" + second)).find(
    (x) => x.action === "outlet.activated",
  )!;
  assert.deepEqual(
    [opened.before.cutoff, opened.after.cutoff],
    ["00:00", "04:00"],
  );
  const { rows: stored } = await admin.query(
    "select redacted::text from pos.audit_event",
  );
  for (const { redacted } of stored)
    for (const who of [a, b, citra, dodi, eka])
      for (const bad of [who.email, who.sid, who.csrf])
        assert(!redacted.includes(bad));
  console.log(
    "PASS AUDIT one price change keeps two versions, role and outlet changes keep old and new values, contacts masked, no session or token stored",
  );

  // Recipients follow the outlet. Repeats add nothing.
  const settled = await totals();
  await Promise.all([fanOut(t), fanOut(t), fanOut(t)]);
  await fanOut(t);
  const event = await one("select id from pos.audit_event where id=$1", [
    back.audit_id,
  ]);
  const jobs = async (id: string) =>
    (
      await admin.query(
        "select j.channel,m.display_name who,j.state from pos.notification_job j join pos.membership m on m.id::text=j.recipient_ref where audit_event_id=$1 order by 1,2",
        [id],
      )
    ).rows.map((r) => [r.channel, r.who, r.state].join(" "));
  assert.deepEqual(await jobs(event.id), [
    "app Andi sent",
    "app Citra sent",
    "email Andi queued",
    "email Citra queued",
  ]);
  const written = await totals();
  assert.equal(written.audits, settled.audits);
  assert.equal(written.events, settled.events);
  // A replayed event meets the unique key instead of a second job.
  await admin.query(
    "update pos.outbox set state='ready' where event_type='audit.recorded' and tenant_id=$1",
    [t],
  );
  await fanOut(t);
  assert.deepEqual(await totals(), written);

  // The mail server is down. The change stays, the job waits longer each time.
  const due = (sql = "") =>
    admin.query(
      "update pos.notification_job set next_attempt_at=now()-interval '1 second' where channel='email' and tenant_id=$1 and state in ('queued','sending')" +
        sql,
      [t],
    );
  const down = async () => {
    throw Error("smtp down");
  };
  const job = (
    await one(
      "select j.id from pos.notification_job j where audit_event_id=$1 and channel='email' and recipient_ref=$2",
      [back.audit_id, A.membership_id],
    )
  ).id as string;
  const status = () =>
    one(
      `select state,(select count(*)::int from pos.delivery_attempt where notification_job_id=j.id) tries,
 (select error_code from pos.delivery_attempt where notification_job_id=j.id order by attempt_no desc limit 1) code,
 extract(epoch from next_attempt_at-now())::float wait from pos.notification_job j where id=$1`,
      [job],
    );
  let previous = 0;
  for (let n = 1; n <= ATTEMPTS; n++) {
    await due();
    await deliver(t, down);
    const s = await status();
    assert.deepEqual([s.tries, s.code], [n, "NOTIFY_RETRYABLE"]);
    assert.equal(s.state, n === ATTEMPTS ? "failed" : "queued");
    assert(s.wait > previous, "backoff grows");
    previous = s.wait;
  }
  assert.equal(await deliver(t), 0);
  assert.equal(sink.alerts.length, 0);
  assert.equal((await read("&aggregate_id=" + E.membership_id)).length, 3);

  // A person sends it again: same job, same history.
  const resend = "/iam/deliveries/" + job + "/resend";
  await refused(b.api(resend, {}, uuid(), 404), "NOT_FOUND");
  await refused(citra.api(resend, {}, uuid(), 403), "SCOPE_DENIED");
  const calm = await totals(),
    key = uuid();
  const queued = await a.api(resend, {}, key);
  assert.deepEqual(await a.api(resend, {}, key), queued);
  await refused(a.api(resend, {}, uuid(), 409), "NOTIFY_RETRYABLE");
  await Promise.all([deliver(t), deliver(t), deliver(t)]);
  assert.deepEqual(
    sink.alerts.map((m) => [m.job, m.to]),
    [[job, a.email]],
  );
  assert.equal((await status()).state, "sent");
  assert.equal((await status()).tries, ATTEMPTS + 1);
  await a.api(resend, {});
  await deliver(t);
  assert.equal(sink.alerts.length, 2);
  assert.equal(sink.alerts[1].job, job);
  assert(!/Eka|Andi|Citra/.test(sink.alerts[1].text));
  assert.deepEqual(await totals(), calm);
  assert.equal((await read("&aggregate_id=" + E.membership_id)).length, 3);
  console.log(
    "PASS AUDIT one job per event, channel and recipient, 6 attempts with growing delay, resend keeps one job and one history line, mail names nobody",
  );

  // A worker dies or stalls. The next one takes over and its result stands.
  await a.api(resend, {});
  let stalls = 0;
  await deliver(t, async () => {
    if (stalls++) return;
    await due(" and id='" + job + "'");
    await deliver(t, async () => {});
  });
  assert.equal(stalls, 1);
  assert.equal((await status()).tries, ATTEMPTS + 3);
  assert.equal((await status()).state, "sent");

  // Rights end between the event and the mail.
  sink.alerts.length = 0;
  await assign(E.membership_id, [], [A.outlet_id]);
  await fanOut(t);
  await assign(C.membership_id, []);
  await deliver(t);
  assert.deepEqual(
    sink.alerts.map((m) => m.to),
    [a.email],
  );
  const blocked = await one(
    "select j.state,d.status,d.error_code from pos.notification_job j join pos.delivery_attempt d on d.notification_job_id=j.id where j.recipient_ref=$1 and d.status='blocked'",
    [C.membership_id],
  );
  assert.deepEqual(blocked, {
    state: "failed",
    status: "blocked",
    error_code: "ACCESS_REVOKED",
  });
  console.log(
    "PASS AUDIT stalled worker replaced, its late result ignored, recipient without access gets no mail",
  );

  // Warnings in the app: grouped, limited to the outlet, closed once for all.
  await fanOut(t);
  await refused(eka.api("/iam/alerts", undefined, uuid(), 403), "SCOPE_DENIED");
  await select(dodi, D);
  assert.deepEqual(
    (await dodi.api("/iam/alerts")).items.map((x: Row) => x.aggregate_id),
    [D.membership_id],
  );
  type Warning = { audit_id: string; aggregate_id: string; count: number };
  const warnings = async (who = a): Promise<Warning[]> =>
    (await who.api("/iam/alerts")).items;
  const about = async (id: string, who = a) =>
    (await warnings(who)).find((x) => x.aggregate_id === id);
  const ekaAlert = (await about(E.membership_id))!;
  assert.equal(ekaAlert.count, 4); // joined, promoted, demoted, removed
  const close = (id: string) => "/iam/alerts/" + id + "/follow";
  const note = { note: "Sudah dikonfirmasi" };
  await refused(
    dodi.api(close(ekaAlert.audit_id), note, uuid(), 404),
    "NOT_FOUND",
  );
  await refused(
    b.api(close(ekaAlert.audit_id), note, uuid(), 404),
    "NOT_FOUND",
  );
  await refused(a.api(close(price.audit_id), note, uuid(), 404), "NOT_FOUND");
  await refused(
    a.api(close(ekaAlert.audit_id), { note: " " }, uuid(), 422),
    "INVALID_INPUT",
  );
  const mine = (await about(D.membership_id, dodi))!;
  const fk = uuid(),
    done = await dodi.api(close(mine.audit_id), note, fk);
  assert.deepEqual(await dodi.api(close(mine.audit_id), note, fk), done);
  assert.equal(await about(D.membership_id), undefined);
  await a.api(close(ekaAlert.audit_id), note);
  assert.equal(await about(E.membership_id), undefined);
  await refused(
    a.api(close(ekaAlert.audit_id), note, uuid(), 404),
    "NOT_FOUND",
  );
  await assign(E.membership_id, ["cashier"]);
  await fanOut(t);
  assert.equal((await about(E.membership_id))!.count, 1);
  const trail = await read("&aggregate_id=" + E.membership_id);
  assert.deepEqual(
    trail.map((x) => x.action),
    [
      "membership.changed",
      "alert.followed",
      ...Array(4).fill("membership.changed"),
    ],
  );
  assert.equal(
    trail.find((x) => x.action === "alert.followed")!.detail.note,
    note.note,
  );
  console.log(
    "PASS AUDIT equal warnings grouped, manager limited to one outlet, follow-up closes for everyone, new event opens again",
  );

  // Reading: rights, filters, pages and its own record.
  for (const who of [dodi, eka])
    await refused(
      who.api("/audit-events", undefined, uuid(), 403),
      "SCOPE_DENIED",
    );
  const reads = () =>
    one(
      "select count(*)::int n from pos.audit_event where tenant_id=$1 and action='audit.read'",
      [t],
    );
  const { n } = await reads();
  await read("&outlet_id=" + second);
  await read("&outlet_id=" + second);
  assert.equal((await reads()).n, n + 1);
  const local = await read("&outlet_id=" + second);
  assert(local.length && local.every((x) => x.outlet_id === second));
  for (const q of [
    "&outlet_id=" + B.outlet_id,
    "&aggregate_id=" + B.membership_id,
  ])
    assert.equal((await read(q)).length, 0);
  const whole = (await read("&sort=created_at")).map((x) => x.audit_id),
    walked: string[] = [];
  let cursor = "";
  do {
    const page = await a.api(
      "/audit-events?limit=7&sort=created_at" + (cursor && "&cursor=" + cursor),
    );
    walked.push(...page.items.map((x: Row) => x.audit_id));
    cursor = page.next_cursor ?? "";
  } while (cursor);
  assert.deepEqual(walked.slice(0, whole.length), whole);
  assert.equal(new Set(walked).size, walked.length);
  const first = await a.api("/audit-events?limit=1");
  for (const q of [
    "sort=created_at&cursor=" + first.next_cursor,
    "outlet_id=" + second + "&cursor=" + first.next_cursor,
    "cursor=x",
  ])
    await refused(
      a.api("/audit-events?" + q, undefined, uuid(), 422),
      "INVALID_CURSOR",
    );
  await refused(
    b.api("/audit-events?cursor=" + first.next_cursor, undefined, uuid(), 422),
    "INVALID_CURSOR",
  );
  const error = await a.api("/audit-events?limit=0", undefined, uuid(), 422);
  const foreign = (await b.api("/audit-events?limit=200")).items as Row[];
  assert(foreign.length && foreign.every((x) => x.actor_name === "Beni"));
  // A manager who leaves one outlet loses its old warnings, not the others.
  await assign(D.membership_id, ["manager"]);
  await assign(E.membership_id, ["manager"]);
  await fanOut(t);
  const dodi2 = await dodi.login();
  await select(dodi2, D);
  assert(await about(E.membership_id, dodi2));
  await assign(D.membership_id, []);
  const dodi3 = await dodi.login();
  await select(dodi3, D);
  assert.equal(await about(E.membership_id, dodi3), undefined);
  // Every business with waiting alerts is found again after a restart.
  assert(
    (
      await one(
        "select count(*)::int n from pos.outbox where event_type='audit.recorded' and state='ready'",
      )
    ).n > 0,
  );
  await notifyAll();
  assert.equal(
    (
      await one(
        "select count(*)::int n from pos.outbox where event_type='audit.recorded' and state='ready'",
      )
    ).n,
    0,
  );
  console.log(
    "PASS AUDIT owner only, filters, stable pages, cursor bound to filter and business, reading recorded once",
  );
  writeFileSync(
    process.env.CONTRACT_SAMPLE!,
    JSON.stringify({
      ReadAuditResult: first,
      AuditItem: first.items[0],
      Error: error,
    }),
  );
} finally {
  sink.close();
  await app.close();
  await db.end();
  await admin.end();
}
