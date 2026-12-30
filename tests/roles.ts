// Real pos_runtime against every tenant table. Run on an isolated synthetic
// database after fixture grants are revoked. Usage: roles.ts <expected-grants>
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { Client } from "pg";
import { db, guard, scoped } from "../packages/db/index";
assert.equal(process.env.FIXTURE_MODE, "isolated");
for (const key of ["MIGRATION_URL", "DATABASE_URL"]) {
  const u = new URL(process.env[key]!);
  assert.deepEqual([u.hostname, u.search], ["127.0.0.1", ""]);
  assert(["55432", "55439"].includes(u.port)); // 55439: recovery drill
}
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const list = async (sql: string) => (await admin.query(sql)).rows;
try {
  await guard();
  const tables: string[] = (
    await list(
      "select relname from pg_class where relnamespace='pos'::regnamespace and relkind in ('r','p') order by 1",
    )
  ).map((r) => r.relname);
  assert(tables.length >= 142);

  // Catalog: forced RLS, exactly one tenant policy, no owner-rights bypass.
  assert.deepEqual(
    await list(
      `select c.relname from pg_class c where relnamespace='pos'::regnamespace and relkind in ('r','p')
       and not (relrowsecurity and relforcerowsecurity and 1=(select count(*) from pg_policy p where p.polrelid=c.oid
       and p.polcmd='*' and p.polpermissive and p.polroles='{0}'
       and pg_get_expr(p.polqual,c.oid)=format('(%s = (NULLIF(current_setting(''app.tenant_id''::text, true), ''''::text))::uuid)',case relname when 'tenant' then 'id' else 'tenant_id' end)
       and coalesce(pg_get_expr(p.polwithcheck,c.oid),pg_get_expr(p.polqual,c.oid))=pg_get_expr(p.polqual,c.oid)))`,
    ),
    [],
  );
  assert.deepEqual(
    await list(
      "select relname from pg_class where relnamespace='pos'::regnamespace and relkind in ('v','m','f')",
    ),
    [],
  );
  assert.deepEqual(
    await list(
      "select proname from pg_proc where pronamespace='pos'::regnamespace and prosecdef",
    ),
    [],
  );
  // Every FK between tenant tables carries the tenant on both sides.
  assert.deepEqual(
    await list(
      `select conrelid::regclass::text source,conname from pg_constraint k where contype='f'
       and connamespace='pos'::regnamespace and confrelid in (select oid from pg_class where relnamespace='pos'::regnamespace)
       and not exists(select 1 from generate_subscripts(conkey,1) i
       join pg_attribute s on s.attrelid=conrelid and s.attnum=conkey[i]
       join pg_attribute t on t.attrelid=confrelid and t.attnum=confkey[i]
       where s.attname='tenant_id' and t.attname=case when confrelid='pos.tenant'::regclass then 'id' else 'tenant_id' end)`,
    ),
    [],
  );
  console.log(
    `PASS ${tables.length} tables, one forced tenant policy each, tenant in every FK`,
  );

  // Reads: the login role sees exactly its tenant, and nothing without one.
  const tenants: string[] = (
    await list("select id from pos.tenant order by id")
  ).map((r) => r.id);
  let compared = 0;
  for (const t of tables) {
    assert.equal((await db.query(`select 1 from pos.${t}`)).rowCount, 0, t);
    const key = t === "tenant" ? "id" : "tenant_id";
    for (const id of tenants) {
      const seen = await scoped(
        id,
        async (c) =>
          (
            await c.query(
              `select count(*)::int n,count(*) filter(where ${key}<>$1)::int other from pos.${t}`,
              [id],
            )
          ).rows[0],
      );
      const [{ n }] = (
        await admin.query(
          `select count(*)::int n from pos.${t} where ${key}=$1`,
          [id],
        )
      ).rows;
      assert.deepEqual(seen, { n, other: 0 }, t);
      if (n) compared++;
    }
  }
  console.log(
    `PASS runtime reads: 0 rows without tenant, ${tenants.length} tenants match, ${compared} non-empty table views`,
  );

  // Writes: widen grants inside a transaction that is always rolled back, so
  // the policy, not a missing grant, is what rejects the foreign tenant.
  const own = uuid();
  await admin.query("begin");
  try {
    await admin.query(
      "grant insert on all tables in schema pos to pos_runtime",
    );
    await admin.query("set local role pos_runtime");
    await admin.query("select set_config('app.tenant_id',$1,true)", [own]);
    for (const t of tables) {
      const key = t === "tenant" ? "id" : "tenant_id";
      for (const target of [uuid(), own]) {
        await admin.query("savepoint s");
        let message = "";
        try {
          await admin.query(`insert into pos.${t}(${key}) values($1)`, [
            target,
          ]);
        } catch (e) {
          message = (e as Error).message;
        }
        await admin.query("rollback to savepoint s");
        assert.equal(
          /violates row-level security policy/.test(message),
          target !== own,
          `${t}: ${message}`,
        );
      }
    }
  } finally {
    await admin.query("rollback");
  }
  console.log(`PASS foreign tenant writes rejected on ${tables.length} tables`);

  // Pool reuse through the production helper.
  const pid = (c: { query: typeof db.query }) =>
    c.query(
      "select pg_backend_pid() pid,nullif(current_setting('app.tenant_id',true),'') tenant",
    );
  const [x, y] = [uuid(), uuid()];
  const first = (await scoped(x, pid)).rows[0];
  assert.equal(first.tenant, x);
  assert.deepEqual((await pid(db)).rows[0], { pid: first.pid, tenant: null });
  await assert.rejects(
    scoped(y, (c) => c.query("select 1/0")),
    /division by zero/,
  );
  assert.deepEqual((await pid(db)).rows[0], { pid: first.pid, tenant: null });
  assert.deepEqual((await scoped(y, pid)).rows[0], {
    pid: first.pid,
    tenant: y,
  });
  console.log("PASS same connection reused after commit and rollback");

  for (const sql of [
    "set role postgres",
    "alter table pos.tenant disable row level security",
    "drop policy tenant_scope on pos.tenant",
    "create table pos.x(id int)",
    "create table public.x(id int)",
    "truncate pos.audit_event",
    "delete from pos.audit_event",
    "update pos.audit_event set action='x'",
    "update pos.payment set allocated=1",
    "update pos.bill_part set paid=1",
    "update pos.deposit_balance set remaining=1",
  ])
    await assert.rejects(
      db.query(sql),
      (e: { code?: string }) => e.code === "42501",
      sql,
    );
  // set_config bypass attempt: a superuser-only or owner-only switch.
  await assert.rejects(
    db.query("set session_replication_role=replica"),
    /permission denied/,
  );
  console.log("PASS runtime cannot escalate, alter schema or rewrite journals");

  const acl = await list(
    `with acl as (
      select n.nspname||'.'||c.relname obj,x.grantee,x.privilege_type p from pg_class c join pg_namespace n on n.oid=c.relnamespace,aclexplode(c.relacl) x where n.nspname in ('pos','public')
      union all select n.nspname||'.'||c.relname||'('||a.attname||')',x.grantee,x.privilege_type from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace,aclexplode(a.attacl) x where n.nspname in ('pos','public')
      union all select 'schema '||nspname,x.grantee,x.privilege_type from pg_namespace,aclexplode(nspacl) x where nspname in ('pos','public')
      union all select 'function pos.'||proname,x.grantee,x.privilege_type from pg_proc,aclexplode(coalesce(proacl,acldefault('f',proowner))) x where pronamespace='pos'::regnamespace)
    select case grantee when 0 then 'PUBLIC' else 'pos_runtime' end collate "C" who,obj collate "C" obj,string_agg(p,',' order by p) p
    from acl where grantee=0 or grantee='pos_runtime'::regrole group by 1,2 order by 1,2`,
  );
  const plain = (r: { who: string; obj: string; p: string }) =>
    r.who === "pos_runtime" &&
    r.p === "SELECT" &&
    tables.includes(r.obj.replace(/^pos\./, ""));
  const granted = [
    ...acl.filter((r) => !plain(r)).map((r) => `${r.who} ${r.obj} ${r.p}`),
    `pos_runtime other pos tables (${acl.filter(plain).length}) SELECT`,
  ];
  if (process.argv[2] === "--print") console.log(granted.join("\n"));
  else {
    const expected = readFileSync(process.argv[2], "utf8").trim().split("\n");
    assert.deepEqual(granted, expected);
    console.log(`PASS runtime grants match ${process.argv[2]}`);
  }
} finally {
  await admin.end();
  await db.end();
}
