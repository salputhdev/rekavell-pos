// A restored copy must stay silent: no mail, no queue, no write. The API and
// the worker get a complete configuration here and still have to refuse.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer, type AddressInfo } from "node:net";
import { Client } from "pg";
const target = new URL(process.env.DATABASE_URL!);
assert.deepEqual([target.hostname, target.port], ["127.0.0.1", "55439"]);
assert.equal(process.env.PGOPTIONS, undefined);
const c = new Client({ connectionString: target.href });
await c.connect();
try {
  for (const sql of [
    "insert into pos.operation default values",
    "update pos.outbox set state='sent'",
    'delete from public."session"',
  ])
    await assert.rejects(c.query(sql), { code: "25006" }, sql);
} finally {
  await c.end();
}
let contacts = 0;
const outside = createServer((socket) => {
  contacts++;
  socket.destroy();
}).listen(0, "127.0.0.1");
await once(outside, "listening");
const port = String((outside.address() as AddressInfo).port);
try {
  for (const file of ["apps/api/main.ts", "apps/worker/main.ts"]) {
    const child = spawn(process.execPath, ["--import", "tsx", file], {
      env: {
        NODE_ENV: "production",
        PATH: process.env.PATH,
        DATABASE_URL: target.href,
        APP_ORIGIN: "https://pos.example.test",
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
        REDIS_URL: "redis://127.0.0.1:" + port,
        WORKER_TENANTS: "80000000-0000-4000-a000-000000000001",
        SMTP_HOST: "127.0.0.1",
        SMTP_PORT: port,
        SMTP_USER: "drill",
        SMTP_PASSWORD: "drill",
        SMTP_FROM: "drill@example.test",
      },
      stdio: ["ignore", "ignore", "pipe"],
    });
    let log = "";
    child.stderr.on("data", (x) => (log += x));
    const timer = setTimeout(() => child.kill("SIGKILL"), 15_000);
    const [code] = await once(child, "close");
    clearTimeout(timer);
    assert.notEqual(code, null, file + " kept running on a restored copy");
    assert.notEqual(code, 0, file);
    assert.match(log, /DATABASE_READ_ONLY/, file);
  }
  assert.equal(contacts, 0);
} finally {
  outside.close();
}
console.log(
  "PASS copy rejects writes, API and worker refuse to start, 0 SMTP or Redis contacts",
);
