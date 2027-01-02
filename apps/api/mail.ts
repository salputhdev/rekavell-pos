import { createTransport } from "nodemailer";
import { z } from "zod";
export async function verifyMail({
  user,
  url,
}: {
  user: { email: string };
  url: string;
}) {
  const host = z.string().min(1).parse(process.env.SMTP_HOST);
  const isolated =
    process.env.FIXTURE_MODE === "isolated" && host === "127.0.0.1";
  if (process.env.FIXTURE_MODE && !isolated) throw Error("MAIL_DISABLED");
  const transport = createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: !isolated && Number(process.env.SMTP_PORT ?? 465) === 465,
    requireTLS: !isolated,
    ignoreTLS: isolated,
    connectionTimeout: 5000,
    auth: isolated
      ? undefined
      : {
          user: z.string().min(1).parse(process.env.SMTP_USER),
          pass: z.string().min(1).parse(process.env.SMTP_PASSWORD),
        },
  });
  const link = new URL(url);
  link.searchParams.delete("callbackURL");
  if (process.env.ORG_LOCAL === "1" && link.origin !== process.env.APP_ORIGIN)
    throw Error("INVALID_LINK");
  await transport.sendMail({
    from: z.email().parse(process.env.SMTP_FROM),
    to: z.email().parse(user.email),
    subject: "Verifikasi email Rekavell POS",
    text:
      "Buka tautan ini dalam 15 menit untuk memverifikasi email Anda.\n" +
      link.href,
  });
}

function localMail() {
  if (
    process.env.FIXTURE_MODE !== "isolated" ||
    process.env.SMTP_HOST !== "127.0.0.1" ||
    process.env.ORG_LOCAL !== "1"
  )
    throw Error("MAIL_DISABLED");
}
export async function sendInvite(email: string, token: string) {
  localMail();
  await createTransport({
    host: "127.0.0.1",
    port: Number(process.env.SMTP_PORT),
    secure: false,
    ignoreTLS: true,
    connectionTimeout: 3000,
    socketTimeout: 5000,
  }).sendMail({
    from: z.email().parse(process.env.SMTP_FROM),
    to: email,
    subject: "Undangan staf Rekavell POS lokal",
    text:
      "Masuk dengan email yang dituju. Kode ini berlaku sekali dalam 24 jam.\nKode undangan " +
      token,
  });
}

const subjects: Record<string, string> = {
  "membership.changed": "Peran anggota tim berubah",
  "session.revoked": "Akses sesi anggota dicabut",
  "outlet.archived": "Outlet diarsipkan",
  "device.blocked": "Terminal kasir dicabut",
  "subscription.ending": "Masa uji coba hampir berakhir",
  "subscription.grace": "Langganan memasuki masa tenggang",
  "subscription.readonly": "Langganan berakhir, usaha hanya bisa dibaca",
  "invoice.due": "Tagihan perpanjangan langganan terbit",
  "subscription.archived": "Usaha diarsipkan, akses staf ditutup",
  "payment.review": "Pembayaran langganan perlu diperiksa",
  "support.requested": "Petugas Rekavell meminta izin akses bantuan",
  "support.emergency": "Akses darurat Rekavell dibuka",
};
// No names or reasons in the message. Details stay behind sign-in and MFA.
export async function sendAlert(
  email: string,
  job: string,
  event: {
    action: string;
    occurred_at: Date;
    business: string;
    outlet: string | null;
  },
) {
  localMail();
  const line = (s: string) => s.replace(/[\r\n]+/g, " ");
  await createTransport({
    host: "127.0.0.1",
    port: Number(process.env.SMTP_PORT),
    secure: false,
    ignoreTLS: true,
    connectionTimeout: 3000,
    socketTimeout: 5000,
  }).sendMail({
    from: z.email().parse(process.env.SMTP_FROM),
    to: email,
    // The same ID on every attempt lets a mailbox recognise a repeat.
    messageId: `<${job}@rekavell.local>`,
    subject: subjects[event.action] ?? "Pemberitahuan keamanan",
    text: [
      `Pemberitahuan ${job}`,
      `${subjects[event.action] ?? "Perubahan penting"} di ${line(event.business)}${event.outlet ? " · " + line(event.outlet) : ""}.`,
      `Waktu: ${event.occurred_at.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" })} WIB.`,
      `Buka ${process.env.APP_ORIGIN}/audit untuk memeriksa detailnya.`,
    ].join("\n"),
  });
}
