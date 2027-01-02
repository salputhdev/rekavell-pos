import { z } from "zod";
import { profile } from "./organization";
const version = z.string().regex(/^[1-9][0-9]{0,18}$/);
export const createRegister = z.strictObject({
  outlet_id: z.uuid(),
  name: profile.shape.name,
  drawer_name: profile.shape.name,
});
export const issuePairToken = z.strictObject({ drawer_id: z.uuid() });
// 32 letters and digits without I, L, O and U. People may type it in groups.
export const readCode = (typed: string) =>
  typed.toUpperCase().replace(/[^0-9A-Z]/g, "");
export const pairRegister = z.strictObject({
  token: z.string().min(32).max(256).transform(readCode),
  drawer_id: z.uuid(),
  device_key_id: z.uuid(),
});
export const blockDevice = z.strictObject({
  reason: profile.shape.name,
  expected_version: version,
});
export const archiveRegister = blockDevice;
// The browser cannot see paper or a drawer, so a person confirms both.
export const testPrinter = z.strictObject({
  width: z.union([z.literal(58), z.literal(80)]),
  printed: z.literal(true),
  drawer: z.literal(true),
});
export const firstSync = z.strictObject({
  revision: z.string().regex(/^[0-9a-f]{64}$/),
});
export const activateTerminal = z.strictObject({});
export const takeTerminal = z.strictObject({ holder: z.uuid() });
export const holdLabels = {
  shifts: "shift belum ditutup",
  grants: "jatah offline belum diselesaikan",
  queue: "transaksi belum selesai disinkronkan",
} as const;
export type Hold = keyof typeof holdLabels;
export const stepLabels = {
  printer: "uji printer dan laci",
  sync: "sinkron awal",
} as const;
