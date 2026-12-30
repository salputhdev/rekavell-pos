// Keep optionals out of the generated anyOf union. Parse at every trust boundary.
import { z } from "zod";
const base = z.strictObject({
  expected_version: z.string().regex(/^[1-9][0-9]{0,18}$/),
  currency: z.literal("IDR"),
});
export const discount = z.union([
  base.extend({ promo_id: z.uuid() }),
  base.extend({
    approval_id: z.uuid(),
    amount: z.string().regex(/^[1-9][0-9]{0,18}$/),
  }),
]);
export type DiscountInput = z.infer<typeof discount>;
export const selectScope = z.strictObject({
  membership_id: z.uuid(),
  outlet_id: z.uuid(),
});
export type Choice = z.infer<typeof selectScope> & { label: string };
export function scopeKey(
  subject: string,
  membership: string,
  outlet: string,
  version: string,
  permissions: string[],
) {
  return [
    "scope",
    subject,
    membership,
    outlet,
    version,
    ...permissions.slice().sort(),
  ];
}
