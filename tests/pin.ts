import { randomUUID as uuid } from "node:crypto";
import assert from "node:assert/strict";
import { Client } from "pg";
import { start } from "../apps/api/server";
import { easyPin } from "../packages/domain/pin";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { inbox } from "./inbox";
import { people, select, type Account } from "./people";
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const sink = await inbox(),
  app = await start(0),
  url = await app.getUrl(),
  account = people(admin, sink, url);
const origin = process.env.APP_ORIGIN!;
const one = async (sql: string, values: unknown[] = []) =>
  (await admin.query(sql, values)).rows[0];
const count = async (sql: string, values: unknown[] = []) =>
  (await one("select count(*)::int n from " + sql, values)).n as number;
type Login = { cookie: string; csrf: string };
type Reply = { status: number; body: Record<string, any>; set: string[] };
async function call(
  who: Login | null,
  device: string,
  path: string,
  data?: unknown,
  from = origin,
): Promise<Reply> {
  const r = await fetch(url + "/api/v1" + path, {
    method: data === undefined ? "GET" : "POST",
    headers: {
      origin: from,
      cookie: [who?.cookie, device].filter(Boolean).join("; "),
      "content-type": "application/json",
      "x-csrf-token": who?.csrf ?? "",
      "idempotency-key": uuid(),
    },
    body: JSON.stringify(data),
  });
  assert.match(r.headers.get("cache-control")!, /no-store/);
  return {
    status: r.status,
    body: await r.json(),
    set: r.headers.getSetCookie(),
  };
}
async function ok(...args: Parameters<typeof call>) {
  const r = await call(...args);
  assert(r.status < 300, `${args[2]} ${r.status} ${r.body.code}`);
  return r;
}
async function refused(
  status: number,
  code: string,
  ...args: Parameters<typeof call>
) {
  const r = await call(...args);
  assert.deepEqual([r.status, r.body.code], [status, code], args[2]);
  assert.deepEqual(r.set, []);
}
const PIN = "/iam/pin",
  OPEN = "/iam/pin/open";
try {
  for (const pin of ["000000", "123456", "987654"]) assert(easyPin(pin));
  for (const pin of ["482915", "112233", "890123"]) assert(!easyPin(pin));
  const a = await account("Andi"),
    b = await account("Beni"),
    boss = await account("Dewi"),
    clerk = await account("Citra");
  const business = async (who: Account, name: string) => {
    const biz = await who.api(
      "/tenants",
      { name, profiles: ["retail"], timezone: "Asia/Jakarta", locale: "id-ID" },
      uuid(),
      201,
    );
    await select(who, biz);
    await who.elevate();
    return biz as { tenant_id: string; outlet_id: string };
  };
  const A = await business(a, "Toko PIN A"),
    B = await business(b, "Toko PIN B"),
    t = A.tenant_id;
  const join = async (
    owner: Account,
    who: Account,
    role: string,
    outlet_id: string,
  ) => {
    await owner.api(
      "/invitations",
      { email: who.email, role, outlet_id },
      uuid(),
      201,
    );
    const { membership_id } = await who.api("/invitations/accept", {
      token: await sink.next(),
    });
    return { membership_id, outlet_id };
  };
  const bscope = await join(a, boss, "manager", A.outlet_id),
    cscope = await join(a, clerk, "cashier", A.outlet_id);
  // The same person also manages another business.
  const other = await join(b, clerk, "manager", B.outlet_id);
  await select(boss, bscope);
  await select(clerk, cscope);
  async function pair(
    who: Account,
    outlet_id: string,
    n: number,
    key = uuid(),
  ) {
    const r = (
      await ok(who, "", "/registers", {
        outlet_id,
        name: "Kasir " + n,
        drawer_name: "Laci " + n,
      })
    ).body;
    const { token } = (
      await ok(who, "", `/registers/${r.register_id}/pair-tokens`, {
        drawer_id: r.drawer_id,
      })
    ).body;
    const done = await ok(who, "", `/registers/${r.register_id}/pair`, {
      token,
      drawer_id: r.drawer_id,
      device_key_id: key,
    });
    return {
      cookie: done.set[0].split(";")[0],
      id: done.body.device_id as string,
    };
  }
  async function activate(who: Account, device: string) {
    await ok(who, device, "/iam/terminal/printer", {
      width: 80,
      printed: true,
      drawer: true,
    });
    const { revision } = (await ok(who, device, "/iam/registers")).body.here;
    await ok(who, device, "/iam/terminal/sync", { revision });
    await ok(who, device, "/iam/terminal/activate", {});
  }
  const { password } = clerk,
    want = { pin: "482915", password };
  const till = await pair(boss, A.outlet_id, 1);

  // Choosing: an active terminal, cashier rights and the password.
  await refused(403, "DEVICE_REQUIRED", clerk, "", PIN, want);
  await refused(409, "TERMINAL_NOT_READY", clerk, till.cookie, PIN, want);
  await activate(boss, till.cookie);
  await refused(
    403,
    "DEVICE_REQUIRED",
    clerk,
    till.cookie.slice(0, -4) + "zzzz",
    PIN,
    want,
  );
  await refused(403, "SCOPE_DENIED", a, till.cookie, PIN, want);
  for (const pin of ["48291", "4829155", "48291a", 482915, "４８２９１５"])
    await refused(422, "INVALID_INPUT", clerk, till.cookie, PIN, {
      ...want,
      pin,
    });
  await refused(422, "PIN_EASY", clerk, till.cookie, PIN, {
    ...want,
    pin: "111111",
  });
  await refused(401, "UNAUTHENTICATED", null, till.cookie, PIN, want);
  await refused(
    403,
    "CSRF_INVALID",
    { ...clerk, csrf: "" },
    till.cookie,
    PIN,
    want,
  );
  const wrong = { ...want, password: uuid() };
  for (let i = 0; i < 5; i++)
    await refused(403, "PASSWORD_INVALID", clerk, till.cookie, PIN, wrong);
  await refused(429, "PASSWORD_LIMIT", clerk, till.cookie, PIN, want);
  assert.equal(await count("pos.device_pin where tenant_id=$1", [t]), 0);
  await admin.query(
    "update public.pos_factor set retry_at=null where subject_id=$1",
    [clerk.id],
  );
  assert.deepEqual((await ok(null, till.cookie, PIN)).body, { places: [] });
  await ok(clerk, till.cookie, PIN, want);
  // A right password does not clear the count shared with the authenticator.
  await refused(403, "PASSWORD_INVALID", clerk, till.cookie, PIN, wrong);
  await ok(clerk, till.cookie, PIN, want);
  assert.equal(
    (
      await one("select failures from public.pos_factor where subject_id=$1", [
        clerk.id,
      ])
    ).failures,
    1,
  );
  for (const table of ["pos.device_pin", "pos.operation", "pos.audit_event"])
    for (const word of [want.pin, password])
      assert.equal(
        await count(
          `${table} x where tenant_id=$2 and position($1 in regexp_replace(x::text,'[0-9a-f-]{36,}','','g'))>0`,
          [word, t],
        ),
        0,
        table,
      );
  console.log(
    "PASS PIN chosen only on an active terminal with cashier rights and the password, six digits, easy ones refused, five wrong passwords pause, never stored",
  );

  // Opening: the device lists names, the digits do the rest.
  const list = (await ok(null, till.cookie, PIN)).body.places;
  assert.deepEqual(list, [
    {
      device_id: till.id,
      outlet: "Outlet Utama",
      register: "Kasir 1",
      people: [{ membership_id: cscope.membership_id, name: "Citra" }],
    },
  ]);
  assert.deepEqual((await ok(null, "", PIN)).body, { places: [] });
  const forged = till.cookie.slice(0, -64) + "0".repeat(64);
  assert.deepEqual((await ok(null, forged, PIN)).body, { places: [] });
  const door = {
    device_id: till.id,
    membership_id: cscope.membership_id,
    pin: want.pin,
  };
  await refused(403, "DEVICE_REQUIRED", null, "", OPEN, door);
  await refused(403, "DEVICE_REQUIRED", null, forged, OPEN, door);
  await refused(
    403,
    "ORIGIN_INVALID",
    null,
    till.cookie,
    OPEN,
    door,
    "https://jahat.example",
  );
  await refused(403, "PIN_INVALID", null, till.cookie, OPEN, {
    ...door,
    membership_id: bscope.membership_id,
  });
  await refused(403, "PIN_INVALID", null, till.cookie, OPEN, {
    ...door,
    membership_id: other.membership_id,
  });
  // The step that makes the login is not reachable from outside.
  const inside = await fetch(url + "/api/auth/pin/enter", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ subject: clerk.id }),
  });
  assert.equal(inside.status, 404);
  async function enter(
    device: string,
    input: typeof door,
    who: Login | null = null,
  ) {
    const r = await ok(who, device, OPEN, input);
    assert.equal(r.set.length, 2);
    for (const c of r.set) {
      assert.match(c, /HttpOnly/i);
      assert.match(c, /SameSite=Lax/i);
    }
    // It ends with the browser.
    assert.doesNotMatch(
      r.set.find((c) => c.startsWith("pos_session"))!,
      /Max-Age|Expires/i,
    );
    const cookie = r.set.map((c) => c.split(";")[0]).join("; ");
    const s = await fetch(url + "/api/v1/session", { headers: { cookie } });
    return {
      cookie,
      csrf: s.headers.get("x-csrf-token")!,
      session: (await s.json()) as Record<string, any>,
    };
  }
  const sessions = () => count('public.session where "userId"=$1', [clerk.id]);
  const inn = await enter(till.cookie, door);
  assert.equal(inn.session.pin, true);
  assert.deepEqual(inn.session.permissions, ["checkout.use"]);
  assert.equal(inn.session.outlet_id, A.outlet_id);
  // One choice: the other business of the same person stays out of reach.
  assert.deepEqual(
    inn.session.choices.map((c: any) => c.membership_id),
    [cscope.membership_id],
  );
  assert.equal(inn.session.onboarding, null);
  await refused(403, "SCOPE_DENIED", inn, till.cookie, "/session/scope", other);
  await ok(inn, till.cookie, "/iam/terminal/writer", { holder: uuid() });
  for (const [path, data] of [
    [PIN, want],
    ["/tenants", {}],
    ["/session/onboarding", { step: "practice" }],
    ["/invitations/accept", { token: uuid() }],
    ["/iam/mfa/enroll", { password }],
    ["/registers", {}],
  ] as const)
    await refused(403, "PASSWORD_REQUIRED", inn, till.cookie, path, data);
  console.log(
    "PASS PIN opens one outlet with cashier rights, forged or missing device and foreign origin refused, accounts, teams and devices need the password",
  );

  // A manager who uses a PIN is a cashier until the password is given.
  await ok(boss, till.cookie, PIN, { pin: "730264", password: boss.password });
  // The same digits look different for everyone, so equal PINs do not show.
  await ok(boss, till.cookie, PIN, { pin: want.pin, password: boss.password });
  assert.equal(
    (
      await one(
        "select count(distinct digest)::int n from pos.device_pin where device_id=$1",
        [till.id],
      )
    ).n,
    2,
  );
  await ok(boss, till.cookie, PIN, { pin: "730264", password: boss.password });
  const before = await sessions();
  const lead = await enter(
    till.cookie,
    { ...door, membership_id: bscope.membership_id, pin: "730264" },
    inn,
  );
  assert.deepEqual(lead.session.permissions, ["checkout.use"]);
  assert.equal(
    (await ok(lead, till.cookie, "/iam/registers")).body.items,
    undefined,
  );
  await refused(403, "SCOPE_DENIED", lead, till.cookie, "/iam/alerts");
  // Changing person ends the previous login on that browser, and only that one.
  assert.equal(await sessions(), before - 1);
  await refused(401, "UNAUTHENTICATED", inn, till.cookie, "/session");
  await ok(clerk, "", "/session");
  // The PIN belongs to one device.
  const second = await pair(boss, A.outlet_id, 2);
  await activate(boss, second.cookie);
  assert.deepEqual((await ok(null, second.cookie, PIN)).body, { places: [] });
  await refused(403, "PIN_INVALID", null, second.cookie, OPEN, {
    ...door,
    device_id: second.id,
  });
  await refused(403, "DEVICE_REQUIRED", null, second.cookie, OPEN, door);
  // A day later the login is over, even if the browser kept it.
  const old = await enter(till.cookie, door);
  await admin.query(
    "update public.pos_pin_session set created_at=now()-interval '25 hours' where membership_id=$1",
    [cscope.membership_id],
  );
  assert.deepEqual((await ok(old, "", "/session")).body.choices, []);
  assert.equal(
    await count(
      `public.session s join public.pos_pin_session p on p.session_id=s.id where s."expiresAt">now()+interval '25 hours'`,
    ),
    0,
  );
  // Someone who owns another business: nothing of it shows, also after expiry.
  const guest = await join(a, b, "cashier", A.outlet_id);
  await select(b, guest);
  await ok(b, till.cookie, PIN, { pin: "264018", password: b.password });
  const visit = await enter(till.cookie, {
    ...door,
    membership_id: guest.membership_id,
    pin: "264018",
  });
  assert.equal(visit.session.choices.length, 1);
  await admin.query(
    "update public.pos_pin_session set created_at=now()-interval '25 hours' where membership_id=$1",
    [guest.membership_id],
  );
  const after = (await ok(visit, "", "/session")).body;
  assert.deepEqual([after.choices, after.onboarding], [[], null]);
  // Taking the cashier right away closes the door on its own.
  const rights = (list: string[]) =>
    admin.query(
      "update pos.role_assignment set permissions=$2 where membership_id=$1",
      [guest.membership_id, JSON.stringify(list)],
    );
  await rights(["document.read"]);
  await refused(403, "PIN_INVALID", null, till.cookie, OPEN, {
    ...door,
    membership_id: guest.membership_id,
    pin: "264018",
  });
  await rights(["checkout.use"]);
  console.log(
    "PASS PIN gives a manager cashier rights only, changing person ends the previous login, works on one device, lasts a day",
  );

  // Guessing: pause at five, off at ten, also when the tries come together.
  const state = () =>
    one(
      "select failures,retry_at>now() waiting from pos.device_pin where device_id=$1 and membership_id=$2",
      [till.id, cscope.membership_id],
    );
  const guess = { ...door, pin: "904173" };
  const rush = await Promise.all(
    Array.from({ length: 8 }, () => call(null, till.cookie, OPEN, guess)),
  );
  assert.deepEqual(rush.map((r) => r.body.code).sort(), [
    ...Array(4).fill("PIN_INVALID"),
    ...Array(4).fill("PIN_WAIT"),
  ]);
  assert.deepEqual(await state(), { failures: 5, waiting: true });
  await refused(429, "PIN_WAIT", null, till.cookie, OPEN, door);
  // Someone else at the same counter is not held up.
  await enter(till.cookie, {
    ...door,
    membership_id: bscope.membership_id,
    pin: "730264",
  });
  const pass = () =>
    admin.query("update pos.device_pin set retry_at=null where device_id=$1", [
      till.id,
    ]);
  await pass();
  for (let i = 0; i < 4; i++)
    await refused(403, "PIN_INVALID", null, till.cookie, OPEN, guess);
  await refused(403, "PIN_LOCKED", null, till.cookie, OPEN, guess);
  await pass();
  await refused(403, "PIN_LOCKED", null, till.cookie, OPEN, door);
  assert.equal(
    await count(
      "pos.audit_event where tenant_id=$1 and action='pin.locked' and redacted->>'actor_name'='Citra'",
      [t],
    ),
    1,
  );
  assert.equal(
    (await ok(clerk, till.cookie, "/iam/registers")).body.here.pin,
    "locked",
  );
  const fresh = { ...door, pin: "615028" };
  await ok(clerk, till.cookie, PIN, { pin: fresh.pin, password });
  await refused(403, "PIN_INVALID", null, till.cookie, OPEN, door);
  await enter(till.cookie, fresh);
  assert.deepEqual(await state(), { failures: 0, waiting: null });
  console.log(
    "PASS PIN pauses after five wrong tries and stops after ten, counts tries sent together, a new one needs the password, others keep working",
  );

  // If the limit cannot be stored, no login is left behind.
  await admin.query(
    `create function public.qa_stop() returns trigger language plpgsql as $$begin raise exception 'test rollback';end$$;create trigger qa_stop before insert on public.pos_pin_session for each row execute function public.qa_stop()`,
  );
  const held = await sessions();
  try {
    await refused(503, "TEMPORARY_UNAVAILABLE", null, till.cookie, OPEN, fresh);
  } finally {
    await admin.query(
      "drop trigger qa_stop on public.pos_pin_session;drop function public.qa_stop()",
    );
  }
  assert.equal(await sessions(), held);

  // New rights end both the login and the PIN. Losing the device ends the rest.
  const live = await enter(till.cookie, fresh);
  const version = async () =>
    (
      await one("select version::text from pos.membership where id=$1", [
        cscope.membership_id,
      ])
    ).version;
  await a.api(`/memberships/${cscope.membership_id}/roles`, {
    roles: ["cashier"],
    outlets: [A.outlet_id],
    expected_version: await version(),
  });
  assert.deepEqual((await ok(live, "", "/session")).body.choices, []);
  await refused(403, "PIN_INVALID", null, till.cookie, OPEN, fresh);
  const back = await clerk.login();
  await select(back, cscope);
  assert.equal(
    (await ok(back, till.cookie, "/iam/registers")).body.here.pin,
    "none",
  );
  await ok(back, till.cookie, PIN, { pin: fresh.pin, password });
  const last = await enter(till.cookie, fresh);
  const device = await one("select version::text from pos.device where id=$1", [
    till.id,
  ]);
  await ok(boss, "", `/devices/${till.id}/block`, {
    reason: "Tablet hilang",
    expected_version: device.version,
  });
  assert.deepEqual((await ok(last, "", "/session")).body.choices, []);
  assert.deepEqual((await ok(null, till.cookie, PIN)).body, { places: [] });
  const gone = await call(null, till.cookie, OPEN, fresh);
  assert(gone.status === 403 && /^DEVICE_/.test(gone.body.code));
  console.log(
    "PASS PIN leaves no login when a write fails, ends with changed rights and with a blocked device",
  );
} finally {
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
