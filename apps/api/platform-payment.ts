// Payments for Rekavell subscriptions. The store's own QRIS provider will have
// its own route, secret and tables, and can never reach this one.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import { z } from "zod";
import { scoped } from "../../packages/db";
import { payment, type Payment } from "../../packages/domain/billing";
import { advance, apply, invoice, note, system } from "./billing";
import { AccessError } from "./organization";
export const PAYMENT_PATH = "/api/platform/payments";
const secret = () =>
  z.string().min(32).safeParse(process.env.PLATFORM_BILLING_SECRET).data;
const mac = (key: string, at: string, raw: string) =>
  createHmac("sha256", key)
    .update("platform-billing:" + at + "." + raw)
    .digest("hex");
export function sign(raw: string, at = Math.floor(Date.now() / 1000)) {
  const key = secret();
  if (!key) throw new AccessError(503, "TEMPORARY_UNAVAILABLE");
  return `t=${at},v1=${mac(key, String(at), raw)}`;
}
export function verified(raw: string, header = "") {
  const key = secret(),
    m = header.match(/^t=([0-9]{10}),v1=([0-9a-f]{64})$/);
  return (
    !!key &&
    !!m &&
    Math.abs(Date.now() / 1000 - Number(m[1])) <= 300 &&
    timingSafeEqual(Buffer.from(mac(key, m[1], raw)), Buffer.from(m[2]))
  );
}
export async function receive(p: Payment, correlation: string) {
  const [tenant, number] = p.reference.split(".");
  if (!z.uuid().safeParse(tenant).success)
    throw new AccessError(404, "NOT_FOUND");
  const digest = createHash("sha256").update(JSON.stringify(p)).digest("hex");
  return scoped(tenant, async (c) => {
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [
      tenant,
    ]);
    const who = {
      ...system(tenant, correlation),
      name: "Penyedia pembayaran langganan",
    };
    const {
      rows: [seen],
    } = await c.query(
      "select digest,outcome from pos.platform_inbox where event_ref=$1",
      [p.event_id],
    );
    if (seen) {
      if (seen.digest !== digest) throw new AccessError(409, "OP_CONFLICT");
      return { outcome: seen.outcome as string };
    }
    await advance(c, who);
    const i = await invoice(c, number);
    const {
      rows: [used],
    } = await c.query(
      "select id from pos.platform_invoice where provider_ref=$1",
      [p.provider_ref],
    );
    // Real money that matches nothing is kept for a person, never applied.
    const reason =
      i.amount !== p.amount
        ? "amount"
        : i.state === "void"
          ? "void"
          : used && used.id !== i.id
            ? "reference"
            : i.state === "paid" && !used
              ? "duplicate"
              : null;
    const outcome = reason
      ? "review"
      : i.state === "paid"
        ? "repeated"
        : "paid";
    await c.query(
      `insert into pos.platform_inbox(tenant_id,invoice_id,event_ref,provider_ref,digest,amount,outcome) values($1,$2,$3,$4,$5,$6,$7)`,
      [tenant, i.id, p.event_id, p.provider_ref, digest, p.amount, outcome],
    );
    if (outcome === "review")
      await note(c, who, "payment.review", i.id, {
        targetName: number,
        detail: { cause: reason, amount: p.amount },
      });
    if (outcome === "paid") {
      await c.query(
        "update pos.platform_invoice set state='paid',paid_at=now(),provider_ref=$2 where id=$1",
        [i.id, p.provider_ref],
      );
      const counts = await apply(c, who, i);
      await note(c, who, "invoice.paid", i.id, {
        targetName: number,
        detail: { amount: p.amount, plan: i.plan, held: counts },
      });
      await advance(c, who);
    }
    return { outcome };
  });
}
export async function paymentRoute(req: Request, res: Response) {
  const raw: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) throw new AccessError(400, "INVALID_REQUEST");
    raw.push(chunk);
  }
  const text = Buffer.concat(raw).toString("utf8");
  if (!verified(text, req.get("X-Platform-Signature")))
    throw new AccessError(401, "SIGNATURE_INVALID");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new AccessError(400, "INVALID_REQUEST");
  }
  const body = payment.safeParse(data);
  if (!body.success) throw new AccessError(422, "INVALID_INPUT");
  return res.json(await receive(body.data, String(res.get("X-Request-Id"))));
}
