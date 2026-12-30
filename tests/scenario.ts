// Disposable databases for test cases. The schema and sample data are built
// once as templates. Every case then receives its own identical copy.
//
//   const lab = await scenarios();
//   const { runtime, url, close } = await lab.open("opening");
//
// "opening": 24 units on hand and an approved order for 60.
// "received": the same, after 36 of those 60 units arrived.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { Client } from "pg";
import { permissions } from "../packages/domain/iam";
import { a, b, base, now, seed, uid } from "./fixtures";
export type Stage = "opening" | "received";
const people = [
  ["owner", "Pemilik"],
  ["manager", "Kepala toko"],
  ["cashier", "Kasir"],
] as const;
async function extras(c: Client, tenant: string, amounts: [string, number][]) {
  const row = (table: string, values: Record<string, unknown>) => {
    const data = { tenant_id: tenant, created_at: now, ...values };
    const keys = Object.keys(data);
    return c.query(
      `insert into pos.${table}(${keys.join(",")}) values(${keys.map((_, i) => "$" + (i + 1)).join(",")})`,
      Object.values(data),
    );
  };
  for (const [i, [role, name]] of people.entries()) {
    await row("membership", {
      id: uid(41 + i),
      subject_id: "fixture-" + role + (tenant === a ? "-a" : "-b"),
      display_name: name,
      authz_version: 1,
      state: "active",
    });
    await row("role_assignment", {
      id: uid(51 + i),
      membership_id: uid(41 + i),
      outlet_id: role === "owner" ? null : tenant === a ? uid(11) : uid(13),
      role_code: role,
      permissions: JSON.stringify(permissions[role]),
    });
  }
  await row("customer", {
    id: uid(61),
    member_no: "0001",
    display_name: "Pelanggan sintetis",
  });
  await row("price_version", {
    id: uid(71),
    revision: 1,
    state: "live",
    published_at: now,
  });
  for (const [i, [unit, amount]] of amounts.entries()) {
    const { rows } = await c.query(
      "select id from pos.unit_conversion where unit_code=$1",
      [unit],
    );
    assert.equal(rows.length, 1);
    await row("price_rule", {
      id: uid(72 + i),
      price_version_id: uid(71),
      unit_conversion_id: rows[0].id,
      tier: "normal",
      min_qty: 0,
      starts_at: "2026-01-01T00:00:00+07:00",
      amount,
      enabled: true,
    });
  }
}
export async function scenarios() {
  assert.equal(process.env.FIXTURE_MODE, "isolated");
  const root = new URL(process.env.MIGRATION_URL!);
  assert.deepEqual(
    [root.hostname, root.port, root.search],
    ["127.0.0.1", "55432", ""],
  );
  const prefix = "qa_case_" + randomBytes(6).toString("hex");
  const at = (url: string, name: string) => {
    const u = new URL(url);
    u.pathname = "/" + name;
    return u.href;
  };
  const cluster = new Client({ connectionString: root.href });
  await cluster.connect();
  const drop = (name: string) =>
    cluster.query(`drop database if exists ${name} with (force)`);
  const made = new Set<string>();
  const open = new Set<() => Promise<void>>();
  let count = 0;
  async function build(stage: Stage) {
    const name = `${prefix}_${stage}`;
    made.add(name);
    await cluster.query(`create database ${name}`);
    const url = at(root.href, name);
    const done = spawnSync(
      process.execPath,
      ["--import", "tsx", "packages/db/migrate.ts"],
      {
        encoding: "utf8",
        env: { ...process.env, ORG_LOCAL: "", MIGRATION_URL: url },
      },
    );
    assert.equal(done.status, 0, done.stderr);
    const c = new Client({ connectionString: url });
    await c.connect();
    try {
      // Seed under row level security. The role never survives this commit.
      const role = name + "_seed";
      await c.query("begin");
      await c.query(`create role ${role} nologin nosuperuser nobypassrls`);
      await c.query(`grant usage on schema pos to ${role}`);
      await c.query(
        `grant select,insert,update on all tables in schema pos to ${role}`,
      );
      await c.query(`set local role ${role}`);
      for (const tenant of [a, b]) {
        await c.query("select set_config('app.tenant_id',$1,true)", [tenant]);
        await base(c, tenant);
        if (tenant === a) await seed(c, stage === "received");
        await extras(
          c,
          tenant,
          tenant === a
            ? [
                ["pcs", 3500],
                ["box", 36000],
              ]
            : [["pcs", 9000]],
        );
      }
      await c.query("reset role");
      await c.query(`drop owned by ${role}`);
      await c.query(`drop role ${role}`);
      await c.query("commit");
    } finally {
      await c.end();
    }
  }
  const templates = new Map<Stage, Promise<void>>();
  return {
    async open(stage: Stage) {
      if (!templates.has(stage)) templates.set(stage, build(stage));
      await templates.get(stage);
      const name = `${prefix}_${++count}`;
      made.add(name);
      await cluster.query(
        `create database ${name} template ${prefix}_${stage}`,
      );
      const url = at(process.env.DATABASE_URL!, name);
      const admin = new Client({ connectionString: at(root.href, name) });
      const runtime = new Client({ connectionString: url });
      await admin.connect();
      await runtime.connect();
      const close = async () => {
        if (!open.delete(close)) return;
        await admin.end();
        await runtime.end();
        await drop(name);
        made.delete(name);
      };
      open.add(close);
      return { url, admin, runtime, close };
    },
    async close() {
      // A failed case may still be open. End it first, or its error is lost.
      for (const close of [...open]) await close();
      for (const name of made) await drop(name);
      await cluster.end();
    },
  };
}
