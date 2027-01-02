// Six digits open a terminal that is already active. They prove a person to
// this device only, and the login they give can do cashier work and no more.
import { randomUUID, timingSafeEqual } from "node:crypto";
import type { PoolClient } from "pg";
import { db, scoped } from "../../packages/db";
import { audit } from "../../packages/db/audit";
import {
  PIN_LIMIT,
  PIN_PAUSE,
  choosePin,
  easyPin,
  openPin,
} from "../../packages/domain/pin";
import { confirm, identify, type Identity } from "./factor";
import { AccessError, parse } from "./organization";
import { checked, current, select } from "./scope";
import { here, mine, paired, sign, type Here } from "./terminal";
export const PIN = "/iam/pin";
export const PIN_OPEN = PIN + "/open";
// Keyed with the server secret, so a copied database does not reveal a PIN.
const digestOf = (
  tenant: string,
  device: string,
  member: string,
  pin: string,
) => sign(`pin:${tenant}:${device}:${member}:${pin}`).toString("hex");
function ready(h: Here | null, outlet?: string) {
  if (!h) throw new AccessError(403, "DEVICE_REQUIRED");
  mine(h, outlet ?? h.snapshot.outlet.id);
  if (h.state !== "active") throw new AccessError(409, "TERMINAL_NOT_READY");
  return h;
}
type Person = {
  pin_id: string;
  membership_id: string;
  name: string;
  subject: string;
  digest: string;
  failures: number;
  waiting: boolean | null;
};
// Only people who still work at this outlet with the rights they had.
async function people(c: PoolClient, h: Here, member?: string) {
  const { rows } = await c.query<Person>(
    `select p.id pin_id,m.id membership_id,m.display_name as name,m.subject_id subject,p.digest,p.failures,
 p.retry_at>clock_timestamp() waiting
 from pos.device_pin p join pos.membership m on m.id=p.membership_id and m.authz_version=p.authz_version
 where p.device_id=$1 and ($3::uuid is null or m.id=$3) and m.state='active'
 and exists(select 1 from pos.tenant where state in ('active','trial'))
 and exists(select 1 from pos.role_assignment r where r.membership_id=m.id and r.revoked_at is null
 and r.permissions ? 'checkout.use' and (r.outlet_id is null or r.outlet_id=$2))
 order by m.display_name,m.id ${member ? "for update of p" : ""}`,
    [h.snapshot.device_id, h.snapshot.outlet.id, member ?? null],
  );
  return rows;
}
// Before anyone signs in. Names are shown to a paired device and nobody else.
export async function doors(cookie?: string) {
  const places = [];
  for (const { tenant } of paired(cookie)) {
    const place = await scoped(tenant, async (c) => {
      const h = await here(c, tenant, cookie);
      if (h?.state !== "active") return null;
      return {
        device_id: h.snapshot.device_id,
        outlet: h.snapshot.outlet.name,
        register: h.snapshot.register.name,
        people: (await people(c, h)).map(({ membership_id, name }) => ({
          membership_id,
          name,
        })),
      };
    });
    if (place?.people.length) places.push(place);
  }
  return { places };
}
export async function choose(
  p: Identity,
  data: unknown,
  correlation: string,
  cookie?: string,
) {
  const { selected } = await current(p);
  if (!selected) throw new AccessError(403, "SCOPE_DENIED");
  const t = selected.tenant,
    outlet = selected.outlet_id;
  ready(await scoped(t, (c) => here(c, t, cookie)), outlet);
  if (!selected.permissions.includes("checkout.use"))
    throw new AccessError(403, "SCOPE_DENIED");
  const { pin, password } = parse(choosePin, data);
  if (easyPin(pin)) throw new AccessError(422, "PIN_EASY");
  await confirm(p, password);
  // Repeating it changes nothing, so it keeps no operation. The digest of such
  // a request would let a reader of the database guess the PIN.
  return scoped(t, async (c) => {
    const user = await identify(c, p);
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [t]);
    const access = (await checked(c, p, t)).find(
      (a) =>
        a.membership_id === selected.membership_id && a.outlet_id === outlet,
    );
    if (!access?.permissions.includes("checkout.use"))
      throw new AccessError(403, "SCOPE_DENIED");
    const { device_id, register } = ready(
      await here(c, t, cookie),
      outlet,
    ).snapshot;
    await c.query(
      `insert into pos.device_pin(tenant_id,device_id,membership_id,authz_version,digest) values($1,$2,$3,$4,$5)
 on conflict(tenant_id,device_id,membership_id) do update
 set authz_version=excluded.authz_version,digest=excluded.digest,failures=0,retry_at=null,set_at=clock_timestamp()`,
      [
        t,
        device_id,
        access.membership_id,
        access.authz_version,
        digestOf(t, device_id, access.membership_id, pin),
      ],
    );
    await audit(c, {
      tenant: t,
      actor: p.subject,
      actorName: user.name,
      targetName: register.name,
      outlet,
      action: "pin.chosen",
      aggregate: access.membership_id,
      detail: { device_id, terminal: register.name },
      correlation,
    });
    return { register_id: register.id };
  });
}
export type Door = {
  enter: (subject: string) => Promise<{ sid: string; token: string }>;
  leave: (token: string) => Promise<unknown>;
};
export async function open(
  data: unknown,
  correlation: string,
  cookie: string | undefined,
  door: Door,
) {
  const input = parse(openPin, data);
  const t = paired(cookie).find((x) => x.device === input.device_id)?.tenant;
  if (!t) throw new AccessError(403, "DEVICE_REQUIRED");
  // A wrong try must be saved, so it is returned here and thrown after commit.
  const found = await scoped(t, async (c) => {
    const h = ready(await here(c, t, cookie));
    const [who] = await people(c, h, input.membership_id);
    if (!who) return new AccessError(403, "PIN_INVALID");
    if (who.failures >= PIN_LIMIT) return new AccessError(403, "PIN_LOCKED");
    if (who.waiting) return new AccessError(429, "PIN_WAIT");
    const { device_id, register, outlet } = h.snapshot;
    const trail = {
      tenant: t,
      actor: who.subject,
      actorName: who.name,
      targetName: register.name,
      outlet: outlet.id,
      aggregate: who.membership_id,
      detail: { device_id, terminal: register.name },
      correlation,
    };
    const right = timingSafeEqual(
      Buffer.from(who.digest),
      Buffer.from(digestOf(t, device_id, who.membership_id, input.pin)),
    );
    const failures = right ? 0 : who.failures + 1;
    const pause = failures > 0 && failures % PIN_PAUSE === 0;
    await c.query(
      `update pos.device_pin set failures=$2,retry_at=case when $3 then clock_timestamp()+interval '5 minutes' end where id=$1`,
      [who.pin_id, failures, pause],
    );
    if (right) return trail;
    if (failures >= PIN_LIMIT) {
      await audit(c, { ...trail, action: "pin.locked" });
      return new AccessError(403, "PIN_LOCKED");
    }
    return pause
      ? new AccessError(429, "PIN_WAIT")
      : new AccessError(403, "PIN_INVALID");
  });
  if (found instanceof AccessError) throw found;
  const login = await door.enter(found.actor);
  // Until the limit is stored nobody holds this login, and a failure ends it.
  try {
    await scoped(t, async (c) => {
      await c.query(
        "insert into public.pos_pin_session(session_id,tenant_id,device_id,membership_id) values($1,$2,$3,$4)",
        [login.sid, t, input.device_id, found.aggregate],
      );
      await audit(c, { ...found, action: "pin.opened" });
    });
    const scope = {
      membership_id: found.aggregate,
      outlet_id: found.outlet,
    };
    const result = await select(
      { subject: found.actor, sid: login.sid },
      scope,
      randomUUID(),
      correlation,
      cookie,
    );
    if (typeof result === "number") throw new AccessError(403, "SCOPE_DENIED");
    return result;
  } catch (e) {
    await door.leave(login.token);
    throw e;
  }
}
export const byPin = async (sid: string) =>
  !!(
    await db.query("select 1 from public.pos_pin_session where session_id=$1", [
      sid,
    ])
  ).rowCount;
