// Prove the schema installs with a separate, unprivileged owner. Creates and
// drops its own role and database inside the isolated cluster.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes, randomUUID as uuid } from "node:crypto";
import { Client } from "pg";
assert.equal(process.env.FIXTURE_MODE, "isolated");
const root = new URL(process.env.MIGRATION_URL!);
assert.deepEqual(
  [root.hostname, root.port, root.search],
  ["127.0.0.1", "55432", ""],
);
const name = "qa_migrator_" + randomBytes(6).toString("hex");
const password = randomBytes(32).toString("hex");
const at = (url: string, user?: string) => {
  const u = new URL(url);
  u.pathname = "/" + name;
  if (user) Object.assign(u, { username: user, password });
  return u.href;
};
const run = (args: string[], url: string) =>
  spawnSync(process.execPath, ["--import", "tsx", ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      ORG_LOCAL: "",
      MIGRATION_URL: url,
      DATABASE_URL: at(process.env.DATABASE_URL!),
    },
  });
const admin = new Client({ connectionString: root.href });
await admin.connect();
try {
  await admin.query(
    `create role ${name} login nosuperuser nobypassrls nocreatedb nocreaterole password '${password}'`,
  );
  await admin.query(`create database ${name} owner ${name}`);
  const url = at(root.href, name);
  const first = run(["packages/db/migrate.ts"], url);
  assert.equal(first.status, 0, first.stderr);
  const again = run(["packages/db/migrate.ts"], url);
  assert.notEqual(again.status, 0);
  assert.match(again.stderr, /EMPTY_DATABASE_REQUIRED/);
  const runtime = run(
    ["packages/db/migrate.ts"],
    at(process.env.DATABASE_URL!),
  );
  assert.notEqual(runtime.status, 0);
  assert.match(runtime.stderr, /Separate migrator required/);
  const owner = new Client({ connectionString: url });
  await owner.connect();
  try {
    const { rows } = await owner.query(
      "select tableowner,count(*)::int n from pg_tables where schemaname='pos' group by 1",
    );
    assert.deepEqual(rows, [{ tableowner: name, n: 142 }]);
    await assert.rejects(
      owner.query(
        "insert into pos.tenant(id,name,locale,timezone,profiles,state) values($1,'x','id','Asia/Jakarta','[]','trial')",
        [uuid()],
      ),
      /violates row-level security policy/,
    );
  } finally {
    await owner.end();
  }
  console.log(
    "PASS unprivileged migrator owns 142 tables, is bound by RLS, reruns refused, runtime cannot migrate",
  );
  const roles = run(["tests/roles.ts", "tests/grants-base.txt"], at(root.href));
  process.stdout.write(roles.stdout);
  assert.equal(roles.status, 0, roles.stderr);
} finally {
  await admin.query(`drop database if exists ${name} with (force)`);
  await admin.query(`drop role if exists ${name}`);
  await admin.end();
}
