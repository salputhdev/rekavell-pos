"use client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { Access } from "./access";
import type { Choice } from "../../../packages/domain";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Image from "next/image";
import createClient from "openapi-fetch";
import type { paths } from "../../../packages/contract/schema";
import { PinDoor } from "./pin";
import { Action, Icon } from "./controls";
const api = createClient<paths>({ baseUrl: "/api/v1" });
export default function Page() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <main className="access">
        <section className="card col" aria-label="Akses Rekavell POS">
          <strong className="brand row nw">
            <Image
              alt=""
              src="/rekavell/mark.png"
              unoptimized
              width={28}
              height={28}
            />
            Rekavell POS
          </strong>
          <Session />
        </section>
      </main>
    </QueryClientProvider>
  );
}
function Session() {
  const [visible, show] = useState(false);
  const [message, notify] = useState("");
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ email: string; password: string }>();
  const q = useQuery({
    queryKey: ["session"],
    retry: false,
    refetchInterval: 4000,
    refetchOnWindowFocus: "always",
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const r = await api.GET("/session", { cache: "no-store", signal });
      if (r.response.status === 401) return null;
      if (!r.data) throw Error();
      const choices: Choice[] = z
        .array(
          z.object({
            membership_id: z.uuid(),
            outlet_id: z.uuid(),
            label: z.string(),
          }),
        )
        .parse(r.data.choices ?? []);
      return {
        ...r.data,
        choices,
        csrf: r.response.headers.get("X-CSRF-Token") ?? "",
      };
    },
  });
  async function change(data?: { email: string; password: string }) {
    if (pending) return;
    setPending(true);
    notify("");
    try {
      const r = await fetch(
        data ? "/api/auth/sign-in/email" : "/api/auth/sign-out",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(!data ? { "X-CSRF-Token": q.data?.csrf ?? "" } : {}),
          },
          body: JSON.stringify(data ?? {}),
          cache: "no-store",
        },
      );
      if (!r.ok) {
        notify(
          !data
            ? "Belum berhasil keluar. Coba lagi."
            : r.status === 429
              ? "Terlalu banyak percobaan. Tunggu sebentar."
              : r.status >= 500
                ? "Layanan belum dapat dihubungi. Coba lagi."
                : "Gagal masuk. Periksa email dan kata sandi, lalu coba lagi.",
        );
        return;
      }
      reset({ email: "", password: "" });
      show(false);
      await q.refetch();
    } catch {
      notify("Koneksi terputus. Coba lagi.");
    } finally {
      setPending(false);
    }
  }
  if (q.isPending) return <p role="status">Memeriksa sesi…</p>;
  if (q.isError && !q.data)
    return (
      <>
        <p role="alert">
          Sesi belum dapat diperiksa. Periksa koneksi internet.
        </p>
        <Action onClick={() => q.refetch()} disabled={q.isFetching}>
          <Icon name="refresh-cw" />
          <span>Periksa kembali</span>
        </Action>
      </>
    );
  const warning = message && (
    <div className="alr" data-t="danger" role="alert">
      {message}
    </div>
  );
  const byPin = !!q.data && "pin" in q.data && q.data.pin === true;
  if (q.data)
    return (
      <>
        <h1>{q.isError ? "Akses terkunci" : "Sesi aktif"}</h1>
        {q.isError && (
          <>
            <p role="alert">
              Sesi belum dapat diperiksa. Isian Anda masih tersimpan dan tampil
              lagi setelah koneksi pulih.
            </p>
            <Action onClick={() => q.refetch()} disabled={q.isFetching}>
              <Icon name="refresh-cw" />
              <span>Periksa kembali</span>
            </Action>
          </>
        )}
        {/* Hide, not unmount: a dropped poll must not discard unsaved work. */}
        <div className={q.isError ? "hidden" : "contents"}>
          {!pending && (
            <Access
              key={q.data.subject_id}
              session={q.data}
              refresh={q.refetch}
            />
          )}
          {byPin && (
            <p>
              Masuk dengan PIN, hanya untuk kasir. Pengaturan lain memerlukan
              email dan kata sandi.
            </p>
          )}
          {!byPin &&
            "mfa_enabled" in q.data &&
            typeof q.data.mfa_enabled === "boolean" && (
              <a
                className="btn"
                data-s="lg"
                data-w="full"
                data-v="outline"
                href="/settings"
              >
                Tim dan akses
              </a>
            )}
          {"mfa_enabled" in q.data &&
            ["organization.setup", "document.read"].some((x) =>
              q.data?.permissions.includes(x),
            ) && (
              <a
                className="btn"
                data-s="lg"
                data-w="full"
                data-v="outline"
                href="/audit"
              >
                Riwayat dan pemberitahuan
              </a>
            )}
          {"mfa_enabled" in q.data &&
            q.data.permissions.includes("organization.setup") && (
              <a
                className="btn"
                data-s="lg"
                data-w="full"
                data-v="outline"
                href="/outlets"
              >
                Outlet dan stok
              </a>
            )}
          {"mfa_enabled" in q.data &&
            ["organization.setup", "checkout.use"].some((x) =>
              q.data?.permissions.includes(x),
            ) && (
              <a
                className="btn"
                data-s="lg"
                data-w="full"
                data-v="outline"
                href="/settings/terminal"
              >
                Terminal kasir
              </a>
            )}
          {"mfa_enabled" in q.data &&
            q.data.permissions.includes("organization.setup") && (
              <a
                className="btn"
                data-s="lg"
                data-w="full"
                data-v="outline"
                href="/billing"
              >
                Paket dan tagihan
              </a>
            )}
          {"mfa_enabled" in q.data &&
            ["organization.setup", "document.read"].some((x) =>
              q.data?.permissions.includes(x),
            ) && (
              <a
                className="btn"
                data-s="lg"
                data-w="full"
                data-v="outline"
                href="/support"
              >
                Bantuan Rekavell
              </a>
            )}
          {"operator" in q.data && q.data.operator === true && (
            <a
              className="btn"
              data-s="lg"
              data-w="full"
              data-v="outline"
              href="/platform"
            >
              Pengelolaan Rekavell
            </a>
          )}
        </div>
        {warning}
        <Action variant="outline" disabled={pending} onClick={() => change()}>
          <Icon name="log-out" />
          <span>Keluar</span>
        </Action>
      </>
    );
  return (
    <PinDoor entered={q.refetch}>
      <h1>Masuk</h1>
      <form
        className="col"
        noValidate
        onSubmit={handleSubmit((v) => change({ ...v, email: v.email.trim() }))}
      >
        <div className="fld">
          <label htmlFor="email">Email</label>
          <input
            {...register("email", {
              validate: (v) => z.email().safeParse(v.trim()).success,
            })}
            id="email"
            className="inp"
            type="email"
            autoComplete="username"
            placeholder="nama@usaha.com"
            required
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <span role="alert" id="email-error">
              Masukkan alamat email yang valid.
            </span>
          )}
        </div>
        <div className="fld">
          <label htmlFor="password">Kata sandi</label>
          <div className="ig">
            <input
              {...register("password", { required: true })}
              className="inp"
              id="password"
              required
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
            />
            <button
              className="btn sq"
              type="button"
              data-v="ghost"
              aria-label={
                visible ? "Sembunyikan kata sandi" : "Lihat kata sandi"
              }
              onClick={() => show(!visible)}
            >
              <Icon name={visible ? "eye-off" : "eye"} />
            </button>
          </div>
          {errors.password && (
            <span role="alert" id="password-error">
              Masukkan kata sandi.
            </span>
          )}
        </div>
        {warning}
        <Action type="submit" disabled={pending}>
          <span>{pending ? "Memeriksa akun…" : "Masuk"}</span>
          <Icon name="arrow-right" />
        </Action>
      </form>
    </PinDoor>
  );
}
