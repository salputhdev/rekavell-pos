import { z } from "zod";
import { profile } from "./organization";
// Actions that warn people. Everything else is only written to the history.
export const alerts = [
  "membership.changed",
  "session.revoked",
  "outlet.archived",
  "device.blocked",
  "subscription.ending",
  "subscription.grace",
  "subscription.readonly",
  "invoice.due",
  "subscription.archived",
  "payment.review",
  "support.requested",
  "support.emergency",
] as const;
export type Alert = (typeof alerts)[number];
export const isAlert = (action: string): action is Alert =>
  (alerts as readonly string[]).includes(action);
export const readAudit = z.strictObject({
  cursor: z.string().min(1).max(256).optional(),
  limit: z
    .string()
    .regex(/^[1-9][0-9]{0,2}$/)
    .default("50")
    .transform(Number)
    .refine((n) => n <= 200),
  sort: z.enum(["created_at", "-created_at"]).default("-created_at"),
  outlet_id: z.uuid().optional(),
  aggregate_id: z.uuid().optional(),
});
export const follow = z.strictObject({ note: profile.shape.name });
export const resend = z.strictObject({});
const secret = /pass(word)?|secret|token|^code$|(^|_)(pin|otp|digest|cookie)$/i;
const contact = /e?mail|phone|telepon|address|alamat/i;
function mask(value: string) {
  const [name, host] = value.split("@");
  return host ? name.slice(0, 1) + "***@" + host : "***" + value.slice(-2);
}
// Applied to every audit row, so a caller cannot store a secret by mistake.
export function redact(value: unknown, key = ""): unknown {
  if (secret.test(key)) return "[dirahasiakan]";
  if (Array.isArray(value)) return value.map((v) => redact(v, key));
  if (value && typeof value === "object" && !(value instanceof Date))
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, redact(v, k)]),
    );
  return contact.test(key) && typeof value === "string" ? mask(value) : value;
}
