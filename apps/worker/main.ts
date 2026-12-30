import { runner } from "./queue";
import { guard, db } from "../../packages/db/index";
import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
await guard();
const tenants = z
  .array(z.uuid())
  .min(1)
  .parse(process.env.WORKER_TENANTS?.split(","));
const r = runner();
let running = true;
process.on("SIGTERM", () => (running = false));
while (running) {
  for (const t of tenants)
    try {
      await r.scan(t);
    } catch {
      console.error("OUTBOX_RETRY");
    }
  await wait(2000);
}
await r.close();
await db.end();
