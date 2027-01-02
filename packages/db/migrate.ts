import { localOrg } from "./local";
import { Pool } from "pg";
import { readFileSync } from "node:fs";
import { getMigrations } from "better-auth/db/migration";
import { z } from "zod";
const org = localOrg(process.env.MIGRATION_URL!);
const database = new Pool({
  connectionString: z.url().parse(process.env.MIGRATION_URL),
  max: 1,
});
try {
  const who = (await database.query("select current_user as role")).rows[0];
  if (who.role === "pos_runtime") throw Error("Separate migrator required");
  if (
    (
      await database.query(
        "select 1 from pg_tables where schemaname not in ('pg_catalog','information_schema') limit 1",
      )
    ).rowCount
  )
    throw Error("EMPTY_DATABASE_REQUIRED");
  await database.query(readFileSync("packages/db/001_pos.sql", "utf8"));
  await (await getMigrations({ database })).runMigrations();
  await database.query(`revoke create on schema public from public;
grant usage on schema pos to pos_runtime;
grant select on all tables in schema pos to pos_runtime;
grant insert on pos.operation,pos.document,pos.audit_event,pos.outbox,pos.consumer_inbox,pos.projection_cursor to pos_runtime;
grant update on pos.operation,pos.outbox,pos.projection_cursor to pos_runtime;
grant update(version) on pos.membership,pos.outlet,pos.tenant,pos.role_assignment to pos_runtime;
grant select,insert,update,delete on public."user",public.session,public.account,public.verification to pos_runtime;`);
  await database.query(readFileSync("packages/db/002_session.sql", "utf8"));
  if (org)
    await database.query(readFileSync("packages/db/003_org_local.sql", "utf8"));
  if (org)
    await database.query(readFileSync("packages/db/004_iam_local.sql", "utf8"));
  if (org)
    await database.query(
      readFileSync("packages/db/005_outlet_local.sql", "utf8"),
    );
  if (org)
    await database.query(
      readFileSync("packages/db/006_audit_local.sql", "utf8"),
    );
  if (org)
    await database.query(
      readFileSync("packages/db/007_billing_local.sql", "utf8"),
    );
  if (org)
    await database.query(
      readFileSync("packages/db/008_terminal_local.sql", "utf8"),
    );
  if (org)
    await database.query(readFileSync("packages/db/009_pin_local.sql", "utf8"));
  if (org)
    await database.query(
      readFileSync("packages/db/010_support_local.sql", "utf8"),
    );
  console.log("DDS V1 + Better Auth initialized");
} finally {
  await database.end();
}
