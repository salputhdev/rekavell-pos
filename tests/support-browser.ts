import { chromium, type Page } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import { Client } from "pg";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { start } from "../apps/api/server";
import { support } from "../apps/worker/support";
import { inbox } from "./inbox";
import { button, inspector, walk } from "./walk";
assert(localOrg(process.env.DATABASE_URL!));
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const url = process.env.APP_ORIGIN!,
  sink = await inbox(),
  app = await start(),
  browser = await chromium.launch({ executablePath: process.env.CHROME });
const { signup, pick, found, invite } = walk(sink);
const inspect = inspector("support", process.env.AUDIT_TEMP);
const heading = (p: Page, name: string | RegExp) =>
  p.getByRole("heading", { name });
try {
  const person = async (options: Parameters<typeof browser.newContext>[0]) =>
    (await browser.newContext(options)).newPage();
  const wide = { viewport: { width: 1024, height: 900 } };
  const owner = await person(wide),
    oki = await person(wide),
    olga = await person(wide),
    manager = await person({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
    });
  await found(owner, uuid() + "@example.org", "Rizal", "Warung Bantuan");
  await button(owner, "Sudah disimpan").click();
  const {
    rows: [{ tenant }],
  } = await admin.query(
    "select id tenant from pos.tenant where name='Warung Bantuan'",
  );
  const mail = uuid() + "@example.org";
  await owner.getByLabel("Peran staf").selectOption("manager");
  const token = await invite(owner, mail);
  await signup(manager, mail, true);
  await manager.getByRole("link", { name: "Terima undangan staf" }).click();
  await manager.getByLabel("Kode undangan").fill(token);
  await button(manager, "Gabung ke usaha").tap();
  await manager.getByText(/Undangan diterima/).waitFor();

  // Staff of Rekavell: listed outside the app, then a code of their own.
  async function enter(p: Page, name: string) {
    const email = uuid() + "@example.org",
      password = await signup(p, email, false, name);
    await p.goto(url + "/platform");
    await heading(p, "Khusus petugas Rekavell").waitFor();
    await admin.query(
      'insert into public.pos_operator(subject_id) select id from public."user" where email=$1',
      [email],
    );
    await heading(p, "Verifikasi petugas").waitFor();
    await p.getByLabel("Kata sandi").fill(password);
    await button(p, "Siapkan autentikator").click();
    const key = await p.locator("code[data-key=otp]").innerText();
    if (Date.now() % 30000 > 28000) await wait(2100);
    await p
      .getByLabel("Kode autentikator")
      .fill(await createOTP(base32.decode(key)).totp());
    await button(p, "Verifikasi").click();
    await button(p, "Sudah disimpan").click();
    await heading(p, "Kesehatan").first().waitFor();
  }
  await enter(oki, "Oki");
  await enter(olga, "Olga");
  await oki.goto(url);
  await oki.getByRole("link", { name: "Pengelolaan Rekavell" }).click();
  await oki.getByRole("rowheader", { name: "Warung Bantuan" }).waitFor();
  assert.equal(await oki.getByText("Nadia").count(), 0);

  // Ticket, request, decision, access.
  await owner.goto(url);
  await owner.getByRole("link", { name: "Bantuan Rekavell" }).click();
  await owner.getByText("Belum ada tiket bantuan.").waitFor();
  await owner.getByLabel("Masalah").fill("Printer tidak mencetak");
  // The answer is lost after saving. Sending again adds no second ticket.
  await owner.route("**/api/v1/iam/support/tickets", async (route) => {
    await route.fetch();
    await route.abort("failed");
  });
  await button(owner, "Kirim tiket").click();
  await owner.getByText(/Respons terputus/).waitFor();
  await owner.unroute("**/api/v1/iam/support/tickets");
  await button(owner, "Kirim ulang").click();
  await owner.getByText("Tiket terkirim ke Rekavell.").waitFor();
  const mine = owner.getByRole("article");
  assert.equal(await mine.count(), 1);
  const job = oki.getByRole("article", { name: /Warung Bantuan/ });
  await job.getByText("Minta izin akses", { exact: true }).click();
  await job.getByLabel("Pengaturan outlet, terminal dan paket").check();
  await job.getByLabel("Lama akses").selectOption("60");
  await job.getByLabel("Alasan akses").fill("Memeriksa status printer");
  // Unsent input survives a dropped check.
  await oki.route("**/api/v1/session", (route) => route.abort("failed"));
  await oki.getByText(/Sesi belum dapat diperiksa/).waitFor();
  await oki.unroute("**/api/v1/session");
  await button(oki, "Periksa kembali").click();
  assert.equal(
    await job.getByLabel("Alasan akses").inputValue(),
    "Memeriksa status printer",
  );
  await inspect(oki, "request");
  await button(oki, "Kirim permintaan izin").click();
  await oki.getByText("Permintaan izin terkirim ke usaha.").waitFor();
  assert.equal(
    await job.getByRole("button", { name: /^Buka akses/ }).count(),
    0,
  );
  await mine.getByText("Menunggu persetujuan usaha").waitFor();
  await mine.getByText("Alasan: Memeriksa status printer").waitFor();
  await inspect(owner, "decide");
  await button(owner, "Setujui akses").click();
  await owner.getByText(/Izin disetujui/).waitFor();
  await button(oki, "Buka akses selama 1 jam").click();
  await oki.getByText(/^Akses dibuka\. Setiap data/).waitFor();
  await button(oki, "Lihat pengaturan outlet, terminal dan paket").click();
  const data = oki.getByRole("region", { name: "Data usaha" });
  await data.getByText("Outlet Utama").waitFor();
  await inspect(oki, "open");
  await button(
    oki,
    "Siapkan berkas pengaturan outlet, terminal dan paket",
  ).click();
  await oki.getByText(/disiapkan…/).waitFor();
  await support(tenant);
  const [file] = await Promise.all([
    oki.context().waitForEvent("page"),
    oki.getByRole("link", { name: /^Buka berkas/ }).click(),
  ]);
  await file.waitForLoadState();
  assert.match(await file.innerText("body"), /Outlet Utama/);

  // Cut off while the file is open: the screen empties and the old link fails.
  await mine.getByLabel("Alasan pencabutan").fill("Sudah cukup");
  await button(owner, "Cabut akses sekarang").click();
  await owner.getByText(/Akses dicabut\. Petugas/).waitFor();
  await data.waitFor({ state: "detached" });
  await oki.getByText(/Akses berakhir\. Data usaha dihapus/).waitFor();
  assert.equal(await oki.getByText("Outlet Utama").count(), 0);
  assert.equal(
    await oki.getByRole("link", { name: /^Buka berkas/ }).count(),
    0,
  );
  const late = await file.reload();
  assert.equal(late!.status(), 403);
  const denied = await file.innerText("body");
  assert.match(denied, /GRANT_EXPIRED/);
  assert(!denied.includes("Outlet Utama"));
  await file.close();
  await mine.getByText(/^Jejak akses/).click();
  for (const line of [
    /Akses dibuka/,
    /Melihat: Pengaturan outlet/,
    /Membuka berkas: Pengaturan outlet/,
    /Akses dicabut oleh Rizal/,
    /Ditolak membuka: Pengaturan outlet/,
  ])
    await mine.getByRole("listitem").filter({ hasText: line }).last().waitFor();
  await inspect(owner, "trail");

  // Emergency from the manager's phone, with a second colleague.
  await pick(manager, "Warung Bantuan · Outlet Utama");
  await manager.getByRole("link", { name: "Bantuan Rekavell" }).tap();
  await manager.getByText("Belum ada tiket bantuan.").waitFor();
  await manager.getByLabel("Masalah").fill("Sinkron berhenti");
  await button(manager, "Kirim tiket").tap();
  await manager.getByText("Tiket terkirim ke Rekavell.").waitFor();
  const rush = oki
    .getByRole("article", { name: /Warung Bantuan/ })
    .filter({ hasText: "Sinkron berhenti" });
  await rush.getByText("Minta izin akses", { exact: true }).click();
  await rush.getByLabel("Alasan akses").fill("Pemilik tidak terhubung");
  await rush.getByLabel("Lama akses").selectOption("240");
  await rush.getByLabel("Pemilik tidak bisa dihubungi").check();
  await rush.getByRole("button", { name: "Kirim permintaan izin" }).click();
  await oki.getByText(/Akses darurat hanya untuk kesehatan/).waitFor();
  await rush.getByLabel("Lama akses").selectOption("60");
  await rush.getByRole("button", { name: "Kirim permintaan izin" }).click();
  await oki.getByText("Permintaan izin terkirim ke usaha.").waitFor();
  assert.equal(
    await rush
      .getByRole("button", { name: "Setujui sebagai petugas kedua" })
      .count(),
    0,
  );
  await manager.getByText(/Setujui hanya bila pemilik/).waitFor();
  await inspect(manager, "emergency");
  await button(manager, "Setujui akses").tap();
  await manager.getByText("Menunggu persetujuan petugas kedua").waitFor();
  await button(olga, "Setujui sebagai petugas kedua").click();
  await olga.getByText("Persetujuan petugas kedua dicatat.").waitFor();
  await rush.getByRole("button", { name: /^Buka akses/ }).click();
  await rush.getByText(/^Akses aktif sampai/).waitFor();
  await rush.getByLabel("Alasan menutup akses").fill("Selesai");
  await rush.getByRole("button", { name: "Tutup akses" }).click();
  await rush.getByText(/^Akses dicabut/).waitFor();
  await rush.getByText("Tutup tiket", { exact: true }).click();
  await rush.getByLabel("Hasil").fill("Sinkron berjalan");
  await rush.getByRole("button", { name: "Tutup tiket ini" }).click();
  await oki.getByText(/Pemilik belum meninjau/).waitFor();
  assert.equal(await manager.getByLabel("Hasil tinjauan").count(), 0);
  await owner.getByLabel("Hasil tinjauan").fill("Sesuai kebutuhan");
  await inspect(owner, "review");
  await button(owner, "Simpan tinjauan").click();
  await owner.getByText("Tinjauan dicatat.").waitFor();
  await rush.getByText("Tinjauan pemilik: Sesuai kebutuhan").waitFor();
  await rush.getByRole("button", { name: "Tutup tiket ini" }).click();
  await oki.getByText("Tiket ditutup.").waitFor();
  await rush.getByText("Selesai", { exact: true }).waitFor();

  // The job or the code ends: nothing of the businesses stays on screen.
  await admin.query("delete from public.pos_stepup");
  await heading(oki, "Verifikasi petugas").waitFor();
  assert.equal(await oki.getByText("Warung Bantuan").count(), 0);
  await admin.query("update public.pos_operator set revoked_at=now()");
  await heading(oki, "Khusus petugas Rekavell").waitFor();
  console.log(
    "PASS SUPPORT browser ticket sent once after a lost answer, request, decision, access, file cut off while open, trail, emergency with manager and second colleague, review, expired code, 360/768/1024/1440 light and dark",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
