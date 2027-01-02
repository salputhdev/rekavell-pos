"use client";
import { useState, useEffect } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { Action } from "./controls";
import { scopeKey, type Choice } from "../../../packages/domain";
import type { components } from "../../../packages/contract/schema";
type Session = components["schemas"]["GetSessionResult"] & {
  choices: Choice[];
  csrf: string;
  pin?: boolean;
};
export function Access({
  session,
  refresh,
}: {
  session: Session;
  refresh: () => Promise<unknown>;
}) {
  const client = useQueryClient();
  const [busy, lock] = useState(false);
  const [message, setMessage] = useState("");
  const [picked, pick] = useState("");
  const selected = session.choices.find(
    (x) =>
      x.membership_id === session.membership_id &&
      x.outlet_id === session.outlet_id,
  );
  const key = scopeKey(
    session.subject_id,
    session.membership_id ?? "",
    session.outlet_id ?? "",
    session.authz_version ?? "",
    session.permissions,
  );
  async function choose() {
    const option = session.choices[Number(picked)];
    if (!option || busy || picked === "") return;
    lock(true);
    setMessage("");
    await client.cancelQueries({ queryKey: ["scope"] });
    client.removeQueries({ queryKey: ["scope"] });
    try {
      const r = await fetch("/api/v1/session/scope", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
          "X-CSRF-Token": session.csrf,
        },
        body: JSON.stringify({
          membership_id: option.membership_id,
          outlet_id: option.outlet_id,
        }),
      });
      if (!r.ok) setMessage("Akses tidak tersedia. Pilih kembali.");
    } catch {
      setMessage("Koneksi terputus. Periksa akses aktif.");
    } finally {
      await refresh();
      pick("");
      lock(false);
    }
  }
  return (
    <>
      <p role="status">
        {busy
          ? "Memeriksa akses…"
          : selected
            ? selected.label
            : "Akses usaha belum dipilih."}
      </p>
      {/* A PIN opens one outlet, so there is nothing to choose. */}
      {!session.pin && session.choices.length > 0 && (
        <div className="fld">
          <label htmlFor="scope">Usaha dan outlet</label>
          <select
            className="inp"
            id="scope"
            value={picked}
            disabled={busy}
            onChange={(e) => pick(e.target.value)}
          >
            <option value="">Pilih akses</option>
            {session.choices.map((o, i) => (
              <option key={o.membership_id + o.outlet_id} value={i}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {!session.pin && session.choices.length > 0 && (
        <Action disabled={busy || picked === ""} onClick={choose}>
          Gunakan akses
        </Action>
      )}
      {message && <p role="alert">{message}</p>}
      {!busy && selected && session.permissions.includes("draft.write") && (
        <Draft
          key={JSON.stringify(key)}
          identity={key}
          label={selected.label}
        />
      )}
    </>
  );
}
function Draft({ identity, label }: { identity: string[]; label: string }) {
  // Each mounted scope owns its entire store. A switch discards the old draft.
  const [useDraft] = useState(() =>
    create<{ text: string }>(() => ({ text: "" })),
  );
  const text = useDraft((s) => s.text);
  const { data } = useQuery({
    queryKey: identity,
    queryFn: () => label,
    gcTime: 0,
  });
  const client = useQueryClient();
  useEffect(
    () => () => {
      client.removeQueries({ queryKey: identity, exact: true });
    },
    [client, JSON.stringify(identity)],
  );
  return (
    <div className="fld">
      <label htmlFor="draft">Catatan sementara</label>
      <input
        id="draft"
        className="inp"
        disabled={!data}
        value={text}
        onChange={(e) => useDraft.setState({ text: e.target.value })}
      />
      <small>Catatan terhapus saat berganti akses atau keluar.</small>
    </div>
  );
}
