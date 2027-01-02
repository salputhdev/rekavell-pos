"use client";
// One tab works on a terminal. The browser lock tells live tabs apart, the
// server decides: every later write must carry this tab's ID.
import { useEffect, useRef, useState } from "react";
import type { Session } from "../../workspace";
export function useWriter(
  s: Session | null | undefined,
  register: string | undefined,
  refresh: (keep?: boolean) => Promise<void>,
) {
  // Kept in memory only. Duplicating a tab copies sessionStorage.
  const me = useRef(""),
    free = useRef<() => void>(undefined),
    csrf = useRef("");
  const [asked, ask] = useState(false);
  csrf.current = s?.csrf ?? "";
  async function claim(steal = false) {
    if (!register) return;
    me.current ||= crypto.randomUUID();
    await new Promise<void>((answered) => {
      navigator.locks
        .request(
          "rekavell-writer-" + register,
          steal ? { steal: true } : { ifAvailable: true },
          async (lock) => {
            if (!lock) return;
            const r = await fetch("/api/v1/iam/terminal/writer", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf.current,
              },
              body: JSON.stringify({ holder: me.current }),
            });
            if (!r.ok) return;
            answered();
            await new Promise<void>((done) => {
              free.current = done;
            });
          },
        )
        // Another tab may take the lock away at any time.
        .catch(() => {})
        .finally(answered);
    });
    await refresh(true);
    ask(true);
  }
  useEffect(() => {
    void claim();
    return () => free.current?.();
  }, [register]);
  return { me, asked, take: () => claim(true) };
}
