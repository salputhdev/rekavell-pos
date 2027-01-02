// What both sides of a support request see: its state, its limits, its trail.
import {
  trailLabels,
  viewLabels,
  type Access,
  type Ticket,
  type View,
} from "../../../../packages/domain/support";
export const when = (value: string) =>
  new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export const length = (minutes: number) =>
  minutes < 60 ? `${minutes} menit` : `${minutes / 60} jam`;
export const ticketStates: Record<Ticket["state"], string> = {
  open: "Terbuka",
  working: "Ditangani",
  closed: "Selesai",
};
function status(q: Access) {
  if (q.state === "active") return `Akses aktif sampai ${when(q.expires_at!)}`;
  if (q.state === "ended")
    return q.revoked_at
      ? `Akses dicabut ${when(q.revoked_at)}`
      : "Akses sudah berakhir";
  if (q.state === "approved") return "Disetujui, belum dibuka petugas";
  if (q.state === "denied") return "Ditolak";
  if (q.state === "lapsed") return "Kedaluwarsa, tidak dipakai dalam sehari";
  if (q.state === "closed") return "Dibatalkan";
  if (!q.emergency || !q.approved) return "Menunggu persetujuan usaha";
  return "Menunggu persetujuan petugas kedua";
}
const place = (target: string) =>
  target
    .split(",")
    .map((x) => viewLabels[x.replace(/^file:/, "") as View] ?? x)
    .join(", ");
export function AccessCard({ q }: { q: Access }) {
  return (
    <>
      <h3>
        {q.emergency ? "Akses darurat" : "Akses bantuan"} · {q.operator_name}
      </h3>
      <p>
        <strong>{status(q)}</strong>
      </p>
      <p>
        {q.scope.map((x) => viewLabels[x]).join(", ")}. Paling lama{" "}
        {length(q.minutes)}.
      </p>
      <p>Alasan: {q.reason}</p>
      {q.approver_name && (
        <p>
          {q.approved ? "Disetujui" : "Ditolak"} oleh {q.approver_name}
          {q.second_name && ` dan petugas ${q.second_name}`}
        </p>
      )}
      {q.review_note && <p>Tinjauan pemilik: {q.review_note}</p>}
      {q.trail.length > 0 && (
        <details>
          <summary>Jejak akses ({q.trail.length})</summary>
          <ol className="help-trail" aria-label="Jejak akses">
            {q.trail.map((x, i) => (
              <li key={i}>
                {when(x.at)} · {trailLabels[x.action] ?? x.action}
                {["data.read", "access.denied", "file.requested"].includes(
                  x.action,
                ) || x.action === "file.read"
                  ? `: ${place(x.target)}`
                  : x.action === "support.revoked"
                    ? ` oleh ${x.target}`
                    : ""}
              </li>
            ))}
          </ol>
        </details>
      )}
    </>
  );
}
