import { audit } from "./axe";
import { chromium, type Page } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { start } from "../apps/api/server";
import { inbox } from "./inbox";
assert(localOrg(process.env.DATABASE_URL!));
const url = process.env.APP_ORIGIN!,
  sink = await inbox(),
  app = await start(),
  browser = await chromium.launch({ executablePath: process.env.CHROME });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function signup(p: Page, email: string, isStaff = false) {
  p.setDefaultTimeout(9500);
  const password = uuid();
  await p.goto(url + "/start" + (isStaff ? "?staff=1" : ""));
  await p
    .getByRole("heading", {
      name: isStaff ? "Buat akun staf" : "Buat akun pemilik",
    })
    .waitFor();
  await p.getByLabel("Nama tampilan").fill(isStaff ? "Nadia" : "Rizal");
  const enter = async () => {
    await p.getByLabel("Email", { exact: true }).fill(email);
    await p.getByLabel("Kata sandi").fill(password);
  };
  await enter();
  await button(p, "Daftar").click();
  await p.getByRole("heading", { name: "Periksa email" }).waitFor();
  await p.goto(await sink.next());
  await p.getByRole("heading", { name: "Masuk ke akun" }).waitFor();
  await enter();
  await button(p, "Masuk").click();
  await p.getByRole("heading", { name: "Profil usaha" }).waitFor();
  return password;
}
async function choose(p: Page) {
  await p.goto(url);
  await p
    .locator("#scope")
    .selectOption({ label: "Gerai Utara · Outlet Utama" });
  await button(p, "Gunakan akses").click();
  await p
    .locator("p[role=status]")
    .filter({ hasText: "Gerai Utara" })
    .waitFor();
  await p.getByRole("link", { name: "Tim dan akses" }).click();
}
try {
  const owner = await browser.newPage({
      viewport: { width: 1024, height: 900 },
    }),
    staff = await browser.newPage({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
    });
  const password = await signup(owner, uuid() + "@example.org");
  await owner.getByLabel("Nama usaha").fill("Gerai Utara");
  await button(owner, "Buat usaha").click();
  await owner.getByRole("heading", { name: "Pilih modul" }).waitFor();
  await choose(owner);
  await owner.getByLabel("Kata sandi").fill(password);
  await button(owner, "Siapkan autentikator").click();
  const key = await owner.locator("code[data-key=otp]").innerText();
  if (Date.now() % 30000 > 28000) await wait(2100);
  const otp = createOTP(base32.decode(key));
  await owner.getByLabel("Kode autentikator").fill(await otp.totp());
  await button(owner, "Verifikasi").click();
  await button(owner, "Sudah disimpan").click();
  const email = uuid() + "@example.org";
  await owner.getByLabel("Email staf").fill(email);
  await button(owner, "Kirim undangan").click();
  await owner.getByText(/Undangan terkirim/).waitFor();
  const token = await sink.next();
  await signup(staff, email, true);
  await staff.getByRole("link", { name: "Terima undangan staf" }).click();
  await staff.getByLabel("Kode undangan").fill(token);
  await button(staff, "Gabung ke usaha").tap();
  await staff.getByText(/Undangan diterima/).waitFor();
  await choose(staff);
  await staff.getByRole("heading", { name: "Akses saat ini" }).waitFor();
  assert.equal(await staff.getByLabel("Email staf").count(), 0);
  await owner.getByText("Nadia", { exact: true }).waitFor();
  await owner.getByText("Kelola akses").click();
  await owner.getByLabel(/Alasan pencabutan/).waitFor();
  for (const width of [360, 768, 1024, 1440]) {
    await owner.setViewportSize({ width, height: 900 });
    for (const colorScheme of ["light", "dark"] as const) {
      await owner.emulateMedia({ colorScheme });
      await wait(400);
      await audit(owner, `tim ${width} ${colorScheme}`);
    }
    await owner.emulateMedia({ colorScheme: width === 768 ? "dark" : "light" });
    await wait(400);
    assert(
      await owner.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.IAM_TEMP)
      await owner.screenshot({
        path: process.env.IAM_TEMP + "/" + width + ".png",
        fullPage: true,
      });
  }
  await owner.getByLabel(/Alasan pencabutan/).fill("Selesai shift");
  await button(owner, "Cabut sesi").click();
  await owner.getByText("Sesi dicabut untuk usaha ini.").waitFor();
  await staff.getByRole("heading", { name: "Pilih akses usaha" }).waitFor();
  assert.equal(await staff.getByText(/Gerai Utara/).count(), 0);
  await staff.reload();
  await staff.getByRole("heading", { name: "Pilih akses usaha" }).waitFor();
  await owner.getByLabel("Peran di outlet ini").selectOption("manager");
  owner.once("dialog", (dialog) => dialog.accept());
  await button(owner, "Simpan peran").click();
  await owner.getByText(/Peran diperbarui/).waitFor();
  await owner.getByText(/Manajer · 0 sesi aktif/).waitFor();
  console.log(
    "PASS IAM browser 2 accounts, MFA, local invitation, staff acceptance, role update, revocation clears open tab and reload, 360/768/1024/1440",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  sink.close();
}
