import { z } from "zod";
export const sectors = ["retail", "food_beverage", "services"] as const;
export const zones = [
  "Asia/Jakarta",
  "Asia/Makassar",
  "Asia/Jayapura",
] as const;
export const profile = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(256)
    .refine((v) => Array.from(v).every((c) => c.charCodeAt(0) >= 32)),
  profiles: z
    .array(z.enum(sectors))
    .min(1)
    .max(3)
    .refine((v) => new Set(v).size === v.length)
    .transform((v) => [...v].sort()),
  timezone: z.enum(zones),
  locale: z.literal("id-ID"),
});
export type Profile = z.infer<typeof profile>;
export const extras = z.enum(["inventory", "customers", "reports"]);
export const advance = z.discriminatedUnion("step", [
  z.strictObject({
    step: z.literal("modules"),
    enabled: z
      .array(extras)
      .max(3)
      .refine((v) => new Set(v).size === v.length)
      .transform((v) => [...v].sort()),
  }),
  z.strictObject({ step: z.literal("practice") }),
]);
export type Progress = {
  step: "modules" | "practice" | "complete";
  name: string;
  timezone: string;
  profiles: Profile["profiles"];
  enabled: string[];
};
