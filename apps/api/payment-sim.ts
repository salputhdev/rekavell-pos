// Stands in for the undecided payment provider. Local workspace only. It knows
// nothing the real one would not, and reports through the same signed route.
import { createHash } from "node:crypto";
import { localOrg } from "../../packages/db/local";
import type { Payment } from "../../packages/domain/billing";
import { AccessError } from "./organization";
import { PAYMENT_PATH, sign } from "./platform-payment";
export async function simulatePayment(
  order: { reference: string; amount: number },
  key: string,
  port: number,
) {
  if (!localOrg(process.env.DATABASE_URL!)) throw Error("LOCAL_ORG_ONLY");
  const id = createHash("sha256")
    .update(order.reference + key)
    .digest("hex")
    .slice(0, 32);
  const body = JSON.stringify({
    event_id: "sim-" + id,
    provider_ref: "SIM-" + id,
    ...order,
    currency: "IDR",
    status: "paid",
  } satisfies Payment);
  const r = await fetch(`http://127.0.0.1:${port}${PAYMENT_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Platform-Signature": sign(body),
    },
    body,
  });
  if (!r.ok) throw new AccessError(503, "TEMPORARY_UNAVAILABLE");
  return (await r.json()) as { outcome: string };
}
