"use client";
import { zones } from "../../../../packages/domain/organization";
import {
  blockerLabels,
  type Blocker,
} from "../../../../packages/domain/outlet";
import { Action } from "../controls";
import { Workspace, useWorkspace } from "../workspace";
import "../settings/team.css";
import "./outlet.css";
type Outlet = {
  outlet_id: string;
  code: string;
  name: string;
  timezone: string;
  cutoff: string;
  version: string;
  state: "draft" | "active" | "archived";
  archived_at: string | null;
  locations: { location_id: string; code: string; kind: string }[];
  reports: number;
  last_report: string | null;
};
type Member = {
  id: string;
  display_name: string;
  version: string;
  roles: { role: string; outlet_id: string | null }[];
};
type Book = {
  items: Outlet[];
  quota: { used: number; limit: number | null };
  members: Member[];
};
const zoneLabel: Record<string, string> = {
  "Asia/Jakarta": "WIB · Jakarta",
  "Asia/Makassar": "WITA · Makassar",
  "Asia/Jayapura": "WIT · Jayapura",
};
const stateLabel = {
  draft: "Belum aktif",
  active: "Aktif",
  archived: "Diarsipkan",
};
const roleLabel: Record<string, string> = {
  cashier: "Kasir",
  manager: "Manajer",
};
const messages: Record<string, string> = {
  OUTLET_BUSY: "Outlet belum dapat diarsipkan. Selesaikan dulu:",
  OUTLET_LIMIT:
    "Batas jumlah outlet tercapai. Arsipkan outlet yang tidak dipakai atau tingkatkan paket.",
  ALREADY_ARCHIVED: "Outlet ini sudah diarsipkan.",
  ALREADY_ACTIVE: "Outlet ini sudah aktif.",
};
const day = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
export default function Outlets() {
  const space = useWorkspace<Book>(async (session, read) => {
    if (!session.permissions.includes("iam.manage")) return;
    const [outlets, team] = await Promise.all([
      read("/iam/outlets"),
      read("/iam/team"),
    ]);
    return { ...outlets, members: team.members } as Book;
  }, messages);
  const { s, data: book, error, action } = space;
  const open = book?.items.filter((o) => o.state !== "archived") ?? [];
  const closed = book?.items.filter((o) => o.state === "archived") ?? [];
  return (
    <Workspace
      page="/outlets"
      title="Outlet dan lokasi stok"
      intro="Tambah outlet, siapkan staf, lalu aktifkan untuk mulai berjualan."
      denied="Hanya pemilik usaha yang dapat mengatur outlet."
      space={space}
      extra={
        error?.counts && (
          <ul className="outlet-blockers">
            {Object.entries(error?.counts).map(([kind, count]) => (
              <li key={kind}>
                {kind === "last_outlet"
                  ? "Ini outlet aktif terakhir. Aktifkan outlet lain dulu"
                  : count + " " + blockerLabels[kind as Blocker]}
              </li>
            ))}
          </ul>
        )
      }
    >
      {s && book && (
        <>
          <div className="iam-column">
            <section>
              <h2>Tambah outlet</h2>
              <p>
                {book.quota.limit === null
                  ? `${book.quota.used} outlet terpakai.`
                  : `${book.quota.used} dari ${book.quota.limit} outlet terpakai.`}{" "}
                Lokasi stok utama dibuat otomatis.
              </p>
              <form
                onSubmit={action(
                  "/outlets",
                  (f) => ({
                    name: String(f.get("name")).trim(),
                    timezone: f.get("timezone"),
                  }),
                  "Outlet dibuat. Siapkan staf, lalu aktifkan.",
                )}
              >
                <label className="fld">
                  Nama outlet
                  <input
                    className="inp"
                    name="name"
                    required
                    maxLength={256}
                    pattern=".*\S.*"
                    placeholder="Misalnya, Cabang Dago"
                  />
                </label>
                <label className="fld">
                  Zona waktu
                  <select className="inp" name="timezone">
                    {zones.map((z) => (
                      <option key={z} value={z}>
                        {zoneLabel[z]}
                      </option>
                    ))}
                  </select>
                </label>
                <Action type="submit">Buat outlet</Action>
              </form>
            </section>
            {closed.length > 0 && (
              <section>
                <h2>Arsip</h2>
                <p>
                  Outlet ini tidak bisa dipilih untuk berjualan. Catatan lamanya
                  tetap tersimpan.
                </p>
                {closed.map((o) => (
                  <article key={o.outlet_id}>
                    <h3>{o.name}</h3>
                    <p>
                      {o.code} · Diarsipkan {day(o.archived_at!)}
                    </p>
                    <p>
                      {o.reports
                        ? `${o.reports} laporan harian tersimpan, terakhir ${day(o.last_report!)}`
                        : "Belum ada laporan harian"}
                    </p>
                  </article>
                ))}
              </section>
            )}
          </div>
          <section>
            <h2>
              Outlet <span>{open.length}</span>
            </h2>
            {open.map((o) => {
              const staff = book.members.filter((m) =>
                m.roles.some((r) => r.outlet_id === o.outlet_id),
              );
              const available = book.members.filter(
                (m) =>
                  m.id !== s.membership_id &&
                  !m.roles.some((r) => r.role === "owner"),
              );
              const main = o.locations.find((l) => l.kind === "sale");
              return (
                <article
                  key={o.outlet_id + "-" + o.version}
                  aria-label={o.name}
                >
                  <div className="outlet-name">
                    <h3>{o.name}</h3>
                    <span className="outlet-state">{stateLabel[o.state]}</span>
                  </div>
                  <p>
                    {o.code} · {zoneLabel[o.timezone] ?? o.timezone}
                    {o.state === "active" && ` · Hari usaha mulai ${o.cutoff}`}
                  </p>
                  {o.state === "active" ? (
                    <p>
                      Lokasi stok {main?.code ?? "belum ada"} · {staff.length}{" "}
                      staf
                    </p>
                  ) : (
                    <ol className="outlet-steps">
                      <li>
                        <strong>Lokasi stok</strong>
                        <p>
                          Lokasi {main?.code} siap. Saldonya hanya milik outlet
                          ini.
                        </p>
                      </li>
                      <li>
                        <strong>Staf</strong>
                        <p>
                          {staff
                            .map(
                              (m) =>
                                m.display_name +
                                " (" +
                                m.roles
                                  .filter((r) => r.outlet_id === o.outlet_id)
                                  .map((r) => roleLabel[r.role])
                                  .join(", ") +
                                ")",
                            )
                            .join(", ") ||
                            "Belum ada staf. Langkah ini boleh dilewati."}
                        </p>
                        {available.length > 0 && (
                          <details>
                            <summary>Tugaskan anggota tim</summary>
                            <form
                              onSubmit={action(
                                (f) =>
                                  "/memberships/" + f.get("member") + "/roles",
                                (f) => {
                                  const m = available.find(
                                    (x) => x.id === f.get("member"),
                                  )!;
                                  return (
                                    window.confirm(
                                      `Tugaskan ${m.display_name} di ${o.name}? Sesi aktifnya di usaha ini akan berakhir.`,
                                    ) && {
                                      roles: [f.get("role")],
                                      outlets: [o.outlet_id],
                                      expected_version: m.version,
                                    }
                                  );
                                },
                                "Staf ditugaskan. Staf perlu masuk kembali.",
                              )}
                            >
                              <label className="fld">
                                Anggota
                                <select className="inp" name="member">
                                  {available.map((m) => (
                                    <option key={m.id} value={m.id}>
                                      {m.display_name}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="fld">
                                Peran
                                <select className="inp" name="role">
                                  <option value="cashier">Kasir</option>
                                  <option value="manager">Manajer</option>
                                </select>
                              </label>
                              <Action type="submit" variant="outline">
                                Tugaskan
                              </Action>
                            </form>
                          </details>
                        )}
                        <details>
                          <summary>Undang staf baru</summary>
                          <form
                            onSubmit={action(
                              "/invitations",
                              (f) => ({
                                email: f.get("email"),
                                role: f.get("role"),
                                outlet_id: o.outlet_id,
                              }),
                              "Undangan terkirim ke kotak masuk lokal.",
                            )}
                          >
                            <label className="fld">
                              Email staf
                              <input
                                className="inp"
                                type="email"
                                name="email"
                                required
                              />
                            </label>
                            <label className="fld">
                              Peran staf
                              <select className="inp" name="role">
                                <option value="cashier">Kasir</option>
                                <option value="manager">Manajer</option>
                              </select>
                            </label>
                            <Action type="submit" variant="outline">
                              Kirim undangan
                            </Action>
                          </form>
                        </details>
                      </li>
                      <li>
                        <strong>Aktifkan</strong>
                        <form
                          onSubmit={action(
                            `/iam/outlets/${o.outlet_id}/activate`,
                            (f) => ({
                              expected_version: o.version,
                              cutoff: f.get("cutoff"),
                            }),
                            `${o.name} aktif dan bisa dipilih di Akses usaha.`,
                          )}
                        >
                          <label className="fld">
                            Hari usaha mulai pukul
                            <input
                              className="inp"
                              type="time"
                              name="cutoff"
                              required
                              defaultValue={o.cutoff}
                            />
                          </label>
                          <p>
                            Penjualan sebelum jam ini masuk ke laporan hari
                            sebelumnya.
                          </p>
                          <Action type="submit">Aktifkan outlet</Action>
                        </form>
                      </li>
                    </ol>
                  )}
                  <details>
                    <summary>Arsipkan outlet</summary>
                    <form
                      onSubmit={action(
                        `/outlets/${o.outlet_id}/archive`,
                        (f) =>
                          window.confirm(
                            `Arsipkan ${o.name}? Outlet tidak bisa dipilih lagi untuk berjualan.`,
                          ) && {
                            expected_version: o.version,
                            reason: String(f.get("reason")).trim(),
                          },
                        `${o.name} diarsipkan. Catatan lama tetap tersimpan.`,
                      )}
                    >
                      <label className="fld">
                        Alasan
                        <input
                          className="inp"
                          name="reason"
                          required
                          maxLength={256}
                          pattern=".*\S.*"
                          placeholder="Misalnya, sewa berakhir"
                        />
                      </label>
                      <Action type="submit" variant="outline">
                        Arsipkan
                      </Action>
                    </form>
                  </details>
                </article>
              );
            })}
          </section>
        </>
      )}
    </Workspace>
  );
}
