import { elevated, identify } from "./factor";
import { db, scoped } from "../../packages/db/index";
import { z } from "zod";
import { audit } from "../../packages/db/audit";
import type { PoolClient } from "pg";
import { seen } from "./terminal";
import type { Choice } from "../../packages/domain";
type Principal = { subject: string; sid: string };
type Access = Choice & {
  authz_version: string;
  permissions: string[];
  tenant: string;
};
// A new outlet stays out of every choice until its owner activates it.
export const DRAFT = `coalesce((select d.rules->>'status' from pos.outlet_policy d
 where d.outlet_id=o.id order by d.revision desc limit 1),'active')='draft'`;
// After the retention period only the owner still gets in, to read and to pay.
export const archived = async (c: PoolClient) =>
  !!(await c.query("select 1 from pos.subscription where state='archived'"))
    .rowCount;
export async function checked(
  c: PoolClient,
  p: Principal,
  tenant: string,
): Promise<Access[]> {
  const rows = (
    await c.query(
      `select m.id membership_id,o.id outlet_id,m.authz_version::text,
 t.name||' · '||o.name as label,r.permissions,r.role_code
 from pos.membership m join pos.tenant t on t.id=m.tenant_id
 join pos.role_assignment r on r.membership_id=m.id and r.tenant_id=m.tenant_id
 join pos.outlet o on o.tenant_id=m.tenant_id and (r.outlet_id is null or r.outlet_id=o.id)
 where m.subject_id=$1 and m.state='active' and m.authz_version>0 and t.state in ('active','trial')
 and r.revoked_at is null and o.archived_at is null and not ${DRAFT} and not exists
 (select 1 from pos.session_revocation where session_ref=$2 and membership_id=m.id)
 and (r.role_code='owner' or not exists(select 1 from pos.subscription where state='archived'))
 order by o.id for share of m,r,o,t`,
      [p.subject, p.sid],
    )
  ).rows;
  let proof = false,
    pin: { membership_id: string; outlet_id: string | null } | undefined;
  if (process.env.ORG_LOCAL === "1") {
    // A login opened by PIN does cashier work where its device stands, for a day.
    pin = (
      await c.query(
        `select s.membership_id,case when s.created_at>now()-interval '24 hours' and d.id is not null then b.outlet_id end outlet_id
 from public.pos_pin_session s left join pos.device_binding b on b.tenant_id=s.tenant_id and b.device_id=s.device_id and b.unpaired_at is null
 left join pos.device d on d.tenant_id=b.tenant_id and d.id=b.device_id and d.revoked_at is null where s.session_id=$1`,
        [p.sid],
      )
    ).rows[0];
    await c.query("select set_config('app.subject_id',$1,true)", [p.subject]);
    proof = await elevated(c, p);
  }
  const all = new Map<string, Access>();
  for (const row of rows) {
    if (
      pin &&
      (row.membership_id !== pin.membership_id ||
        row.outlet_id !== pin.outlet_id)
    )
      continue;
    const permissions = z
      .array(z.string().min(1).max(256))
      .parse(row.permissions)
      .filter((x) => !pin || x === "checkout.use");
    if (
      process.env.ORG_LOCAL === "1" &&
      ["owner", "finance", "platform"].includes(row.role_code) &&
      !proof
    ) {
      permissions.splice(
        0,
        permissions.length,
        ...(row.role_code === "owner" && !pin ? ["organization.setup"] : []),
      );
    }
    const previous = all.get(row.outlet_id);
    const allowed = Array.from(
      new Set([...(previous?.permissions ?? []), ...permissions]),
    ).sort();
    if (allowed.length && allowed.length <= 200)
      all.set(row.outlet_id, { ...row, tenant, permissions: allowed });
    else if (allowed.length > 200) throw Error("PERMISSIONS_INVALID");
  }
  return [...all.values()];
}
export async function options(p: Principal) {
  const trusted = z
    .array(z.uuid())
    .max(32)
    .parse(process.env.SCOPE_TENANTS?.split(",").filter(Boolean) ?? []);
  if (process.env.ORG_LOCAL === "1") {
    const c = await db.connect();
    try {
      await c.query("begin");
      await identify(c, p);
      const result = await c.query(
        "select tenant_id from public.pos_staff_index where subject_id=$1",
        [p.subject],
      );
      trusted.push(...result.rows.map((r) => r.tenant_id));
      await c.query("commit");
    } catch (e) {
      await c.query("rollback");
      throw e;
    } finally {
      c.release();
    }
  }
  const list: Access[] = [];
  for (const tenant of new Set(trusted))
    list.push(...(await scoped(tenant, (c) => checked(c, p, tenant))));
  return list;
}
export async function current(p: Principal) {
  const {
    rows: [r],
  } = await db.query(
    "select * from public.pos_scope where session_id=$1 order by seq desc limit 1",
    [p.sid],
  );
  const list = await options(p);
  const selected = list.find(
    (o) =>
      r &&
      o.tenant === r.tenant_id &&
      o.membership_id === r.membership_id &&
      o.outlet_id === r.outlet_id &&
      o.authz_version === r.authz_version,
  );
  return {
    selected,
    choices: list.map(({ membership_id, outlet_id, label }) => ({
      membership_id,
      outlet_id,
      label,
    })),
  };
}
export async function select(
  p: Principal,
  input: Omit<Choice, "label">,
  key: string,
  correlation: string,
  cookie?: string,
) {
  const match = (a: Access) =>
    a.membership_id === input.membership_id && a.outlet_id === input.outlet_id;
  const candidates = (await options(p)).filter(match);
  if (candidates.length !== 1) return 403;
  const tenant = candidates[0].tenant;
  return scoped(tenant, async (c) => {
    if (
      !(
        await c.query(
          'select id from public.session where id=$1 and "userId"=$2 and "expiresAt">now() for update',
          [p.sid, p.subject],
        )
      ).rowCount
    )
      return 401;
    if (process.env.ORG_LOCAL === "1")
      await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [
        tenant,
      ]);
    const choice = (await checked(c, p, tenant)).find(match);
    if (!choice) return 403;
    if (process.env.ORG_LOCAL === "1")
      await c.query(
        "insert into pos.active_handle(tenant_id,membership_id,session_ref) values($1,$2,$3) on conflict do nothing",
        [tenant, input.membership_id, p.sid],
      );
    if (process.env.ORG_LOCAL === "1")
      await seen(c, tenant, cookie, input.membership_id, p.sid);
    const result = { ...input, authz_version: choice.authz_version };
    const insert = await c.query(
      "insert into public.pos_scope(session_id,request_key,tenant_id,membership_id,outlet_id,authz_version) values($1,$2,$3,$4,$5,$6) on conflict do nothing",
      [
        p.sid,
        key,
        tenant,
        input.membership_id,
        input.outlet_id,
        choice.authz_version,
      ],
    );
    if (!insert.rowCount) {
      const {
        rows: [prev],
      } = await c.query(
        "select * from public.pos_scope where session_id=$1 and request_key=$2",
        [p.sid, key],
      );
      if (
        prev.tenant_id !== tenant ||
        prev.membership_id !== input.membership_id ||
        prev.outlet_id !== input.outlet_id ||
        prev.authz_version !== choice.authz_version
      )
        return 409;
    } else
      await audit(c, {
        tenant,
        actor: p.subject,
        outlet: input.outlet_id,
        action: "session.scope",
        aggregate: input.outlet_id,
        correlation,
      });
    return result;
  });
}
