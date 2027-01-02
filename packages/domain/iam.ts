import { z } from "zod";
const titles = z.enum(["cashier", "manager", "owner"]);
export const permissions = {
  cashier: ["checkout.use"],
  manager: [
    "checkout.use",
    "document.read",
    "report.download",
    "register.manage",
  ],
  owner: [
    "organization.setup",
    "iam.manage",
    "document.read",
    "report.download",
    "register.manage",
  ],
};
export const invitations = z.strictObject({
  email: z.email().max(254).toLowerCase(),
  outlet_id: z.uuid(),
  role: titles.exclude(["owner"]),
});
export const acceptance = z.strictObject({
  token: z.string().regex(/^[a-f0-9-]{36}\.[a-f0-9]{64}$/),
});
export const roles = z.strictObject({
  roles: z
    .array(titles)
    .max(3)
    .refine(
      (a) =>
        new Set(a).size === a.length &&
        (!a.includes("owner") || a.length === 1),
    )
    .transform((a) => a.sort()),
  outlets: z
    .array(z.uuid())
    .min(1)
    .max(200)
    .refine((a) => new Set(a).size === a.length)
    .transform((a) => a.sort()),
  expected_version: z.string().regex(/^[1-9][0-9]{0,18}$/),
});
export const revoke = z.strictObject({
  reason: z
    .string()
    .trim()
    .min(1)
    .max(256)
    .refine((v) => Array.from(v).every((c) => c.charCodeAt(0) >= 32)),
});
