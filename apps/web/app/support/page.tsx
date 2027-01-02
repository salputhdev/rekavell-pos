"use client";
import type { Ticket } from "../../../../packages/domain/support";
import { Action } from "../controls";
import { Workspace, useWorkspace } from "../workspace";
import { AccessCard, ticketStates, when } from "./access";
import "../settings/team.css";
import "../outlets/outlet.css";
import "../audit/audit.css";
import "./support.css";
type Desk = { owner: boolean; tickets: Ticket[] };
const messages = {
  REVIEW_REQUIRED:
    "Tinjau akses darurat lebih dulu. Hanya pemilik yang dapat meninjau.",
  REQUEST_CLOSED: "Permintaan ini sudah dijawab atau tidak berlaku lagi.",
  TICKET_CLOSED: "Tiket ini sudah ditutup.",
  ALREADY_REVOKED: "Akses ini sudah dicabut.",
  GRANT_EXPIRED: "Akses ini sudah berakhir.",
  FORBIDDEN: "Akses ini hanya bisa dicabut oleh pemilik.",
};
export default function Support() {
  const space = useWorkspace<Desk>(async (session, read) => {
    if (
      !["iam.manage", "document.read"].some((p) =>
        session.permissions.includes(p),
      )
    )
      return;
    return (await read("/iam/support")) as unknown as Desk;
  }, messages);
  const { data, action } = space;
  const note = (name: string, label: string, hint: string) => (
    <label className="fld">
      {label}
      <input
        className="inp"
        name={name}
        required
        maxLength={256}
        pattern=".*\S.*"
        placeholder={hint}
      />
    </label>
  );
  return (
    <Workspace
      page="/support"
      title="Bantuan Rekavell"
      intro="Minta bantuan dan atur apa yang boleh dilihat petugas."
      denied="Bantuan hanya untuk pemilik dan manajer outlet."
      space={space}
    >
      {data && (
        <>
          <section>
            <h2>Minta bantuan</h2>
            <p>
              Petugas belum bisa melihat data usaha Anda. Mereka harus meminta
              izin, dan izin itu punya batas waktu.
            </p>
            <form
              onSubmit={action(
                "/iam/support/tickets",
                (f) => ({ reason: String(f.get("reason")).trim() }),
                "Tiket terkirim ke Rekavell.",
              )}
            >
              {note("reason", "Masalah", "Misalnya, printer tidak mencetak")}
              <Action type="submit">Kirim tiket</Action>
            </form>
            <p>
              Petugas tidak bisa mengembalikan dana, mengubah rekening, atau
              melihat struk dan pelanggan.
            </p>
          </section>
          <section>
            <h2>
              Tiket <span>{data.tickets.length}</span>
            </h2>
            {data.tickets.length === 0 && <p>Belum ada tiket bantuan.</p>}
            {data.tickets.map((t) => (
              <article key={t.ticket_id} aria-label={t.ticket_no}>
                <div className="outlet-name">
                  <h3>{t.reason}</h3>
                  <span className="outlet-state">{ticketStates[t.state]}</span>
                </div>
                <p>
                  {t.ticket_no} · {when(t.created_at)} oleh {t.opened_by}
                </p>
                <ul className="audit-list">
                  {t.requests.map((q) => {
                    const answer =
                      q.state === "waiting" &&
                      q.approved === null &&
                      (data.owner || q.emergency);
                    const review =
                      data.owner &&
                      q.emergency &&
                      q.state === "ended" &&
                      !q.reviewed_at;
                    return (
                      <li key={q.request_id}>
                        <AccessCard q={q} />
                        {answer && (
                          <div className="help-pair">
                            {q.emergency && (
                              <p className="help-alert">
                                Setujui hanya bila pemilik tidak bisa dihubungi.
                                Petugas kedua juga harus setuju, dan pemilik
                                meninjau sesudahnya.
                              </p>
                            )}
                            <form
                              onSubmit={action(
                                `/iam/support/requests/${q.request_id}/decide`,
                                () => ({ approve: true }),
                                "Izin disetujui. Akses mulai saat petugas membukanya.",
                              )}
                            >
                              <Action type="submit">Setujui akses</Action>
                            </form>
                            <form
                              onSubmit={action(
                                `/iam/support/requests/${q.request_id}/decide`,
                                () => ({ approve: false }),
                                "Permintaan ditolak.",
                              )}
                            >
                              <Action type="submit" variant="outline">
                                Tolak
                              </Action>
                            </form>
                          </div>
                        )}
                        {q.state === "active" && (
                          <form
                            onSubmit={action(
                              `/support-grants/${q.grant_id}/revoke`,
                              (f) => ({
                                reason: String(f.get("reason")).trim(),
                              }),
                              "Akses dicabut. Petugas tidak bisa membuka data atau berkas lagi.",
                            )}
                          >
                            {note(
                              "reason",
                              "Alasan pencabutan",
                              "Misalnya, masalah sudah selesai",
                            )}
                            <Action type="submit">Cabut akses sekarang</Action>
                          </form>
                        )}
                        {review && (
                          <form
                            onSubmit={action(
                              `/iam/support/requests/${q.request_id}/review`,
                              (f) => ({ note: String(f.get("note")).trim() }),
                              "Tinjauan dicatat.",
                            )}
                          >
                            <p className="help-alert">
                              Akses darurat ini dibuka tanpa Anda. Periksa jejak
                              akses, lalu catat hasilnya.
                            </p>
                            {note(
                              "note",
                              "Hasil tinjauan",
                              "Misalnya, sesuai kebutuhan",
                            )}
                            <Action type="submit">Simpan tinjauan</Action>
                          </form>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {t.state !== "closed" && (
                  <details>
                    <summary>Tutup tiket</summary>
                    <form
                      onSubmit={action(
                        `/iam/support/tickets/${t.ticket_id}/close`,
                        (f) => ({ note: String(f.get("note")).trim() }),
                        "Tiket ditutup. Semua akses pada tiket ini berakhir.",
                      )}
                    >
                      {note("note", "Hasil", "Misalnya, printer sudah normal")}
                      <Action type="submit" variant="outline">
                        Tutup tiket ini
                      </Action>
                    </form>
                  </details>
                )}
              </article>
            ))}
          </section>
        </>
      )}
    </Workspace>
  );
}
