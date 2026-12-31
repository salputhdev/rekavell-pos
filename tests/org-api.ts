import { inbox } from "./inbox";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import { Client } from "pg";
import { auth, start } from "../apps/api/server";
import { db, scoped } from "../packages/db/index";
import { localOrg } from "../packages/db/local";
import { profile } from "../packages/domain/organization";
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const mailbox = await inbox();
const app = await start(0);
const url = await app.getUrl();
const origin = process.env.APP_ORIGIN!;
const example = {
  name: "Kertas Pagi",
  profiles: ["retail"],
  timezone: "Asia/Jakarta",
  locale: "id-ID",
};
async function account() {
  const body = { email: uuid() + "@example.org", password: uuid(), name: "QA" };
  const { user } = await auth.api.signUpEmail({ body });
  const login = () =>
    fetch(url + "/api/auth/sign-in/email", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  assert.equal((await login()).status, 403);
  const link = await mailbox.next();
  const verification = await fetch(link.replace(origin, url), {
    redirect: "manual",
  });
  assert.equal(
    verification.headers.get("location"),
    origin + "/start?verified=1",
  );
  // One signed-in browser. A second call gives the same account another session.
  async function enter() {
    const response = await login();
    assert.equal(response.status, 200);
    const cookie = response.headers.get("set-cookie")!.split(";")[0];
    const session = () =>
      fetch(url + "/api/v1/session", { headers: { cookie } });
    const csrf = (await session()).headers.get("x-csrf-token")!;
    const send = async (
      data: unknown,
      key = uuid(),
      path = "/tenants",
      token = csrf,
    ) => {
      const r = await fetch(url + "/api/v1" + path, {
        method: "POST",
        headers: {
          origin,
          cookie,
          "X-CSRF-Token": token,
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify(data),
      });
      const value = await r.json();
      if (!r.ok) assert.equal(value.request_id, r.headers.get("x-request-id"));
      return { status: r.status, value };
    };
    return { send, session };
  }
  return { id: user.id, enter, ...(await enter()) };
}
try {
  const anon = await fetch(url + "/api/v1/tenants", {
    method: "POST",
    headers: { origin },
  });
  assert.equal(anon.status, 401);
  const a = await account(),
    b = await account();
  assert.equal((await a.send(example, uuid(), "/tenants", "bad")).status, 403);
  for (const bad of [
    { name: " " },
    { profiles: [] },
    { profiles: ["retail", "retail"] },
    { profiles: ["other"] },
    { timezone: "unknown" },
    { locale: "" },
    { tenant_id: uuid() },
    { role: "owner" },
    { subject_id: b.id },
  ]) {
    assert.equal((await a.send({ ...example, ...bad })).status, 422);
  }
  assert(profile.safeParse(example).success);
  const key = uuid();
  // An account that loses its verification mid-session cannot activate a business.
  const verified = (value: boolean) =>
    admin.query('update public."user" set "emailVerified"=$2 where id=$1', [
      a.id,
      value,
    ]);
  await verified(false);
  const held = await a.send(example, key);
  assert.deepEqual([held.status, held.value.code], [403, "EMAIL_UNVERIFIED"]);
  assert.equal((await a.session()).status, 403);
  assert.equal(
    (await admin.query("select 1 from public.pos_first_business")).rowCount,
    0,
  );
  await verified(true);
  await admin.query(
    `create function public.qa_stop() returns trigger language plpgsql as $$begin raise exception 'test rollback';end$$;create trigger qa_stop before insert on pos.outbox for each row execute function public.qa_stop()`,
  );
  try {
    assert.equal((await a.send(example, key)).status, 503);
    for (const table of [
      "public.pos_first_business",
      "pos.tenant",
      "pos.membership",
      "pos.outlet",
      "pos.operation",
      "pos.audit_event",
      "pos.role_assignment",
      "pos.onboarding_step",
      "pos.outbox",
    ])
      assert.equal((await admin.query("select 1 from " + table)).rowCount, 0);
  } finally {
    await admin.query(
      "drop trigger qa_stop on pos.outbox;drop function public.qa_stop()",
    );
  }
  console.log(
    "PASS anonymous, unverified before and after login, CSRF, 9 invalid inputs. Outbox failure rolled back claim and all 8 business tables.",
  );
  const second = await a.enter();
  // Hold the first insert until all four requests are inside the database.
  await admin.query("begin;lock table pos.tenant in share row exclusive mode");
  const pending = Promise.all([
    a.send(example, key),
    second.send(example, key),
    a.send(example),
    second.send(example),
  ]);
  try {
    for (let i = 0; ; i++) {
      const { rowCount } = await admin.query(
        "select distinct pid from pg_locks where not granted",
      );
      if (rowCount === 4) break;
      assert(i < 100, "requests did not overlap");
      await new Promise((r) => setTimeout(r, 50));
    }
  } finally {
    await admin.query("commit");
  }
  const replies = await pending;
  for (const reply of replies) {
    assert.equal(reply.status, 201);
    assert.deepEqual(reply.value, replies[0].value);
  }
  const created = replies[0].value;
  const conflict = await a.send({ ...example, name: "Berubah" }, key);
  assert.deepEqual(
    [conflict.status, conflict.value.code],
    [409, "OP_CONFLICT"],
  );
  assert.equal((await a.send({ ...example, name: "Berubah" })).status, 409);
  assert.equal(
    (await b.send({ step: "practice" }, uuid(), "/session/onboarding")).status,
    403,
  );
  const other = await b.send(example, key);
  assert.equal(other.status, 201);
  assert.notEqual(other.value.tenant_id, created.tenant_id);
  await scoped(created.tenant_id, async (c) => {
    for (const t of [
      "tenant",
      "membership",
      "outlet",
      "role_assignment",
      "onboarding_step",
      "operation",
      "audit_event",
      "outbox",
    ])
      assert.equal((await c.query("select 1 from pos." + t)).rowCount, 1, t);
    const {
      rows: [row],
    } = await c.query(
      "select r.role_code,m.subject_id,e.event_type,e.correlation_id=a.correlation_id as same from pos.membership m join pos.role_assignment r on m.id=r.membership_id cross join pos.outbox e join pos.audit_event a on e.operation_id=a.operation_id",
    );
    assert.deepEqual(row, {
      role_code: "owner",
      subject_id: a.id,
      event_type: "tenant.created",
      same: true,
    });
  });
  assert.equal(
    (await db.query("select * from public.pos_first_business")).rowCount,
    0,
  );
  const choice = {
    membership_id: created.membership_id,
    outlet_id: created.outlet_id,
  };
  assert.equal((await b.send(choice, uuid(), "/session/scope")).status, 403);
  assert.equal((await a.send(choice, uuid(), "/session/scope")).status, 200);
  assert.deepEqual((await (await a.session()).json()).permissions, [
    "organization.setup",
  ]);
  console.log(
    "PASS 4 concurrent submissions from 2 sessions, same and different keys, 1 organization, owner, outlet, audit and event. Separate account reusing same key is isolated.",
  );
  const step = (v: unknown) => a.send(v, uuid(), "/session/onboarding");
  assert.equal((await step({ step: "practice" })).status, 409);
  const mods = { step: "modules", enabled: ["inventory"] };
  assert.equal((await step(mods)).value.step, "practice");
  assert.equal((await step(mods)).value.step, "practice");
  assert.equal((await step({ ...mods, enabled: [] })).status, 409);
  assert.equal((await step({ step: "practice" })).value.step, "complete");
  assert.equal((await step({ step: "practice" })).value.step, "complete");
  assert.equal((await (await a.session()).json()).onboarding.step, "complete");
  assert.deepEqual((await a.send(example, key)).value, created);
  assert.equal((await a.send({}, uuid(), "/orders")).status, 404);
  await admin.query(
    "update pos.membership set state='blocked' where subject_id=$1",
    [a.id],
  );
  assert.equal((await a.send(example, key)).status, 403);
  assert.equal((await a.session()).status, 403);
  assert.equal((await step(mods)).status, 403);
  console.log(
    "PASS step order, duplicate progress, snapshot replay, no real checkout, blocked owner denied",
  );
  writeFileSync(
    process.env.CONTRACT_SAMPLE!,
    JSON.stringify({
      CreateTenantInput: example,
      CreateTenantResult: created,
      Error: conflict.value,
    }),
  );
} finally {
  mailbox.close();
  await app.close();
  await db.end();
  await admin.end();
}
