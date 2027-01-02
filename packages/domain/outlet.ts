import { z } from "zod";
import { profile } from "./organization";
// Local policy until FR-BIL writes an entitlement. Archived outlets do not count.
export const OUTLET_LIMIT = 10;
export const createOutlet = z.strictObject({
  name: profile.shape.name,
  timezone: profile.shape.timezone,
});
const version = z.string().regex(/^[1-9][0-9]{0,18}$/);
export const activateOutlet = z.strictObject({
  expected_version: version,
  cutoff: z.string().regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/),
});
export const archiveOutlet = z.strictObject({
  expected_version: version,
  reason: profile.shape.name,
});
export const listOutlets = z.strictObject({
  cursor: z.string().min(1).max(256).optional(),
  limit: z
    .string()
    .regex(/^[1-9][0-9]{0,2}$/)
    .default("50")
    .transform(Number)
    .refine((n) => n <= 200),
  sort: z.enum(["created_at", "-created_at"]).default("-created_at"),
  outlet_id: z.uuid().optional(),
});
export const blockerLabels = {
  shifts: "shift belum ditutup",
  orders: "pesanan belum selesai",
  grants: "jatah offline belum diselesaikan",
  stock: "saldo barang masih tersisa",
  transfers: "transfer belum selesai",
  last_outlet: "outlet aktif terakhir",
} as const;
export type Blocker = keyof typeof blockerLabels;
