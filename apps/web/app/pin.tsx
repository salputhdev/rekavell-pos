"use client";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { Action } from "./controls";
type Person = { membership_id: string; name: string };
type Place = {
  device_id: string;
  outlet: string;
  register: string;
  people: Person[];
};
const messages: Record<string, string> = {
  PIN_INVALID: "PIN salah. Coba lagi.",
  PIN_WAIT: "Sudah lima kali salah. Coba lagi dalam lima menit.",
  PIN_LOCKED:
    "PIN ini dimatikan setelah sepuluh kali salah. Masuk dengan email, lalu buat PIN baru di Terminal kasir.",
  DEVICE_REQUIRED: "Perangkat ini tidak lagi terpasang. Masuk dengan email.",
  DEVICE_BLOCKED: "Perangkat ini sudah dicabut. Masuk dengan email.",
};
// On a paired terminal: pick a name, type six digits. Everywhere else, and
// whenever someone asks for it, the e-mail form passed as children.
export function PinDoor({
  entered,
  children,
}: {
  entered: () => Promise<unknown>;
  children: ReactNode;
}) {
  const [email, prefer] = useState(false),
    [chosen, choose] = useState<{ place: Place; person: Person }>(),
    [pin, type] = useState(""),
    [message, notify] = useState(""),
    [busy, lock] = useState(false);
  const guard = useRef(false),
    input = useRef<HTMLInputElement>(null);
  const q = useQuery({
    queryKey: ["pin"],
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const r = await fetch("/api/v1/iam/pin", { cache: "no-store", signal });
      return r.ok ? ((await r.json()).places as Place[]) : [];
    },
  });
  // A disabled field drops focus, so give it back after every answer.
  useEffect(() => {
    if (chosen && !busy) input.current?.focus();
  }, [chosen, busy]);
  async function open(value: string) {
    if (!chosen || guard.current) return;
    guard.current = true;
    lock(true);
    notify("");
    try {
      const r = await fetch("/api/v1/iam/pin/open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          device_id: chosen.place.device_id,
          membership_id: chosen.person.membership_id,
          pin: value,
        }),
      });
      if (r.ok) await entered();
      else
        notify(
          messages[(await r.json()).code] ??
            "Layanan belum dapat dihubungi. Coba lagi.",
        );
    } catch {
      notify("Koneksi terputus. Coba lagi.");
    } finally {
      type("");
      guard.current = false;
      lock(false);
    }
  }
  if (q.isPending) return <p role="status">Memeriksa perangkat…</p>;
  const places = q.data ?? [];
  if (email || !places.length)
    return (
      <>
        {children}
        {places.length > 0 && (
          <Action variant="outline" onClick={() => prefer(false)}>
            Masuk dengan PIN
          </Action>
        )}
      </>
    );
  return (
    <>
      <h1>{chosen ? chosen.person.name : "Siapa yang bertugas?"}</h1>
      {chosen ? (
        <form
          className="col"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (pin.length === 6) void open(pin);
          }}
        >
          <p>
            {chosen.place.register} · {chosen.place.outlet}
          </p>
          <div className="fld">
            <label htmlFor="pin">PIN, 6 angka</label>
            <input
              ref={input}
              id="pin"
              className="inp"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={pin}
              disabled={busy}
              aria-describedby={message ? "pin-error" : undefined}
              aria-invalid={!!message}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, "");
                type(value);
                if (value.length === 6) void open(value);
              }}
            />
          </div>
          {message && (
            <div className="alr" data-t="danger" role="alert" id="pin-error">
              {message}
            </div>
          )}
          <Action type="submit" disabled={busy || pin.length < 6}>
            {busy ? "Memeriksa PIN…" : "Masuk"}
          </Action>
          <Action
            variant="outline"
            disabled={busy}
            onClick={() => {
              choose(undefined);
              type("");
              notify("");
            }}
          >
            Pilih nama lain
          </Action>
        </form>
      ) : (
        places.map((place) => (
          <section
            key={place.device_id}
            className="col"
            aria-label={place.register}
          >
            <p>
              {place.register} · {place.outlet}
            </p>
            {place.people.map((person) => (
              <Action
                key={person.membership_id}
                variant="outline"
                onClick={() => choose({ place, person })}
              >
                {person.name}
              </Action>
            ))}
          </section>
        ))
      )}
      <button
        type="button"
        className="btn"
        data-v="ghost"
        disabled={busy}
        onClick={() => {
          prefer(true);
          choose(undefined);
          type("");
          notify("");
        }}
      >
        Masuk dengan email
      </button>
    </>
  );
}
