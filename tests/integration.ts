import { fixtures, a, b, uid, isolated } from "./fixtures";
import assert from "node:assert/strict";
import { db, scoped, record, consume } from "../packages/db/index";
import { auth, start } from "../apps/api/server";
import { runner } from "../apps/worker/queue";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { sql } from "drizzle-orm";
import { orm } from "../packages/db/index";
assert.equal(process.env.FIXTURE_MODE, "isolated");
isolated();
const id = uuid();
const app = await start(0);
try {
  assert.equal(
    (
      await orm.execute(
        sql`select count(*)::int n from pg_class where relnamespace='pos'::regnamespace and relrowsecurity and relforcerowsecurity`,
      )
    ).rows[0].n,
    142,
  );
  for (const t of [a, b])
    await scoped(t, async (c) => {
      await c.query(
        "insert into pos.tenant(id,name,locale,timezone,profiles,state) values($1,$2,'id','Asia/Jakarta','[]','trial')",
        [t, t === a ? "Usaha A" : "Usaha B"],
      );
      for (const code of t === a ? ["A", "T"] : ["B"]) {
        const outlet = uid(code === "A" ? 11 : code === "T" ? 12 : 13);
        await c.query(
          "insert into pos.outlet(tenant_id,id,code,name,timezone,cutoff) values($1,$2,$3,$3,'Asia/Jakarta','00:00')",
          [t, outlet, code],
        );
        for (const r of code === "A" ? ["A1", "A2"] : [code + "1"])
          await c.query(
            "insert into pos.register(tenant_id,outlet_id,code) values($1,$2,$3)",
            [t, outlet, r],
          );
      }
      await c.query(
        `with p as (insert into pos.product(tenant_id,code,name,kind) values($1,'001','QA','retail') returning id),v as (insert into pos.variant(tenant_id,product_id,sku,name,base_unit,tracking,offline_allowed) select $1,id,'001','QA','pcs','none',false from p returning id), u as (insert into pos.unit_conversion(tenant_id,variant_id,unit_code,factor) select $1,id,'pcs',1 from v returning id) insert into pos.barcode(tenant_id,unit_conversion_id,code) select $1,id,'0000123' from u`,
        [t],
      );
      assert.deepEqual(
        (
          await c.query(
            "select sku,barcode.code from pos.variant cross join pos.barcode",
          )
        ).rows,
        [{ sku: "001", code: "0000123" }],
      );
      assert.equal(
        (await c.query("select * from pos.register")).rowCount,
        t === a ? 3 : 1,
      );
    });
  assert.equal((await db.query("select * from pos.tenant")).rowCount, 0);
  await assert.rejects(
    scoped(a, (c) => c.query("update pos.tenant set name=''")),
    /check constraint/,
  );
  await assert.rejects(
    scoped(b, (c) =>
      c.query(
        "insert into pos.membership(tenant_id,subject_id,display_name,authz_version,state) values($1,'x','x',1,'active')",
        [a],
      ),
    ),
    /row-level/,
  );
  console.log("PASS RLS 142, A1 A2 T1 B1, SKU + barcode, cross-write");
  const send = () => record(a, "qa", id, "test", "1");
  const [x, y] = await Promise.all([send(), send()]);
  assert.deepEqual(x, y);
  await assert.rejects(record(a, "qa", id, "test", "2"), /CONFLICT/);
  await assert.rejects(record(a, "qa", uuid(), "", "1"));
  const rows = (t: string, table: string) =>
    scoped(t, async (c) => (await c.query("select * from pos." + table)).rows);
  for (const table of ["operation", "document", "audit_event", "outbox"]) {
    assert.equal((await rows(a, table)).length, 1);
    assert.equal((await rows(b, table)).length, 0);
  }
  const event = (await rows(a, "outbox"))[0];
  assert.equal(event.state, "ready");
  const r = runner();
  try {
    await r.scan(a);
    for (let i = 0; i < 60 && !(await rows(a, "consumer_inbox")).length; i++)
      await wait(100);
    assert.equal((await rows(a, "outbox"))[0].state, "sent");
    assert.equal(await consume(a, event.id), false);
    assert.equal((await rows(a, "consumer_inbox")).length, 1);
  } finally {
    await r.close();
  }
  console.log(
    "PASS parallel replay, conflict, isolated journal, delayed BullMQ, dedup",
  );
  await fixtures();
  const url = await app.getUrl();
  const session = url + "/api/v1/session";
  const anon = await fetch(session);
  assert.equal(anon.status, 401);
  assert.equal(
    (await anon.json()).request_id,
    anon.headers.get("x-request-id"),
  );
  const origin = process.env.APP_ORIGIN!;
  const body = { email: uuid() + "@example.org", password: uuid(), name: "QA" };
  await auth.api.signUpEmail({ body });
  await db.query(
    'update public."user" set "emailVerified"=true where email=$1',
    [body.email],
  );
  const login = await fetch(url + "/api/auth/sign-in/email", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ email: body.email, password: body.password }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  const s = await fetch(session, { headers: { cookie } });
  assert.equal(s.status, 200);
  assert.deepEqual((await s.json()).permissions, []);
  for (const [o, token, status] of [
    ["https://example.org", "x", 403],
    [origin, "x", 403],
    [origin, s.headers.get("x-csrf-token")!, 400],
  ] as const) {
    assert.equal(
      (
        await fetch(session + "/scope", {
          method: "POST",
          headers: { origin: o, cookie, "X-CSRF-Token": token },
        })
      ).status,
      status,
    );
  }
  await db.query(
    'update public.session set "expiresAt"=now() where "userId"=(select id from public."user" where email=$1)',
    [body.email],
  );
  assert.equal((await fetch(session, { headers: { cookie } })).status, 401);
  console.log("PASS Better Auth, session, origin, CSRF, expiry");
} finally {
  await app.close();
  await db.end();
}
