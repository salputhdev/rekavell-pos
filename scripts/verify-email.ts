// Operator-only. Reads address from stdin so it never appears in the process list.
import { readFileSync } from "node:fs";
import { z } from "zod";
import { auth } from "../apps/api/server";
import { guard, db } from "../packages/db/index";
try {
  await guard();
  const email = z.email().parse(readFileSync(0, "utf8").trim());
  await auth.api.sendVerificationEmail({ body: { email } });
  console.log("Verification requested");
} catch {
  console.error("VERIFICATION_FAILED");
  process.exitCode = 1;
} finally {
  await db.end();
}
