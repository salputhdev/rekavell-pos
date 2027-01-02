import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { Client } from "pg";
import { start } from "../apps/api/server";
import { here, writing } from "../apps/api/terminal";
import { db, scoped } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { inbox } from "./inbox";
import { people, select, type Account } from "./people";
import { stock } from "./exports";
assert(localOrg(process.env.MIGRATION_URL!));
const connect = async () => {
  const c = new Client({ connectionString: process.env.MIGRATION_URL });
  await c.connect();
  return c;
};
const admin = await connect(),
  rival = await connect();
const sink = await inbox(),
  app = await start(0),
  url = await app.getUrl(),
  account = people(admin, sink, url);
const one = async (sql: string, values: unknown[] = []) =>
  (await admin.query(sql, values)).rows[0];
const count = async (sql: string, values: unknown[] = []) =>
  (await one("select count(*)::int n from " + sql, values)).n as number;
async function blocked(n = 1) {
  for (let i = 0; i < 100; i++) {
    if ((await count("pg_locks where not granted")) >= n) return;
    await wait(50);
  }
  throw Error("request did not wait");
}
// A browser: its stored key, its device cookie and its name. Staff come and go.
type Browser = { key: string; cookie: string; agent: string };
const browser = (
  agent = "Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari",
): Browser => ({
  key: uuid(),
  cookie: "",
  agent,
});
type Reply = { status: number; body: Record<string, any>; cookie: string };
async function call(
  who: Account,
  on: Browser | null,
  path: string,
  data?: unknown,
  key = uuid(),
): Promise<Reply> {
  const r = await fetch(url + "/api/v1" + path, {
    method: data === undefined ? "GET" : "POST",
    headers: {
      origin: process.env.APP_ORIGIN!,
      cookie: [who.cookie, on?.cookie].filter(Boolean).join("; "),
      "content-type": "application/json",
      "x-csrf-token": who.csrf,
      "idempotency-key": key,
      ...(on ? { "user-agent": on.agent } : {}),
    },
    body: JSON.stringify(data),
  });
  const set = r.headers.get("set-cookie") ?? "";
  if (set) {
    assert.match(set, /; Path=\/api\/v1; .*HttpOnly; SameSite=Strict/);
    if (on) on.cookie = set.split(";")[0];
  }
  assert.match(r.headers.get("cache-control")!, /no-store/);
  return { status: r.status, body: await r.json(), cookie: set.split(";")[0] };
}
async function ok(...args: Parameters<typeof call>) {
  const r = await call(...args);
  assert(r.status < 300, `${args[2]} ${r.status} ${r.body.code}`);
  return r.body;
}
async function refused(code: string, ...args: Parameters<typeof call>) {
  const r = await call(...args);
  assert.equal(r.body.code, code, args[2]);
  return r;
}
try {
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
    return biz as {
      tenant_id: string;
      membership_id: string;
      outlet_id: string;
    };
  };
  const A = await business(a, "Toko Terminal A"),
    B = await business(b, "Toko Terminal B"),
    t = A.tenant_id;
  const join = async (who: Account, role: string) => {
    await a.api(
      "/invitations",
      { email: who.email, role, outlet_id: A.outlet_id },
      uuid(),
      201,
    );
    const m = await who.api("/invitations/accept", {
      token: await sink.next(),
    });
    const scope = { membership_id: m.membership_id, outlet_id: A.outlet_id };
    await select(who, scope);
    return scope;
  };
  const till = (n: number | string, outlet_id = A.outlet_id) => ({
    outlet_id,
    name: "Kasir " + n,
    drawer_name: "Laci " + n,
  });

  // Rights, input and atomicity.
  await refused("MFA_REQUIRED", a, null, "/registers", till(1));
  await refused("MFA_REQUIRED", a, null, "/iam/registers");
  await a.elevate();
  await b.elevate();
  await join(boss, "manager");
  const cscope = await join(clerk, "cashier");
  await refused("SCOPE_DENIED", clerk, null, "/registers", till(1));
  await refused("SCOPE_DENIED", boss, null, "/registers", till(1, B.outlet_id));
  for (const bad of [
    { ...till(1), name: " " },
    { ...till(1), drawer_name: "a\nb" },
    { ...till(1), code: "X" },
    { outlet_id: A.outlet_id, name: "Kasir" },
  ])
    await refused("INVALID_INPUT", boss, null, "/registers", bad);
  const key = uuid();
  const r1 = await ok(boss, null, "/registers", till(1), key);
  const makes = await Promise.all([
    ok(boss, null, "/registers", till(1), key),
    ok(boss, null, "/registers", till(1), key),
  ]);
  assert.deepEqual(makes, [r1, r1]);
  await refused("REGISTER_NAME_USED", boss, null, "/registers", till(1));
  await refused("DRAWER_NAME_USED", boss, null, "/registers", {
    ...till(1),
    name: "Kasir Baru",
  });
  const r2 = await ok(a, null, "/registers", till(2));
  const size = async () => [
    await count("pos.register where tenant_id=$1", [t]),
    await count("pos.drawer where tenant_id=$1", [t]),
  ];
  assert.deepEqual(await size(), [2, 2]);
  const used = async () =>
    (
      await one(
        "select u.used::int from pos.quota_usage u join pos.entitlement e on e.id=u.entitlement_id where u.tenant_id=$1 and feature_code='registers'",
        [t],
      )
    ).used;
  assert.equal(await used(), 2);
  console.log(
    "PASS TERMINAL create by manager and verified owner, cashier and other outlet refused, register and drawer together, names unique, identical retry once",
  );

  // UAT-52: two people take the last slot.
  const limit = (n: number) =>
    admin.query(
      "update pos.entitlement set quota=$2 where tenant_id=$1 and feature_code='registers'",
      [t, n],
    );
  await limit(3);
  const before = await count("pos.platform_invoice where tenant_id=$1", [t]);
  const race = await Promise.all([
    call(a, null, "/registers", till("A")),
    call(boss, null, "/registers", till("B")),
  ]);
  assert.deepEqual(race.map((r) => r.status).sort(), [201, 409]);
  assert.equal(race.find((r) => r.status === 409)!.body.code, "REGISTER_LIMIT");
  assert.deepEqual(await size(), [3, 3]);
  assert.equal(await used(), 3);
  assert.equal(
    await count("pos.platform_invoice where tenant_id=$1", [t]),
    before,
  );
  const r3 = race.find((r) => r.status === 201)!.body;
  await limit(10);
  console.log(
    "PASS UAT-52 last register slot: one success, no drawer left behind, no new invoice",
  );

  // Codes: once, short, for one drawer, and never stored.
  const codes = (r: Record<string, any>) =>
      `/registers/${r.register_id}/pair-tokens`,
    link = (r: Record<string, any>) => `/registers/${r.register_id}/pair`;
  const drawer = (r: Record<string, any>) => ({ drawer_id: r.drawer_id });
  const again = uuid();
  const c1 = await ok(boss, null, codes(r1), drawer(r1), again);
  assert.match(c1.token, /^[0-9A-Z]{32}$/);
  assert(+new Date(c1.expires_at) - Date.now() <= 300000);
  assert.deepEqual(await ok(boss, null, codes(r1), drawer(r1), again), c1);
  assert.equal(
    await count("pos.pair_token where register_id=$1", [r1.register_id]),
    1,
  );
  const c2 = await ok(boss, null, codes(r1), drawer(r1));
  assert.notEqual(c2.token, c1.token);
  const pc = browser(),
    send = (c: Record<string, any>, r: Record<string, any>, on: Browser) => ({
      token: c.token,
      drawer_id: r.drawer_id,
      device_key_id: on.key,
    });
  await refused("PAIR_TOKEN_INVALID", boss, pc, link(r1), send(c1, r1, pc));
  await refused("PAIR_TOKEN_INVALID", boss, pc, link(r1), {
    ...send(c2, r1, pc),
    drawer_id: r2.drawer_id,
  });
  await refused("PAIR_TOKEN_INVALID", boss, pc, link(r2), {
    ...send(c2, r1, pc),
  });
  await refused("NOT_FOUND", b, pc, link(r1), send(c2, r1, pc));
  await refused("NOT_FOUND", b, null, codes(r1), drawer(r1));
  await refused(
    "NOT_FOUND",
    boss,
    null,
    "/registers/x/pair-tokens",
    drawer(r1),
  );
  await refused("SCOPE_DENIED", clerk, pc, link(r1), send(c2, r1, pc));
  // A failed write leaves the code usable and sends no cookie.
  await admin.query(
    `create function public.qa_stop() returns trigger language plpgsql as $$begin raise exception 'test rollback';end$$;create trigger qa_stop before insert on pos.device_epoch for each row execute function public.qa_stop()`,
  );
  try {
    const r = await refused(
      "TEMPORARY_UNAVAILABLE",
      boss,
      pc,
      link(r1),
      send(c2, r1, pc),
    );
    assert.equal(r.cookie, "");
  } finally {
    await admin.query(
      "drop trigger qa_stop on pos.device_epoch;drop function public.qa_stop()",
    );
  }
  const joined = uuid(),
    input = send(c2, r1, pc);
  const paired = await call(boss, pc, link(r1), input, joined);
  assert.equal(paired.status, 201);
  assert.equal(paired.body.epoch, "1");
  assert.equal(paired.body.binding_id, undefined);
  const repeat = await call(boss, pc, link(r1), input, joined);
  assert.deepEqual(repeat.body, paired.body);
  assert.equal(repeat.cookie, paired.cookie);
  const other = browser("Mozilla/5.0 (Linux; Android 15) Chrome/140 Safari");
  await refused(
    "PAIR_TOKEN_INVALID",
    boss,
    other,
    link(r1),
    send(c2, r1, other),
  );
  await refused("REGISTER_PAIRED", boss, null, codes(r1), drawer(r1));
  await refused("DRAWER_PAIRED", boss, null, codes(r2), drawer(r1));
  const late = await ok(boss, null, codes(r2), drawer(r2));
  await admin.query(
    "update pos.pair_token set expires_at=now() where register_id=$1",
    [r2.register_id],
  );
  await refused(
    "PAIR_TOKEN_INVALID",
    boss,
    other,
    link(r2),
    send(late, r2, other),
  );
  for (const secret of [c1.token, c2.token, paired.cookie.split("=")[1]])
    for (const table of [
      "pair_token",
      "operation",
      "audit_event",
      "outbox",
      "device",
    ])
      assert.equal(
        await count(`pos.${table} x where position($1 in x::text)>0`, [secret]),
        0,
        table,
      );
  assert.equal(
    await count(
      "pos.outbox where tenant_id=$1 and event_type='register.paired'",
      [t],
    ),
    1,
  );
  console.log(
    "PASS TERMINAL code works once, for one register and drawer, newest only, expires, is never stored, survives a failed write, lost reply repeats the same device",
  );

  // Test, first sync, activate: on the device, in any staff login.
  const step = (name: string) => "/iam/terminal/" + name,
    printed = { width: 80, printed: true, drawer: true };
  const view = async (on: Browser, who = boss) =>
    (await ok(who, on, "/iam/registers")).here;
  await refused("DEVICE_REQUIRED", boss, null, step("printer"), printed);
  const forged = { ...pc, cookie: pc.cookie.slice(0, -2) + "00" };
  const swapped = {
    ...pc,
    cookie: pc.cookie.replace(paired.body.device_id, uuid()),
  };
  for (const on of [forged, swapped]) {
    if (on.cookie === pc.cookie) continue;
    assert.equal(await view(on), null);
    await refused("DEVICE_REQUIRED", boss, on, step("printer"), printed);
  }
  await refused("SCOPE_DENIED", clerk, pc, step("printer"), printed);
  const early = await refused(
    "TERMINAL_NOT_READY",
    boss,
    pc,
    step("activate"),
    {},
  );
  assert.deepEqual(early.body.details.blockers, ["printer", "sync"]);
  const tab1 = uuid(),
    tab2 = uuid();
  await refused("TERMINAL_NOT_READY", clerk, pc, step("writer"), {
    holder: tab1,
  });
  await refused("INVALID_INPUT", boss, pc, step("printer"), {
    ...printed,
    drawer: false,
  });
  await ok(boss, pc, step("printer"), printed);
  const half = await refused(
    "TERMINAL_NOT_READY",
    boss,
    pc,
    step("activate"),
    {},
  );
  assert.deepEqual(half.body.details.blockers, ["sync"]);
  await refused("SNAPSHOT_STALE", boss, pc, step("sync"), {
    revision: "0".repeat(64),
  });
  const first = await view(pc);
  assert.deepEqual(
    [first.state, first.printed, first.synced, first.label],
    ["setup", true, false, "Chrome · Windows"],
  );
  await ok(boss, pc, step("sync"), { revision: first.revision });
  await admin.query(
    "update pos.device_cursor set last_ack=7 where tenant_id=$1",
    [t],
  );
  await ok(boss, pc, step("sync"), { revision: first.revision });
  assert.equal(
    (
      await one(
        "select last_ack::int n from pos.device_cursor where tenant_id=$1",
        [t],
      )
    ).n,
    7,
  );
  await ok(boss, pc, step("activate"), {});
  await refused("ALREADY_ACTIVE", boss, pc, step("activate"), {});
  const seen = await ok(clerk, pc, "/iam/registers");
  assert.equal(seen.here.state, "active");
  assert.equal(seen.items, undefined);
  assert.equal(await view(pc, b), null);
  async function setup(r: Record<string, any>, on: Browser) {
    const c = await ok(boss, null, codes(r), drawer(r));
    const done = await ok(boss, on, link(r), send(c, r, on));
    await ok(boss, on, step("printer"), printed);
    await ok(boss, on, step("sync"), { revision: (await view(on)).revision });
    await ok(boss, on, step("activate"), {});
    return done;
  }
  const second = await setup(r2, other);
  console.log(
    "PASS TERMINAL steps in order on the device only, forged cookies refused, repeated sync keeps the sequence, cashier sees only this device",
  );

  // AC-DEV: one tab per register may write, two registers work side by side.
  const sale = async (
    on: Browser,
    holder: string,
    inside: () => Promise<unknown> = async () => {},
  ) =>
    scoped(t, async (c) => {
      const h = (await here(c, t, on.cookie))!;
      await writing(c, h, holder);
      await inside();
      await c.query(
        "insert into pos.operation(tenant_id,id,actor_ref,action,input_digest,status,result,completed_at) values($1,gen_random_uuid(),'QA','qa.sale',$2,'committed','{}',now())",
        [t, h.epoch_id + holder],
      );
    });
  const lost = (p: Promise<unknown>) =>
    assert.rejects(p, (e: { code?: string }) => e.code === "WRITER_LOST");
  await lost(sale(pc, tab1));
  await ok(clerk, pc, step("writer"), { holder: tab1 });
  await ok(clerk, other, step("writer"), { holder: tab2 });
  await lost(sale(pc, tab2));
  const both = await Promise.allSettled([sale(pc, tab1), sale(pc, tab2)]);
  assert.deepEqual(
    both.map((x) => x.status),
    ["fulfilled", "rejected"],
  );
  assert.equal(await count("pos.operation where action='qa.sale'"), 1);
  // Both registers are inside their own sale at the same moment.
  let arrived = 0;
  const meet = async () => {
    arrived++;
    for (let i = 0; arrived < 2; i++) {
      assert(i < 100, "the registers waited for each other");
      await wait(20);
    }
  };
  await Promise.all([sale(pc, tab1, meet), sale(other, tab2, meet)]);
  // Taking over waits for a running sale, then the old tab is out.
  let take: Promise<unknown> | undefined;
  await sale(pc, tab1, async () => {
    take = ok(clerk, pc, step("writer"), { holder: tab2 });
    await blocked();
  });
  await take;
  await lost(sale(pc, tab1));
  await sale(pc, tab2);
  assert.equal(await count("pos.operation where action='qa.sale'"), 5);
  console.log(
    "PASS AC-DEV two tabs on one register: one sale; two registers with their own drawers sell at the same time; takeover waits for the running sale",
  );

  // Shifts, grants and queued sales have no service yet. Their rows are synthetic.
  const put = async (
    table: string,
    values: Record<string, unknown>,
    c: Pick<Client, "query"> = admin,
  ) => {
    const row = { tenant_id: t, id: uuid(), ...values },
      keys = Object.keys(row);
    await c.query(
      `insert into pos.${table}(${keys.join(",")}) values(${keys.map((_, i) => "$" + (i + 1)).join(",")})`,
      Object.values(row),
    );
    return row.id;
  };
  const epochs = async (device: string) =>
    one(
      "select id,register_id,drawer_id,outlet_id,epoch::int from pos.device_epoch where device_id=$1 order by epoch desc limit 1",
      [device],
    );
  const shift = async (
    device: string,
    other: Record<string, unknown> = {},
    c?: Pick<Client, "query">,
  ) => {
    const { id, epoch: _, ...axes } = await epochs(device);
    return put(
      "shift",
      {
        ...axes,
        device_epoch_id: id,
        cashier_id: cscope.membership_id,
        business_date: "2027-01-02",
        timezone: "Asia/Jakarta",
        opened_at: new Date(),
        state: "open",
        ...other,
      },
      c,
    );
  };
  const close = (id: string) =>
    admin.query(
      "update pos.shift set state='closed',closed_at=now() where id=$1",
      [id],
    );
  const s1 = await shift(paired.body.device_id);
  const double = (e: { code?: string }) => e.code === "23505";
  // UAT-09: a second connection opens the same drawer.
  await assert.rejects(shift(paired.body.device_id, {}, rival), double);
  const s2 = await shift(second.device_id);
  console.log(
    "PASS UAT-09 second open shift on a drawer refused by the database, both registers open their own shift",
  );

  // A device with open work neither moves nor makes room for another one.
  await stock(admin, t, "Pulpen");
  const variant = await one("select id from pos.variant where tenant_id=$1", [
      t,
    ]),
    shelf = await one("select id from pos.stock_location where tenant_id=$1", [
      t,
    ]);
  const price_version_id = await put("price_version", {
      revision: 1,
      state: "live",
    }),
    catalog_version_id = await put("catalog_version", {
      revision: 1,
      state: "live",
    });
  const balance = await put("stock_balance", {
    variant_id: variant.id,
    location_id: shelf.id,
    on_hand: 10,
    reserved: 0,
    granted: 4,
    carrying_value: 20000,
    posting_seq: 1,
  });
  const e1 = await epochs(paired.body.device_id);
  const grant = await put("offline_grant", {
    device_epoch_id: e1.id,
    shift_id: s1,
    catalog_version_id,
    price_version_id,
    issued_at: new Date(),
    expires_at: new Date(Date.now() + 7200000),
    receipt_limit: 100,
    amount_limit: 5000000,
    used_count: 0,
    used_amount: 0,
    state: "active",
  });
  await put("grant_line", {
    offline_grant_id: grant,
    stock_balance_id: balance,
    issued: 4,
    consumed: 0,
    released: 0,
  });
  const queue = async (seq: number, state: string) => {
    const operation_id = await put("operation", {
      actor_ref: "QA",
      action: "sync",
      input_digest: "x",
      status: "committed",
      completed_at: new Date(),
      result: {},
    });
    return put("sync_operation", {
      device_id: paired.body.device_id,
      device_epoch_id: e1.id,
      epoch: e1.epoch,
      seq,
      operation_id,
      offline_grant_id: grant,
      occurred_at: new Date(),
      payload_digest: "x",
      state,
    });
  };
  const waiting = [
    await queue(1, "received"),
    await queue(2, "gap"),
    await queue(3, "conflict"),
  ];
  await queue(4, "applied");
  const held = async () => [
    await one(
      "select granted::int g,on_hand::int n from pos.stock_balance where id=$1",
      [balance],
    ),
    await one(
      "select issued::int i,consumed::int c,released::int r from pos.grant_line where offline_grant_id=$1",
      [grant],
    ),
  ];
  const stockBefore = await held();
  const full = { shifts: 1, grants: 1, queue: 3 };
  const c3 = await ok(boss, null, codes(r3), drawer(r3));
  // Also when the stored key was cleared, or only the key is left.
  for (const on of [pc, { ...pc, key: uuid() }, { ...pc, cookie: "" }]) {
    const r = await refused(
      "DEVICE_QUARANTINED",
      boss,
      on,
      link(r3),
      send(c3, r3, on),
    );
    assert.deepEqual(r.body.details.counts, full);
    assert.equal(r.cookie, "");
  }
  assert.equal((await view(pc)).snapshot.register.id, r1.register_id);

  // UAT-51: the device is lost. Blocking ends its logins and keeps its stock.
  const device = `/devices/${paired.body.device_id}/block`,
    lostOne = { reason: "Tablet hilang", expected_version: "1" };
  await refused("SCOPE_DENIED", clerk, null, device, lostOne);
  await refused("NOT_FOUND", b, null, device, lostOne);
  await refused("VERSION_STALE", boss, null, device, {
    ...lostOne,
    expected_version: "2",
  });
  assert.equal((await view(pc)).state, "active");
  assert.deepEqual(await held(), stockBefore);
  const thief = await clerk.login();
  // Choosing the outlet on a device is enough to tie that login to it.
  const chosen = await call(thief, pc, "/session/scope", cscope);
  assert.equal(chosen.status, 200);
  const away = await clerk.login();
  assert.equal((await call(away, other, "/session/scope", cscope)).status, 200);
  await call(boss, pc, "/iam/registers");
  const cut = await ok(boss, null, device, lostOne);
  assert.deepEqual(cut.held, full);
  assert.equal((await thief.api("/session")).choices.length, 0);
  assert.equal((await away.api("/session")).choices.length, 1);
  assert.equal((await boss.api("/session")).choices.length, 1);
  assert.deepEqual(await held(), stockBefore);
  assert.equal(
    (await one("select state from pos.offline_grant where id=$1", [grant]))
      .state,
    "revoked",
  );
  await refused("ALREADY_BLOCKED", boss, null, device, lostOne);
  await refused("DEVICE_BLOCKED", boss, pc, step("writer"), { holder: tab2 });
  await refused("DEVICE_BLOCKED", boss, pc, step("printer"), printed);
  await lost(sale(pc, tab2));
  const card = async (r: Record<string, any>) =>
    (await ok(boss, null, "/iam/registers")).items.find(
      (x: { register_id: string }) => x.register_id === r.register_id,
    );
  assert.deepEqual((await card(r1)).held, full);
  await refused("DEVICE_QUARANTINED", boss, null, codes(r1), drawer(r1));
  await refused("DEVICE_QUARANTINED", boss, null, codes(r3), drawer(r1));
  // The same browser cannot slip out with a new key either.
  await refused(
    "DEVICE_QUARANTINED",
    boss,
    { ...pc, key: uuid() },
    link(r3),
    send(c3, r3, pc),
  );
  const v1 = (await card(r1)).version;
  await refused(
    "DEVICE_QUARANTINED",
    boss,
    null,
    `/iam/registers/${r1.register_id}/archive`,
    {
      reason: "Coba",
      expected_version: v1,
    },
  );
  // Each kind of open work holds the register on its own.
  await close(s1);
  assert.deepEqual((await card(r1)).held, { grants: 1, queue: 3 });
  await admin.query("update pos.offline_grant set state='closed' where id=$1", [
    grant,
  ]);
  const left = await refused(
    "DEVICE_QUARANTINED",
    boss,
    null,
    codes(r1),
    drawer(r1),
  );
  assert.deepEqual(left.body.details.counts, { queue: 3 });
  await admin.query(
    "update pos.sync_operation set state='resolved' where id=any($1)",
    [waiting],
  );
  const spare = browser();
  const fresh = await setup(r1, spare);
  assert.equal(fresh.epoch, "2");
  assert.notEqual(fresh.device_id, paired.body.device_id);
  assert.equal((await view(pc)).state, "blocked");
  const c4 = await ok(boss, null, codes(r3), drawer(r3));
  await refused("DEVICE_BLOCKED", boss, pc, link(r3), send(c4, r3, pc));
  pc.key = uuid();
  const back = await ok(boss, pc, link(r3), send(c4, r3, pc));
  assert.notEqual(back.device_id, paired.body.device_id);
  console.log(
    "PASS UAT-51 quarantine lists shift, grant and queue; stock stays set aside; the lost device's logins end, others stay; settled work frees the register with a new epoch",
  );

  // A healthy move: same device, next epoch, old register free.
  await close(s2);
  const r4 = await ok(boss, null, "/registers", till(4));
  const c5 = await ok(boss, null, codes(r4), drawer(r4));
  const old = { ...other };
  // Without its stored key the cookie still names the device.
  const moved = await ok(boss, other, link(r4), {
    ...send(c5, r4, other),
    device_key_id: uuid(),
  });
  assert.deepEqual([moved.device_id, moved.epoch], [second.device_id, "2"]);
  assert.equal(await view(old), null);
  assert.equal((await view(other)).state, "setup");
  assert.equal((await card(r2)).device, null);
  await lost(sale(other, tab2));
  // Blocking waits for a shift that is being opened right now.
  await rival.query("begin");
  const s4 = await shift(moved.device_id, {}, rival);
  const closing = ok(boss, null, `/devices/${moved.device_id}/block`, {
    reason: "Rusak",
    expected_version: "1",
  });
  await blocked();
  await rival.query("commit");
  assert.deepEqual((await closing).held, { shifts: 1 });
  await close(s4);
  // A clean device leaves at once, and so does an archived register.
  const gone = `/iam/registers/${r1.register_id}/archive`;
  await refused("REGISTER_PAIRED", boss, null, gone, {
    reason: "Pindah",
    expected_version: (await card(r1)).version,
  });
  const clean = await ok(boss, null, `/devices/${fresh.device_id}/block`, {
    reason: "Diganti",
    expected_version: "1",
  });
  assert.deepEqual(clean.held, {});
  assert.equal((await card(r1)).device, null);
  const was = await used();
  await refused("VERSION_STALE", boss, null, gone, {
    reason: "Pindah",
    expected_version: "9",
  });
  await ok(boss, null, gone, {
    reason: "Pindah",
    expected_version: (await card(r1)).version,
  });
  assert.equal(await used(), was - 1);
  assert.equal(await card(r1), undefined);
  await refused("NOT_FOUND", boss, null, codes(r1), drawer(r1));
  assert.equal(
    await count("pos.shift where register_id=$1", [r1.register_id]),
    1,
  );
  console.log(
    "PASS TERMINAL move raises the epoch and frees the old register, blocking waits for an opening shift, archive returns the slot and keeps history",
  );

  // After the grace period nothing new is connected, but blocking still works.
  await admin.query(
    "update pos.entitlement set quota=1 where tenant_id=$1 and feature_code='registers'",
    [t],
  );
  const c6 = await ok(boss, null, codes(r2), drawer(r2));
  const tablet = browser();
  await refused("REGISTER_LIMIT", boss, tablet, link(r2), send(c6, r2, tablet));
  await limit(10);
  await admin.query(
    "update pos.subscription set state='readonly',ends_at=now()-interval '8 days',starts_at=now()-interval '30 days' where tenant_id=$1",
    [t],
  );
  await refused("PLAN_READONLY", boss, null, "/registers", till(9));
  await refused("PLAN_READONLY", boss, null, codes(r2), drawer(r2));
  await refused("PLAN_READONLY", boss, tablet, link(r2), send(c6, r2, tablet));
  const final = await call(boss, null, `/devices/${back.device_id}/block`, {
    reason: "Tutup",
    expected_version: "1",
  });
  assert.equal(final.status, 200);
  // History names the actor, the register and the reason. Blocking also warns.
  const log = await one(
    "select redacted from pos.audit_event where tenant_id=$1 and action='device.blocked' order by created_at limit 1",
    [t],
  );
  assert.deepEqual(
    [
      log.redacted.actor_name,
      log.redacted.target_name,
      log.redacted.reason,
      log.redacted.after.status,
    ],
    ["Dewi", "Kasir 1", "Tablet hilang", "quarantined"],
  );
  assert.equal(
    (
      await one(
        "select redacted from pos.audit_event where tenant_id=$1 and action='terminal.activated' order by created_at limit 1",
        [t],
      )
    ).redacted.terminal,
    "Kasir 1",
  );
  assert.equal(
    await count(
      "pos.outbox o join pos.audit_event e on e.id=o.aggregate_id where o.tenant_id=$1 and o.event_type='audit.recorded' and e.action='device.blocked'",
      [t],
    ),
    4,
  );
  assert.equal((await ok(b, null, "/iam/registers")).items.length, 0);
  console.log(
    "PASS TERMINAL plan limit and read-only stop new devices, blocking stays open, history and warning recorded, other business empty",
  );
  writeFileSync(
    process.env.CONTRACT_SAMPLE!,
    JSON.stringify({
      CreateRegisterInput: till(1),
      CreateRegisterResult: r1,
      IssuePairTokenInput: drawer(r1),
      IssuePairTokenResult: c1,
      PairRegisterInput: input,
      PairRegisterResult: paired.body,
      BlockDeviceInput: lostOne,
      BlockDeviceResult: cut,
      Error: left.body,
    }),
  );
} finally {
  await app.close();
  await db.end();
  await admin.end();
  await rival.end();
  sink.close();
}
