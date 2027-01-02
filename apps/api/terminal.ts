// Registers, drawers and the browser bound to each of them. Every caller in
// iam() holds the business lock. Row locks cover writers that do not.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { PoolClient } from "pg";
import type { z } from "zod";
import { measure } from "../../packages/db/plan";
import {
  activateTerminal,
  archiveRegister,
  blockDevice,
  createRegister,
  firstSync,
  issuePairToken,
  pairRegister,
  takeTerminal,
  testPrinter,
  type Hold,
} from "../../packages/domain/terminal";
import { PIN_LIMIT } from "../../packages/domain/pin";
import { AccessError, parse, target } from "./organization";
import { commercial, quota, seat } from "./quota";
// What the HTTP layer knows about the browser, and how to answer with a cookie.
export type Client = {
  cookie?: string;
  agent?: string;
  keep?: (name: string, value: string) => void;
};
type Who = {
  tenant: string;
  outlet: string;
  member: string;
  sid: string;
  client: Client;
};
type Work = {
  result: Record<string, unknown>;
  action: string;
  name: string;
  aggregate: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  detail?: Record<string, unknown>;
  ended?: { membership_id: string; session_ref: string }[];
};
const tokenPath = /^\/registers\/([^/]+)\/pair-tokens$/;
const pairPath = /^\/registers\/([^/]+)\/pair$/;
const blockPath = /^\/devices\/([^/]+)\/block$/;
const archivePath = /^\/iam\/registers\/([^/]+)\/archive$/;
export const REGISTERS = "/iam/registers";
export const WRITER = "/iam/terminal/writer";
const steps = ["printer", "sync", "activate"].map((s) => "/iam/terminal/" + s);
export const terminalPath = (path: string, method: string) =>
  method === "GET"
    ? path === REGISTERS
    : [WRITER, "/registers", ...steps].includes(path) ||
      [tokenPath, pairPath, blockPath, archivePath].some((p) => p.test(path));
export const made = (path: string) =>
  path === "/registers" || tokenPath.test(path) || pairPath.test(path);

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const sign = (s: string) =>
  createHmac("sha256", process.env.BETTER_AUTH_SECRET!).update(s).digest();
// Derived, not stored: a repeated request gets the same code back while the
// database only holds its digest.
function codeOf(tenant: string, id: string) {
  const letters = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  return Array.from(sign(`pair:${tenant}:${id}`), (b) => letters[b % 32]).join(
    "",
  );
}
// The drawer is part of the digest, so a code only fits the drawer it was made for.
const digestOf = (code: string, drawer: string) => hash(code + ":" + drawer);
const cookieName = (tenant: string) =>
  "pos_device_" + tenant.replaceAll("-", "");
const proofOf = (tenant: string, device: string, binding: string) =>
  sign(`device:${tenant}:${device}:${binding}`).toString("hex");
function proven(tenant: string, cookie = "") {
  const value = cookie
    .split(/;\s*/)
    .find((x) => x.startsWith(cookieName(tenant) + "="))
    ?.slice(cookieName(tenant).length + 1);
  const m = value?.match(/^([0-9a-f-]{36})\.([0-9a-f-]{36})\.([0-9a-f]{64})$/);
  if (!m) return null;
  const good = timingSafeEqual(
    Buffer.from(m[3]),
    Buffer.from(proofOf(tenant, m[1], m[2])),
  );
  return good ? { device: m[1], binding: m[2] } : null;
}
// Businesses this browser holds a signed proof for, before anyone signs in.
export function paired(cookie = "") {
  return [...cookie.matchAll(/(?:^|;\s*)pos_device_([0-9a-f]{32})=/g)].flatMap(
    ([, id]) => {
      const tenant = id.replace(
        /^(.{8})(.{4})(.{4})(.{4})(.{12})$/,
        "$1-$2-$3-$4-$5",
      );
      const p = proven(tenant, cookie);
      return p ? [{ tenant, device: p.device }] : [];
    },
  );
}
// Runs after commit, so a failed pairing never replaces a working cookie.
export function seal(
  tenant: string,
  path: string,
  done: Record<string, unknown>,
  client: Client,
) {
  if (tokenPath.test(path))
    return {
      token: codeOf(tenant, String(done.pair_token_id)),
      expires_at: done.expires_at,
    };
  if (!pairPath.test(path)) return done;
  const { binding_id, ...result } = done;
  const device = String(done.device_id),
    binding = String(binding_id);
  client.keep?.(
    cookieName(tenant),
    [device, binding, proofOf(tenant, device, binding)].join("."),
  );
  return result;
}
// The device behind this request. It says nothing about who is signed in.
export async function here(c: PoolClient, tenant: string, cookie?: string) {
  const p = proven(tenant, cookie);
  if (!p) return null;
  const {
    rows: [d],
  } = await c.query(
    `select d.id device_id,d.label,d.revoked_at,b.id binding_id,b.printer_test_at,b.outlet_id,o.name outlet_name,
 o.timezone,to_char(o.cutoff,'HH24:MI') cutoff,r.id register_id,r.code register_name,w.id drawer_id,w.code drawer_name,
 e.id epoch_id,e.epoch::text,q.id is not null synced,s.activated_at,s.writer
 from pos.device_binding b join pos.device d on d.id=b.device_id join pos.register r on r.id=b.register_id
 join pos.drawer w on w.id=b.drawer_id join pos.outlet o on o.id=b.outlet_id join pos.device_epoch e on e.binding_id=b.id
 join pos.terminal s on s.device_epoch_id=e.id left join pos.device_cursor q on q.device_epoch_id=e.id
 where b.id=$1 and d.id=$2 and (b.unpaired_at is null or d.revoked_at is not null)`,
    [p.binding, p.device],
  );
  if (!d) return null;
  // The first sync stores this on the device. Later modules add their own data.
  const snapshot = {
    device_id: d.device_id as string,
    epoch: d.epoch as string,
    register: { id: d.register_id as string, name: d.register_name as string },
    drawer: { id: d.drawer_id as string, name: d.drawer_name as string },
    outlet: {
      id: d.outlet_id as string,
      name: d.outlet_name as string,
      timezone: d.timezone as string,
      cutoff: d.cutoff as string,
    },
  };
  return {
    binding_id: d.binding_id as string,
    epoch_id: d.epoch_id as string,
    writer: d.writer as string | null,
    label: d.label as string,
    state: d.revoked_at
      ? ("blocked" as const)
      : d.activated_at
        ? ("active" as const)
        : ("setup" as const),
    printed: !!d.printer_test_at,
    synced: d.synced as boolean,
    snapshot,
    revision: hash(JSON.stringify(snapshot)),
  };
}
export type Here = NonNullable<Awaited<ReturnType<typeof here>>>;
export function mine(h: Here | null, outlet: string) {
  if (!h) throw new AccessError(409, "DEVICE_REQUIRED");
  if (h.state === "blocked") throw new AccessError(403, "DEVICE_BLOCKED");
  if (h.snapshot.outlet.id !== outlet)
    throw new AccessError(409, "DEVICE_ELSEWHERE");
  return h;
}
export async function seen(
  c: PoolClient,
  tenant: string,
  cookie: string | undefined,
  member: string,
  sid: string,
) {
  const h = await here(c, tenant, cookie);
  if (h && h.state !== "blocked")
    await remember(c, tenant, h.snapshot.device_id, member, sid);
  return h;
}
const remember = (
  c: PoolClient,
  tenant: string,
  device: string,
  member: string,
  sid: string,
) =>
  c.query(
    "insert into pos.device_session(tenant_id,device_id,membership_id,session_ref) values($1,$2,$3,$4) on conflict do nothing",
    [tenant, device, member, sid],
  );
// One tab writes at a time. Shifts, sales and payments from a terminal call
// this first: it holds the row until commit and refuses every other tab.
export async function writing(c: PoolClient, h: Here, holder: string) {
  const { rowCount } = await c.query(
    "select 1 from pos.terminal where device_epoch_id=$1 and writer=$2 for update",
    [h.epoch_id, holder],
  );
  if (!rowCount) throw new AccessError(409, "WRITER_LOST");
}
export async function takeOver(
  c: PoolClient,
  tenant: string,
  outlet: string,
  client: Client,
  data: unknown,
) {
  const { holder } = parse(takeTerminal, data);
  const h = mine(await here(c, tenant, client.cookie), outlet);
  if (h.state !== "active") throw new AccessError(409, "TERMINAL_NOT_READY");
  await c.query("update pos.terminal set writer=$2 where device_epoch_id=$1", [
    h.epoch_id,
    holder,
  ]);
  return { register_id: h.snapshot.register.id, holder };
}

type Place = "device_id" | "register_id" | "drawer_id";
// Work the server knows is open. It stays tied to the old device until settled.
async function open(c: PoolClient, by: Place, id: string) {
  // FOR UPDATE also waits for a shift or grant that is being inserted now.
  await c.query(
    `select 1 from pos.device_epoch where ${by}=$1 order by id for update`,
    [id],
  );
  const {
    rows: [n],
  } = await c.query<Record<Hold, number>>(
    `with e as (select id from pos.device_epoch where ${by}=$1)
 select (select count(*)::int from pos.shift where device_epoch_id in (select id from e) and state<>'closed') shifts,
 (select count(*)::int from pos.offline_grant where device_epoch_id in (select id from e) and state<>'closed') grants,
 (select count(*)::int from pos.sync_operation where device_epoch_id in (select id from e) and state in ('received','gap','conflict')) queue`,
    [id],
  );
  return Object.fromEntries(
    Object.entries(n).filter(([, count]) => count > 0),
  ) as Partial<Record<Hold, number>>;
}
async function settled(c: PoolClient, by: Place, id: string) {
  const counts = await open(c, by, id);
  if (Object.keys(counts).length)
    throw new AccessError(409, "DEVICE_QUARANTINED", {
      blockers: Object.keys(counts),
      counts,
    });
}
async function release(c: PoolClient, binding: string) {
  await c.query(
    "update pos.terminal set writer=null where writer is not null and device_epoch_id in (select id from pos.device_epoch where binding_id=$1)",
    [binding],
  );
  await c.query(
    "update pos.device_epoch set closed_at=now() where binding_id=$1 and closed_at is null",
    [binding],
  );
  await c.query("update pos.device_binding set unpaired_at=now() where id=$1", [
    binding,
  ]);
}
// A blocked device keeps its place until its open work is settled.
async function vacate(c: PoolClient, by: Place, id: string, code: string) {
  const {
    rows: [b],
  } = await c.query(
    `select b.id,d.revoked_at from pos.device_binding b join pos.device d on d.id=b.device_id where b.${by}=$1 and b.unpaired_at is null`,
    [id],
  );
  if (b && !b.revoked_at) throw new AccessError(409, code);
  await settled(c, by, id);
  if (b) await release(c, b.id);
}
async function place(
  c: PoolClient,
  table: "register" | "drawer",
  outlet: string,
  id: string,
) {
  const {
    rows: [r],
  } = await c.query(
    `select id,code,version::text from pos.${table} where id=$1 and outlet_id=$2 and archived_at is null for update`,
    [id, outlet],
  );
  if (!r) throw new AccessError(404, "NOT_FOUND");
  return r as { id: string; code: string; version: string };
}
async function create(
  c: PoolClient,
  w: Who,
  input: z.infer<typeof createRegister>,
): Promise<Work> {
  if (input.outlet_id !== w.outlet) throw new AccessError(403, "SCOPE_DENIED");
  await seat(c, "registers", "REGISTER_LIMIT");
  const add = async (
    table: "register" | "drawer",
    name: string,
    code: string,
  ) => {
    const {
      rows: [r],
    } = await c.query(
      `insert into pos.${table}(tenant_id,outlet_id,code) values($1,$2,$3) on conflict(tenant_id,outlet_id,code) do nothing returning id,version::text`,
      [w.tenant, w.outlet, name],
    );
    if (!r) throw new AccessError(409, code);
    return r as { id: string; version: string };
  };
  const r = await add("register", input.name, "REGISTER_NAME_USED"),
    d = await add("drawer", input.drawer_name, "DRAWER_NAME_USED");
  await measure(c, w.tenant);
  return {
    result: { register_id: r.id, drawer_id: d.id, version: r.version },
    action: "register.created",
    name: input.name,
    aggregate: r.id,
    after: { drawer: input.drawer_name },
  };
}
async function issue(
  c: PoolClient,
  w: Who,
  id: string,
  input: z.infer<typeof issuePairToken>,
): Promise<Work> {
  await commercial(c);
  const r = await place(c, "register", w.outlet, id),
    d = await place(c, "drawer", w.outlet, input.drawer_id);
  await vacate(c, "register_id", r.id, "REGISTER_PAIRED");
  await vacate(c, "drawer_id", d.id, "DRAWER_PAIRED");
  await cancelCodes(c, r.id);
  const {
    rows: [k],
  } = await c.query("select gen_random_uuid() id");
  const {
    rows: [t],
  } = await c.query(
    `insert into pos.pair_token(tenant_id,id,register_id,token_digest,expires_at) values($1,$2,$3,$4,now()+interval '5 minutes')
 returning id pair_token_id,expires_at`,
    [w.tenant, k.id, r.id, digestOf(codeOf(w.tenant, k.id), d.id)],
  );
  return {
    result: t,
    action: "register.code",
    name: r.code,
    aggregate: r.id,
    detail: { drawer: d.code },
  };
}
const cancelCodes = (c: PoolClient, register: string) =>
  c.query(
    "update pos.pair_token set expires_at=now() where register_id=$1 and used_at is null and expires_at>now()",
    [register],
  );
function labelOf(agent = "") {
  const pick = (list: [RegExp, string][]) =>
    list.find(([p]) => p.test(agent))?.[1];
  return [
    pick([
      [/Edg/, "Edge"],
      [/Firefox|FxiOS/, "Firefox"],
      [/Chrome|CriOS/, "Chrome"],
      [/Safari/, "Safari"],
    ]) ?? "Browser",
    pick([
      [/Windows/, "Windows"],
      [/Android/, "Android"],
      [/iPhone|iPad/, "iOS"],
      [/Mac OS/, "macOS"],
      [/Linux/, "Linux"],
    ]),
  ]
    .filter(Boolean)
    .join(" · ");
}
async function pair(
  c: PoolClient,
  w: Who,
  id: string,
  input: z.infer<typeof pairRegister>,
): Promise<Work> {
  await commercial(c);
  const { used, limit } = await quota(c, "registers");
  if (limit !== null && used > limit)
    throw new AccessError(409, "REGISTER_LIMIT");
  const r = await place(c, "register", w.outlet, id),
    d = await place(c, "drawer", w.outlet, input.drawer_id);
  const {
    rows: [k],
  } = await c.query(
    `select id from pos.pair_token where token_digest=$1 and register_id=$2 and used_at is null and expires_at>clock_timestamp() for update`,
    [digestOf(input.token, d.id), r.id],
  );
  if (!k) throw new AccessError(409, "PAIR_TOKEN_INVALID");
  await vacate(c, "register_id", r.id, "REGISTER_PAIRED");
  await vacate(c, "drawer_id", d.id, "DRAWER_PAIRED");
  // The cookie names this browser even after its stored key was cleared.
  const own = await here(c, w.tenant, w.client.cookie);
  if (own) await settled(c, "device_id", own.snapshot.device_id);
  let device = own && own.state !== "blocked" ? own.snapshot.device_id : null;
  if (!device) {
    const {
      rows: [known],
    } = await c.query(
      "select id,revoked_at from pos.device where key_ref=$1 for update",
      [input.device_key_id],
    );
    if (known) await settled(c, "device_id", known.id);
    if (known?.revoked_at) throw new AccessError(409, "DEVICE_BLOCKED");
    device =
      known?.id ??
      (
        await c.query(
          "insert into pos.device(tenant_id,key_ref,label) values($1,$2,$3) returning id",
          [w.tenant, input.device_key_id, labelOf(w.client.agent)],
        )
      ).rows[0].id;
  }
  const {
    rows: [old],
  } = await c.query(
    `select b.id,r.code from pos.device_binding b join pos.register r on r.id=b.register_id where b.device_id=$1 and b.unpaired_at is null`,
    [device],
  );
  if (old) await release(c, old.id);
  await c.query("update pos.pair_token set used_at=now() where id=$1", [k.id]);
  const axes = [w.tenant, device, r.id, d.id, w.outlet];
  const {
    rows: [b],
  } = await c.query(
    `insert into pos.device_binding(tenant_id,device_id,register_id,drawer_id,outlet_id,pair_token_id,paired_at) values($1,$2,$3,$4,$5,$6,now()) returning id`,
    [...axes, k.id],
  );
  const {
    rows: [e],
  } = await c.query(
    `insert into pos.device_epoch(tenant_id,device_id,register_id,drawer_id,outlet_id,binding_id,epoch)
 select $1,$2,$3,$4,$5,$6,coalesce(max(epoch),0)+1 from pos.device_epoch where device_id=$2 or register_id=$3 returning id,epoch::text`,
    [...axes, b.id],
  );
  await c.query(
    "insert into pos.terminal(tenant_id,device_epoch_id) values($1,$2)",
    [w.tenant, e.id],
  );
  await remember(c, w.tenant, device!, w.member, w.sid);
  return {
    result: {
      register_id: r.id,
      device_id: device,
      epoch: e.epoch,
      binding_id: b.id,
    },
    action: "register.paired",
    name: r.code,
    aggregate: r.id,
    before: { terminal: old?.code ?? null },
    after: { terminal: r.code },
    detail: { device_id: device, drawer: d.code, epoch: e.epoch },
  };
}
async function block(
  c: PoolClient,
  w: Who,
  id: string,
  input: z.infer<typeof blockDevice>,
): Promise<Work> {
  const {
    rows: [d],
  } = await c.query(
    `select d.id,d.version::text,d.label,d.revoked_at,b.id binding,r.code from pos.device d
 join pos.device_binding b on b.device_id=d.id and b.unpaired_at is null join pos.register r on r.id=b.register_id
 where d.id=$1 and b.outlet_id=$2 for update of d`,
    [id, w.outlet],
  );
  if (!d) throw new AccessError(404, "NOT_FOUND");
  if (d.revoked_at) throw new AccessError(409, "ALREADY_BLOCKED");
  if (d.version !== input.expected_version)
    throw new AccessError(409, "VERSION_STALE");
  const {
    rows: [r],
  } = await c.query(
    "update pos.device set revoked_at=now() where id=$1 returning revoked_at",
    [id],
  );
  const counts = await open(c, "device_id", id);
  // Selling stops now. The stock behind the grant stays set aside.
  await c.query(
    `update pos.offline_grant set state='revoked' where state in ('active','draining')
 and device_epoch_id in (select id from pos.device_epoch where device_id=$1)`,
    [id],
  );
  const held = Object.keys(counts).length > 0;
  if (held)
    await c.query(
      "update pos.terminal set writer=null where writer is not null and device_epoch_id in (select id from pos.device_epoch where device_id=$1)",
      [id],
    );
  else await release(c, d.binding);
  // Whoever blocks their own terminal stays signed in to finish the work.
  const { rows: ended } = await c.query(
    `insert into pos.session_revocation(tenant_id,membership_id,session_ref,authz_version,reason)
 select $1,m.id,s.session_ref,m.authz_version,'DEVICE_BLOCKED' from pos.device_session s join pos.membership m on m.id=s.membership_id
 where s.device_id=$2 and s.session_ref<>$3 on conflict do nothing returning membership_id,session_ref`,
    [w.tenant, id, w.sid],
  );
  return {
    result: {
      device_id: id,
      blocked_at: r.revoked_at,
      held: counts,
      sessions: ended.length,
    },
    action: "device.blocked",
    name: d.code,
    aggregate: id,
    before: { status: "active" },
    after: { status: held ? "quarantined" : "blocked" },
    detail: { reason: input.reason, held: counts },
    ended,
  };
}
async function archive(
  c: PoolClient,
  w: Who,
  id: string,
  input: z.infer<typeof archiveRegister>,
): Promise<Work> {
  const r = await place(c, "register", w.outlet, id);
  if (r.version !== input.expected_version)
    throw new AccessError(409, "VERSION_STALE");
  await vacate(c, "register_id", r.id, "REGISTER_PAIRED");
  await cancelCodes(c, r.id);
  const {
    rows: [done],
  } = await c.query(
    "update pos.register set archived_at=now() where id=$1 returning id register_id,archived_at",
    [id],
  );
  await measure(c, w.tenant);
  return {
    result: done,
    action: "register.archived",
    name: r.code,
    aggregate: r.id,
    before: { status: "active" },
    after: { status: "archived" },
    detail: { reason: input.reason },
  };
}
// Pair, test, first sync, activate. Each step runs on the terminal itself.
async function step(
  c: PoolClient,
  w: Who,
  path: string,
  data: unknown,
): Promise<Work> {
  const h = mine(await here(c, w.tenant, w.client.cookie), w.outlet);
  const { register, drawer, epoch } = h.snapshot;
  const work = {
    result: { register_id: register.id, epoch } as Record<string, unknown>,
    name: register.name,
    aggregate: register.id,
  };
  if (path === steps[0]) {
    const { width } = parse(testPrinter, data);
    await c.query(
      "update pos.device_binding set printer_test_at=now() where id=$1",
      [h.binding_id],
    );
    return {
      ...work,
      action: "terminal.tested",
      detail: { width, drawer: drawer.name },
    };
  }
  if (path === steps[1]) {
    // The revision comes back from storage on the device, not from the screen.
    if (parse(firstSync, data).revision !== h.revision)
      throw new AccessError(409, "SNAPSHOT_STALE");
    await c.query(
      "insert into pos.device_cursor(tenant_id,device_epoch_id,last_ack) values($1,$2,0) on conflict do nothing",
      [w.tenant, h.epoch_id],
    );
    return { ...work, action: "terminal.synced" };
  }
  parse(activateTerminal, data);
  if (h.state === "active") throw new AccessError(409, "ALREADY_ACTIVE");
  const counts = {
    ...(h.printed ? {} : { printer: 1 }),
    ...(h.synced ? {} : { sync: 1 }),
  };
  if (Object.keys(counts).length)
    throw new AccessError(409, "TERMINAL_NOT_READY", {
      blockers: Object.keys(counts),
      counts,
    });
  await c.query(
    "update pos.terminal set activated_at=now() where device_epoch_id=$1",
    [h.epoch_id],
  );
  return {
    ...work,
    action: "terminal.activated",
    before: { status: "setup" },
    after: { status: "active" },
  };
}
export async function terminal(
  c: PoolClient,
  w: Who,
  path: string,
  data: unknown,
): Promise<Work> {
  const id = (p: RegExp) => target(path.match(p)![1]);
  if (path === "/registers") return create(c, w, parse(createRegister, data));
  if (tokenPath.test(path))
    return issue(c, w, id(tokenPath), parse(issuePairToken, data));
  if (pairPath.test(path))
    return pair(c, w, id(pairPath), parse(pairRegister, data));
  if (blockPath.test(path))
    return block(c, w, id(blockPath), parse(blockDevice, data));
  if (archivePath.test(path))
    return archive(c, w, id(archivePath), parse(archiveRegister, data));
  return step(c, w, path, data);
}
// Managers see every register of the outlet. A cashier only sees this device.
export async function registers(
  c: PoolClient,
  w: Who,
  h: Here | null,
  manager: boolean,
) {
  const {
    rows: [pin],
  } = await c.query(
    `select p.failures>=$3 locked from pos.device_pin p join pos.membership m on m.id=p.membership_id and m.authz_version=p.authz_version
 where p.device_id=$1 and m.id=$2`,
    [h?.snapshot.device_id ?? null, w.member, PIN_LIMIT],
  );
  const device = h && {
    pin: !pin ? "none" : pin.locked ? "locked" : "set",
    label: h.label,
    state: h.state,
    elsewhere: h.snapshot.outlet.id !== w.outlet,
    printed: h.printed,
    synced: h.synced,
    writer: h.writer,
    snapshot: h.snapshot,
    revision: h.revision,
  };
  if (!manager) return { here: device };
  const { rows } = await c.query(
    `select r.id register_id,r.code as name,r.version::text,
 case when b.id is null then null else jsonb_build_object('device_id',d.id,'label',d.label,'version',d.version::text,'paired_at',b.paired_at,
 'blocked_at',d.revoked_at,'drawer_id',w.id,'drawer_name',w.code,'active',s.activated_at is not null) end device
 from pos.register r left join pos.device_binding b on b.register_id=r.id and b.unpaired_at is null
 left join pos.device d on d.id=b.device_id left join pos.drawer w on w.id=b.drawer_id
 left join pos.device_epoch e on e.binding_id=b.id left join pos.terminal s on s.device_epoch_id=e.id
 where r.outlet_id=$1 and r.archived_at is null order by r.created_at,r.id`,
    [w.outlet],
  );
  for (const r of rows)
    if (r.device?.blocked_at)
      r.held = await open(c, "register_id", r.register_id);
  const { rows: drawers } = await c.query(
    `select w.id drawer_id,w.code as name from pos.drawer w where w.outlet_id=$1 and w.archived_at is null
 and not exists(select 1 from pos.device_binding b join pos.device d on d.id=b.device_id where b.drawer_id=w.id and b.unpaired_at is null and d.revoked_at is null)
 order by w.created_at,w.id`,
    [w.outlet],
  );
  return {
    here: device,
    items: rows,
    drawers,
    quota: await quota(c, "registers"),
  };
}
