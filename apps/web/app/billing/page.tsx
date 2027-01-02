"use client";
import { blockerLabels } from "../../../../packages/domain/outlet";
import {
  ARCHIVE_DAYS,
  type Kind,
  type Stage,
} from "../../../../packages/domain/billing";
import { Action } from "../controls";
import { Workspace, useWorkspace } from "../workspace";
import "../settings/team.css";
import "../outlets/outlet.css";
import "./billing.css";
type Use = { used: number; limit: number | null };
type Offer = {
  code: string;
  name: string;
  price: number;
  amount: number;
  outlets: number;
  registers: number;
  profiles: number | null;
  kind: Kind;
  excess: Record<string, number>;
};
type Invoice = {
  invoice_ref: string;
  amount: number;
  state: "open" | "paid" | "void" | "overdue";
  due_at: string;
  paid_at: string | null;
  kind: Kind;
  plan: string;
  applied: boolean;
  period_from: string | null;
  period_to: string | null;
  release: string[];
  review: number;
};
type Book = {
  subscription_id: string;
  version: string;
  plan: string;
  plan_name: string;
  state: Stage;
  ends_at: string;
  grace_until: string;
  archive_at: string | null;
  timezone: string;
  today: string;
  end_day: string;
  next_plan: string | null;
  change_at: string | null;
  settled: boolean;
  change_due: boolean;
  renewable: boolean;
  usage: { outlets: Use; registers: Use };
  offers: Offer[];
  invoices: Invoice[];
  outlets: { outlet_id: string; name: string; state: "draft" | "active" }[];
};
const stages: Record<Stage, string> = {
  trial: "Uji coba",
  active: "Aktif",
  grace: "Masa tenggang",
  readonly: "Hanya baca",
  archived: "Diarsipkan",
};
const bills: Record<Invoice["state"], string> = {
  open: "Belum dibayar",
  overdue: "Lewat jatuh tempo",
  paid: "Lunas",
  void: "Dibatalkan",
};
const kinds: Record<Kind, string> = {
  start: "Mulai paket",
  renew: "Perpanjangan",
  upgrade: "Selisih naik paket",
  downgrade: "Periode berikutnya",
};
const blocks: Record<string, string> = {
  ...blockerLabels,
  outlets: "outlet melebihi batas paket",
  registers: "register melebihi batas paket",
  profiles: "jenis usaha melebihi batas paket",
};
const messages: Record<string, string> = {
  PLAN_CAP: "Paket belum dapat dipakai. Selesaikan dulu:",
  DOWNGRADE_BLOCKED: "Paket belum dapat diturunkan. Selesaikan dulu:",
  CHANGE_PENDING:
    "Masih ada perubahan paket yang berjalan. Selesaikan dulu perubahan itu.",
  ALREADY_RENEWED: "Periode berikutnya sudah dibayar.",
  INVOICE_VOID: "Tagihan ini sudah dibatalkan. Buat tagihan baru.",
  INVOICE_USED: "Tagihan ini sudah dibayar.",
  INVOICE_UNPAID: "Pembayaran belum diterima.",
  INVALID_EFFECTIVE_DATE: "Tanggal berlaku sudah berubah. Periksa lalu ulangi.",
  INVALID_INPUT: "Pilih outlet aktif sesuai jumlah yang diizinkan paket.",
};
const money = (n: number) => "Rp" + n.toLocaleString("id-ID");
const zones: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};
export default function Billing() {
  const space = useWorkspace<Book>(async (session, read) => {
    if (!session.permissions.includes("iam.manage")) return;
    return (await read("/iam/subscription")) as unknown as Book;
  }, messages);
  const { data: b, error, action } = space;
  const day = (value: string) =>
    new Date(value).toLocaleDateString("id-ID", {
      dateStyle: "long",
      timeZone: b?.timezone,
    });
  const time = (value: string) =>
    `${day(value)} pukul ${new Date(value).toLocaleTimeString("id-ID", { timeStyle: "short", timeZone: b?.timezone })} ${zones[b?.timezone ?? ""] ?? ""}`;
  const title = (code: string | null) =>
    b?.offers.find((o) => o.code === code)?.name ?? "Uji coba";
  const use = (u: Use) =>
    u.limit === null || b?.state === "archived"
      ? `${u.used} terpakai`
      : `${u.used} dari ${u.limit}`;
  const live = b?.invoices.filter(
    (i) =>
      ["open", "overdue"].includes(i.state) ||
      (i.state === "paid" && !i.applied),
  );
  const held = live?.find((i) => i.state === "paid");
  const past = b?.invoices.filter((i) => !live!.includes(i));
  // A planned downgrade that is paid or due cannot be replaced by another plan.
  const locked = !!b && (b.settled || !!held);
  const due = b?.settled && b.change_due;
  return (
    <Workspace
      page="/billing"
      title="Paket dan tagihan"
      intro="Pilih paket, bayar, dan atur perpanjangan."
      denied="Hanya pemilik usaha yang dapat mengatur paket."
      space={space}
      extra={
        error?.counts && (
          <ul className="outlet-blockers">
            {Object.entries(error.counts).map(([kind, count]) => (
              <li key={kind}>
                {kind === "last_outlet"
                  ? "Outlet yang dipertahankan harus aktif"
                  : `${count} ${blocks[kind] ?? kind}`}
              </li>
            ))}
          </ul>
        )
      }
    >
      {b && (
        <>
          <div className="iam-column">
            <section aria-label="Paket sekarang">
              <div className="outlet-name">
                <h2>{b.plan_name}</h2>
                {b.plan !== b.state && (
                  <span className="outlet-state">{stages[b.state]}</span>
                )}
              </div>
              <dl className="plan-facts">
                <dt>{b.state === "active" ? "Aktif sampai" : "Berakhir"}</dt>
                <dd>{time(b.ends_at)}</dd>
                <dt>Outlet</dt>
                <dd>{use(b.usage.outlets)}</dd>
                <dt>Register</dt>
                <dd>{use(b.usage.registers)}</dd>
              </dl>
              {b.state === "trial" && (
                <p>
                  Setelah uji coba ada masa tenggang sampai {day(b.grace_until)}
                  . Pilih paket sebelum itu agar tetap bisa membuka shift.
                </p>
              )}
              {b.state === "grace" && (
                <p className="plan-warning">
                  Semua fitur tetap berjalan sampai {time(b.grace_until)}.
                  Setelah itu shift, outlet dan register baru diblokir.
                </p>
              )}
              {b.state === "readonly" && (
                <div className="plan-warning">
                  <p>
                    Masa bayar sudah berakhir. Shift, outlet dan register baru
                    diblokir sampai tagihan dibayar.
                  </p>
                  <p>
                    Struk lama tetap bisa disinkronkan, shift yang terbuka bisa
                    ditutup, dan laporan bisa diunduh. Tidak ada data yang
                    dihapus.
                  </p>
                  {b.archive_at && (
                    <p>
                      Usaha diarsipkan pada {day(b.archive_at)} bila belum
                      dibayar. Akses staf ditutup, Anda tetap bisa masuk.
                    </p>
                  )}
                </div>
              )}
              {b.state === "archived" && (
                <p className="plan-warning">
                  Usaha diarsipkan karena {ARCHIVE_DAYS} hari tanpa pembayaran.
                  Staf tidak bisa masuk. Semua data masih tersimpan, dan bayar
                  tagihan membuka kembali usaha beserta peran staf.
                </p>
              )}
              {b.next_plan === "stop" && (
                <p className="plan-warning">
                  Langganan berhenti pada {time(b.ends_at)}. Sesudahnya data
                  hanya bisa dibaca dan diunduh.
                </p>
              )}
              {b.next_plan && b.next_plan !== "stop" && (
                <p className="plan-warning">
                  {due
                    ? `Paket ${title(b.next_plan)} menunggu outlet yang akan ditutup. Selesaikan shift, pesanan dan stoknya, lalu terapkan.`
                    : `Turun ke ${title(b.next_plan)} pada ${time(b.change_at!)}.${b.settled ? " Sudah dibayar." : ""}`}
                </p>
              )}
              {b.next_plan && !b.settled && (
                <form
                  onSubmit={action(
                    "/iam/subscription/next",
                    () => ({ action: "keep", expected_version: b.version }),
                    `Paket ${b.plan_name} dilanjutkan.`,
                  )}
                >
                  <Action type="submit" variant="outline">
                    Batalkan rencana ini
                  </Action>
                </form>
              )}
              {due && (
                <form
                  onSubmit={action(
                    `/subscriptions/${b.subscription_id}/change`,
                    () => ({
                      target_plan: b.next_plan,
                      effective_date: b.today,
                      invoice_ref: b.invoices.find(
                        (i) =>
                          i.kind === "downgrade" &&
                          i.applied &&
                          i.plan === b.next_plan,
                      )!.invoice_ref,
                    }),
                    `Paket ${title(b.next_plan)} sudah berlaku.`,
                  )}
                >
                  <Action type="submit">Terapkan sekarang</Action>
                </form>
              )}
              {b.state === "active" && !b.next_plan && !held && (
                <details>
                  <summary>Berhenti berlangganan</summary>
                  <form
                    onSubmit={action(
                      "/iam/subscription/next",
                      () =>
                        window.confirm(
                          `Berhenti setelah ${day(b.ends_at)}? Tagihan yang belum dibayar akan dibatalkan.`,
                        ) && { action: "stop", expected_version: b.version },
                      "Langganan berhenti di akhir masa yang sudah dibayar.",
                    )}
                  >
                    <p>
                      Paket tetap bisa dipakai sampai {time(b.ends_at)}. Data
                      tidak dihapus.
                    </p>
                    <Action type="submit" variant="outline">
                      Berhenti di akhir periode
                    </Action>
                  </form>
                </details>
              )}
            </section>
            <section aria-label="Tagihan">
              <h2>Tagihan</h2>
              <p>
                Ini tagihan Rekavell. Uangnya tidak masuk ke kas atau QRIS toko.
              </p>
              {live!.length === 0 && (
                <p>Tidak ada tagihan yang perlu dibayar.</p>
              )}
              {live!.map((i) => (
                <article key={i.invoice_ref} aria-label={i.invoice_ref}>
                  <div className="outlet-name">
                    <h3>
                      {kinds[i.kind]} {title(i.plan)}
                    </h3>
                    <span className="outlet-state">{bills[i.state]}</span>
                  </div>
                  <p className="plan-price">{money(i.amount)}</p>
                  <p>
                    {i.invoice_ref}
                    {i.state !== "paid" && ` · Jatuh tempo ${day(i.due_at)}`}
                  </p>
                  {i.release.length > 0 && (
                    <p>
                      Akan diarsipkan: {i.release.join(", ")}. Catatan lamanya
                      tetap bisa dilihat.
                    </p>
                  )}
                  {i.state === "paid" ? (
                    <form
                      onSubmit={action(
                        `/subscriptions/${b.subscription_id}/change`,
                        () => ({
                          target_plan: i.plan,
                          effective_date: b.today,
                          invoice_ref: i.invoice_ref,
                        }),
                        `Paket ${title(i.plan)} aktif.`,
                      )}
                    >
                      <p>
                        Pembayaran sudah diterima. Paket menunggu outlet yang
                        akan ditutup selesai dibereskan.
                      </p>
                      <Action type="submit">Aktifkan paket</Action>
                    </form>
                  ) : (
                    <>
                      {i.kind === "downgrade" && !b.next_plan && (
                        <form
                          onSubmit={action(
                            `/subscriptions/${b.subscription_id}/change`,
                            () => ({
                              target_plan: i.plan,
                              effective_date: b.end_day,
                              invoice_ref: i.invoice_ref,
                            }),
                            `Turun ke ${title(i.plan)} dijadwalkan.`,
                          )}
                        >
                          <Action type="submit" variant="outline">
                            Jadwalkan dulu, bayar nanti
                          </Action>
                        </form>
                      )}
                      <form
                        onSubmit={action(
                          "/iam/subscription/pay",
                          () => ({ invoice_ref: i.invoice_ref }),
                          "Pembayaran simulasi diterima.",
                        )}
                      >
                        <Action type="submit">Bayar dengan simulasi</Action>
                        <p>
                          Hanya di lingkungan lokal. Tidak ada uang yang
                          berpindah.
                        </p>
                      </form>
                    </>
                  )}
                </article>
              ))}
              {past!.length > 0 && (
                <details>
                  <summary>Riwayat tagihan</summary>
                  {past!.map((i) => (
                    <article key={i.invoice_ref} aria-label={i.invoice_ref}>
                      <h3>
                        {kinds[i.kind]} {title(i.plan)} · {money(i.amount)}
                      </h3>
                      <p>
                        {i.invoice_ref} · {bills[i.state]}
                        {i.paid_at && ` ${day(i.paid_at)}`}
                      </p>
                      {i.period_to && (
                        <p>
                          Untuk {day(i.period_from!)} sampai {day(i.period_to)}
                        </p>
                      )}
                      {i.review > 0 && (
                        <p className="plan-warning">
                          Ada {i.review} pembayaran lain yang perlu diperiksa.
                          Masa aktif tidak bertambah.
                        </p>
                      )}
                    </article>
                  ))}
                </details>
              )}
            </section>
          </div>
          <section aria-label="Pilihan paket">
            <h2>Pilih paket</h2>
            <p>
              {locked
                ? "Pilihan dibuka lagi setelah perubahan yang berjalan selesai."
                : "Harga per bulan. Tagihan dibuat dulu, paket berubah setelah dibayar."}
            </p>
            {b.offers.map((o) => {
              const over = o.excess.outlets ?? 0,
                closed = (o.excess.registers ?? 0) > 0 && !over,
                narrow = (o.excess.profiles ?? 0) > 0,
                renew = o.kind === "renew";
              return (
                <article key={o.code} aria-label={o.name}>
                  <div className="outlet-name">
                    <h3>{o.name}</h3>
                    {renew && <span className="outlet-state">Paket ini</span>}
                  </div>
                  <p className="plan-price">
                    {money(o.price)} <small>per bulan</small>
                  </p>
                  <p>
                    {o.outlets} outlet · {o.registers} register
                    {o.profiles && ` · ${o.profiles} jenis usaha`}
                  </p>
                  {o.kind === "upgrade" && !locked && (
                    <p>
                      Bayar selisih {money(o.amount)} untuk sisa masa sampai{" "}
                      {day(b.ends_at)}. Aktif setelah dibayar.
                    </p>
                  )}
                  {o.kind === "downgrade" && !locked && (
                    <p>Berlaku mulai {time(b.ends_at)}.</p>
                  )}
                  {narrow && (
                    <p>
                      Usaha ini memakai lebih dari {o.profiles} jenis usaha.
                      Pilih Business atau Professional.
                    </p>
                  )}
                  {closed && (
                    <p>
                      Kurangi {o.excess.registers} register sebelum memilih
                      paket ini.
                    </p>
                  )}
                  {renew && !b.renewable && !locked && (
                    <p>Periode berikutnya sudah dibayar.</p>
                  )}
                  {!locked && !narrow && !closed && (!renew || b.renewable) && (
                    <form
                      onSubmit={action(
                        "/iam/subscription/invoices",
                        (f) => {
                          const keep = over ? f.getAll("keep") : undefined;
                          const gone = keep
                            ? b.outlets.filter(
                                (x) => !keep.includes(x.outlet_id),
                              )
                            : [];
                          return (
                            (!gone.length ||
                              window.confirm(
                                `${gone.map((x) => x.name).join(", ")} akan diarsipkan saat ${o.name} berlaku. Lanjutkan?`,
                              )) && {
                              target_plan: o.code,
                              expected_version: b.version,
                              keep,
                            }
                          );
                        },
                        `Tagihan ${o.name} dibuat. Lanjutkan di bagian Tagihan.`,
                      )}
                    >
                      {over > 0 && (
                        <fieldset className="plan-keep">
                          <legend>
                            Pilih {o.outlets} outlet yang tetap aktif
                          </legend>
                          {b.outlets.map((x) => (
                            <label key={x.outlet_id}>
                              <input
                                type="checkbox"
                                name="keep"
                                value={x.outlet_id}
                              />
                              {x.name}
                              {x.state === "draft" && " (belum aktif)"}
                            </label>
                          ))}
                        </fieldset>
                      )}
                      <Action type="submit" variant="outline">
                        {renew ? "Perpanjang" : "Pilih"} {o.name}
                      </Action>
                    </form>
                  )}
                </article>
              );
            })}
            <article>
              <h3>Enterprise</h3>
              <p>
                Untuk kebutuhan di atas Professional. Batas dan harganya
                ditetapkan lewat penawaran.
              </p>
            </article>
          </section>
        </>
      )}
    </Workspace>
  );
}
