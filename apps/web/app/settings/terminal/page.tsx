"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { easyPin } from "../../../../../packages/domain/pin";
import {
  holdLabels,
  readCode,
  stepLabels,
} from "../../../../../packages/domain/terminal";
import { Action } from "../../controls";
import { Workspace, useWorkspace } from "../../workspace";
import { deviceKey, keep, kept } from "./store";
import { useWriter } from "./writer";
import "../team.css";
import "../../outlets/outlet.css";
import "../../billing/billing.css";
import "./terminal.css";
type Here = {
  pin: "none" | "set" | "locked";
  label: string;
  state: "blocked" | "setup" | "active";
  elsewhere: boolean;
  printed: boolean;
  synced: boolean;
  writer: string | null;
  revision: string;
  snapshot: {
    device_id: string;
    epoch: string;
    register: { id: string; name: string };
    drawer: { id: string; name: string };
    outlet: { id: string; name: string };
  };
};
type Register = {
  register_id: string;
  name: string;
  version: string;
  held?: Record<string, number>;
  device: {
    device_id: string;
    label: string;
    version: string;
    paired_at: string;
    blocked_at: string | null;
    drawer_id: string;
    drawer_name: string;
    active: boolean;
  } | null;
};
type Drawer = { drawer_id: string; name: string };
type Book = {
  here: Here | null;
  items?: Register[];
  drawers?: Drawer[];
  quota?: { used: number; limit: number | null };
};
type Code = { register: string; token: string; expires_at: string };
type Space = ReturnType<typeof useWorkspace<Book>>;
const easy =
  "PIN terlalu mudah ditebak. Jangan pakai angka berurutan atau angka yang sama semua.";
const messages: Record<string, string> = {
  REGISTER_LIMIT:
    "Batas terminal di paket ini tercapai. Arsipkan terminal yang tidak dipakai atau tingkatkan paket.",
  REGISTER_NAME_USED: "Nama terminal sudah pernah dipakai di outlet ini.",
  DRAWER_NAME_USED: "Nama laci sudah pernah dipakai di outlet ini.",
  REGISTER_PAIRED:
    "Terminal ini masih terpasang di perangkat lain. Cabut dulu perangkat itu.",
  DRAWER_PAIRED: "Laci ini sedang dipakai terminal lain.",
  PAIR_TOKEN_INVALID:
    "Kode tidak berlaku. Kode hanya bisa dipakai sekali dalam lima menit, untuk terminal dan laci yang dipilih saat kode dibuat.",
  DEVICE_QUARANTINED:
    "Perangkat lama masih ditahan. Selesaikan dulu, jatah stoknya tidak dipindahkan:",
  DEVICE_BLOCKED:
    "Perangkat ini pernah dicabut. Kirim sekali lagi untuk mendaftarkannya sebagai perangkat baru.",
  DEVICE_REQUIRED: "Perangkat ini belum terpasang di terminal mana pun.",
  DEVICE_ELSEWHERE: "Perangkat ini terpasang di outlet lain.",
  ALREADY_BLOCKED: "Perangkat ini sudah dicabut.",
  ALREADY_ACTIVE: "Terminal ini sudah aktif.",
  SNAPSHOT_STALE: "Data terminal baru saja berubah. Ulangi sinkron awal.",
  TERMINAL_NOT_READY: "Selesaikan langkah berikut sebelum mengaktifkan:",
  PASSWORD_INVALID: "Kata sandi salah. PIN belum disimpan.",
  PASSWORD_LIMIT: "Terlalu banyak percobaan. Coba lagi dalam lima menit.",
  PIN_EASY: easy,
};
const labels: Record<string, string> = { ...holdLabels, ...stepLabels };
const groups = (code: string) => code.match(/.{1,4}/g)!.join("-");
const clock = (value: string) =>
  new Date(value).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
function Reasons({ counts }: { counts: Record<string, number> }) {
  return (
    <ul className="outlet-blockers">
      {Object.entries(counts).map(([kind, count]) => (
        <li key={kind}>
          {kind in holdLabels ? `${count} ${labels[kind]}` : labels[kind]}
        </li>
      ))}
    </ul>
  );
}
function CashierPin({ here, action }: { here: Here; action: Space["action"] }) {
  const { register } = here.snapshot;
  const digits = {
    className: "inp",
    type: "password",
    inputMode: "numeric",
    autoComplete: "off",
    pattern: "[0-9]{6}",
    maxLength: 6,
    title: "6 digit angka",
    required: true,
  } as const;
  return (
    <section aria-label="PIN kasir">
      <div className="outlet-name">
        <h2>PIN kasir</h2>
        <span className="outlet-state">
          {{ none: "Belum dibuat", set: "Aktif", locked: "Terkunci" }[here.pin]}
        </span>
      </div>
      <p>
        {here.pin === "locked"
          ? "PIN dimatikan setelah sepuluh kali salah. Buat PIN baru untuk memakainya lagi."
          : `Masuk ke ${register.name} cukup dengan 6 angka. PIN hanya berlaku untuk Anda di perangkat ini.`}
      </p>
      <form
        onSubmit={action(
          "/iam/pin",
          (f) => {
            const pin = String(f.get("pin"));
            if (pin !== f.get("again")) throw Error("Kedua PIN belum sama.");
            if (easyPin(pin)) throw Error(easy);
            return { pin, password: String(f.get("password")) };
          },
          `PIN tersimpan. Setelah keluar, masuk lagi di ${register.name} dengan PIN ini.`,
        )}
      >
        <label className="fld">
          PIN baru, 6 angka
          <input {...digits} name="pin" />
        </label>
        <label className="fld">
          Ulangi PIN
          <input {...digits} name="again" />
        </label>
        <label className="fld">
          Kata sandi akun Anda
          <input
            className="inp"
            type="password"
            name="password"
            autoComplete="current-password"
            maxLength={128}
            required
          />
        </label>
        <Action type="submit">
          {here.pin === "none" ? "Simpan PIN" : "Ganti PIN"}
        </Action>
      </form>
    </section>
  );
}
function PrinterTest({
  here,
  action,
}: {
  here: Here;
  action: Space["action"];
}) {
  const [width, resize] = useState(80),
    [at, stamp] = useState<Date>();
  const { register, drawer, outlet } = here.snapshot;
  // Fits 72 and 48 mm, the usual printable widths, at 9 pt.
  const columns = width === 80 ? 36 : 24;
  const ticket = [
    "UJI CETAK REKAVELL POS",
    outlet.name,
    `Terminal: ${register.name}`,
    `Laci: ${drawer.name}`,
    at?.toLocaleString("id-ID") ?? "",
    "-".repeat(columns),
    "Nama barang yang sangat panjang untuk memeriksa pemotongan baris",
    "1 x Rp12.500".padEnd(columns - 8) + "Rp12.500",
    "0123456789 ABCDEFGHIJKLM",
    "-".repeat(columns),
    "BUKAN BUKTI PEMBAYARAN",
  ].join("\n");
  // Print after the ticket with its time is on the page.
  useEffect(() => {
    if (at) window.print();
  }, [at]);
  return (
    <div className="terminal-test">
      <label className="fld">
        Lebar kertas
        <select
          className="inp"
          value={width}
          onChange={(e) => resize(Number(e.target.value))}
        >
          <option value={80}>80 mm</option>
          <option value={58}>58 mm</option>
        </select>
      </label>
      <Action variant="outline" onClick={() => stamp(new Date())}>
        Cetak halaman uji
      </Action>
      {at && (
        <>
          <div className="terminal-ticket">{ticket}</div>
          {createPortal(
            <div className="terminal-print" aria-hidden="true">
              <style>{`@page{size:${width}mm 100mm;margin:0}`}</style>
              {ticket}
            </div>,
            document.body,
          )}
          <form
            onSubmit={action(
              "/iam/terminal/printer",
              () => ({ width, printed: true, drawer: true }),
              "Uji printer dan laci dicatat.",
            )}
          >
            <label className="terminal-check">
              <input type="checkbox" required /> Kertas keluar dan semua baris
              terbaca
            </label>
            <label className="terminal-check">
              <input type="checkbox" required /> Laci di meja ini adalah{" "}
              {drawer.name} dan bisa dibuka
            </label>
            <Action type="submit">Catat hasil uji</Action>
          </form>
        </>
      )}
    </div>
  );
}
function ThisDevice({
  here,
  manager,
  action,
  writer,
  me,
  asked,
}: {
  here: Here | null;
  manager: boolean;
  action: Space["action"];
  writer: () => Promise<void>;
  me: string;
  asked: boolean;
}) {
  const [local, read] = useState<string | null>();
  const register = here?.snapshot.register.id;
  useEffect(() => {
    let live = true;
    if (register)
      kept(register).then(
        (r) => live && read(r),
        () => live && read(null),
      );
    return () => {
      live = false;
    };
  }, [register, here?.synced, here?.revision]);
  if (!here)
    return (
      <section>
        <h2>Perangkat ini</h2>
        <p>
          Belum terpasang.{" "}
          {manager
            ? "Pilih terminal, buat kode, lalu pasangkan dari perangkat kasir."
            : "Minta kepala toko memasangkan perangkat ini ke terminal."}
        </p>
      </section>
    );
  const { snapshot } = here;
  if (here.state === "blocked")
    return (
      <section>
        <h2>Perangkat ini dicabut</h2>
        <p>
          Perangkat tidak bisa lagi dipakai sebagai {snapshot.register.name}.
          Jangan hapus data browser sampai kepala toko mencocokkan transaksinya.
        </p>
      </section>
    );
  const sync = (
    <form
      onSubmit={action(
        "/iam/terminal/sync",
        async () => {
          const revision = await keep(
            snapshot.register.id,
            here.revision,
            snapshot,
          ).catch(() => null);
          if (!revision)
            throw Error(
              "Browser tidak dapat menyimpan data. Periksa ruang penyimpanan dan jangan pakai mode privat.",
            );
          return { revision };
        },
        "Data awal tersimpan di perangkat ini.",
        () => read(here.revision),
      )}
    >
      <Action type="submit">Mulai sinkron awal</Action>
    </form>
  );
  const stored = here.synced && local === here.revision;
  return (
    <section aria-label="Perangkat ini">
      <div className="outlet-name">
        <h2>Perangkat ini</h2>
        <span className="outlet-state">
          {here.state === "active" ? "Aktif" : "Belum aktif"}
        </span>
      </div>
      <dl className="plan-facts">
        <dt>Terminal</dt>
        <dd>{snapshot.register.name}</dd>
        <dt>Laci</dt>
        <dd>{snapshot.drawer.name}</dd>
        <dt>Perangkat</dt>
        <dd>
          {here.label} · {snapshot.device_id.slice(0, 8)}
        </dd>
        <dt>Pemasangan</dt>
        <dd>Ke-{snapshot.epoch}</dd>
      </dl>
      {here.elsewhere ? (
        <p>
          Terpasang di {snapshot.outlet.name}. Pilih outlet itu di Akses usaha
          untuk memakainya.
        </p>
      ) : here.state === "active" ? (
        <>
          {here.writer === me ? (
            <p role="status">
              Tab ini memegang terminal. Tab lain tidak bisa mencatat transaksi.
            </p>
          ) : !asked ? (
            <p role="status">Memeriksa tab lain…</p>
          ) : (
            <>
              <p className="plan-warning" role="status">
                Terminal ini dipakai di tab atau jendela lain. Transaksi dari
                tab ini ditolak.
              </p>
              <Action onClick={writer}>Pakai di tab ini</Action>
            </>
          )}
          {manager && local !== undefined && !stored && (
            <>
              <p>Data awal di perangkat ini hilang atau sudah berubah.</p>
              {sync}
            </>
          )}
          {manager && (
            <details>
              <summary>Uji ulang printer</summary>
              <PrinterTest here={here} action={action} />
            </details>
          )}
        </>
      ) : !manager ? (
        <p>Kepala toko perlu menyelesaikan penyiapan terminal ini.</p>
      ) : (
        <ol className="outlet-steps">
          <li>
            <strong>Pasangkan</strong>
            <p>Selesai. Identitas perangkat terpisah dari akun petugas.</p>
          </li>
          <li>
            <strong>Uji alat</strong>
            {here.printed ? (
              <p>Selesai. Printer dan laci sudah diperiksa.</p>
            ) : (
              <PrinterTest here={here} action={action} />
            )}
          </li>
          <li>
            <strong>Sinkron awal</strong>
            {stored ? (
              <p>Selesai. Data awal tersimpan di perangkat.</p>
            ) : (
              <>
                <p>Simpan data outlet, terminal dan laci di perangkat ini.</p>
                {sync}
              </>
            )}
          </li>
          <li>
            <strong>Aktifkan</strong>
            <form
              onSubmit={action(
                "/iam/terminal/activate",
                () => ({}),
                `${snapshot.register.name} aktif.`,
              )}
            >
              <Action type="submit" disabled={!here.printed || !stored}>
                Aktifkan terminal
              </Action>
            </form>
          </li>
        </ol>
      )}
    </section>
  );
}
function Card({
  r,
  here,
  drawers,
  spot,
  code,
  issued,
  action,
}: {
  r: Register;
  here: Here | null;
  drawers: Drawer[];
  spot: number;
  code?: Code;
  issued: (code?: Code) => void;
  action: Space["action"];
}) {
  const [picked, pick] = useState("");
  // Registers and their drawers are made in pairs, so suggest the matching one.
  const drawer = drawers.some((d) => d.drawer_id === picked)
    ? picked
    : ((drawers[spot] ?? drawers[0])?.drawer_id ?? "");
  const d = r.device,
    held = Object.keys(r.held ?? {}).length > 0,
    open = !d || (d.blocked_at && !held);
  const moving = here && here.state !== "blocked";
  return (
    <article aria-label={r.name}>
      <div className="outlet-name">
        <h3>{r.name}</h3>
        <span className="outlet-state">
          {held
            ? "Karantina"
            : open
              ? "Belum terpasang"
              : d.active
                ? "Aktif"
                : "Perlu disiapkan"}
        </span>
      </div>
      {d && !open && (
        <p>
          {d.label} · {d.device_id.slice(0, 8)} · {d.drawer_name}
          {here?.snapshot.device_id === d.device_id && " · perangkat ini"}
        </p>
      )}
      {d && held && (
        <>
          <p>
            Perangkat dicabut pukul {clock(d.blocked_at!)}. Terminal ditahan
            karena:
          </p>
          <Reasons counts={r.held!} />
          <p>
            Jatah stok dan urutan transaksinya belum dilepas. Untuk tetap
            berjualan, tambah terminal dengan laci lain.
          </p>
        </>
      )}
      {open && drawers.length === 0 && (
        <p>Semua laci sedang dipakai terminal lain.</p>
      )}
      {open && drawers.length > 0 && (
        <>
          <label className="fld">
            Laci
            <select
              className="inp"
              value={drawer}
              onChange={(e) => {
                pick(e.target.value);
                issued();
              }}
            >
              {drawers.map((x) => (
                <option key={x.drawer_id} value={x.drawer_id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <form
            onSubmit={action(
              `/registers/${r.register_id}/pair-tokens`,
              () => ({ drawer_id: drawer }),
              "Kode dibuat. Kode sebelumnya tidak berlaku lagi.",
              (result) =>
                issued({
                  register: r.register_id,
                  ...(result as { token: string; expires_at: string }),
                }),
            )}
          >
            <Action type="submit" variant="outline">
              Buat kode pemasangan
            </Action>
          </form>
          {code && (
            <>
              <code className="terminal-code">{groups(code.token)}</code>
              <p>
                Berlaku sekali sampai pukul {clock(code.expires_at)}. Di
                perangkat kasir, buka halaman ini dan pilih laci yang sama.
              </p>
            </>
          )}
          <details open={!!code}>
            <summary>Pasangkan perangkat ini</summary>
            <form
              onSubmit={action(
                `/registers/${r.register_id}/pair`,
                (f) =>
                  (!moving ||
                    window.confirm(
                      `Pindahkan perangkat ini dari ${here.snapshot.register.name} ke ${r.name}?`,
                    )) && {
                    token: readCode(String(f.get("token"))),
                    drawer_id: drawer,
                    device_key_id: deviceKey(here?.state === "blocked"),
                  },
                `Perangkat ini terpasang di ${r.name}. Lanjutkan dengan uji alat.`,
                () => issued(),
                (failure) => {
                  if (failure === "DEVICE_BLOCKED") deviceKey(true);
                },
              )}
            >
              <label className="fld">
                Kode pemasangan
                <input
                  key={code?.token}
                  className="inp"
                  name="token"
                  required
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  minLength={32}
                  maxLength={64}
                  defaultValue={code ? groups(code.token) : ""}
                />
              </label>
              <Action type="submit">Pasangkan</Action>
            </form>
          </details>
          <details>
            <summary>Arsipkan terminal</summary>
            <form
              onSubmit={action(
                `/iam/registers/${r.register_id}/archive`,
                (f) =>
                  window.confirm(
                    `Arsipkan ${r.name}? Catatan lamanya tetap tersimpan.`,
                  ) && {
                    expected_version: r.version,
                    reason: String(f.get("reason")).trim(),
                  },
                `${r.name} diarsipkan.`,
              )}
            >
              <label className="fld">
                Alasan arsip
                <input
                  className="inp"
                  name="reason"
                  required
                  maxLength={256}
                  pattern=".*\S.*"
                />
              </label>
              <Action type="submit" variant="outline">
                Arsipkan
              </Action>
            </form>
          </details>
        </>
      )}
      {d && !d.blocked_at && (
        <details>
          <summary>Cabut terminal</summary>
          <form
            onSubmit={action(
              `/devices/${d.device_id}/block`,
              (f) =>
                window.confirm(
                  `Cabut perangkat dari ${r.name}? Petugas yang masuk di perangkat itu ikut dikeluarkan.`,
                ) && {
                  expected_version: d.version,
                  reason: String(f.get("reason")).trim(),
                },
              `Perangkat dicabut dari ${r.name}.`,
            )}
          >
            <p>
              Untuk perangkat hilang, rusak atau diganti. Transaksi yang belum
              terkirim tetap ditahan untuk dicocokkan.
            </p>
            <label className="fld">
              Alasan cabut
              <input
                className="inp"
                name="reason"
                required
                maxLength={256}
                pattern=".*\S.*"
                placeholder="Misalnya, tablet hilang"
              />
            </label>
            <Action type="submit" variant="outline">
              Cabut perangkat
            </Action>
          </form>
        </details>
      )}
    </article>
  );
}
export default function Terminals() {
  const space = useWorkspace<Book>(async (session, read) => {
    if (
      !["register.manage", "checkout.use"].some((p) =>
        session.permissions.includes(p),
      )
    )
      return;
    return (await read("/iam/registers")) as Book;
  }, messages);
  const { s, data: book, error, action, refresh } = space;
  const [code, issued] = useState<Code>();
  const here = book?.here ?? null;
  const ready = here?.state === "active" && !here.elsewhere;
  const { me, asked, take } = useWriter(
    s,
    ready ? here.snapshot.register.id : undefined,
    refresh,
  );
  const free = book?.items?.filter((r) => !r.device) ?? [];
  const live =
    code && new Date(code.expires_at) > new Date() ? code : undefined;
  return (
    <Workspace
      page="/settings/terminal"
      title="Terminal kasir"
      intro="Pasangkan perangkat, uji alatnya, lalu aktifkan untuk kasir."
      denied="Halaman ini untuk kepala toko dan kasir outlet."
      space={space}
      extra={error?.counts && <Reasons counts={error.counts} />}
    >
      {s && book && (
        <>
          <div className="iam-column">
            <ThisDevice
              key={here?.snapshot.device_id ?? "none"}
              here={here}
              manager={!!book.items}
              action={action}
              writer={take}
              me={me.current}
              asked={asked}
            />
            {ready && !s.pin && s.permissions.includes("checkout.use") && (
              <CashierPin here={here} action={action} />
            )}
            {book.items && book.quota && (
              <section>
                <h2>Tambah terminal</h2>
                <p>
                  {book.quota.limit === null
                    ? `${book.quota.used} terminal terpakai di usaha ini.`
                    : `${book.quota.used} dari ${book.quota.limit} terminal terpakai di usaha ini.`}{" "}
                  Setiap terminal memakai laci sendiri.
                </p>
                <form
                  onSubmit={action(
                    "/registers",
                    (f) => ({
                      outlet_id: s.outlet_id,
                      name: String(f.get("name")).trim(),
                      drawer_name: String(f.get("drawer")).trim(),
                    }),
                    "Terminal dan laci dibuat. Lanjutkan dengan memasangkan perangkat.",
                  )}
                >
                  <label className="fld">
                    Nama terminal
                    <input
                      className="inp"
                      name="name"
                      required
                      maxLength={256}
                      pattern=".*\S.*"
                      placeholder="Misalnya, Kasir 1"
                    />
                  </label>
                  <label className="fld">
                    Nama laci
                    <input
                      className="inp"
                      name="drawer"
                      required
                      maxLength={256}
                      pattern=".*\S.*"
                      placeholder="Misalnya, Laci 1"
                    />
                  </label>
                  <Action type="submit">Tambah terminal</Action>
                </form>
              </section>
            )}
          </div>
          {book.items && (
            <section>
              <h2>
                Terminal <span>{book.items.length}</span>
              </h2>
              {book.items.length === 0 && (
                <p>Belum ada terminal di outlet ini.</p>
              )}
              {book.items.map((r) => (
                <Card
                  key={r.register_id}
                  r={r}
                  here={here}
                  drawers={book.drawers ?? []}
                  spot={free.indexOf(r)}
                  code={live?.register === r.register_id ? live : undefined}
                  issued={issued}
                  action={action}
                />
              ))}
            </section>
          )}
        </>
      )}
    </Workspace>
  );
}
