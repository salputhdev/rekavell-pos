import { randomUUID as uuid } from "node:crypto";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import { io } from "socket.io-client";
import { Client } from "pg";
import { start } from "../apps/api/server";
import { db, scoped } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { inbox } from "./inbox";
import { people, select, type Account } from "./people";
import { stock } from "./exports";
import { ledger } from "./outlet-ledger";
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
const zone = "Asia/Makassar";
let socket: ReturnType<typeof io> | undefined;
async function refused(
  call: Promise<{ code: string; details?: unknown }>,
  code: string,
) {
  const r = await call;
  assert.equal(r.code, code);
  return r;
}
async function business(a: Account, name: string) {
  const biz = await a.api(
    "/tenants",
    { name, profiles: ["retail"], timezone: "Asia/Jakarta", locale: "id-ID" },
    uuid(),
    201,
  );
  await select(a, biz);
  return biz as {
    tenant_id: string;
    membership_id: string;
    outlet_id: string;
  };
}
type Item = {
  outlet_id: string;
  name: string;
  state: string;
  version: string;
  reports: number;
  last_report: string | null;
  locations: { location_id: string }[];
};
const book = async (a: Account, id: string): Promise<Item> =>
  (await a.api("/iam/outlets")).items.find((o: Item) => o.outlet_id === id);
const activate = async (a: Account, id: string) =>
  a.api("/iam/outlets/" + id + "/activate", {
    expected_version: (await book(a, id)).version,
    cutoff: "04:00",
  });
const count = async (sql: string, values: unknown[] = []) =>
  (await admin.query("select count(*)::int n from " + sql, values)).rows[0]
    .n as number;
// Resolves once a statement of the API is waiting for a lock.
async function blocked(n = 1) {
  for (let i = 0; i < 100; i++) {
    if ((await count("pg_locks where not granted")) >= n) return;
    await wait(50);
  }
  throw Error("request did not wait");
}
try {
  const a = await account("Andi"),
    b = await account("Beni"),
    clerk = await account("Citra");
  const A = await business(a, "Toko Outlet A"),
    B = await business(b, "Toko Outlet B"),
    t = A.tenant_id;
  const input = { name: "Cabang Dago", timezone: zone };

  // Rights, input and atomicity.
  await refused(a.api("/outlets", input, uuid(), 403), "MFA_REQUIRED");
  assert.equal((await a.api("/outlets")).items.length, 1);
  await a.elevate();
  await b.elevate();
  assert.equal((await book(a, A.outlet_id)).locations.length, 1);
  for (const bad of [
    { ...input, name: " " },
    { ...input, name: "a\nb" },
    { ...input, name: "x".repeat(257) },
    { ...input, timezone: "Mars/Base" },
    { ...input, code: "X" },
    { ...input, tenant_id: B.tenant_id },
    { name: "Tanpa zona" },
  ])
    await refused(a.api("/outlets", bad, uuid(), 422), "INVALID_INPUT");
  const key = uuid();
  await admin.query(
    `create function public.qa_stop() returns trigger language plpgsql as $$begin raise exception 'test rollback';end$$;create trigger qa_stop before insert on pos.stock_location for each row execute function public.qa_stop()`,
  );
  try {
    await refused(a.api("/outlets", input, key, 503), "TEMPORARY_UNAVAILABLE");
  } finally {
    await admin.query(
      "drop trigger qa_stop on pos.stock_location;drop function public.qa_stop()",
    );
  }
  assert.equal(await count("pos.outlet where tenant_id=$1", [t]), 1);
  const made = await a.api("/outlets", input, key, 201);
  const [again, twin] = await Promise.all([
    a.api("/outlets", input, key, 201),
    a.api("/outlets", input, key, 201),
  ]);
  assert.deepEqual([again, twin], [made, made]);
  await refused(
    a.api("/outlets", { ...input, name: "Lain" }, key, 409),
    "OP_CONFLICT",
  );
  const dago = made.outlet_id as string;
  const {
    rows: [place],
  } = await admin.query(
    "select id,outlet_id,kind from pos.stock_location where tenant_id=$1 and outlet_id=$2",
    [t, dago],
  );
  assert.deepEqual(place, {
    id: made.location_id,
    outlet_id: dago,
    kind: "sale",
  });
  console.log(
    "PASS OUTLET create needs owner proof, 7 invalid inputs, outlet and main location are atomic, identical retry returns the same ID",
  );

  // A draft is not a selling choice for anyone.
  const draftScope = { membership_id: A.membership_id, outlet_id: dago };
  await refused(
    a.api("/session/scope", draftScope, uuid(), 403),
    "SCOPE_DENIED",
  );
  assert.equal((await a.api("/session")).choices.length, 1);
  assert.equal((await a.api("/outlets")).items.length, 1);
  assert.equal((await book(a, dago)).state, "draft");
  await a.api(
    "/invitations",
    { email: clerk.email, role: "manager", outlet_id: dago },
    uuid(),
    201,
  );
  const staff = await clerk.api("/invitations/accept", {
    token: await sink.next(),
  });
  assert.equal((await clerk.api("/session")).choices.length, 0);
  const go = "/iam/outlets/" + dago + "/activate";
  for (const cutoff of ["24:00", "4:00", ""])
    await a.api(go, { expected_version: "1", cutoff }, uuid(), 422);
  await refused(
    a.api(go, { expected_version: "9", cutoff: "04:00" }, uuid(), 409),
    "VERSION_STALE",
  );
  await refused(
    b.api(go, { expected_version: "1", cutoff: "04:00" }, uuid(), 404),
    "NOT_FOUND",
  );
  await activate(a, dago);
  await refused(
    a.api(
      go,
      { expected_version: (await book(a, dago)).version, cutoff: "05:00" },
      uuid(),
      409,
    ),
    "ALREADY_ACTIVE",
  );
  const {
    rows: [opened],
  } = await admin.query(
    "select cutoff::text,(select array_agg(rules->>'status' order by revision) from pos.outlet_policy where outlet_id=o.id) policy from pos.outlet o where id=$1",
    [dago],
  );
  assert.deepEqual(opened, {
    cutoff: "04:00:00",
    policy: ["draft", "active"],
  });
  assert.equal((await a.api("/session")).choices.length, 2);
  const cscope = { membership_id: staff.membership_id, outlet_id: dago };
  await select(clerk, cscope);
  console.log(
    "PASS OUTLET draft hidden from session, scope and list, staff assigned before opening, activation sets the business day once",
  );

  // The list follows each member's own outlets.
  const mine = (await clerk.api("/outlets")).items;
  assert.deepEqual(mine, [{ outlet_id: dago, ...input }]);
  const first = await a.api("/outlets?limit=1");
  assert.equal(first.items[0].outlet_id, dago);
  const next = await a.api("/outlets?limit=1&cursor=" + first.next_cursor);
  assert.deepEqual(
    [next.items[0].outlet_id, next.next_cursor],
    [A.outlet_id, null],
  );
  assert.equal(
    (await a.api("/outlets?sort=created_at")).items[0].outlet_id,
    A.outlet_id,
  );
  for (const q of [
    "sort=created_at&cursor=" + first.next_cursor,
    "cursor=" + A.outlet_id + "." + first.next_cursor.split(".")[1] + "0",
  ])
    await refused(
      a.api("/outlets?" + q, undefined, uuid(), 422),
      "INVALID_CURSOR",
    );
  await refused(
    clerk.api("/outlets?cursor=" + first.next_cursor, undefined, uuid(), 422),
    "INVALID_CURSOR",
  );
  for (const q of ["limit=0", "limit=201", "sort=name", "outlet_id=x", "q=1"])
    await a.api("/outlets?" + q, undefined, uuid(), 422);
  for (const id of [B.outlet_id, A.outlet_id])
    assert.deepEqual((await clerk.api("/outlets?outlet_id=" + id)).items, []);
  assert.equal(
    (await a.api("/outlets?outlet_id=" + B.outlet_id)).items.length,
    0,
  );
  await refused(
    clerk.api("/iam/outlets", undefined, uuid(), 403),
    "SCOPE_DENIED",
  );
  await refused(clerk.api("/outlets", input, uuid(), 403), "SCOPE_DENIED");
  console.log(
    "PASS OUTLET list by member, filter, both orders, cursor bound to member and filter, staff cannot manage",
  );

  // Two owners' requests compete for the last slot.
  const {
    rows: [plan],
  } = await admin.query(
    "insert into pos.subscription(tenant_id,plan_code,state,starts_at) values($1,'qa','active',now()-interval '1 day') returning id",
    [t],
  );
  await admin.query(
    "insert into pos.entitlement(tenant_id,subscription_id,feature_code,quota,enabled) values($1,$2,'outlets',3,true)",
    [t, plan.id],
  );
  async function race() {
    const body = (n: number) => ({ name: "Rebutan " + n, timezone: zone });
    const other = await a.login();
    await select(other, A);
    // The proof belongs to one login. Lend it so both requests are equal.
    await admin.query(
      "insert into public.pos_stepup(subject_id,session_id,expires_at) values($1,$2,now()+interval '5 minutes') on conflict do nothing",
      [a.id, other.sid],
    );
    const send = async (who: Account, n: number) => {
      const r = await fetch(url + "/api/v1/outlets", {
        method: "POST",
        headers: {
          origin: process.env.APP_ORIGIN!,
          cookie: who.cookie,
          "Content-Type": "application/json",
          "X-CSRF-Token": who.csrf,
          "Idempotency-Key": uuid(),
        },
        body: JSON.stringify(body(n)),
      });
      return { status: r.status, value: await r.json() };
    };
    await rival.query("begin");
    await rival.query("lock table pos.outlet in share row exclusive mode");
    const both = Promise.all([send(a, 1), send(other, 2)]);
    await blocked(2);
    await rival.query("commit");
    return (await both).sort((x, y) => x.status - y.status);
  }
  const [won, lost] = await race();
  assert.deepEqual(
    [won.status, lost.status, lost.value.code],
    [201, 409, "OUTLET_LIMIT"],
  );
  assert.equal(await count("pos.outlet where tenant_id=$1", [t]), 3);
  assert.equal(await count("pos.stock_location where tenant_id=$1", [t]), 3);
  // A draft may be archived. It frees its slot.
  const spare = won.value.outlet_id as string;
  const close = (id: string) => "/outlets/" + id + "/archive";
  const why = async (id: string, who = a) => ({
    expected_version: (await book(who, id)).version,
    reason: "Sewa berakhir",
  });
  await a.api(close(spare), await why(spare));
  const reuse = await a.api("/outlets", input, uuid(), 201);
  await a.api(close(reuse.outlet_id), await why(reuse.outlet_id));
  await admin.query(
    "update pos.entitlement set quota=null where tenant_id=$1",
    [t],
  );
  console.log(
    "PASS OUTLET last slot taken once with its location, archived outlet frees the slot",
  );

  // Every open item blocks on its own, and all are reported together.
  await stock(admin, t, "Pulpen");
  const books = await ledger(
    admin,
    t,
    { outlet: dago, location: made.location_id, member: staff.membership_id },
    (await book(a, A.outlet_id)).locations[0].location_id,
  );
  const order = await why(dago);
  await refused(b.api(close(dago), order, uuid(), 404), "NOT_FOUND");
  await refused(a.api(close(uuid()), order, uuid(), 404), "NOT_FOUND");
  await refused(a.api(close("x"), order, uuid(), 404), "NOT_FOUND");
  await refused(clerk.api(close(dago), order, uuid(), 403), "SCOPE_DENIED");
  await refused(
    a.api(close(dago), { ...order, reason: " " }, uuid(), 422),
    "INVALID_INPUT",
  );
  await refused(
    a.api(close(dago), { ...order, expected_version: "1" }, uuid(), 409),
    "VERSION_STALE",
  );
  const kinds = ["shifts", "orders", "grants", "stock", "transfers"] as const;
  const busy = async (expected: Record<string, number>) => {
    const r = await refused(
      a.api(close(dago), order, uuid(), 409),
      "OUTLET_BUSY",
    );
    assert.deepEqual(r.details, {
      blockers: Object.keys(expected),
      counts: expected,
    });
    return r;
  };
  const conflict = await busy({
    shifts: 1,
    orders: 1,
    grants: 1,
    stock: 1,
    transfers: 1,
  });
  for (const kind of kinds) await books[kind](false);
  for (const kind of kinds) {
    await books[kind](true);
    await busy({ [kind]: 1 });
    await books[kind](false);
  }
  // Goods travelling to this outlet block it as well as goods leaving it.
  await books.incoming(true);
  await busy({ transfers: 1 });
  await books.incoming(false);
  console.log(
    "PASS OUTLET archive reports all 5 blockers with counts, each one blocks alone, foreign tenant gets 404",
  );

  // A shift or transfer that is being written wins over the archive.
  for (const [kind, write] of [
    ["shifts", books.openShift],
    ["transfers", books.sendGoods],
  ] as const) {
    await rival.query("begin");
    const undo = await write(rival);
    const pending = a.api(close(dago), order, uuid(), 409);
    await blocked();
    await rival.query("commit");
    const r = await refused(pending, "OUTLET_BUSY");
    assert.deepEqual(r.details, { blockers: [kind], counts: { [kind]: 1 } });
    await undo();
  }
  console.log("PASS OUTLET archive waits for a shift or transfer in progress");

  // Archive the outlet the owner is working in.
  await books.report("2026-12-31");
  await a.api(
    "/invitations",
    { email: uuid() + "@example.org", role: "cashier", outlet_id: dago },
    uuid(),
    201,
  );
  const unused = { token: await sink.next() };
  assert(unused);
  await select(a, draftScope);
  socket = io(url, {
    extraHeaders: { cookie: clerk.cookie, origin: process.env.APP_ORIGIN! },
    transports: ["websocket"],
    reconnection: false,
  });
  await new Promise<void>((ok, no) => {
    socket!.once("connect", ok);
    socket!.once("connect_error", no);
  });
  const history = async () =>
    scoped(t, async (c) => {
      const rows: Record<string, unknown[]> = {};
      for (const [table, by] of [
        ["day_close", "outlet_id=$1"],
        ["shift", "outlet_id=$1"],
        ["sales_order", "outlet_id=$1"],
        ["document", "outlet_id=$1"],
        [
          "stock_move",
          "location_id in (select id from pos.stock_location where outlet_id=$1)",
        ],
      ])
        rows[table] = (
          await c.query(`select * from pos.${table} where ${by} order by id`, [
            dago,
          ])
        ).rows;
      return rows;
    });
  const before = await history();
  for (const [table, rows] of Object.entries(before))
    assert(rows.length, table);
  const finish = uuid();
  const done = await a.api(close(dago), order, finish);
  assert.equal(done.outlet_id, dago);
  assert(Date.parse(done.archived_at));
  // The selected outlet is gone, yet the lost response can be fetched again.
  assert.equal((await a.api("/session")).outlet_id, undefined);
  assert.deepEqual(await a.api(close(dago), order, finish), done);
  await refused(
    a.api(close(dago), { ...order, reason: "Lain" }, finish, 409),
    "OP_CONFLICT",
  );
  await refused(a.api(close(dago), order, uuid(), 403), "SCOPE_DENIED");
  await refused(clerk.api(close(dago), order, finish, 403), "SCOPE_DENIED");
  for (let i = 0; i < 40 && socket.connected; i++) await wait(50);
  assert.equal(socket.connected, false);
  socket.close();
  assert.deepEqual(await history(), before);
  const gone = (items: { outlet_id: string }[]) =>
    assert(!items.some((o) => o.outlet_id === dago));
  for (const who of [a, clerk]) gone((await who.api("/session")).choices);
  await refused(
    clerk.api("/session/scope", cscope, uuid(), 403),
    "SCOPE_DENIED",
  );
  await select(a, A);
  gone((await a.api("/outlets")).items);
  const shelf = await book(a, dago);
  assert.deepEqual(
    [shelf.state, shelf.reports, shelf.last_report],
    ["archived", 1, "2026-12-31"],
  );
  await refused(
    a.api(
      close(dago),
      { ...order, expected_version: shelf.version },
      uuid(),
      409,
    ),
    "ALREADY_ARCHIVED",
  );
  assert.equal(
    await count(
      "pos.staff_invitation where outlet_id=$1 and cancelled_at is null and consumed_at is null",
      [dago],
    ),
    0,
  );
  assert.equal(
    await count(
      "pos.stock_location where outlet_id=$1 and archived_at is null",
      [dago],
    ),
    0,
  );
  const {
    rows: [trace],
  } = await admin.query(
    `select (select count(*)::int from pos.outbox where aggregate_id=$1 and event_type='outlet.archived') events,
 (select array_agg(action order by occurred_at) from pos.audit_event where outlet_id=$1 and action like 'outlet.%') actions,
 (select redacted->>'reason' from pos.audit_event where outlet_id=$1 and action='outlet.archived') reason`,
    [dago],
  );
  assert.deepEqual(trace, {
    events: 1,
    actions: ["outlet.created", "outlet.activated", "outlet.archived"],
    reason: "Sewa berakhir",
  });
  console.log(
    "PASS OUTLET archived: no selling choice, staff socket closed, invitation cancelled, closed reports and references unchanged, one event, retry works without a scope",
  );

  // One active outlet must remain, also when two requests race.
  const last = await refused(
    a.api(close(A.outlet_id), await why(A.outlet_id), uuid(), 409),
    "OUTLET_BUSY",
  );
  assert.deepEqual(last.details, {
    blockers: ["last_outlet"],
    counts: { last_outlet: 1 },
  });
  const pair = (await a.api("/outlets", input, uuid(), 201))
    .outlet_id as string;
  assert.equal(
    (
      await refused(
        a.api(close(A.outlet_id), await why(A.outlet_id), uuid(), 409),
        "OUTLET_BUSY",
      )
    ).code,
    "OUTLET_BUSY",
  );
  await activate(a, pair);
  await a.api(close(A.outlet_id), await why(A.outlet_id));
  // The registration outlet may close without locking the owner out.
  await select(a, { membership_id: A.membership_id, outlet_id: pair });
  assert.equal((await a.api("/session")).onboarding.step, "modules");
  assert.equal((await b.api("/session")).choices.length, 1);
  console.log(
    "PASS OUTLET last active outlet protected, first outlet can close, other business unchanged",
  );
  writeFileSync(
    process.env.CONTRACT_SAMPLE!,
    JSON.stringify({
      CreateOutletInput: input,
      CreateOutletResult: made,
      ListOutletsResult: first,
      ArchiveOutletInput: order,
      ArchiveOutletResult: done,
      Error: conflict,
    }),
  );
} finally {
  // An open socket would keep the server, and a failed run, alive.
  socket?.close();
  sink.close();
  await app.close();
  await db.end();
  await rival.end();
  await admin.end();
}
