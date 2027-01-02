import { expect, test } from "vitest";
import { discount, scopeKey } from "../packages/domain";
import { redact } from "../packages/domain/audit";
import type { components } from "../packages/contract/schema";
import { randomUUID } from "node:crypto";
test("validasi diskon RC2 dan satu jalur persetujuan", () => {
  const base = { currency: "IDR", expected_version: "1" } as const;
  // @ts-expect-error An incomplete DTO may never pass code generation.
  const incomplete: components["schemas"]["ApplyDiscountInput"] = base;
  const manual = { ...base, approval_id: randomUUID(), amount: "1000" };
  const promo = { ...base, promo_id: randomUUID() };
  for (const item of [promo, manual])
    expect(discount.parse(item)).toEqual(item);
  for (const item of [
    incomplete,
    { ...manual, ...promo },
    { ...manual, amount: 1000 },
    { ...manual, amount: "0" },
    { ...promo, tenant_id: randomUUID() },
  ])
    expect(discount.safeParse(item).success).toBe(false);
});
test("cache terpisah meski versi hak sama", () => {
  const a = scopeKey("u", "m", "o", "1", ["read"]);
  for (const key of [
    scopeKey("v", "m", "o", "1", ["read"]),
    scopeKey("u", "n", "o", "1", ["read"]),
    scopeKey("u", "m", "t", "1", ["read"]),
    scopeKey("u", "m", "o", "2", ["read"]),
    scopeKey("u", "m", "o", "1", []),
  ])
    expect(key).not.toEqual(a);
});

test("audit menyamarkan kontak dan rahasia di setiap tingkat", () => {
  expect(
    redact({
      email: "nadia@contoh.id",
      phone: "081234567890",
      reason: "Selesai shift",
      before: { price: "3500", pin: "123456" },
      list: [{ access_token: "abc", role_code: "cashier" }],
    }),
  ).toEqual({
    email: "n***@contoh.id",
    phone: "***90",
    reason: "Selesai shift",
    before: { price: "3500", pin: "[dirahasiakan]" },
    list: [{ access_token: "[dirahasiakan]", role_code: "cashier" }],
  });
});
