import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { db } from "../../packages/db/index";
import { audit } from "../../packages/db/audit";
import { permissions } from "../../packages/domain/iam";
import { openTrial } from "../../packages/db/plan";
import type {
  Profile,
  Progress,
  advance,
} from "../../packages/domain/organization";
import type { components } from "../../packages/contract/schema";
type Principal = { subject: string; sid: string };
type Claim = {
  tenant_id: string;
  membership_id: string;
  outlet_id: string;
  digest: string;
  request_key: string;
};
export class AccessError extends Error {
  constructor(
    public status: number,
    public code: string,
    public details?: Record<string, unknown>,
  ) {
    super(code);
  }
}
export function parse<T extends z.ZodType>(schema: T, v: unknown): z.output<T> {
  const r = schema.safeParse(v);
  if (!r.success) throw new AccessError(422, "INVALID_INPUT");
  return r.data;
}
// A malformed ID names nothing in this business, the same as a foreign one.
export function target(id: string) {
  if (!z.uuid().safeParse(id).success) throw new AccessError(404, "NOT_FOUND");
  return id;
}
async function transaction<T>(p: Principal, fn: (c: PoolClient) => Promise<T>) {
  const c = await db.connect();
  try {
    await c.query("begin");
    // Serialise the first registration across sessions and tabs of the same account.
    const {
      rows: [u],
    } = await c.query(
      `select u."emailVerified" verified from public."user" u join public.session s on u.id=s."userId" where u.id=$1 and s.id=$2 and s."expiresAt">now() for update of u for share of s`,
      [p.subject, p.sid],
    );
    if (!u) throw new AccessError(401, "UNAUTHENTICATED");
    if (!u.verified) throw new AccessError(403, "EMAIL_UNVERIFIED");
    await c.query("select set_config('app.subject_id',$1,true)", [p.subject]);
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
async function tenant(c: PoolClient, t: string) {
  await c.query("select set_config('app.tenant_id',$1,true)", [t]);
}
async function existing(c: PoolClient, p: Principal) {
  const {
    rows: [r],
  } = await c.query<Claim>(
    "select * from public.pos_first_business where subject_id=$1",
    [p.subject],
  );
  if (!r) return null;
  await tenant(c, r.tenant_id);
  const {
    rows: [info],
  } = await c.query(
    `select t.name,t.timezone,t.profiles from pos.tenant t
 join pos.membership m on m.tenant_id=t.id
 join pos.outlet o on o.tenant_id=t.id
 join pos.role_assignment a on a.tenant_id=t.id and a.membership_id=m.id
 where m.id=$1 and m.subject_id=$2 and o.id=$3 and m.state='active' and t.state in ('trial','active')
 and a.role_code='owner' and a.revoked_at is null and a.permissions ? 'organization.setup'
 and (a.outlet_id is null or a.outlet_id=o.id)
 and not exists (select 1 from pos.session_revocation where membership_id=m.id and session_ref=$4)
 for share of m,t,o,a`,
    [r.membership_id, p.subject, r.outlet_id, p.sid],
  );
  if (!info) throw new AccessError(403, "SCOPE_DENIED");
  const { rows } = await c.query(
    "select step_key,details from pos.onboarding_step where completed_at is not null",
  );
  const modules = rows.find((v) => v.step_key === "modules");
  const progress: Progress = {
    ...info,
    step: rows.some((v) => v.step_key === "practice")
      ? "complete"
      : modules
        ? "practice"
        : "modules",
    enabled: modules?.details.enabled ?? [],
  };
  return { claim: r, progress };
}
export function lookup(
  p: Principal,
  otherAccess = false,
  selectedTenant?: string,
) {
  return transaction(p, async (c) => {
    try {
      const state = await existing(c, p);
      return selectedTenant && selectedTenant !== state?.claim.tenant_id
        ? null
        : state;
    } catch (e) {
      if (otherAccess && e instanceof AccessError && e.code === "SCOPE_DENIED")
        return null;
      throw e;
    }
  });
}
export function create(
  p: Principal,
  input: Profile,
  key: string,
  correlation: string,
) {
  const digest = createHash("sha256")
    .update(JSON.stringify(input))
    .digest("hex");
  return transaction(p, async (c) => {
    const previous = await existing(c, p);
    if (previous) {
      if (previous.claim.digest !== digest)
        throw new AccessError(
          409,
          previous.claim.request_key === key
            ? "OP_CONFLICT"
            : "FIRST_BUSINESS_EXISTS",
        );
      const result = await c.query(
        "select result from pos.operation where id=$1 and actor_ref=$2 and status='committed' and action='createTenant'",
        [previous.claim.request_key, p.subject],
      );
      if (!result.rowCount) throw Error("Missing snapshot");
      return result.rows[0]
        .result as components["schemas"]["CreateTenantResult"];
    }
    const {
      rows: [r],
    } = await c.query<Claim>(
      "insert into public.pos_first_business(subject_id,request_key,digest) values($1,$2,$3) returning *",
      [p.subject, key, digest],
    );
    const { tenant_id: t, membership_id: m, outlet_id: o } = r;
    await tenant(c, t);
    const result: components["schemas"]["CreateTenantResult"] = {
      tenant_id: t,
      membership_id: m,
      outlet_id: o,
      onboarding_step: "modules",
    };
    await c.query(
      "insert into pos.tenant(id,name,profiles,timezone,locale,state) values($1,$2,$3,$4,$5,'trial')",
      [
        t,
        input.name,
        JSON.stringify(input.profiles),
        input.timezone,
        input.locale,
      ],
    );
    await c.query(
      "insert into pos.membership(tenant_id,id,subject_id,display_name,authz_version,state) select $1,$2,$3,name,1,'active' from public.\"user\" where id=$3",
      [t, m, p.subject],
    );
    await c.query(
      "insert into pos.outlet(tenant_id,id,code,name,timezone,cutoff) values($1,$2,'UTAMA','Outlet Utama',$3,'00:00')",
      [t, o, input.timezone],
    );
    await c.query(
      "insert into pos.stock_location(tenant_id,outlet_id,code,kind) values($1,$2,'UTAMA','sale')",
      [t, o],
    );
    await c.query(
      `insert into pos.role_assignment(tenant_id,membership_id,role_code,permissions) values($1,$2,'owner',$3)`,
      [t, m, JSON.stringify(permissions.owner)],
    );
    await c.query(
      `insert into pos.operation(tenant_id,id,actor_ref,outlet_id,action,input_digest,status,result,completed_at) values($1,$2,$3,$4,'createTenant',$5,'committed',$6,now())`,
      [t, key, p.subject, o, digest, result],
    );
    await c.query(
      `insert into pos.onboarding_step(tenant_id,step_key,completed_at,details) values($1,'business',now(),'{"currency":"IDR"}')`,
      [t],
    );
    await openTrial(c, t);
    await audit(c, {
      tenant: t,
      operation: key,
      actor: p.subject,
      outlet: o,
      action: "tenant.created",
      aggregate: t,
      targetName: input.name,
      correlation,
    });
    await c.query(
      `insert into pos.outbox(tenant_id,operation_id,outlet_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts) values($1,$2,$3,now(),$4,$1,'tenant',1,'tenant.created',1,'{}','ready',now(),0)`,
      [t, key, o, correlation],
    );
    await c.query(
      "insert into public.pos_staff_index(subject_id,tenant_id) values($1,$2)",
      [p.subject, t],
    );
    return result;
  });
}
export function finish(
  p: Principal,
  input: z.infer<typeof advance>,
  correlation: string,
) {
  return transaction(p, async (c) => {
    const state = await existing(c, p);
    if (!state) throw new AccessError(403, "SCOPE_DENIED");
    const { claim: r, progress } = state;
    if (input.step === "practice" && progress.step === "modules")
      throw new AccessError(409, "STEP_REQUIRED");
    if (
      input.step === "modules" &&
      progress.step !== "modules" &&
      JSON.stringify(progress.enabled) !== JSON.stringify(input.enabled)
    )
      throw new AccessError(409, "STEP_CONFLICT");
    const insert = await c.query(
      "insert into pos.onboarding_step(tenant_id,step_key,completed_at,details) values($1,$2,now(),$3) on conflict(tenant_id,step_key) do nothing",
      [r.tenant_id, input.step, input],
    );
    if (insert.rowCount)
      await audit(c, {
        tenant: r.tenant_id,
        actor: p.subject,
        outlet: r.outlet_id,
        action: "onboarding." + input.step,
        aggregate: r.tenant_id,
        correlation,
      });
    return (await existing(c, p))!.progress;
  });
}
