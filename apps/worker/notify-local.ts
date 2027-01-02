// Local workspace only: loops over businesses for billing and alerts. No Redis needed.
import { setTimeout as wait } from "node:timers/promises";
import { db, guard } from "../../packages/db";
import { localOrg } from "../../packages/db/local";
import { billAll } from "./billing";
import { notifyAll } from "./notify";
if (!localOrg(process.env.DATABASE_URL!)) throw Error("LOCAL_ORG_ONLY");
await guard();
let running = true,
  billed = 0;
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => (running = false));
while (running) {
  try {
    if (Date.now() - billed > 60_000) {
      billed = Date.now();
      await billAll();
    }
    await notifyAll();
  } catch {
    console.error("NOTIFY_RETRY");
  }
  await wait(2000);
}
await db.end();
