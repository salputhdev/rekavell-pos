"use client";
// Session, polling, locking and form submission shared by the settings screens.
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Action } from "./controls";
export type Session = {
  subject_id: string;
  membership_id?: string;
  outlet_id?: string;
  authz_version?: string;
  permissions: string[];
  pin?: boolean;
  operator?: boolean;
  mfa_enabled?: boolean;
  choices: { label: string; membership_id: string; outlet_id: string }[];
  csrf: string;
};
export type Failure = {
  text: string;
  counts?: Record<string, number>;
  again?: () => void;
};
export type Read = (path: string) => Promise<Record<string, unknown>>;
const common: Record<string, string> = {
  VERSION_STALE: "Data sudah berubah. Periksa kembali lalu ulangi.",
  ALREADY_MEMBER: "Akun sudah menjadi anggota usaha ini.",
  MFA_REQUIRED: "Verifikasi berakhir. Verifikasi lagi di Tim dan akses.",
  SCOPE_DENIED: "Akses berubah. Pilih ulang usaha dan outlet.",
  PLAN_READONLY:
    "Masa bayar sudah berakhir. Bayar tagihan di halaman Paket untuk membuka tindakan ini.",
  PASSWORD_REQUIRED:
    "Anda masuk dengan PIN. Keluar, lalu masuk dengan email dan kata sandi untuk tindakan ini.",
  INVALID_INPUT: "Periksa kembali isian formulir.",
};
export const badge = (s: Session) =>
  [s.subject_id, s.membership_id, s.outlet_id, s.authz_version, s.csrf].join(
    "|",
  );
export function useWorkspace<T>(
  load: (s: Session, read: Read) => Promise<T | undefined>,
  messages: Record<string, string>,
) {
  const [s, set] = useState<Session | null>(),
    [data, show] = useState<T>(),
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
      const page = await load(next, async (path) => {
        const r = await fetch("/api/v1" + path, { cache: "no-store" });
        if (!r.ok) throw Error();
        const body = await r.json();
        // Another tab may switch business between these requests.
        if (
          body.membership_id !== next.membership_id ||
          body.outlet_id !== next.outlet_id
        )
          throw Error();
        return body;
      });
      if (n !== turn.current) return;
      if (!keep && identity.current && identity.current !== badge(next)) {
        fail(undefined);
        notify("");
      }
      identity.current = badge(next);
      set(next);
      show(page);
      cut(false);
    } catch {
      // Hide, not clear: unsent input returns when the connection does.
      if (n === turn.current) cut(true);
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
    done?: (result: unknown) => unknown,
    refused?: (code: string) => void,
  ) {
    return async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!s || guard.current) return;
      const form = e.currentTarget,
        fields = new FormData(form);
      let content: unknown;
      guard.current = true;
      try {
        content = await make(fields);
      } catch (e) {
        fail({ text: (e as Error).message });
      }
      if (!content) {
        guard.current = false;
        return;
      }
      await send(
        s.csrf,
        typeof path === "string" ? path : path(fields),
        JSON.stringify(content),
        async (r) => {
          form.reset();
          notify(message);
          await done?.(r);
        },
        refused,
      );
    };
  }
  async function send(
    csrf: string,
    target: string,
    body: string,
    saved: (result: unknown) => Promise<void>,
    refused?: (code: string) => void,
  ) {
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
          "X-CSRF-Token": csrf,
          "Idempotency-Key": retry.current.key,
        },
        body,
      });
      const r = await res.json();
      if (res.status < 500) retry.current = { request: "", key: "" };
      if (res.ok) await saved(r);
      else {
        refused?.(r.code);
        fail({
          text:
            messages[r.code] ??
            common[r.code] ??
            "Tindakan belum berhasil. Periksa sesi dan coba lagi.",
          counts: r.details?.counts,
        });
      }
    } catch {
      // The form may be gone once the server has saved it. Offer the same request.
      fail({
        text: "Respons terputus. Kirim lagi isian yang sama, hasilnya tidak akan tercatat dua kali.",
        again: () => {
          if (!guard.current) void send(csrf, target, body, saved, refused);
        },
      });
    } finally {
      await refresh(true);
      guard.current = false;
      lock(false);
    }
  }
  const choice = s?.choices.find(
    (x) => x.membership_id === s.membership_id && x.outlet_id === s.outlet_id,
  );
  return {
    s,
    data,
    error,
    status,
    busy,
    offline,
    notice,
    choice,
    owner: !!s?.permissions.includes("organization.setup"),
    refresh,
    action,
  };
}
const pages = [
  ["/settings", "Tim"],
  ["/outlets", "Outlet"],
  ["/settings/terminal", "Terminal"],
  ["/audit", "Riwayat"],
  ["/billing", "Paket"],
  ["/support", "Bantuan"],
  ["/", "Akses usaha"],
] as const;
export function Workspace({
  page,
  title,
  intro,
  denied,
  space,
  extra,
  area = "Pengaturan",
  links = pages,
  gate,
  children,
}: {
  page: string;
  title: string;
  intro: string;
  denied: string;
  space: Omit<ReturnType<typeof useWorkspace>, "data"> & { data: unknown };
  extra?: ReactNode;
  area?: string;
  links?: readonly (readonly [string, string])[];
  // Shown instead of the usual advice while there is no data.
  gate?: ReactNode;
  children: ReactNode;
}) {
  const { s, data, error, status, offline, notice, choice, owner } = space;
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
          <nav aria-label={area}>
            {links
              .filter(([href]) => href !== page)
              .map(([href, label]) => (
                <a key={href} href={href}>
                  {label}
                </a>
              ))}
          </nav>
        </div>
      </header>
      <div className="iam-wrap">
        <p className="eyebrow">{area}</p>
        <h1>{title}</h1>
        <p>{(!offline && choice?.label) || intro}</p>
        {offline && (
          <div className="iam-lock">
            <p className="iam-alert" role="alert">
              Sesi belum dapat diperiksa. Isian tetap tersimpan dan tampil lagi
              setelah koneksi pulih.
            </p>
            <Action onClick={() => space.refresh()}>Periksa kembali</Action>
          </div>
        )}
        {!offline && (error || status) && (
          <div ref={notice} tabIndex={-1}>
            {error && (
              <div className="iam-alert" role="alert">
                <p>{error.text}</p>
                {extra}
                {error.again && (
                  <Action variant="outline" onClick={error.again}>
                    Kirim ulang
                  </Action>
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
          ) : !data && gate ? (
            gate
          ) : !data ? (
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
                    ? denied
                    : "Pilih usaha dan outlet yang masih aktif untuk melanjutkan."}
              </p>
              <a href={owner ? "/settings" : "/"}>
                {owner ? "Verifikasi sekarang" : "Pilih usaha dan outlet"}
              </a>
            </section>
          ) : (
            <fieldset className="iam-grid" disabled={space.busy} key={badge(s)}>
              {children}
            </fieldset>
          )}
        </div>
      </div>
    </main>
  );
}
