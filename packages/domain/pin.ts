import { z } from "zod";
// Runs such as 123456, 987654 and 000000 are the first ones people try.
export const easyPin = (pin: string) =>
  [0, 1, -1].some((step) =>
    Array.from(pin).every(
      (d, i) => !i || Number(d) - Number(pin[i - 1]) === step,
    ),
  );
export const pinShape = z.string().regex(/^[0-9]{6}$/);
export const choosePin = z.strictObject({
  pin: pinShape,
  password: z.string().min(1).max(128),
});
export const openPin = z.strictObject({
  device_id: z.uuid(),
  membership_id: z.uuid(),
  pin: pinShape,
});
export const PIN_PAUSE = 5;
export const PIN_LIMIT = 10;
