"use client";
import { useEffect, useRef, useState } from "react";
import { Action } from "../controls";
import { Workspace, badge, useWorkspace } from "../workspace";
import "../settings/team.css";
import "../outlets/outlet.css";
import "./audit.css";
type Values = Record<string, unknown>;
type Delivery = {
  job_id: string;
  recipient: string | null;
  state: "queued" | "sending" | "sent" | "failed";
  attempts: number;
  error: string | null;
};
type Item = {
  audit_id: string;
  occurred_at: string;
  aggregate_id: string;
  action: string;
  request_id: string;
  actor_name: string;
  target_name: string | null;
  outlet_name: string | null;
  before: Values | null;
  after: Values | null;
  detail: Values;
  deliveries: Delivery[];
};
type Warning = {
  audit_id: string;
  action: string;
  count: number;
  occurred_at: string;
  first_at: string;
  actor_name: string | null;
  target_name: string | null;
  outlet_name: string | null;
};
type Page = { items: Item[]; next_cursor: string | null };
const titles: Record<string, string> = {
  "tenant.created": "Usaha dibuat",
  "onboarding.modules": "Modul dipilih",
  "onboarding.practice": "Latihan selesai",
  "session.scope": "Outlet kerja dipilih",
  "staff.invited": "Staf diundang",
  "membership.changed": "Peran anggota berubah",
  "session.revoked": "Sesi dicabut",
  "outlet.created": "Outlet dibuat",
  "outlet.activated": "Outlet diaktifkan",
  "outlet.archived": "Outlet diarsipkan",
  "register.created": "Terminal dibuat",
  "register.code": "Kode pemasangan dibuat",
  "register.paired": "Perangkat dipasangkan",
  "register.archived": "Terminal diarsipkan",
  "terminal.tested": "Printer dan laci diuji",
  "terminal.synced": "Sinkron awal selesai",
  "terminal.activated": "Terminal diaktifkan",
  "device.blocked": "Perangkat terminal dicabut",
  "pin.chosen": "PIN kasir dibuat",
  "pin.opened": "Masuk dengan PIN",
  "pin.locked": "PIN kasir terkunci",
  "audit.read": "Riwayat dibuka",
  "alert.followed": "Pemberitahuan ditindaklanjuti",
  "subscription.ending": "Masa uji coba hampir berakhir",
  "subscription.grace": "Langganan memasuki masa tenggang",
  "subscription.readonly": "Langganan berakhir, usaha hanya bisa dibaca",
  "subscription.scheduled": "Penurunan paket dijadwalkan",
  "subscription.changed": "Paket berubah",
  "subscription.renewed": "Langganan diperpanjang",
  "subscription.stopped": "Langganan akan berhenti",
  "subscription.kept": "Rencana perubahan langganan dibatalkan",
  "invoice.issued": "Tagihan langganan dibuat",
  "invoice.due": "Tagihan perpanjangan terbit",
  "invoice.paid": "Tagihan langganan dibayar",
  "payment.review": "Pembayaran langganan perlu diperiksa",
  "subscription.archived": "Usaha diarsipkan",
  "support.ticket": "Tiket bantuan dibuat",
  "support.requested": "Rekavell meminta izin akses bantuan",
  "support.approved": "Izin bantuan disetujui",
  "support.denied": "Izin bantuan ditolak",
  "support.seconded": "Petugas kedua menyetujui akses darurat",
  "support.granted": "Akses bantuan dibuka",
  "support.emergency": "Akses darurat dibuka",
  "support.revoked": "Akses bantuan dicabut",
  "support.reviewed": "Akses darurat ditinjau",
  "support.closed": "Tiket bantuan ditutup",
};
const fields: Record<string, string> = {
  roles: "Peran",
  status: "Status",
  terminal: "Terminal",
  drawer: "Laci",
  cutoff: "Hari usaha mulai",
  plan: "Paket",
  price: "Harga",
  version: "Versi",
};
const words: Record<string, string> = {
  cashier: "Kasir",
  manager: "Manajer",
  owner: "Pemilik",
  draft: "Belum aktif",
  active: "Aktif",
  archived: "Diarsipkan",
  open: "Terbuka",
  working: "Ditangani",
  closed: "Selesai",
  setup: "Belum siap",
  blocked: "Dicabut",
  quarantined: "Karantina",
  trial: "Uji coba",
  grace: "Masa tenggang",
  readonly: "Hanya baca",
  starter: "Starter",
  business: "Business",
  professional: "Professional",
};
const states = {
  queued: "Menunggu kirim",
  sending: "Sedang dikirim",
  sent: "Terkirim",
  failed: "Gagal terkirim",
};
const messages = {
  NOT_FOUND: "Pemberitahuan sudah ditindaklanjuti atau tidak tersedia.",
  NOTIFY_RETRYABLE: "Pengiriman sudah ada di antrean.",
};
const name = (action: string) => titles[action] ?? action;
const when = (value: string) =>
  new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const text = (value: unknown): string =>
  Array.isArray(value)
    ? value.map(text).join(", ") || "Tidak ada"
    : value === undefined || value === null
      ? "Tidak ada"
      : (words[String(value)] ?? String(value));
function Changes({ item }: { item: Item }) {
  const keys = [
    ...new Set([
      ...Object.keys(item.before ?? {}),
      ...Object.keys(item.after ?? {}),
    ]),
  ];
  const note = item.detail.reason ?? item.detail.note;
  return (
    <dl className="audit-change">
      {keys.map((k) => (
        <div className="contents" key={k}>
          <dt>{fields[k] ?? k}</dt>
          <dd>
            {text(item.before?.[k])} → {text(item.after?.[k])}
          </dd>
        </div>
      ))}
      {typeof note === "string" && (
        <>
          <dt>{item.detail.note ? "Catatan" : "Alasan"}</dt>
          <dd>{note}</dd>
        </>
      )}
      {typeof item.detail.email === "string" && (
        <>
          <dt>Email</dt>
          <dd>{item.detail.email}</dd>
        </>
      )}
      {typeof item.detail.terminal === "string" && (
        <>
          <dt>Dari terminal</dt>
          <dd>{item.detail.terminal}</dd>
        </>
      )}
      <dt>ID permintaan</dt>
      <dd>{item.request_id}</dd>
    </dl>
  );
}
export default function Audit() {
  const space = useWorkspace<{ items: Warning[] }>(async (session, read) => {
    if (
      !["iam.manage", "document.read"].some((p) =>
        session.permissions.includes(p),
      )
    )
      return;
    return (await read("/iam/alerts")) as { items: Warning[] };
  }, messages);
  const { s, data, action } = space;
  const [outlet, pick] = useState(""),
    [subject, trace] = useState<{ id: string; label: string }>(),
    [page, show] = useState<Page>(),
    [missing, miss] = useState(false);
  const turn = useRef(0);
  const chief = !!s?.permissions.includes("iam.manage"),
    identity = s && chief ? badge(s) : "";
  // The history is read on request only. Every poll would be one more record.
  async function load(more?: Page) {
    const n = ++turn.current;
    miss(false);
    const q = new URLSearchParams({ limit: "20" });
    if (outlet) q.set("outlet_id", outlet);
    if (subject) q.set("aggregate_id", subject.id);
    if (more?.next_cursor) q.set("cursor", more.next_cursor);
    try {
      const r = await fetch("/api/v1/audit-events?" + q, { cache: "no-store" });
      if (!r.ok) throw Error();
      const next: Page = await r.json();
      if (n === turn.current)
        show({ ...next, items: [...(more?.items ?? []), ...next.items] });
    } catch {
      if (n === turn.current) miss(true);
    }
  }
  useEffect(() => {
    turn.current++;
    show(undefined);
    if (identity) void load();
  }, [identity, outlet, subject]);
  // Outlet labels are "business · outlet". The business is already in the title.
  const places = s?.choices.filter((c) => c.membership_id === s.membership_id);
  return (
    <Workspace
      page="/audit"
      title="Riwayat dan pemberitahuan"
      intro="Periksa perubahan penting dan siapa yang melakukannya."
      denied="Riwayat hanya untuk pemilik. Pemberitahuan juga tampil untuk manajer outlet."
      space={space}
    >
      {s && data && (
        <>
          <section>
            <h2>
              Perlu ditindaklanjuti <span>{data.items.length}</span>
            </h2>
            {data.items.length === 0 && (
              <p>Semua pemberitahuan sudah ditindaklanjuti.</p>
            )}
            <ul className="audit-list">
              {data.items.map((a) => (
                <li key={a.audit_id}>
                  <h3>{name(a.action)}</h3>
                  <p>
                    {[a.target_name, a.outlet_name].filter(Boolean).join(" · ")}
                  </p>
                  <p>
                    {a.count > 1
                      ? `${a.count} kali, terakhir ${when(a.occurred_at)}`
                      : when(a.occurred_at)}
                    {a.actor_name && ` oleh ${a.actor_name}`}
                  </p>
                  <details>
                    <summary>Tindak lanjuti</summary>
                    <form
                      onSubmit={action(
                        `/iam/alerts/${a.audit_id}/follow`,
                        (f) => ({ note: String(f.get("note")).trim() }),
                        "Tindak lanjut dicatat di riwayat.",
                        () => chief && load(),
                      )}
                    >
                      <label className="fld">
                        Catatan
                        <input
                          className="inp"
                          name="note"
                          required
                          maxLength={256}
                          pattern=".*\S.*"
                          placeholder="Misalnya, sudah dikonfirmasi ke staf"
                        />
                      </label>
                      <Action type="submit" variant="outline">
                        Tandai selesai
                      </Action>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          </section>
          {chief && (
            <section>
              <h2>Riwayat</h2>
              <label className="fld">
                Outlet
                <select
                  className="inp"
                  value={outlet}
                  onChange={(e) => pick(e.target.value)}
                >
                  <option value="">Semua outlet</option>
                  {places?.map((c) => (
                    <option key={c.outlet_id} value={c.outlet_id}>
                      {c.label.split(" · ").slice(1).join(" · ")}
                    </option>
                  ))}
                </select>
              </label>
              {subject && (
                <p>
                  Hanya menampilkan {subject.label}.{" "}
                  <button
                    className="link"
                    type="button"
                    onClick={() => trace(undefined)}
                  >
                    Tampilkan semua
                  </button>
                </p>
              )}
              {missing && (
                <p className="iam-alert" role="alert">
                  Riwayat belum dapat dimuat. Coba muat lagi.
                </p>
              )}
              {!page && !missing && <p role="status">Memuat riwayat…</p>}
              {page?.items.length === 0 && <p>Belum ada catatan.</p>}
              <ol className="audit-list" aria-label="Riwayat perubahan">
                {page?.items.map((a) => (
                  <li key={a.audit_id}>
                    <h3>{name(a.action)}</h3>
                    <p>
                      {[a.target_name, a.outlet_name]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p>
                      {when(a.occurred_at)} oleh {a.actor_name}
                    </p>
                    <details>
                      <summary>Lihat detail</summary>
                      <Changes item={a} />
                      {!subject && a.target_name && (
                        <button
                          className="link"
                          type="button"
                          onClick={() =>
                            trace({ id: a.aggregate_id, label: a.target_name! })
                          }
                        >
                          Lihat semua riwayat {a.target_name}
                        </button>
                      )}
                      {a.deliveries.map((d) => (
                        <form
                          key={d.job_id}
                          onSubmit={action(
                            `/iam/deliveries/${d.job_id}/resend`,
                            () => ({}),
                            "Email masuk antrean. Riwayat tidak bertambah.",
                            () => load(),
                          )}
                        >
                          <p>
                            Email ke {d.recipient ?? "anggota"}:{" "}
                            {states[d.state]}
                            {d.attempts > 0 && ` · ${d.attempts} percobaan`}
                            {d.error === "ACCESS_REVOKED" &&
                              " · akses penerima sudah berakhir"}
                          </p>
                          {d.error !== "ACCESS_REVOKED" &&
                            (d.state === "sent" || d.state === "failed") && (
                              <Action type="submit" variant="outline">
                                Kirim ulang email
                              </Action>
                            )}
                        </form>
                      ))}
                    </details>
                  </li>
                ))}
              </ol>
              {page?.next_cursor && (
                <Action variant="outline" onClick={() => load(page)}>
                  Muat lebih banyak
                </Action>
              )}
              {(page || missing) && (
                <Action variant="outline" onClick={() => load()}>
                  Muat yang terbaru
                </Action>
              )}
            </section>
          )}
        </>
      )}
    </Workspace>
  );
}
