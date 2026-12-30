"use client";
import { useEffect, useState, useRef, type FormEvent } from "react";
import Image from "next/image";
import { Action } from "../controls";
import {
  profile,
  sectors,
  zones,
  type Progress,
} from "../../../../packages/domain/organization";
import "./start.css";
const labels = ["Akun pemilik", "Profil usaha", "Pilih modul", "Latihan"];
const types = [
  ["store", "Ritel"],
  ["coffee", "F&B"],
  ["briefcase", "Jasa"],
];
const modules = [
  [
    "inventory",
    "package",
    "Stok barang",
    "Pantau jumlah barang dan pergerakannya.",
  ],
  ["customers", "users", "Pelanggan", "Kelola data dan riwayat pelanggan."],
  ["reports", "chart-column", "Laporan", "Tinjau ringkasan penjualan harian."],
];
const zoneNames = ["WIB · Jakarta", "WITA · Makassar", "WIT · Jayapura"];
const items = [
  ["Pulpen satuan", 3500],
  ["Pulpen satu kotak", 36000],
] as const;
const money = (v: number) => "Rp" + v.toLocaleString("id-ID");
const icon = (name: string) => (
  <i aria-hidden="true" className={"ic ic-" + name} />
);
type Session = {
  subject_id: string;
  csrf: string;
  onboarding: Progress | null;
};
type Mode = "register" | "verify" | "login";
const draftKey = (user: string) => "rv-org-1." + user;
export default function Start() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, load] = useState(true),
    [busy, lock] = useState(false),
    [disabled, disable] = useState(false);
  const [mode, change] = useState<Mode>("register");
  const [display, setDisplay] = useState("");
  const [staff, setStaff] = useState(false);
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  const [name, setName] = useState(""),
    [sector, setSector] = useState<string>("retail"),
    [timezone, setTimezone] = useState<string>(zones[0]);
  const [enabled, enable] = useState<string[]>(["inventory", "reports"]);
  const [quantities, setQuantities] = useState([0, 0]);
  const [error, fail] = useState(""),
    [notice, inform] = useState("");
  const guard = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const state = session?.onboarding;
  const current = !session
    ? 0
    : !state
      ? 1
      : state.step === "modules"
        ? 2
        : state.step === "practice"
          ? 3
          : 4;
  const total = items.reduce(
    (sum, item, i) => sum + quantities[i] * item[1],
    0,
  );
  function reset() {
    setSession(null);
    setPassword("");
    setEmail("");
    setDisplay("");
    setName("");
    setSector("retail");
    setTimezone(zones[0]);
    setQuantities([0, 0]);
    enable(["inventory", "reports"]);
    inform("");
    change("login");
  }
  async function reload() {
    const r = await fetch("/api/v1/session", { cache: "no-store" });
    if (r.status === 401) {
      setSession(null);
      return;
    }
    if (!r.ok) {
      reset();
      throw Error("Akses tidak tersedia. Silakan masuk kembali.");
    }
    const s = await r.json();
    if (!("onboarding" in s)) {
      disable(true);
      return;
    }
    const key = draftKey(s.subject_id);
    if (s.onboarding) sessionStorage.removeItem(key);
    else {
      const saved = sessionStorage.getItem(key);
      if (saved)
        try {
          const input = profile.parse(JSON.parse(saved).body);
          setName(input.name);
          setSector(input.profiles[0]);
          setTimezone(input.timezone);
        } catch {
          sessionStorage.removeItem(key);
        }
    }
    setSession({ ...s, csrf: r.headers.get("X-CSRF-Token") });
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setStaff(params.has("staff"));
    if (params.has("verified") || params.has("expired")) {
      change("login");
      if (params.has("verified"))
        inform("Email terverifikasi. Masuk untuk melanjutkan.");
      else fail("Tautan tidak berlaku. Minta tautan baru.");
      history.replaceState(null, "", "/start");
    }
    reload()
      .catch(() => fail("Sesi belum bisa diperiksa. Muat ulang halaman."))
      .finally(() => load(false));
  }, []);
  useEffect(() => {
    if (!loading) heading.current?.focus();
  }, [current, mode, loading]);
  useEffect(() => {
    if (!session) return;
    const timer = setInterval(async () => {
      if (guard.current || document.hidden) return;
      try {
        const r = await fetch("/api/v1/session", { cache: "no-store" });
        if (guard.current) return;
        if (!r.ok || (await r.json()).subject_id !== session.subject_id) {
          reset();
          fail("Akses berubah. Silakan masuk kembali.");
        }
      } catch {
        reset();
        fail("Koneksi terputus. Masuk kembali untuk melanjutkan.");
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [session]);
  function authMode(m: Mode) {
    setPassword("");
    fail("");
    inform("");
    change(m);
  }
  async function post(path: string, data: unknown, id?: string) {
    const response = await fetch("/api/" + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(session ? { "X-CSRF-Token": session.csrf } : {}),
        ...(id ? { "Idempotency-Key": id } : {}),
      },
      body: JSON.stringify(data),
      cache: "no-store",
    });
    if (response.status === 404) {
      disable(true);
      throw Error("Mode pengaturan lokal belum aktif.");
    }
    if (response.status === 409) {
      await reload();
      throw Error(
        "Data sebelumnya sudah tersimpan. Periksa kembali langkah yang terbuka.",
      );
    }
    if (session && [401, 403].includes(response.status)) {
      reset();
      throw Error("Sesi tidak berlaku. Silakan masuk kembali.");
    }
    if (!response.ok)
      throw Error(
        response.status === 429
          ? "Tunggu sebentar sebelum mencoba lagi."
          : path.includes("sign-in")
            ? "Periksa email, kata sandi, dan status verifikasi."
            : response.status === 422
              ? "Periksa kembali data yang diisi."
              : "Permintaan gagal. Silakan coba lagi.",
      );
  }
  async function run(task: () => Promise<void>) {
    if (guard.current) return;
    guard.current = true;
    lock(true);
    fail("");
    inform("");
    try {
      await task();
    } catch (e) {
      fail(
        e instanceof Error && !(e instanceof TypeError)
          ? e.message
          : "Koneksi terputus. Coba lagi atau muat ulang untuk memeriksa hasil.",
      );
    } finally {
      guard.current = false;
      lock(false);
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    void run(async () => {
      if (!session) {
        if (mode === "register") {
          await post("auth/sign-up/email", {
            name: display.trim() || "Pemilik",
            email: email.trim(),
            password,
          });
          authMode("verify");
        } else if (mode === "verify") {
          await post("auth/send-verification-email", { email: email.trim() });
          inform("Periksa kembali kotak masuk lokal.");
        } else {
          await post("auth/sign-in/email", { email: email.trim(), password });
          setPassword("");
          await reload();
        }
        return;
      }
      if (!state) {
        const input = profile.safeParse({
          name,
          profiles: [sector],
          timezone,
          locale: "id-ID",
        });
        if (!input.success)
          throw Error("Isi nama usaha dan pilih zona waktu yang sesuai.");
        const key = draftKey(session.subject_id),
          old = JSON.parse(sessionStorage.getItem(key) ?? "null");
        const id =
          old && JSON.stringify(old.body) === JSON.stringify(input.data)
            ? old.id
            : crypto.randomUUID();
        sessionStorage.setItem(key, JSON.stringify({ id, body: input.data }));
        await post("v1/tenants", input.data, id);
      } else if (state.step === "modules")
        await post("v1/session/onboarding", { step: "modules", enabled });
      else if (state.step === "practice" && total)
        await post("v1/session/onboarding", { step: "practice" });
      await reload();
    });
  }
  const title = [
    staff ? "Buat akun staf" : "Buat akun pemilik",
    "Periksa email",
    "Masuk ke akun",
  ][["register", "verify", "login"].indexOf(mode)];
  const descriptions = [
    "",
    "Outlet pertama akan dibuat otomatis bersama profil usaha.",
    "Kasir sudah disertakan. Pilih modul tambahan yang ingin kamu gunakan.",
    "Tambahkan barang contoh. Latihan ini tidak mengubah kas, stok, atau laporan.",
    "Profil dan pilihan modul sudah tersimpan. Transaksi nyata masih dinonaktifkan.",
  ];
  const actions = [
    mode === "register"
      ? "Daftar"
      : mode === "login"
        ? "Masuk"
        : "Kirim ulang email",
    "Buat usaha",
    "Lanjut ke latihan",
    "Selesaikan latihan",
  ];
  return (
    <main className="org">
      <header>
        <strong>
          <Image
            src="/rekavell/mark.png"
            alt=""
            width={30}
            height={30}
            unoptimized
          />
          Rekavell POS
        </strong>
        {session ? (
          <button
            type="button"
            className="btn"
            data-v="ghost"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await post("auth/sign-out", {});
                sessionStorage.removeItem(draftKey(session.subject_id));
                reset();
              })
            }
          >
            {icon("log-out")}Keluar
          </button>
        ) : (
          <span className="local">{icon("shield-check")}Lingkungan lokal</span>
        )}
      </header>
      <div className="org-frame">
        <aside>
          <p>Pengaturan awal</p>
          <ol>
            {labels.map((text, i) => (
              <li
                key={text}
                aria-current={i === current ? "step" : undefined}
                data-done={i < current}
              >
                <span>{i < current ? icon("check") : i + 1}</span>
                {text}
              </li>
            ))}
          </ol>
          <div className="org-note">
            {icon("lock")}
            <span>
              Mode latihan
              <br />
              <small>Pembayaran nyata nonaktif</small>
            </span>
          </div>
        </aside>
        <section aria-busy={busy || loading}>
          {loading ? (
            <p role="status">Memeriksa akun…</p>
          ) : disabled ? (
            <>
              <h1>Pengaturan lokal belum aktif</h1>
              <p>Jalankan layanan pendaftaran lokal terlebih dahulu.</p>
              <a href="/">Kembali ke halaman masuk</a>
            </>
          ) : (
            <>
              <div className="org-caption">
                {current === 4
                  ? "Pengaturan selesai"
                  : "Langkah " + (current + 1) + " dari 4"}
              </div>
              <h1 tabIndex={-1} ref={heading}>
                {
                  [
                    title,
                    "Profil usaha",
                    "Pilih modul",
                    "Coba transaksi",
                    "Latihan selesai",
                  ][current]
                }
              </h1>
              <p className="org-desc">
                {session
                  ? descriptions[current]
                  : mode === "verify"
                    ? "Buka tautan verifikasi untuk " +
                      email +
                      ". Tautan berlaku 15 menit."
                    : mode === "login"
                      ? "Gunakan email yang sudah diverifikasi."
                      : "Gunakan email untuk menyimpan progres pengaturan usaha."}
              </p>
              {notice && (
                <div role="status" className="org-message">
                  {notice}
                </div>
              )}
              {error && (
                <div role="alert" className="org-message">
                  {error}
                </div>
              )}
              {current === 1 && (
                <div className="org-alt">
                  <a href="/settings">Terima undangan staf</a>
                </div>
              )}
              <form onSubmit={submit}>
                <fieldset disabled={busy}>
                  {!session && mode !== "verify" && (
                    <>
                      {mode === "register" && (
                        <label className="fld">
                          Nama tampilan
                          <input
                            className="inp"
                            value={display}
                            maxLength={80}
                            required={staff}
                            pattern=".*\S.*"
                            onChange={(e) => setDisplay(e.target.value)}
                            autoComplete="name"
                            placeholder={staff ? "Nama staf" : "Pemilik"}
                          />
                        </label>
                      )}
                      <label className="fld">
                        Email
                        <input
                          type="email"
                          className="inp"
                          autoComplete="email"
                          placeholder="nama@contoh.id"
                          value={email}
                          required
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </label>
                      <label className="fld">
                        Kata sandi
                        <input
                          className="inp"
                          type="password"
                          value={password}
                          minLength={8}
                          maxLength={128}
                          autoComplete={
                            mode === "login"
                              ? "current-password"
                              : "new-password"
                          }
                          required
                          placeholder="Minimal 8 karakter"
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </label>
                    </>
                  )}
                  {!session && mode === "verify" && (
                    <a
                      className="org-mail"
                      href="http://127.0.0.1:8025"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {icon("mail")}Buka kotak masuk lokal
                    </a>
                  )}
                  {current === 1 && (
                    <>
                      <label className="fld">
                        Nama usaha
                        <input
                          required
                          className="inp"
                          autoComplete="organization"
                          maxLength={256}
                          placeholder="Contoh, Toko Kertas Pagi"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </label>
                      <div>
                        <span className="org-label" id="sector">
                          Bidang usaha
                        </span>
                        <div
                          className="org-sectors"
                          role="radiogroup"
                          aria-labelledby="sector"
                        >
                          {types.map(([symbol, text], i) => (
                            <label key={text}>
                              <input
                                type="radio"
                                name="sector"
                                checked={sector === sectors[i]}
                                onChange={() => setSector(sectors[i])}
                              />
                              {icon(symbol)}
                              {text}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="org-row">
                        <label className="fld">
                          Zona waktu
                          <select
                            className="inp"
                            value={timezone}
                            onChange={(e) => setTimezone(e.target.value)}
                          >
                            {zones.map((v, i) => (
                              <option key={v} value={v}>
                                {zoneNames[i]}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="fld">
                          Mata uang
                          <input
                            readOnly
                            className="inp"
                            value="IDR · Rupiah"
                          />
                        </label>
                      </div>
                    </>
                  )}
                  {current === 2 && (
                    <div className="org-options">
                      {modules.map(([v, symbol, label, description]) => (
                        <label key={v}>
                          {icon(symbol)}
                          <span>
                            {label}
                            <small>{description}</small>
                          </span>
                          <input
                            type="checkbox"
                            checked={enabled.includes(v)}
                            onChange={(e) =>
                              enable(
                                e.target.checked
                                  ? [...enabled, v]
                                  : enabled.filter((x) => x !== v),
                              )
                            }
                          />
                        </label>
                      ))}
                    </div>
                  )}
                  {current === 3 && (
                    <div className="org-practice">
                      {items.map(([label, price], i) => (
                        <div key={label}>
                          <span>
                            {label}
                            <small>{money(price)}</small>
                          </span>
                          <button
                            type="button"
                            className="btn"
                            data-v="outline"
                            aria-label={"Kurangi " + label}
                            disabled={quantities[i] === 0}
                            onClick={() =>
                              setQuantities((q) =>
                                q.map((v, n) => (n === i ? v - 1 : v)),
                              )
                            }
                          >
                            −
                          </button>
                          {quantities[i]}
                          <button
                            type="button"
                            className="btn"
                            data-v="outline"
                            aria-label={"Tambah " + label}
                            disabled={quantities[i] >= 99}
                            onClick={() =>
                              setQuantities((q) =>
                                q.map((v, n) => (n === i ? v + 1 : v)),
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                      ))}
                      <strong aria-live="polite">
                        Total latihan <span>{money(total)}</span>
                      </strong>
                    </div>
                  )}
                  {current === 4 && state && (
                    <>
                      <div className="org-summary">
                        {icon("store")}
                        <div>
                          {state.name}
                          <small>Outlet Utama · {state.timezone}</small>
                          <small>
                            {[
                              "Kasir",
                              ...modules
                                .filter(([k]) => state.enabled.includes(k))
                                .map((m) => m[2]),
                            ].join(", ")}
                          </small>
                        </div>
                      </div>
                      <Action asChild>
                        <a href="/">Buka akses usaha {icon("arrow-right")}</a>
                      </Action>
                    </>
                  )}
                  {current < 4 && (
                    <Action
                      type="submit"
                      disabled={busy || (current === 3 && !total)}
                    >
                      {busy ? "Memproses…" : actions[current]}
                      {icon("arrow-right")}
                    </Action>
                  )}
                </fieldset>
              </form>
              {!session && (
                <div className="org-alt">
                  {mode === "register" ? "Sudah punya akun? " : ""}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      authMode(mode === "login" ? "register" : "login")
                    }
                  >
                    {mode === "login"
                      ? "Buat akun baru"
                      : mode === "verify"
                        ? "Sudah verifikasi, masuk"
                        : "Masuk"}
                  </button>
                  {mode === "login" && (
                    <button
                      type="button"
                      disabled={!email || busy}
                      onClick={() => authMode("verify")}
                    >
                      Verifikasi ulang
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
