import { start } from "./server";
import { db } from "../../packages/db/index";
const app = await start();
process.once("SIGTERM", async () => {
  await app.close();
  await db.end();
});
