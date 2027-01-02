import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import type { z } from "zod";
import {
  OUTLET_LIMIT,
  type Blocker,
  type activateOutlet,
  type archiveOutlet,
  type createOutlet,
  type listOutlets,
} from "../../packages/domain/outlet";
import { AccessError } from "./organization";
import { DRAFT } from "./scope";

const STATE = `case when o.archived_at is not null then 'archived' when ${DRAFT} then 'draft' else 'active' end`;

async function quota(c: PoolClient) {
  const {
    rows: [r],
  } = await c.query(
    `select e.enabled,e.quota from pos.entitlement e join pos.subscription s on s.id=e.subscription_id
 where e.feature_code='outlets' and s.state in ('trial','active','grace') and s.starts_at<=now()
 order by s.starts_at desc limit 1`,
  );
  const {
    rows: [{ used }],
  } = await c.query(
    "select count(*)::int used from pos.outlet where archived_at is null",
  );
  // An entitlement without a number is unlimited.
  const limit: number | null = !r
    ? OUTLET_LIMIT
    : !r.enabled
      ? 0
      : r.quota === null
        ? null
        : Number(r.quota);
  return { used: used as number, limit };
}
// Callers hold the business lock, so the quota and the code cannot race.
export async function addOutlet(
  c: PoolClient,
  t: string,
  input: z.infer<typeof createOutlet>,
) {
  const { used, limit } = await quota(c);
  if (limit !== null && used >= limit)
    throw new AccessError(409, "OUTLET_LIMIT");
  const {
    rows: [o],
  } = await c.query(
    `insert into pos.outlet(tenant_id,code,name,timezone,cutoff)
 select $1,'OUT-'||lpad((count(*)+1)::text,3,'0'),$2,$3,'00:00' from pos.outlet returning id,version::text`,
    [t, input.name, input.timezone],
  );
  const {
    rows: [l],
  } = await c.query(
    "insert into pos.stock_location(tenant_id,outlet_id,code,kind) values($1,$2,'UTAMA','sale') returning id",
    [t, o.id],
  );
  await c.query(
    `insert into pos.outlet_policy(tenant_id,outlet_id,revision,effective_at,rules) values($1,$2,1,now(),'{"status":"draft"}')`,
    [t, o.id],
  );
  return {
    outlet_id: o.id as string,
    location_id: l.id as string,
    version: o.version as string,
  };
}
async function locked(c: PoolClient, id: string, expected: string) {
  // FOR UPDATE also waits for a shift or order that is being inserted now.
  const { rowCount } = await c.query(
    "select 1 from pos.outlet where id=$1 for update",
    [id],
  );
  if (!rowCount) throw new AccessError(404, "NOT_FOUND");
  const {
    rows: [o],
  } = await c.query(
    `select o.name,o.version::text,to_char(o.cutoff,'HH24:MI') cutoff,${STATE} state from pos.outlet o where id=$1`,
    [id],
  );
  if (o.state === "archived") throw new AccessError(409, "ALREADY_ARCHIVED");
  if (o.version !== expected) throw new AccessError(409, "VERSION_STALE");
  return o as {
    name: string;
    version: string;
    cutoff: string;
    state: "draft" | "active";
  };
}
export async function activate(
  c: PoolClient,
  t: string,
  id: string,
  input: z.infer<typeof activateOutlet>,
) {
  const o = await locked(c, id, input.expected_version);
  if (o.state !== "draft") throw new AccessError(409, "ALREADY_ACTIVE");
  await c.query(
    `insert into pos.outlet_policy(tenant_id,outlet_id,revision,effective_at,rules)
 select $1,$2,max(revision)+1,now(),$3 from pos.outlet_policy where outlet_id=$2`,
    [t, id, { status: "active", cutoff: input.cutoff }],
  );
  const {
    rows: [r],
  } = await c.query(
    "update pos.outlet set cutoff=$2 where id=$1 returning id outlet_id,version::text",
    [id, input.cutoff],
  );
  return { result: r, name: o.name, before: o.cutoff };
}
async function blockers(c: PoolClient, id: string, active: boolean) {
  const {
    rows: [n],
  } = await c.query<Record<Blocker, number>>(
    `with place as (select id from pos.stock_location where outlet_id=$1)
 select (select count(*)::int from pos.shift where outlet_id=$1 and state<>'closed') shifts,
 (select count(*)::int from pos.sales_order where outlet_id=$1 and state not in ('completed','cancelled')) orders,
 (select count(*)::int from pos.offline_grant g join pos.shift s on s.id=g.shift_id where s.outlet_id=$1 and g.state<>'closed') grants,
 (select count(*)::int from pos.stock_balance where location_id in (select id from place) and on_hand>0) stock,
 (select count(*)::int from pos.transfer where state not in ('received','cancelled')
 and (origin_id in (select id from place) or destination_id in (select id from place) or transit_id in (select id from place))) transfers,
 case when $2 and not exists(select 1 from pos.outlet o where o.id<>$1 and o.archived_at is null and not ${DRAFT}) then 1 else 0 end last_outlet`,
    [id, active],
  );
  return Object.fromEntries(
    Object.entries(n).filter(([, count]) => count > 0),
  ) as Partial<Record<Blocker, number>>;
}
export async function archive(
  c: PoolClient,
  id: string,
  input: z.infer<typeof archiveOutlet>,
) {
  const o = await locked(c, id, input.expected_version);
  // Transfers and stock moves reference the location, not the outlet.
  await c.query(
    "select 1 from pos.stock_location where outlet_id=$1 order by id for update",
    [id],
  );
  const counts = await blockers(c, id, o.state === "active");
  if (Object.keys(counts).length)
    throw new AccessError(409, "OUTLET_BUSY", {
      blockers: Object.keys(counts),
      counts,
    });
  const {
    rows: [r],
  } = await c.query(
    "update pos.outlet set archived_at=now() where id=$1 returning id outlet_id,archived_at,version::text",
    [id],
  );
  await c.query(
    "update pos.stock_location set archived_at=now() where outlet_id=$1 and archived_at is null",
    [id],
  );
  await c.query(
    "update pos.staff_invitation set cancelled_at=now() where outlet_id=$1 and consumed_at is null and cancelled_at is null",
    [id],
  );
  return { result: r, name: o.name, before: o.state };
}
// Owner view: drafts and archived outlets stay visible with their history.
export async function manage(c: PoolClient) {
  const { rows } = await c.query(
    `select o.id outlet_id,o.code,o.name,o.timezone,to_char(o.cutoff,'HH24:MI') cutoff,o.version::text,o.archived_at,${STATE} state,
 (select coalesce(jsonb_agg(jsonb_build_object('location_id',l.id,'code',l.code,'kind',l.kind) order by l.created_at),'[]') from pos.stock_location l where l.outlet_id=o.id) locations,
 (select count(*)::int from pos.day_close d where d.outlet_id=o.id) reports,
 (select max(business_date)::text from pos.day_close d where d.outlet_id=o.id) last_report
 from pos.outlet o order by o.created_at,o.id`,
  );
  return { items: rows, quota: await quota(c) };
}
export async function list(
  c: PoolClient,
  owner: string,
  allowed: string[],
  q: z.infer<typeof listOutlets>,
) {
  // The cursor only works for the same member, rights, filter and order.
  const bound = createHash("sha256")
    .update(JSON.stringify([owner, allowed, q.sort, q.outlet_id ?? null]))
    .digest("hex")
    .slice(0, 32);
  const [after, check] = q.cursor?.split(".") ?? [];
  if (q.cursor && (check !== bound || !allowed.includes(after)))
    throw new AccessError(422, "INVALID_CURSOR");
  const up = q.sort === "created_at";
  const { rows } = await c.query(
    `select id outlet_id,name,timezone from pos.outlet where id=any($1::uuid[]) and ($2::uuid is null or id=$2)
 and ($3::uuid is null or (created_at,id)${up ? ">" : "<"}(select created_at,id from pos.outlet where id=$3))
 order by created_at ${up ? "" : "desc"},id ${up ? "" : "desc"} limit $4`,
    [allowed, q.outlet_id ?? null, after ?? null, q.limit + 1],
  );
  const items = rows.slice(0, q.limit);
  return {
    items,
    next_cursor:
      rows.length > q.limit
        ? items[items.length - 1].outlet_id + "." + bound
        : null,
  };
}
