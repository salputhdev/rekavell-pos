import { writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { once } from "node:events";
import { spawn, type ChildProcess } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { randomUUID as uuid } from "node:crypto";
import { io } from "socket.io-client";
import { auth, start } from "../apps/api/server";
import { a, b, grant, isolated } from "./fixtures";
import { db, scoped, record, consume } from "../packages/db/index";
isolated();
const origin = process.env.APP_ORIGIN!;
assert.equal(origin, "http://127.0.0.1:3100");
Object.assign(process.env, {
  ENABLE_LIVE: "1",
  SCOPE_TENANTS: [a, b].join(","),
  SMTP_FROM: "verify@example.org",
  SMTP_HOST: "127.0.0.1",
  SMTP_PORT: "25250",
});
// Local SMTP sink. Discard all addresses, never print links.
let mail = "";
const sink = createServer((socket) => {
  socket.write("220 localhost ready\r\n");
  let pending = "",
    body = false;
  socket.on("data", (buf) => {
    pending += String(buf);
    for (;;) {
      const cut = pending.indexOf("\r\n");
      if (cut < 0) break;
      const line = pending.slice(0, cut);
      pending = pending.slice(cut + 2);
      if (body && line !== ".") {
        mail += line + "\r\n";
        continue;
      }
      body = line === "DATA";
      socket.write(body ? "354 start\r\n" : "250 OK\r\n");
    }
  });
});
sink.listen(25250, "127.0.0.1");
await once(sink, "listening");
const app = await start(0);
const url = await app.getUrl();
const endpoint = url + "/api/v1/session";
let worker: ChildProcess | undefined, redis: ChildProcess | undefined;
const stop = async (c?: ChildProcess) => {
  if (c?.pid && c.exitCode === null && !c.signalCode) {
    const done = once(c, "exit");
    c.kill("SIGKILL");
    await done;
  }
};
async function until(fn: () => Promise<boolean>) {
  for (let i = 0; i < 150; i++) {
    if (await fn()) return;
    await delay(100);
  }
  throw Error("Timeout");
}
const startRedis = async () => {
  redis = spawn(
    "redis-server",
    [
      "--bind",
      "127.0.0.1",
      "--port",
      "56388",
      "--save",
      "",
      "--appendonly",
      "no",
    ],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  await new Promise<void>((resolve, reject) => {
    redis?.once("error", reject);
    redis?.once("exit", () => reject(Error("Redis failed")));
    redis?.stdout?.on("data", (d) => {
      if (String(d).includes("Ready to accept connections")) resolve();
    });
  });
};
function startWorker() {
  worker = spawn(process.execPath, ["--import", "tsx", "apps/worker/main.ts"], {
    stdio: "inherit",
    env: {
      NODE_ENV: "test",
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      DATABASE_URL: process.env.DATABASE_URL,
      REDIS_URL: "redis://127.0.0.1:56388",
      WORKER_TENANTS: a,
    },
  });
}
try {
  const body = { email: uuid() + "@example.org", name: "QA", password: uuid() };
  const { user } = await auth.api.signUpEmail({ body });
  const login = () =>
    fetch(url + "/api/auth/sign-in/email", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({ email: body.email, password: body.password }),
    });
  assert.equal((await login()).status, 403);
  await auth.api.sendVerificationEmail({ body: { email: body.email } });
  const text = mail.replace(/=\r\n/g, "").replace(/=3D/g, "=");
  const link = text.match(
    /http:\/\/127\.0\.0\.1:3100\/api\/auth\/verify-email\?[^\s]+/,
  )?.[0];
  if (!link) throw Error("Missing verification message");
  assert.equal((await fetch(link.replace(origin, url))).status, 200);
  const signed = await login();
  assert.equal(signed.status, 200);
  const cookie = signed.headers.get("set-cookie")!.split(";")[0];
  const read = () => fetch(endpoint, { headers: { cookie } });
  const before = await read();
  assert.deepEqual((await before.json()).choices, []);
  console.log(
    "PASS unverified denied, SMTP capture, verification link, session before membership",
  );
  const csrf = before.headers.get("x-csrf-token")!;
  const [x, y] = await grant(user.id);
  const choose = async (payload: unknown, key = uuid(), expected = 200) => {
    const r = await fetch(endpoint + "/scope", {
      method: "POST",
      headers: {
        origin,
        cookie,
        "Content-Type": "application/json",
        "X-CSRF-Token": csrf,
        "Idempotency-Key": key,
      },
      body: JSON.stringify(payload),
    });
    const data = await r.json();
    assert.equal(r.status, expected, data.code);
    if (expected !== 200)
      assert.equal(data.request_id, r.headers.get("x-request-id"));
    return data;
  };
  const invalid = await choose({ ...x, tenant_id: b }, uuid(), 422);
  assert.equal(
    (
      await fetch(url + "/api/auth/sign-out", {
        method: "POST",
        headers: { cookie, origin },
      })
    ).status,
    403,
  );
  await choose({ ...x, subject_id: "other" }, uuid(), 422);
  await choose({ ...x, outlet_id: y.outlet_id }, uuid(), 403);
  await choose({ ...x, membership_id: uuid() }, uuid(), 403);
  const key = uuid();
  const [one, two] = await Promise.all([choose(x, key), choose(x, key)]);
  assert.deepEqual(one, two);
  await choose(y, key, 409);
  const response = await (await read()).json();
  assert.equal(response.membership_id, x.membership_id);
  if (process.env.CONTRACT_SAMPLE)
    writeFileSync(
      process.env.CONTRACT_SAMPLE,
      JSON.stringify({
        GetSessionResult: response,
        SelectScopeResult: one,
        Error: invalid,
      }),
      { mode: 0o600 },
    );
  assert.equal(
    (await fetch(url + "/api/v1/lab", { headers: { cookie } })).status,
    404,
  );
  console.log(
    "PASS foreign fields, foreign outlet, forged membership, scope replay + conflict",
  );
  const socket = io(url, {
    extraHeaders: { cookie, origin },
    transports: ["websocket"],
    reconnection: false,
    timeout: 3000,
  });
  let notices = 0;
  socket.on("invalidate", () => notices++);
  try {
    await new Promise<void>((resolve, reject) => {
      socket.once("connect", resolve);
      socket.once("connect_error", reject);
    });
    await startRedis();
    const id = uuid();
    const send = () => record(a, "qa", id, "test", "same");
    await send(); // discard the first committed response
    const snapshot = await send();
    const query = (sql: string, params: string[] = []) =>
      scoped(a, async (c) => (await c.query(sql, params)).rows[0]);
    assert.equal(
      (await query("select result from pos.operation where id=$1", [id])).result
        .id,
      snapshot.id,
    );
    const event = (
      await query("select id from pos.outbox where operation_id=$1", [id])
    ).id;
    const lock = await db.connect();
    try {
      await lock.query("begin");
      await lock.query("select set_config('app.tenant_id',$1,true)", [a]);
      await lock.query("select * from pos.projection_cursor for update");
      startWorker();
      await until(
        async () =>
          !!(
            await db.query(
              "select 1 from pg_stat_activity where usename=current_user and wait_event_type='Lock' and query like 'insert into pos.projection_cursor%'",
            )
          ).rowCount,
      );
      await stop(worker);
      await stop(redis);
    } finally {
      await lock.query("rollback");
      lock.release();
    }
    await until(
      async () =>
        !(
          await db.query(
            "select 1 from pg_stat_activity where usename=current_user and wait_event_type='Lock' and query like 'insert into pos.projection_cursor%'",
          )
        ).rowCount,
    );
    assert.equal(
      (await query("select state from pos.outbox where id=$1", [event])).state,
      "ready",
    );
    assert.equal(
      (
        await query(
          "select count(*)::int n from pos.consumer_inbox where outbox_id=$1",
          [event],
        )
      ).n,
      0,
    );
    assert.equal(notices, 0);
    await startRedis();
    startWorker();
    await until(async () => notices === 1);
    assert.equal(await consume(a, event), false);
    assert.equal(await consume(b, event), false);
    assert.equal(
      (await query("select watermark from pos.projection_cursor")).watermark,
      "2",
    );
    assert.equal(
      (
        await query(
          "select count(*)::int n from pos.outbox o left join pos.consumer_inbox i on i.outbox_id=o.id where o.state<>'sent' or i.id is null",
        )
      ).n,
      0,
    );
    assert.equal(notices, 1);
    console.log(
      "PASS lost response, kill -9 worker in transaction + Redis, restart empty queue, inbox + cursor + Socket.IO once",
    );
    await query(
      "update pos.role_assignment set revoked_at=now() where membership_id=$1",
      [x.membership_id],
    );
    assert.deepEqual((await (await read()).json()).permissions, []);
    await choose(x, uuid(), 403);
    await choose(y);
    await choose(x, key, 403);
    await db.query('delete from public.session where "userId"=$1', [user.id]);
    assert.equal((await read()).status, 401);
    console.log(
      "PASS revoke permission, deny replay, switch tenant, revoke session",
    );
  } finally {
    socket.close();
  }
} finally {
  await stop(worker);
  await stop(redis);
  sink.close();
  await app.close();
  await db.end();
}
