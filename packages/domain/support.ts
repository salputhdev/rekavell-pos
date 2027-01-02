import { z } from "zod";
import { profile } from "./organization";
// The RC2 list. Nothing here can move money or change an account.
export const views = [
  "diagnostics",
  "masked_logs",
  "configuration_read",
] as const;
export type View = (typeof views)[number];
export const MINUTES = [30, 60, 240] as const;
export const EMERGENCY_MINUTES = 60;
// An approval that nobody used within a day is asked for again.
export const APPROVAL_HOURS = 24;
const text = profile.shape.name;
const scope = z
  .array(z.enum(views))
  .min(1)
  .max(views.length)
  .refine((a) => new Set(a).size === a.length);
export const openTicket = z.strictObject({ reason: text });
export const closeTicket = z.strictObject({ note: text });
export const requestAccess = z
  .strictObject({
    ticket_id: z.uuid(),
    scope,
    minutes: z.literal(MINUTES),
    reason: text,
    emergency: z.boolean(),
  })
  // Without the owner only the health of the shop is visible, for an hour.
  .refine(
    (r) =>
      !r.emergency ||
      (r.minutes <= EMERGENCY_MINUTES && r.scope.join() === "diagnostics"),
  );
export const decideAccess = z.strictObject({ approve: z.boolean() });
export const secondAccess = z.strictObject({});
export const grantSupport = z.strictObject({
  ticket_id: z.uuid(),
  scope,
  expires_at: z.iso.datetime({ offset: true }),
  approver: z.uuid(),
});
export const revokeGrant = z.strictObject({ reason: text });
export const reviewAccess = z.strictObject({ note: text });
export const makeFile = z.strictObject({
  grant_id: z.uuid(),
  view: z.enum(views),
});
export type RequestState =
  "waiting" | "approved" | "denied" | "lapsed" | "closed" | "active" | "ended";
export type Access = {
  request_id: string;
  operator_name: string;
  mine: boolean;
  seconder: boolean;
  scope: View[];
  minutes: number;
  reason: string;
  emergency: boolean;
  created_at: string;
  state: RequestState;
  approved: boolean | null;
  approver_id: string | null;
  approver_name: string | null;
  second_name: string | null;
  latest: string;
  grant_id: string | null;
  here: boolean;
  starts_at: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  ended_at: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  trail: { action: string; target: string; at: string }[];
  files: { file_id: string; view: View; state: string }[];
};
export type Ticket = {
  ticket_id: string;
  ticket_no: string;
  reason: string;
  state: "open" | "working" | "closed";
  opened_by: string;
  created_at: string;
  requests: Access[];
};
export const viewLabels: Record<View, string> = {
  diagnostics: "Kesehatan terminal dan antrean",
  masked_logs: "Catatan kejadian dengan nama disamarkan",
  configuration_read: "Pengaturan outlet, terminal dan paket",
};
export const trailLabels: Record<string, string> = {
  "support.opened": "Akses dibuka",
  "data.read": "Melihat",
  "file.requested": "Meminta berkas",
  "file.read": "Membuka berkas",
  "access.denied": "Ditolak membuka",
  "support.revoked": "Akses dicabut",
  "support.expired": "Akses berakhir",
};
