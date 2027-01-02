import { z } from "zod";
export const paidPlans = ["starter", "business", "professional"] as const;
const version = z.string().regex(/^[1-9][0-9]{0,18}$/);
export const changePlan = z.strictObject({
  target_plan: z.enum(paidPlans),
  effective_date: z.iso.date(),
  invoice_ref: z.string().min(1).max(256),
});
export const orderPlan = z.strictObject({
  target_plan: z.enum(paidPlans),
  expected_version: version,
  // Outlets that stay open. Only needed when the plan allows fewer.
  keep: z
    .array(z.uuid())
    .min(1)
    .max(200)
    .refine((a) => new Set(a).size === a.length)
    .optional(),
});
export const payInvoice = z.strictObject({
  invoice_ref: z.string().min(1).max(256),
});
// "stop" ends at the paid date. "keep" takes back a planned stop or downgrade.
export const planNext = z.strictObject({
  expected_version: version,
  action: z.enum(["stop", "keep"]),
});
export const payment = z.strictObject({
  event_id: z.string().min(8).max(128),
  reference: z.string().regex(/^[0-9a-f-]{36}\.RKV-[0-9]{6}-[0-9]{4,10}$/),
  provider_ref: z.string().min(1).max(128),
  amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  currency: z.literal("IDR"),
  status: z.literal("paid"),
});
export type Payment = z.infer<typeof payment>;
export type Limits = {
  outlets: number;
  registers: number;
  profiles: number | null;
};
export type Kind = "start" | "renew" | "upgrade" | "downgrade";
export type Stage = "trial" | "active" | "grace" | "readonly" | "archived";
// Counted from the day a business became read only. Nothing is deleted.
export const ARCHIVE_DAYS = 90;
// Inside a paid period a change depends on price. Outside it a new plan starts.
export function kindOf(
  now: { plan: string; state: Stage; price: number },
  target: { code: string; price: number },
): Kind {
  if (now.plan === target.code) return "renew";
  if (now.state !== "active") return "start";
  return target.price > now.price ? "upgrade" : "downgrade";
}
// Whole days, so the shown amount stays the same until the next day.
export function upgradePrice(
  difference: number,
  daysLeft: number,
  daysInPeriod: number,
) {
  return Math.ceil((difference * daysLeft) / daysInPeriod);
}
