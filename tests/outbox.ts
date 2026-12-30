// Shared transaction and outbox under contention and failure. Uses its own
// database, because journals cannot be cleaned up afterwards.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { randomBytes, randomUUID as uuid } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { Client } from "pg";
assert.equal(process.env.FIXTURE_MODE, "isolated");
const root = new URL(process.env.MIGRATION_URL!);
assert.deepEqual(
  [root.hostname, root.port, root.search],
  ["127.0.0.1", "55432", ""],
);
const name = "qa_outbox_" + randomBytes(6).toString("hex");
const at = (url: string) => {
  const u = new URL(url);
  u.pathname = "/" + name;
  return u.href;
};
const admin = new Client({ connectionString: root.href });
await admin.connect();
await admin.query(`create database ${name}`);
process.env.DATABASE_URL = at(process.env.DATABASE_URL!);
const { db, scoped, record, consume } = await import("../packages/db/index");
const { runner } = await import("../apps/worker/queue");
const owner = new Client({ connectionString: at(root.href) });
try {
  const migrated = spawnSync(
    process.execPath,
    ["--import", "tsx", "packages/db/migrate.ts"],
    {
      encoding: "utf8",
      env: { ...process.env, ORG_LOCAL: "", MIGRATION_URL: at(root.href) },
    },
  );
  assert.equal(migrated.status, 0, migrated.stderr);
  await owner.connect();
  const [a, b] = [uuid(), uuid()];
  for (const t of [a, b])
    await owner.query(
      "insert into pos.tenant(id,name,locale,timezone,profiles,state) values($1,'QA','id','Asia/Jakarta','[]','trial')",
      [t],
    );
  const one = async (t: string, sql: string, args: unknown[] = []) =>
    (await scoped(t, (c) => c.query(sql, args))).rows[0];
  // Every committed operation has exactly one document, audit and event.
  const reconcile = async (t: string, n: number) =>
    assert.deepEqual(
      await one(
        t,
        `select count(*)::int operations,
         count(*) filter(where status='committed' and result is not null and completed_at is not null)::int committed,
         (select count(*)::int from pos.document) documents,
         (select count(*)::int from pos.audit_event) audits,
         (select count(*)::int from pos.outbox) events,
         (select count(*)::int from pos.operation o where 1<>(select count(*) from pos.document d where d.operation_id=o.id)
          or 1<>(select count(*) from pos.audit_event e where e.operation_id=o.id and e.correlation_id=o.id)
          or 1<>(select count(*) from pos.outbox x where x.operation_id=o.id and x.correlation_id=o.id)) broken
         from pos.operation`,
      ),
      {
        operations: n,
        committed: n,
        documents: n,
        audits: n,
        events: n,
        broken: 0,
      },
    );

  // UAT-15: one key pressed twenty times, then different keys.
  const id = uuid();
  const same = await Promise.all(
    Array.from({ length: 20 }, () => record(a, "qa", id, "test", "1")),
  );
  for (const r of same) assert.deepEqual(r, same[0]);
  await reconcile(a, 1);
  await Promise.all(
    [uuid(), uuid()].map((k) => record(a, "qa", k, "test", "1")),
  );
  await reconcile(a, 3);
  assert.deepEqual(
    (await one(a, "select result from pos.operation where id=$1", [id])).result,
    same[0],
  );
  // Same key racing with different content: one content wins everywhere.
  const race = uuid();
  const mixed = await Promise.allSettled(
    Array.from({ length: 10 }, (_, i) =>
      record(a, "qa", race, "test", String(i % 2)),
    ),
  );
  const won = mixed.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  assert.equal(won.length, 5);
  for (const r of won) assert.deepEqual(r, won[0]);
  for (const r of mixed)
    if (r.status === "rejected") assert.match(r.reason.message, /OP_CONFLICT/);
  for (const [actor, action] of [
    ["other", "test"],
    ["qa", "other"],
  ])
    await assert.rejects(record(a, actor, id, action, "1"), /OP_CONFLICT/);
  await reconcile(a, 4);
  // The same key in another tenant is unrelated.
  assert.notDeepEqual(await record(b, "qa", id, "test", "1"), same[0]);
  await reconcile(b, 1);
  console.log(
    "PASS 20 parallel replays, content race, actor, tenant isolation",
  );

  // A failure at any step leaves nothing, and the same key works afterwards.
  const retry = uuid();
  for (const table of ["document", "audit_event", "outbox", "operation"]) {
    const event = table === "operation" ? "update" : "insert";
    await owner.query(
      `create function public.fail() returns trigger language plpgsql as $$ begin raise exception 'forced'; end $$;
       create trigger fail before ${event} on pos.${table} for each row execute function public.fail()`,
    );
    await assert.rejects(record(a, "qa", retry, "test", "1"), /forced/);
    await owner.query("drop function public.fail() cascade");
    await reconcile(a, 4);
  }
  await record(a, "qa", retry, "test", "1");
  await reconcile(a, 5);
  console.log("PASS rollback at document, audit, outbox and completion");

  // Parallel deliveries of one event apply one effect.
  const event = (
    await one(a, "select id from pos.outbox where operation_id=$1", [id])
  ).id;
  const effects = await Promise.all(
    Array.from({ length: 10 }, () => consume(a, event)),
  );
  assert.equal(effects.filter(Boolean).length, 1);
  assert.equal(await consume(b, event), false);
  assert.equal(await consume(a, uuid()), false);
  assert.equal(
    (await one(a, "select watermark from pos.projection_cursor")).watermark,
    "1",
  );
  console.log("PASS 10 parallel deliveries, foreign and unknown events");

  // A full batch of failing events must not starve a healthy one.
  const t = uuid();
  await owner.query(
    "insert into pos.tenant(id,name,locale,timezone,profiles,state) values($1,'QA','id','Asia/Jakarta','[]','trial')",
    [t],
  );
  for (let i = 0; i < 100; i++) await record(t, "qa", uuid(), "test", "1");
  const bad = new Set(
    (await scoped(t, (c) => c.query("select id from pos.outbox"))).rows.map(
      (r) => r.id,
    ),
  );
  const good = uuid();
  await record(t, "qa", good, "test", "1");
  const state = () =>
    one(
      t,
      "select state,attempts::int,next_attempt_at>now() later from pos.outbox where operation_id=$1",
      [good],
    );
  let failing = true;
  const r = runner((tenant, item) => {
    if (failing && bad.has(item)) throw Error("forced consumer failure");
    return consume(tenant, item);
  });
  try {
    for (let i = 0; i < 40 && (await state()).state !== "sent"; i++) {
      await r.scan(t);
      await delay(500);
    }
    assert.equal((await state()).state, "sent", "healthy event starved");
    console.log("PASS 100 failing events do not block a healthy one");

    // Deferred with backoff, then delivered once each after recovery.
    const settle = async (want: string, n: number) => {
      for (let i = 0; i < 60; i++) {
        await r.scan(t);
        const row = await one(
          t,
          "select count(*)::int n from pos.outbox where " + want,
        );
        if (row.n === n) return;
        await delay(250);
      }
      throw Error("Timeout: " + want);
    };
    await settle("state='ready' and attempts=1", 100);
    assert.deepEqual(
      await one(
        t,
        "select bool_and(next_attempt_at between now() and now()+interval '5 seconds') soon from pos.outbox where attempts=1 and state='ready'",
      ),
      { soon: true },
    );
    failing = false;
    await settle("state='sent'", 101);
    // The tenth failed cycle parks the event until an operator requeues it.
    failing = true;
    const last = uuid();
    await record(t, "qa", last, "test", "1");
    const parked = (
      await one(t, "select id from pos.outbox where operation_id=$1", [last])
    ).id;
    bad.add(parked);
    await scoped(t, (c) =>
      c.query("update pos.outbox set attempts=9 where id=$1", [parked]),
    );
    await settle("state='dead' and attempts=10", 1);
    failing = false;
    await r.scan(t);
    await delay(1000);
    await settle("state='dead'", 1);
    const sql = readFileSync("ops/requeue.sql", "utf8")
      .replace(":'tenant'", `'${t}'`)
      .replace(/^--.*$/gm, "");
    await db.query(sql);
    await settle("state='sent'", 102);
    await reconcile(t, 102);
    assert.deepEqual(
      await one(
        t,
        "select watermark::int,(select count(*)::int from pos.consumer_inbox) receipts from pos.projection_cursor",
      ),
      { watermark: 102, receipts: 102 },
    );
    console.log(
      "PASS backoff, recovery, dead letter, requeue, one effect each",
    );
  } finally {
    await r.close();
  }
} finally {
  await db.end();
  await owner.end();
  await admin.query(`drop database if exists ${name} with (force)`);
  await admin.end();
}
