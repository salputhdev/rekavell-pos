"use client";
import Image from "next/image";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { Action } from "../controls";
import "./team.css";
type Role = "cashier" | "manager" | "owner";
const roleLabel = { cashier: "Kasir", manager: "Manajer", owner: "Pemilik" };
type Staff = {
  id: string;
  display_name: string;
  version: string;
  roles: { role: Role; outlet_id: string | null }[];
};
type Team = {
  members: Staff[];
  sessions: { id: string; membership_id: string }[];
};
type Session = {
  subject_id: string;
  membership_id?: string;
  outlet_id?: string;
  permissions: string[];
  authz_version?: string;
  mfa_enabled: boolean;
  choices: { label: string; membership_id: string; outlet_id: string }[];
  csrf: string;
};
const messages: Record<string, string> = {
  MFA_INVALID:
    "Kata sandi atau kode tidak berlaku. Periksa kembali atau tunggu kode berikutnya.",
  MFA_LIMIT: "Terlalu banyak percobaan. Tunggu lima menit.",
  MFA_REQUIRED: "Verifikasi berakhir. Masukkan kode autentikator lagi.",
  MFA_ENROLL_REQUIRED: "Kunci kedaluwarsa. Buat kunci baru.",
  LOGIN_REQUIRED: "Masuk kembali sebelum mengatur verifikasi.",
  LAST_OWNER: "Setidaknya satu pemilik harus tetap aktif.",
  INVITATION_INVALID:
    "Periksa email akun dan kode. Jika sudah kedaluwarsa, minta undangan baru.",
  ALREADY_MEMBER: "Akun sudah menjadi anggota usaha ini.",
  VERSION_STALE: "Peran sudah berubah. Periksa kembali daftar anggota.",
  SCOPE_DENIED: "Akses berubah. Pilih ulang usaha dan outlet.",
  INVALID_INPUT: "Periksa kembali isian formulir.",
};
const badge = (s: Session) =>
  [s.subject_id, s.membership_id, s.outlet_id, s.authz_version, s.csrf].join(
    "|",
  );
export default function Settings() {
  const [s, set] = useState<Session | null>(),
    [team, show] = useState<Team>(),
    [error, fail] = useState(""),
    [status, notify] = useState(""),
    [busy, lock] = useState(false),
    [offline, cut] = useState(false);
  const [seed, key] = useState(""),
    [backup, save] = useState(""),
    [recover, mode] = useState(false);
  const version = useRef(0),
    guard = useRef(false),
    identity = useRef(""),
    notice = useRef<HTMLDivElement>(null);
  function clear() {
    key("");
    save("");
    mode(false);
    show(undefined);
    notify("");
    identity.current = "";
  }
  async function refresh() {
    const n = ++version.current;
    try {
      const response = await fetch("/api/v1/session", { cache: "no-store" });
      if (response.status === 401 || response.status === 403) {
        if (n === version.current) {
          clear();
          set(null);
          cut(false);
        }
        return;
      }
      if (!response.ok) throw Error();
      const next: Session = {
        ...(await response.json()),
        csrf: response.headers.get("X-CSRF-Token"),
      };
      let roster: Team | undefined;
      if (next.permissions.includes("iam.manage")) {
        const result = await fetch("/api/v1/iam/team", { cache: "no-store" });
        if (!result.ok) throw Error();
        const page = await result.json();
        if (
          page.membership_id !== next.membership_id ||
          page.outlet_id !== next.outlet_id
        )
          throw Error();
        roster = page;
      }
      if (n !== version.current) return;
      if (identity.current && identity.current !== badge(next)) {
        clear();
        fail("");
      }
      identity.current = badge(next);
      set(next);
      show(roster);
      cut(false);
    } catch {
      // Lock, not clear: the recovery code is shown once and cannot be reissued.
      if (n === version.current) cut(true);
    }
  }
  // A disabled form drops focus. Move it to the result of the action.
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
      version.current++;
      clearInterval(timer);
      window.removeEventListener("focus", poll);
      window.removeEventListener("pageshow", poll);
    };
  }, []);
  function action(
    path: string,
    make: (f: FormData) => unknown,
    message: string,
  ) {
    return async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!s || guard.current) return;
      const form = e.currentTarget,
        body = make(new FormData(form));
      if (!body) return;
      guard.current = true;
      version.current++;
      lock(true);
      notify("");
      fail("");
      try {
        const res = await fetch("/api/v1" + path, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": s.csrf,
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify(body),
        });
        const r = await res.json();
        if (!res.ok) {
          fail(
            messages[r.code] ??
              "Tindakan belum berhasil. Periksa sesi dan coba lagi.",
          );
          if (r.code === "MFA_ENROLL_REQUIRED") key("");
        } else {
          form.reset();
          if (r.uri) key(new URL(r.uri).searchParams.get("secret") ?? "");
          if (r.expires_at && !r.invitation_id) {
            key("");
            mode(false);
          }
          if (r.recovery) save(r.recovery);
          notify(message);
        }
      } catch {
        fail("Respons terputus. Periksa perubahan sebelum mengirim lagi.");
      } finally {
        await refresh();
        guard.current = false;
        lock(false);
      }
    };
  }
  const choice = s?.choices.find(
    (x) => x.membership_id === s.membership_id && x.outlet_id === s.outlet_id,
  );
  const owner = s?.permissions.includes("organization.setup");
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
          <a href="/">
            Akses usaha <i className="ic ic-arrow-right" aria-hidden="true" />
          </a>
        </div>
      </header>
      <div className="iam-wrap">
        <p className="eyebrow">Pengaturan</p>
        <h1>Tim dan akses</h1>
        <p>
          {(!offline && choice?.label) ||
            "Kelola akses akun atau terima undangan dari pemilik usaha."}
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
              <p className="iam-alert" role="alert">
                {error}
              </p>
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
              <a href="/start?staff=1">Daftar sebagai staf</a>
            </section>
          ) : typeof s.mfa_enabled !== "boolean" ? (
            <p>Pengaturan tim belum aktif.</p>
          ) : (
            <fieldset className="iam-grid" disabled={busy} key={badge(s)}>
              <div className="iam-column">
                {backup && (
                  <section>
                    <h2>Kode pemulihan sekali pakai</h2>
                    <p>
                      Simpan di tempat aman sebelum menutup halaman. Kode ini
                      hanya ditampilkan sekali.
                    </p>
                    <code>{backup}</code>
                    <Action onClick={() => save("")} variant="outline">
                      Sudah disimpan
                    </Action>
                  </section>
                )}
                {owner && !team && (
                  <section>
                    <h2>Verifikasi pemilik</h2>
                    {!seed && !s.mfa_enabled ? (
                      <form
                        onSubmit={action(
                          "/iam/mfa/enroll",
                          (f) => ({ password: f.get("password") }),
                          "Kunci tersedia selama lima menit.",
                        )}
                      >
                        <p>
                          Hubungkan aplikasi autentikator sebelum mengelola
                          anggota tim.
                        </p>
                        <label className="fld">
                          Kata sandi
                          <input
                            className="inp"
                            type="password"
                            autoComplete="current-password"
                            name="password"
                            required
                            minLength={8}
                          />
                        </label>
                        <Action type="submit">Siapkan autentikator</Action>
                      </form>
                    ) : (
                      <form
                        onSubmit={action(
                          "/iam/mfa/verify",
                          (f) => ({ code: f.get("code") }),
                          "Akses pengelolaan tim aktif selama 10 menit.",
                        )}
                      >
                        {seed && (
                          <>
                            <p>
                              Masukkan kunci berikut ke aplikasi autentikator.
                              Pilih kode berbasis waktu.
                            </p>
                            <code data-key="otp">{seed}</code>
                          </>
                        )}
                        <label className="fld">
                          {recover ? "Kode pemulihan" : "Kode autentikator"}
                          <input
                            key={String(recover)}
                            className="inp"
                            name="code"
                            required
                            autoComplete="one-time-code"
                            inputMode={recover ? "text" : "numeric"}
                            pattern={recover ? "[0-9a-f]{32}" : "[0-9]{6}"}
                            maxLength={recover ? 32 : 6}
                          />
                        </label>
                        <Action type="submit">Verifikasi</Action>
                        {s.mfa_enabled && (
                          <button
                            className="link"
                            type="button"
                            onClick={() => mode(!recover)}
                          >
                            {recover
                              ? "Gunakan aplikasi autentikator"
                              : "Gunakan kode pemulihan"}
                          </button>
                        )}
                      </form>
                    )}
                  </section>
                )}
                {team && (
                  <section>
                    <h2>Undang staf</h2>
                    <p>
                      Undangan berlaku 24 jam untuk outlet yang dipilih.
                      Pengiriman ulang membatalkan kode sebelumnya.
                    </p>
                    <form
                      onSubmit={action(
                        "/invitations",
                        (f) => ({
                          email: f.get("email"),
                          role: f.get("role"),
                          outlet_id: s.outlet_id,
                        }),
                        "Undangan terkirim ke kotak masuk lokal.",
                      )}
                    >
                      <label className="fld">
                        Email staf
                        <input
                          className="inp"
                          name="email"
                          required
                          type="email"
                          placeholder="staf@example.test"
                        />
                      </label>
                      <label className="fld">
                        Peran staf
                        <select className="inp" name="role">
                          <option value="cashier">Kasir</option>
                          <option value="manager">Manajer</option>
                        </select>
                      </label>
                      <Action type="submit">Kirim undangan</Action>
                    </form>
                  </section>
                )}
                {!owner && (
                  <section>
                    <h2>{choice ? "Akses saat ini" : "Pilih akses usaha"}</h2>
                    <p>
                      {choice
                        ? "Pemilik mengatur izin kerja untuk outlet ini."
                        : "Setelah undangan diterima, pilih usaha dan outlet untuk mulai bekerja."}
                    </p>
                    <a href="/">Pilih usaha dan outlet</a>
                  </section>
                )}
                <section>
                  <h2>Terima undangan</h2>
                  <form
                    onSubmit={action(
                      "/invitations/accept",
                      (f) => ({ token: String(f.get("token")).trim() }),
                      "Undangan diterima. Pilih outlet melalui Akses usaha.",
                    )}
                  >
                    <label className="fld">
                      Kode undangan
                      <input
                        className="inp"
                        autoComplete="off"
                        required
                        name="token"
                        placeholder="Tempel kode dari email"
                      />
                    </label>
                    <Action type="submit" variant="outline">
                      Gabung ke usaha
                    </Action>
                    <a
                      href="http://127.0.0.1:8025"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Buka kotak masuk lokal
                    </a>
                  </form>
                </section>
              </div>
              {team ? (
                <section>
                  <h2>
                    Anggota tim <span>{team.members.length}</span>
                  </h2>
                  <p>
                    Perubahan peran mengakhiri akses sesi lama di usaha ini.
                  </p>
                  {team.members.map((m) => {
                    const roles = m.roles
                      .filter(
                        (r) =>
                          r.outlet_id === null || r.outlet_id === s.outlet_id,
                      )
                      .map((r) => r.role);
                    const sessions = team.sessions.filter(
                      (h) => h.membership_id === m.id,
                    );
                    const mine = m.id === s.membership_id;
                    return (
                      <article key={m.id + "-" + m.version}>
                        <div className="iam-user">
                          <i aria-hidden="true">{m.display_name.slice(0, 1)}</i>
                          <div>
                            <strong>
                              {m.display_name}
                              {mine ? " (Anda)" : ""}
                            </strong>
                            <p>
                              {roles.map((v) => roleLabel[v]).join(", ") ||
                                "Tanpa peran di outlet ini"}{" "}
                              · {sessions.length} sesi aktif
                            </p>
                          </div>
                        </div>
                        {!mine && !roles.includes("owner") && (
                          <details>
                            <summary>Kelola akses</summary>
                            <form
                              onSubmit={action(
                                "/memberships/" + m.id + "/roles",
                                (f) => {
                                  const role = String(f.get("role"));
                                  return (
                                    window.confirm(
                                      "Ubah peran " +
                                        m.display_name +
                                        " dan akhiri sesi lama di usaha ini?",
                                    ) && {
                                      roles: role ? [role] : [],
                                      expected_version: m.version,
                                      outlets: [s.outlet_id],
                                    }
                                  );
                                },
                                "Peran diperbarui. Staf perlu masuk kembali.",
                              )}
                            >
                              <label className="fld">
                                Peran di outlet ini
                                <select
                                  className="inp"
                                  name="role"
                                  defaultValue={roles[0] ?? ""}
                                >
                                  <option value="cashier">Kasir</option>
                                  <option value="manager">Manajer</option>
                                  <option value="">Tanpa akses</option>
                                </select>
                              </label>
                              <Action variant="outline" type="submit">
                                Simpan peran
                              </Action>
                            </form>
                            {sessions.map((h) => (
                              <form
                                key={h.id}
                                onSubmit={action(
                                  "/sessions/" + h.id + "/revoke",
                                  (f) => ({ reason: f.get("reason") }),
                                  "Sesi dicabut untuk usaha ini.",
                                )}
                              >
                                <label className="fld">
                                  Alasan pencabutan · {h.id.slice(0, 8)}
                                  <input
                                    className="inp"
                                    name="reason"
                                    required
                                    maxLength={256}
                                    placeholder="Misalnya, pergantian staf"
                                  />
                                </label>
                                <button
                                  className="btn"
                                  data-v="outline"
                                  type="submit"
                                >
                                  Cabut sesi
                                </button>
                              </form>
                            ))}
                          </details>
                        )}
                      </article>
                    );
                  })}
                </section>
              ) : (
                <aside>
                  <i className="ic ic-shield-check" aria-hidden="true" />
                  <h2>Akses per usaha</h2>
                  <p>
                    {owner
                      ? "Setelah verifikasi, kamu bisa mengundang staf, mengatur peran, dan mencabut sesi."
                      : "Satu akun bisa memiliki peran berbeda di setiap usaha. Periksa nama outlet sebelum bekerja."}
                  </p>
                </aside>
              )}
            </fieldset>
          )}
        </div>
      </div>
    </main>
  );
}
