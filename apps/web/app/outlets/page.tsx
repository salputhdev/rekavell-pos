"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { zones } from "../../../../packages/domain/organization";
import {
  blockerLabels,
  type Blocker,
} from "../../../../packages/domain/outlet";
import { Action } from "../controls";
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
type Session = {
  subject_id: string;
  membership_id?: string;
  outlet_id?: string;
  authz_version?: string;
  permissions: string[];
  choices: { label: string; membership_id: string; outlet_id: string }[];
  csrf: string;
};
type Failure = { text: string; counts?: Partial<Record<Blocker, number>> };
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
  VERSION_STALE: "Data sudah berubah. Periksa kembali lalu ulangi.",
  ALREADY_ARCHIVED: "Outlet ini sudah diarsipkan.",
  ALREADY_ACTIVE: "Outlet ini sudah aktif.",
  ALREADY_MEMBER: "Akun sudah menjadi anggota usaha ini.",
  MFA_REQUIRED: "Verifikasi berakhir. Verifikasi lagi di Tim dan akses.",
  SCOPE_DENIED: "Akses berubah. Pilih ulang usaha dan outlet.",
  INVALID_INPUT: "Periksa kembali isian formulir.",
};
const badge = (s: Session) =>
  [s.subject_id, s.membership_id, s.outlet_id, s.authz_version, s.csrf].join(
    "|",
  );
const day = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
export default function Outlets() {
  const [s, set] = useState<Session | null>(),
    [book, show] = useState<Book>(),
    [error, fail] = useState<Failure>(),
    [status, notify] = useState(""),
    [busy, lock] = useState(false),
    [offline, cut] = useState(false);
  const turn = useRef(0),
    guard = useRef(false),
    identity = useRef(""),
    retry = useRef({ request: "", key: "" }),
    notice = useRef<HTMLDivElement>(null);
  async function refresh(keep = false) {
    const n = ++turn.current;
    const read = async (path: string) => {
      const r = await fetch("/api/v1" + path, { cache: "no-store" });
      if (!r.ok) throw Error();
      return r;
    };
    try {
      const response = await fetch("/api/v1/session", { cache: "no-store" });
      if (response.status === 401 || response.status === 403) {
        if (n !== turn.current) return;
        identity.current = "";
        show(undefined);
        set(null);
        cut(false);
        return;
      }
      if (!response.ok) throw Error();
      const next: Session = {
        ...(await response.json()),
        csrf: response.headers.get("X-CSRF-Token"),
      };
      let data: Book | undefined;
      if (next.permissions.includes("iam.manage")) {
        const [outlets, team] = await Promise.all([
          read("/iam/outlets").then((r) => r.json()),
          read("/iam/team").then((r) => r.json()),
        ]);
        // Another tab may switch business between these requests.
        for (const page of [outlets, team])
          if (
            page.membership_id !== next.membership_id ||
            page.outlet_id !== next.outlet_id
          )
            throw Error();
        data = { ...outlets, members: team.members };
      }
      if (n !== turn.current) return;
      if (!keep && identity.current && identity.current !== badge(next)) {
        fail(undefined);
        notify("");
      }
      identity.current = badge(next);
      set(next);
      show(data);
      cut(false);
    } catch {
      // Hide, not clear: unsent input returns when the connection does.
      if (n === turn.current) cut(true);
    }
  }
  useEffect(() => {
    if (!busy) notice.current?.focus();
  }, [busy]);
  useEffect(() => {
    const poll = () => {
      if (!guard.current && !document.hidden) void refresh();
    };
    poll();
    const timer = setInterval(poll, 3200);
    window.addEventListener("focus", poll);
    window.addEventListener("pageshow", poll);
    return () => {
      turn.current++;
      clearInterval(timer);
      window.removeEventListener("focus", poll);
      window.removeEventListener("pageshow", poll);
    };
  }, []);
  function action(
    path: string | ((f: FormData) => string),
    make: (f: FormData) => unknown,
    message: string,
  ) {
    return async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!s || guard.current) return;
      const form = e.currentTarget,
        fields = new FormData(form),
        content = make(fields);
      if (!content) return;
      const target = typeof path === "string" ? path : path(fields),
        body = JSON.stringify(content);
      // An unanswered request keeps its key, so sending it again cannot repeat it.
      if (retry.current.request !== target + body)
        retry.current = { request: target + body, key: crypto.randomUUID() };
      guard.current = true;
      turn.current++;
      lock(true);
      notify("");
      fail(undefined);
      try {
        const res = await fetch("/api/v1" + target, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": s.csrf,
            "Idempotency-Key": retry.current.key,
          },
          body,
        });
        const r = await res.json();
        if (res.status < 500) retry.current = { request: "", key: "" };
        if (res.ok) {
          form.reset();
          notify(message);
        } else
          fail({
            text:
              messages[r.code] ??
              "Tindakan belum berhasil. Periksa sesi dan coba lagi.",
            counts: r.details?.counts,
          });
      } catch {
        fail({
          text: "Respons terputus. Kirim lagi isian yang sama, hasilnya tidak akan tercatat dua kali.",
        });
      } finally {
        await refresh(true);
        guard.current = false;
        lock(false);
      }
    };
  }
  const choice = s?.choices.find(
    (x) => x.membership_id === s.membership_id && x.outlet_id === s.outlet_id,
  );
  const owner = s?.permissions.includes("organization.setup");
  const open = book?.items.filter((o) => o.state !== "archived") ?? [];
  const closed = book?.items.filter((o) => o.state === "archived") ?? [];
  return (
    <main className="iam">
      <header>
        <div>
          <strong>
            <Image
              src="/rekavell/mark.png"
              unoptimized
              width={27}
              height={27}
              alt=""
            />{" "}
            Rekavell POS
          </strong>
          <nav aria-label="Pengaturan">
            <a href="/settings">Tim</a>
            <a href="/">Akses usaha</a>
          </nav>
        </div>
      </header>
      <div className="iam-wrap">
        <p className="eyebrow">Pengaturan</p>
        <h1>Outlet dan lokasi stok</h1>
        <p>
          {(!offline && choice?.label) ||
            "Tambah outlet, siapkan staf, lalu aktifkan untuk mulai berjualan."}
        </p>
        {offline && (
          <div className="iam-lock">
            <p className="iam-alert" role="alert">
              Sesi belum dapat diperiksa. Isian tetap tersimpan dan tampil lagi
              setelah koneksi pulih.
            </p>
            <Action onClick={() => refresh()}>Periksa kembali</Action>
          </div>
        )}
        {!offline && (error || status) && (
          <div ref={notice} tabIndex={-1}>
            {error && (
              <div className="iam-alert" role="alert">
                <p>{error.text}</p>
                {error.counts && (
                  <ul className="outlet-blockers">
                    {Object.entries(error.counts).map(([kind, count]) => (
                      <li key={kind}>
                        {kind === "last_outlet"
                          ? "Ini outlet aktif terakhir. Aktifkan outlet lain dulu"
                          : count + " " + blockerLabels[kind as Blocker]}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {status && (
              <p className="iam-info" role="status">
                {status}
              </p>
            )}
          </div>
        )}
        <div className={offline ? "hidden" : "contents"}>
          {s === undefined ? (
            <p role="status">Memeriksa akses…</p>
          ) : !s ? (
            <section>
              <h2>Masuk untuk melanjutkan</h2>
              <a href="/">Masuk ke akun</a>
            </section>
          ) : !book ? (
            <section>
              <h2>
                {owner
                  ? "Verifikasi pemilik"
                  : choice
                    ? "Khusus pemilik"
                    : "Pilih akses usaha"}
              </h2>
              <p>
                {owner
                  ? "Masukkan kode autentikator di Tim dan akses, lalu kembali ke halaman ini."
                  : choice
                    ? "Hanya pemilik usaha yang dapat mengatur outlet."
                    : "Pilih usaha dan outlet yang masih aktif untuk melanjutkan."}
              </p>
              <a href={owner ? "/settings" : "/"}>
                {owner ? "Verifikasi sekarang" : "Pilih usaha dan outlet"}
              </a>
            </section>
          ) : (
            <fieldset className="iam-grid" disabled={busy} key={badge(s)}>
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
                      Outlet ini tidak bisa dipilih untuk berjualan. Catatan
                      lamanya tetap tersimpan.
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
                        <span className="outlet-state">
                          {stateLabel[o.state]}
                        </span>
                      </div>
                      <p>
                        {o.code} · {zoneLabel[o.timezone] ?? o.timezone}
                        {o.state === "active" &&
                          ` · Hari usaha mulai ${o.cutoff}`}
                      </p>
                      {o.state === "active" ? (
                        <p>
                          Lokasi stok {main?.code ?? "belum ada"} ·{" "}
                          {staff.length} staf
                        </p>
                      ) : (
                        <ol className="outlet-steps">
                          <li>
                            <strong>Lokasi stok</strong>
                            <p>
                              Lokasi {main?.code} siap. Saldonya hanya milik
                              outlet ini.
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
                                      .filter(
                                        (r) => r.outlet_id === o.outlet_id,
                                      )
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
                                      "/memberships/" +
                                      f.get("member") +
                                      "/roles",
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
            </fieldset>
          )}
        </div>
      </div>
    </main>
  );
}
