"use client";
import { useEffect, useRef, useState } from "react";
import {
  EMERGENCY_MINUTES,
  MINUTES,
  viewLabels,
  views,
  type Access,
  type Ticket,
  type View,
} from "../../../../packages/domain/support";
import type { Stage } from "../../../../packages/domain/billing";
import { Action } from "../controls";
import { Workspace, useWorkspace } from "../workspace";
import { AccessCard, length, ticketStates, when } from "../support/access";
import "../settings/team.css";
import "../outlets/outlet.css";
import "../audit/audit.css";
import "../support/support.css";
type Tenant = {
  tenant_id: string;
  name: string;
  plan: string;
  state: Stage;
  ends_at: string;
  mrr: number;
  unpaid: number;
  unpaid_amount: number;
  queue: number;
  oldest_seconds: number;
  dead_events: number;
  failed_mails: number;
  payments_to_check: number;
};
type Board = {
  totals: {
    active: number;
    paying: number;
    mrr: number;
    queue: number;
    oldest_seconds: number;
    errors: number;
    service_errors: number;
  };
  failures: { method: string; code: string; count: number }[];
  tenants: Tenant[];
  tickets: (Ticket & { business: string })[];
};
type Shown = { grant: string; view: View; data: Record<string, unknown> };
const stages: Record<Stage, string> = {
  trial: "Uji coba",
  active: "Aktif",
  grace: "Masa tenggang",
  readonly: "Hanya baca",
  archived: "Diarsipkan",
};
const messages = {
  MFA_INVALID:
    "Kata sandi atau kode tidak berlaku. Periksa kembali atau tunggu kode berikutnya.",
  MFA_LIMIT: "Terlalu banyak percobaan. Tunggu lima menit.",
  MFA_REQUIRED: "Verifikasi berakhir. Masukkan kode autentikator lagi.",
  MFA_ENROLL_REQUIRED: "Kunci kedaluwarsa. Buat kunci baru.",
  LOGIN_REQUIRED: "Masuk kembali sebelum mengatur verifikasi.",
  FORBIDDEN: "Akun ini bukan petugas Rekavell.",
  OPERATOR_IS_MEMBER:
    "Anda anggota usaha ini. Minta petugas lain menangani tiketnya.",
  SELF_APPROVAL: "Permintaan sendiri harus disetujui petugas lain.",
  APPROVAL_REQUIRED: "Persetujuan belum lengkap atau sudah tidak berlaku.",
  GRANT_ACTIVE: "Tiket ini masih punya akses aktif.",
  GRANT_EXPIRED: "Akses sudah berakhir. Minta izin baru bila masih perlu.",
  INVALID_EXPIRY: "Batas waktu berubah. Coba lagi.",
  REQUEST_CLOSED: "Permintaan ini sudah dijawab atau tidak berlaku lagi.",
  REVIEW_REQUIRED: "Pemilik belum meninjau akses darurat pada tiket ini.",
  TICKET_CLOSED: "Tiket ini sudah ditutup.",
  ALREADY_REVOKED: "Akses ini sudah dicabut.",
  INVALID_INPUT:
    "Periksa isian. Akses darurat hanya untuk kesehatan terminal, paling lama 1 jam.",
};
const money = (n: number) => "Rp" + n.toLocaleString("id-ID");
const age = (s: number) =>
  s < 60
    ? "< 1 menit"
    : s < 3600
      ? `${Math.floor(s / 60)} menit`
      : `${Math.floor(s / 3600)} jam`;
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
const words: Record<string, string> = {
  health: "Kesehatan",
  terminals: "Terminal",
  events: "Kejadian",
  business: "Usaha",
  plan: "Paket",
  outlets: "Outlet",
  registers: "Register",
  roles: "Peran",
  queue: "Antrean",
  oldest_seconds: "Antrean tertua (detik)",
  dead_events: "Kejadian gagal",
  failed_mails: "Email gagal",
  payments_to_check: "Pembayaran perlu diperiksa",
  terminal: "Terminal",
  outlet: "Outlet",
  state: "Status",
  printer_tested: "Printer diuji",
  waiting_sync: "Sinkron tertunda",
  occurred_at: "Waktu",
  action: "Kejadian",
  request_id: "ID permintaan",
  actor: "Pelaku",
  timezone: "Zona waktu",
  locale: "Bahasa",
  profiles: "Jenis usaha",
  modules: "Modul",
  plan_code: "Paket",
  ends_at: "Berakhir",
  code: "Kode",
  name: "Nama",
  cutoff: "Hari usaha mulai",
  role_code: "Peran",
  people: "Orang",
  used: "terpakai",
  limit: "batas",
};
const terms: Record<string, string> = {
  ...stages,
  blocked: "Dicabut",
  setup: "Belum siap",
  unpaired: "Belum dipasangkan",
  draft: "Belum aktif",
  owner: "Pemilik",
  manager: "Manajer",
  cashier: "Kasir",
  retail: "Ritel",
  food_beverage: "Makanan dan minuman",
  services: "Jasa",
};
const plain = (key: string, v: unknown): string =>
  v === null || v === undefined
    ? "Tidak ada"
    : typeof v === "boolean"
      ? v
        ? "Ya"
        : "Belum"
      : Array.isArray(v)
        ? v.map((x) => plain(key, x)).join(", ") || "Tidak ada"
        : typeof v === "object"
          ? Object.entries(v)
              .map(([k, x]) => `${words[k] ?? k} ${plain(k, x)}`)
              .join(", ")
          : key.endsWith("_at")
            ? when(String(v))
            : (terms[String(v)] ?? String(v));
function Values({ data }: { data: Record<string, unknown> }) {
  return (
    <dl>
      {Object.entries(data).map(([k, v]) => (
        <div className="contents" key={k}>
          <dt>{words[k] ?? k}</dt>
          <dd>{plain(k, v)}</dd>
        </div>
      ))}
    </dl>
  );
}
function Sheet({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="help-data">
      {Object.entries(data)
        .filter(([, v]) => v && typeof v === "object")
        .map(([k, v]) => (
          <div key={k}>
            <h4>{words[k] ?? k}</h4>
            {Array.isArray(v) ? (
              <ul className="audit-list">
                {v.length === 0 && <li>Tidak ada</li>}
                {v.map((row, i) => (
                  <li key={i}>
                    <Values data={row} />
                  </li>
                ))}
              </ul>
            ) : (
              <Values data={v as Record<string, unknown>} />
            )}
          </div>
        ))}
    </div>
  );
}
export default function Platform() {
  const space = useWorkspace<Board>(async (session) => {
    if (!session.operator) return;
    const r = await fetch("/api/v1/iam/platform", { cache: "no-store" });
    // 403 means the code is needed again, or the job ended.
    if (r.status === 403) return;
    if (!r.ok) throw Error();
    return r.json();
  }, messages);
  const { s, data, action, busy } = space;
  const [seed, key] = useState(""),
    [backup, save] = useState(""),
    [shown, show] = useState<Shown>(),
    [refusal, refuse] = useState("");
  const turn = useRef(0);
  const live = data?.tickets
    .flatMap((t) => t.requests)
    .some((q) => q.grant_id === shown?.grant && q.state === "active");
  // Customer data leaves the screen as soon as the grant does.
  useEffect(() => {
    if (shown && !live) {
      turn.current++;
      show(undefined);
      refuse("Akses berakhir. Data usaha dihapus dari layar ini.");
    }
  }, [shown, live]);
  async function look(q: Access, view: View) {
    const n = ++turn.current;
    refuse("");
    show(undefined);
    try {
      const r = await fetch(
        `/api/v1/iam/platform/grants/${q.grant_id}/${view}`,
        { cache: "no-store" },
      );
      const body = await r.json();
      if (n !== turn.current) return;
      if (r.ok) show({ grant: q.grant_id!, view, data: body });
      else {
        refuse(
          messages[body.code as keyof typeof messages] ??
            "Data belum dapat dibuka.",
        );
        void space.refresh(true);
      }
    } catch {
      if (n === turn.current) refuse("Koneksi terputus. Coba lagi.");
    }
  }
  const verify = (
    <section>
      <h2>{s?.operator ? "Verifikasi petugas" : "Khusus petugas Rekavell"}</h2>
      {!s?.operator ? (
        <>
          <p>Halaman ini hanya untuk petugas yang didaftarkan Rekavell.</p>
          <a href="/">Kembali ke akses usaha</a>
        </>
      ) : !seed && !s.mfa_enabled ? (
        <form
          onSubmit={action(
            "/iam/mfa/enroll",
            (f) => ({ password: f.get("password") }),
            "Kunci tersedia selama lima menit.",
            (r) =>
              key(
                new URL((r as { uri: string }).uri).searchParams.get(
                  "secret",
                ) ?? "",
              ),
          )}
        >
          <p>Hubungkan aplikasi autentikator sebelum membuka data.</p>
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
          <Action type="submit" disabled={busy}>
            Siapkan autentikator
          </Action>
        </form>
      ) : (
        <form
          onSubmit={action(
            "/iam/mfa/verify",
            (f) => ({ code: String(f.get("code")).trim() }),
            "Verifikasi berlaku 10 menit.",
            (r) => {
              key("");
              save((r as { recovery?: string }).recovery ?? "");
            },
            (code) => code === "MFA_ENROLL_REQUIRED" && key(""),
          )}
        >
          {seed && (
            <>
              <p>
                Masukkan kunci ini ke aplikasi autentikator. Pilih kode berbasis
                waktu.
              </p>
              <code data-key="otp">{seed}</code>
            </>
          )}
          <label className="fld">
            {seed ? "Kode autentikator" : "Kode autentikator atau pemulihan"}
            <input
              className="inp"
              name="code"
              required
              autoComplete="one-time-code"
              pattern="\s*([0-9]{6}|[0-9a-f]{32})\s*"
              maxLength={40}
            />
          </label>
          <Action type="submit" disabled={busy}>
            Verifikasi
          </Action>
        </form>
      )}
    </section>
  );
  const facts: [string, string][] = data
    ? [
        ["Usaha berjalan", String(data.totals.active)],
        ["Usaha berbayar", String(data.totals.paying)],
        ["MRR", money(data.totals.mrr)],
        ["Antrean", String(data.totals.queue)],
        [
          "Antrean tertua",
          data.totals.queue ? age(data.totals.oldest_seconds) : "Kosong",
        ],
        ["Masalah usaha, 30 hari", String(data.totals.errors)],
        ["Permintaan gagal, 24 jam", String(data.totals.service_errors)],
      ]
    : [];
  return (
    <Workspace
      page="/platform"
      title="Pengelolaan Rekavell"
      intro="Pantau kesehatan layanan dan tangani tiket bantuan."
      denied=""
      area="Platform"
      links={[["/", "Akses usaha"]]}
      gate={verify}
      space={space}
    >
      {data && s && (
        <>
          {backup && (
            <section className="help-wide">
              <h2>Kode pemulihan sekali pakai</h2>
              <p>Simpan di tempat aman. Kode ini hanya ditampilkan sekali.</p>
              <code>{backup}</code>
              <Action variant="outline" onClick={() => save("")}>
                Sudah disimpan
              </Action>
            </section>
          )}
          <section className="help-wide">
            <h2>Kesehatan</h2>
            <dl className="help-facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {data.failures.length > 0 && (
              <details>
                <summary>Rincian permintaan gagal</summary>
                <ul className="help-trail">
                  {data.failures.map((f) => (
                    <li key={f.method + f.code}>
                      {f.method} {f.code}: {f.count}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
          <section className="help-wide">
            <h2>
              Tiket bantuan <span>{data.tickets.length}</span>
            </h2>
            {data.tickets.length === 0 && <p>Belum ada tiket.</p>}
            {data.tickets.map((t) => {
              const now = t.requests[0];
              const mine = t.requests.find(
                (q) => q.mine && q.state === "active",
              );
              const open = t.state !== "closed";
              return (
                <article
                  key={t.ticket_id}
                  aria-label={`${t.business} ${t.ticket_no}`}
                >
                  <div className="outlet-name">
                    <h3>
                      {t.business} · {t.reason}
                    </h3>
                    <span className="outlet-state">
                      {ticketStates[t.state]}
                    </span>
                  </div>
                  <p>
                    {t.ticket_no} · {when(t.created_at)} oleh {t.opened_by}
                  </p>
                  <ul className="audit-list">
                    {t.requests.map((q) => (
                      <li key={q.request_id}>
                        <AccessCard q={q} />
                        {open && q.mine && q.state === "approved" && (
                          <form
                            onSubmit={action(
                              "/support-grants",
                              () => ({
                                ticket_id: t.ticket_id,
                                scope: q.scope,
                                expires_at: q.latest,
                                approver: q.approver_id,
                              }),
                              "Akses dibuka. Setiap data yang dilihat tercatat untuk pemilik.",
                            )}
                          >
                            <Action type="submit">
                              Buka akses selama {length(q.minutes)}
                            </Action>
                          </form>
                        )}
                        {open &&
                          q.emergency &&
                          !q.mine &&
                          !q.second_name &&
                          q.state === "waiting" && (
                            <form
                              onSubmit={action(
                                `/iam/platform/requests/${q.request_id}/second`,
                                () => ({}),
                                "Persetujuan petugas kedua dicatat.",
                              )}
                            >
                              <Action type="submit">
                                Setujui sebagai petugas kedua
                              </Action>
                            </form>
                          )}
                        {q.state === "active" && q.mine && !q.here && (
                          <p>
                            Akses ini dibuka di sesi lain. Data hanya bisa
                            dilihat di sesi itu.
                          </p>
                        )}
                        {q.state === "active" && q.here && (
                          <div className="help-tools">
                            {q.scope.map((v) => (
                              <Action
                                key={v}
                                variant="outline"
                                onClick={() => look(q, v)}
                              >
                                Lihat {viewLabels[v].toLowerCase()}
                              </Action>
                            ))}
                            {q.scope.map((v) => (
                              <form
                                key={v}
                                onSubmit={action(
                                  "/iam/platform/files",
                                  () => ({ grant_id: q.grant_id, view: v }),
                                  "Berkas sedang disiapkan.",
                                )}
                              >
                                <Action type="submit" variant="outline">
                                  Siapkan berkas {viewLabels[v].toLowerCase()}
                                </Action>
                              </form>
                            ))}
                            {q.files.map((f) =>
                              f.state === "ready" ? (
                                <a
                                  key={f.file_id}
                                  href={`/api/v1/iam/platform/files/${f.file_id}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  Buka berkas {viewLabels[f.view].toLowerCase()}
                                </a>
                              ) : (
                                <p key={f.file_id}>
                                  Berkas {viewLabels[f.view].toLowerCase()}{" "}
                                  disiapkan…
                                </p>
                              ),
                            )}
                          </div>
                        )}
                        {shown && shown.grant === q.grant_id && (
                          <section aria-label="Data usaha">
                            <h3>{viewLabels[shown.view]}</h3>
                            <Sheet data={shown.data} />
                            <Action
                              variant="outline"
                              onClick={() => show(undefined)}
                            >
                              Tutup data
                            </Action>
                          </section>
                        )}
                        {q.state === "active" && (
                          <form
                            onSubmit={action(
                              `/support-grants/${q.grant_id}/revoke`,
                              (f) => ({
                                reason: String(f.get("reason")).trim(),
                              }),
                              "Akses ditutup.",
                            )}
                          >
                            {note(
                              "reason",
                              "Alasan menutup akses",
                              "Misalnya, pemeriksaan selesai",
                            )}
                            <Action type="submit">Tutup akses</Action>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                  {refusal && t.requests.some((q) => q.mine) && (
                    <p className="iam-alert" role="alert">
                      {refusal}
                    </p>
                  )}
                  {open && !t.requests.some((q) => q.state === "active") && (
                    <details>
                      <summary>Minta izin akses</summary>
                      <form
                        onSubmit={action(
                          "/iam/platform/requests",
                          (f) => ({
                            ticket_id: t.ticket_id,
                            scope: f.getAll("scope"),
                            minutes: Number(f.get("minutes")),
                            reason: String(f.get("reason")).trim(),
                            emergency: f.get("emergency") === "on",
                          }),
                          "Permintaan izin terkirim ke usaha.",
                        )}
                      >
                        {now && ["waiting", "approved"].includes(now.state) && (
                          <p>
                            Permintaan baru menggantikan permintaan yang
                            menunggu.
                          </p>
                        )}
                        <fieldset className="help-choice">
                          <legend>Yang perlu dilihat</legend>
                          {views.map((v) => (
                            <label key={v}>
                              <input
                                type="checkbox"
                                name="scope"
                                value={v}
                                defaultChecked={v === "diagnostics"}
                              />
                              {viewLabels[v]}
                            </label>
                          ))}
                        </fieldset>
                        <label className="fld">
                          Lama akses
                          <select
                            className="inp"
                            name="minutes"
                            defaultValue="30"
                          >
                            {MINUTES.map((m) => (
                              <option key={m} value={m}>
                                {length(m)}
                              </option>
                            ))}
                          </select>
                        </label>
                        {note(
                          "reason",
                          "Alasan akses",
                          "Misalnya, memeriksa antrean sinkron",
                        )}
                        <fieldset className="help-choice">
                          <legend>Darurat</legend>
                          <label>
                            <input type="checkbox" name="emergency" />
                            Pemilik tidak bisa dihubungi
                          </label>
                        </fieldset>
                        <p>
                          Akses darurat perlu persetujuan manajer dan petugas
                          kedua, hanya untuk{" "}
                          {viewLabels.diagnostics.toLowerCase()}, paling lama{" "}
                          {length(EMERGENCY_MINUTES)}.
                        </p>
                        <Action type="submit">Kirim permintaan izin</Action>
                      </form>
                    </details>
                  )}
                  {open && !mine && (
                    <details>
                      <summary>Tutup tiket</summary>
                      <form
                        onSubmit={action(
                          `/iam/platform/tickets/${t.ticket_id}/close`,
                          (f) => ({ note: String(f.get("note")).trim() }),
                          "Tiket ditutup.",
                        )}
                      >
                        {note("note", "Hasil", "Misalnya, printer normal lagi")}
                        <Action type="submit" variant="outline">
                          Tutup tiket ini
                        </Action>
                      </form>
                    </details>
                  )}
                </article>
              );
            })}
          </section>
          <section className="help-wide">
            <h2>
              Usaha <span>{data.tenants.length}</span>
            </h2>
            <table className="help-table">
              <thead>
                <tr>
                  <th scope="col">Usaha</th>
                  <th scope="col">Paket</th>
                  <th scope="col">Berakhir</th>
                  <th scope="col">MRR</th>
                  <th scope="col">Belum dibayar</th>
                  <th scope="col">Antrean</th>
                  <th scope="col">Masalah</th>
                </tr>
              </thead>
              <tbody>
                {data.tenants.map((t) => (
                  <tr key={t.tenant_id}>
                    <th scope="row">{t.name}</th>
                    <td data-label="Paket">
                      {t.plan === "trial" ? "" : t.plan + " · "}
                      {stages[t.state]}
                    </td>
                    <td data-label="Berakhir">{when(t.ends_at)}</td>
                    <td data-label="MRR">{money(t.mrr)}</td>
                    <td data-label="Belum dibayar">
                      {t.unpaid
                        ? `${t.unpaid} · ${money(t.unpaid_amount)}`
                        : "Tidak ada"}
                    </td>
                    <td data-label="Antrean">
                      {t.queue
                        ? `${t.queue} · ${age(t.oldest_seconds)}`
                        : "Kosong"}
                    </td>
                    <td data-label="Masalah">
                      {[
                        t.dead_events && `${t.dead_events} kejadian gagal`,
                        t.failed_mails && `${t.failed_mails} email gagal`,
                        t.payments_to_check &&
                          `${t.payments_to_check} pembayaran`,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Tidak ada"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </Workspace>
  );
}
