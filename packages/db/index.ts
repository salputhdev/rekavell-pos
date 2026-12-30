import { Pool, type PoolClient } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { z } from "zod";
import { createHash } from "node:crypto";
export const db = new Pool({
  connectionString: z.url().parse(process.env.DATABASE_URL),
  max: 5,
});
db.on("error", () => console.error("DB_POOL_DISCONNECTED"));
export const orm = drizzle(db);
export async function guard() {
  const {
    rows: [r],
  } = await db.query(
    "select rolname,rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,pg_has_role((select nspowner from pg_namespace where nspname='pos'), 'MEMBER') dummy,current_setting('transaction_read_only')='on' read_only from pg_roles where rolname=current_user",
  );
  if (
    r.rolname !== "pos_runtime" ||
    r.rolsuper ||
    r.rolbypassrls ||
    r.rolcreatedb ||
    r.rolcreaterole ||
    r.dummy
  )
    throw Error("Runtime privileges");
  // Restored copies and standbys are read only. Resending a verification email
  // needs no write, so refuse to start instead of relying on failed writes.
  if (r.read_only) throw Error("DATABASE_READ_ONLY");
}
export async function scoped<T>(
  tenant: string,
  fn: (c: PoolClient) => Promise<T>,
) {
  z.uuid().parse(tenant);
  const c = await db.connect();
  try {
    await c.query("begin");
    await c.query("select set_config('app.tenant_id',$1,true)", [tenant]);
    const result = await fn(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
export function record(
  t: string,
  actor: string,
  id: string,
  action: string,
  input: string,
) {
  return scoped(t, async (c) => {
    const digest = createHash("sha256").update(input).digest("hex");
    const claim = await c.query(
      "insert into pos.operation(tenant_id,id,actor_ref,action,input_digest,status) values($1,$2,$3,$4,$5,'running') on conflict do nothing",
      [t, id, actor, action, digest],
    );
    if (!claim.rowCount) {
      const {
        rows: [r],
      } = await c.query("select * from pos.operation where id=$1", [id]);
      if (
        r.input_digest !== digest ||
        r.actor_ref !== actor ||
        r.action !== action ||
        r.status !== "committed"
      )
        throw Error("OP_CONFLICT");
      return r.result;
    }
    const {
      rows: [doc],
    } = await c.query(
      `insert into pos.document(tenant_id,id,operation_id,kind,doc_no,occurred_at,business_date,timezone) select id,gen_random_uuid(),$2,$3,$2::uuid::text,now(),(now() at time zone timezone)::date,timezone from pos.tenant where id=$1 returning id`,
      [t, id, action],
    );
    await c.query(
      `insert into pos.audit_event(tenant_id,operation_id,document_id,actor_ref,action,occurred_at,redacted,correlation_id) values($1,$2,$3,$4,$5,now(),'{}',$2)`,
      [t, id, doc.id, actor, action],
    );
    await c.query(
      `insert into pos.outbox(tenant_id,operation_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts) values($1,$2,now(),$2,$3,'document',1,'document.created',1,'{}','ready',now(),0)`,
      [t, id, doc.id],
    );
    await c.query(
      "update pos.operation set status='committed',result=$2,completed_at=now() where id=$1",
      [id, doc],
    );
    return doc;
  });
}
export function consume(t: string, event: string) {
  return scoped(t, async (c) => {
    const receipt = await c.query(
      `insert into pos.consumer_inbox(tenant_id,outbox_id,consumer) select tenant_id,id,'document-index' from pos.outbox where id=$1 and event_type='document.created' on conflict do nothing`,
      [event],
    );
    if (receipt.rowCount) {
      await c.query(
        "insert into pos.projection_cursor(tenant_id,projection,partition_key,watermark,processed_at) values($1,'document-index','all',1,now()) on conflict(tenant_id,projection,partition_key) do update set watermark=pos.projection_cursor.watermark+1,processed_at=now()",
        [t],
      );
      await c.query("select pg_notify('pos_document',$1)", [t]);
      await c.query(
        "update pos.outbox set state='sent',attempts=attempts+1 where id=$1",
        [event],
      );
    }
    return !!receipt.rowCount;
  });
}
// A delivery cycle failed. Back off from 5 seconds, doubling each cycle, and
// park the event as dead after ten cycles (about 43 minutes) for an operator.
export function defer(t: string, event: string) {
  return scoped(
    t,
    async (c) =>
      (
        await c.query(
          `update pos.outbox set attempts=attempts+1,
           next_attempt_at=now()+least(5*power(2,attempts::int),3600)*interval '1 second',
           state=case when attempts>=9 then 'dead' else 'ready' end
           where id=$1 and state='ready' returning state`,
          [event],
        )
      ).rows[0]?.state as "ready" | "dead" | undefined,
  );
}
