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
import { queue, stock } from "./exports";
import { publish } from "../apps/worker/iam-export";
import { Client } from "pg";
assert(localOrg(process.env.DATABASE_URL!));
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const url = process.env.APP_ORIGIN!,
  sink = await inbox(),
  app = await start(),
  browser = await chromium.launch({ executablePath: process.env.CHROME });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function signup(p: Page, email: string, isStaff = false, name = "Rizal") {
  p.setDefaultTimeout(9500);
  const password = uuid();
  await p.goto(url + "/start" + (isStaff ? "?staff=1" : ""));
  await p
    .getByRole("heading", {
      name: isStaff ? "Buat akun staf" : "Buat akun pemilik",
    })
    .waitFor();
  await p.getByLabel("Nama tampilan").fill(isStaff ? "Nadia" : name);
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
async function pick(p: Page, label: string) {
  await p.goto(url);
  await p.locator("#scope").selectOption({ label });
  await button(p, "Gunakan akses").click();
  await p.locator("p[role=status]").filter({ hasText: label }).waitFor();
}
async function choose(p: Page, name = "Gerai Utara") {
  await pick(p, name + " · Outlet Utama");
  await p.getByRole("link", { name: "Tim dan akses" }).click();
}
// Sign up, create the business and open team settings with a fresh MFA proof.
async function found(p: Page, email: string, name: string, business: string) {
  const password = await signup(p, email, false, name);
  await p.getByLabel("Nama usaha").fill(business);
  await button(p, "Buat usaha").click();
  await p.getByRole("heading", { name: "Pilih modul" }).waitFor();
  await choose(p, business);
  await p.getByLabel("Kata sandi").fill(password);
  await button(p, "Siapkan autentikator").click();
  const key = await p.locator("code[data-key=otp]").innerText();
  if (Date.now() % 30000 > 28000) await wait(2100);
  const otp = createOTP(base32.decode(key));
  await p.getByLabel("Kode autentikator").fill(await otp.totp());
  await button(p, "Verifikasi").click();
  await button(p, "Sudah disimpan").waitFor();
}
async function invite(p: Page, email: string) {
  await p.getByLabel("Email staf").fill(email);
  await button(p, "Kirim undangan").click();
  await p.getByText(/Undangan terkirim/).waitFor();
  return sink.next();
}
async function join(p: Page, token: string) {
  await p.getByLabel("Kode undangan").fill(token);
  await button(p, "Gabung ke usaha").click();
  await p.getByText(/Undangan diterima/).waitFor();
}
// An export issued to whoever is signed in on this page right now.
async function exported(p: Page) {
  const s = await p.evaluate(async () =>
    (await fetch("/api/v1/session")).json(),
  );
  const {
    rows: [x],
  } = await admin.query(
    "select session_id,tenant_id from public.pos_scope where membership_id=$1 order by seq desc limit 1",
    [s.membership_id],
  );
  const grant = await publish(
    x.tenant_id,
    await queue(admin, x.tenant_id, s, {
      session: x.session_id,
      subject: s.subject_id,
      authz_version: s.authz_version,
    }),
  );
  assert(grant);
  return "/api/v1/iam/files/" + grant;
}
async function visit(p: Page, link: string) {
  const tab = await p.context().newPage();
  const response = await tab.goto(url + link);
  const result = [response!.status(), await tab.locator("body").innerText()];
  await tab.close();
  return result as [number, string];
}
try {
  const person = async (options: Parameters<typeof browser.newContext>[0]) =>
    (await browser.newContext(options)).newPage();
  const owner = await person({ viewport: { width: 1024, height: 900 } }),
    staff = await person({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
    });
  const ownerEmail = uuid() + "@example.org";
  await found(owner, ownerEmail, "Rizal", "Gerai Utara");
  // The recovery code is shown once. A dropped check may hide it, never lose it.
  const backup = owner.locator("code").filter({ hasText: /^[0-9a-f]{32}$/ });
  const recovery = await backup.innerText();
  await owner.route("**/api/v1/session", (route) => route.abort("failed"));
  await owner.getByText(/Sesi belum dapat diperiksa/).waitFor();
  assert.equal(await backup.isVisible(), false);
  assert.equal(await owner.getByLabel("Email staf").isVisible(), false);
  assert.equal(await owner.getByText("Gerai Utara").count(), 0);
  await audit(owner, "tim terkunci");
  if (process.env.IAM_TEMP)
    await owner.screenshot({ path: process.env.IAM_TEMP + "/locked.png" });
  await owner.unroute("**/api/v1/session");
  await button(owner, "Periksa kembali").click();
  await backup.waitFor();
  assert.equal(await backup.innerText(), recovery);
  await button(owner, "Sudah disimpan").click();
  const email = uuid() + "@example.org";
  const token = await invite(owner, email);
  // Submitting disables the form. Focus lands on the result, not on the body.
  await owner.waitForFunction(() =>
    document.activeElement?.textContent?.startsWith("Undangan terkirim"),
  );
  await signup(staff, email, true);
  await staff.getByRole("link", { name: "Terima undangan staf" }).click();
  await staff.getByLabel("Kode undangan").fill(token);
  await button(staff, "Gabung ke usaha").tap();
  await staff.getByText(/Undangan diterima/).waitFor();
  await choose(staff);
  await staff.getByRole("heading", { name: "Akses saat ini" }).waitFor();
  assert.equal(await staff.getByLabel("Email staf").count(), 0);
  assert.equal((await visit(staff, "/api/v1/iam/team"))[0], 403);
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
  const second = await staff.context().newPage();
  await second.goto(url);
  await second
    .locator("p[role=status]")
    .filter({ hasText: "Gerai Utara" })
    .waitFor();
  await owner.getByLabel(/Alasan pencabutan/).fill("Selesai shift");
  await button(owner, "Cabut sesi").click();
  await owner.getByText("Sesi dicabut untuk usaha ini.").waitFor();
  await staff.getByRole("heading", { name: "Pilih akses usaha" }).waitFor();
  assert.equal(await staff.getByText(/Gerai Utara/).count(), 0);
  // The second tab was never touched and still drops the business.
  await second
    .locator("p[role=status]")
    .filter({ hasText: "Akses usaha belum dipilih." })
    .waitFor();
  assert.equal(await second.getByText(/Gerai Utara/).count(), 0);
  await second.goto(url + "/settings");
  await second.getByRole("heading", { name: "Pilih akses usaha" }).waitFor();
  await second.close();
  await staff.reload();
  await staff.getByRole("heading", { name: "Pilih akses usaha" }).waitFor();
  await owner.getByLabel("Peran di outlet ini").selectOption("manager");
  owner.once("dialog", (dialog) => dialog.accept());
  await button(owner, "Simpan peran").click();
  await owner.getByText(/Peran diperbarui/).waitFor();
  await owner.getByText(/Manajer · 0 sesi aktif/).waitFor();
  await owner.getByText("Kelola akses").click();
  await owner.getByLabel("Peran di outlet ini").selectOption("");
  owner.once("dialog", (dialog) => dialog.accept());
  await button(owner, "Simpan peran").click();
  await owner.getByText(/Tanpa peran di outlet ini/).waitFor();
  await owner.getByText("Nadia", { exact: true }).waitFor();

  // Rizal owns Gerai Utara and becomes a cashier at Beni's Kedai Selatan.
  const beni = await person({ viewport: { width: 1024, height: 900 } });
  await found(beni, uuid() + "@example.org", "Beni", "Kedai Selatan");
  await button(beni, "Sudah disimpan").click();
  await join(owner, await invite(beni, ownerEmail));
  for (const [business, name] of [
    ["Gerai Utara", "Pulpen Utara"],
    ["Kedai Selatan", "Pulpen Selatan"],
  ]) {
    const { rows } = await admin.query(
      "select id from pos.tenant where name=$1",
      [business],
    );
    assert.equal(rows.length, 1);
    await stock(admin, rows[0].id, name);
  }
  const [fileA, fileB] = [await exported(owner), await exported(beni)];
  for (const [who, file, name] of [
    [owner, fileA, "Pulpen Utara"],
    [beni, fileB, "Pulpen Selatan"],
  ] as const) {
    const [status, body] = await visit(who, file);
    assert.equal(status, 200);
    assert(body.includes("001") && body.includes(name));
  }
  const refuse = async (who: Page, link: string) => {
    const [status, body] = await visit(who, link);
    assert.equal(status, 403);
    assert(body.includes("SCOPE_DENIED") && !body.includes("Pulpen"));
  };
  await refuse(beni, fileA);
  await refuse(owner, fileB);
  // Another tab switches business. This one must drop the team and the draft.
  await owner.getByLabel("Email staf").fill("rahasia@example.org");
  const other = await owner.context().newPage();
  await pick(other, "Kedai Selatan · Outlet Utama");
  await owner.getByRole("heading", { name: "Akses saat ini" }).waitFor();
  assert.equal(await owner.getByText("Nadia", { exact: true }).count(), 0);
  assert.equal(await owner.getByText("Gerai Utara").count(), 0);
  assert.equal(await owner.getByLabel("Email staf").count(), 0);
  await refuse(owner, fileA);
  await refuse(owner, fileB);
  await pick(other, "Gerai Utara · Outlet Utama");
  await owner.getByText("Nadia", { exact: true }).waitFor();
  assert.equal(await owner.getByLabel("Email staf").inputValue(), "");
  assert.equal((await visit(owner, fileA))[0], 200);
  // At another outlet the same form stays open. A kept draft would invite
  // someone to the wrong outlet.
  await admin.query(
    "insert into pos.outlet(tenant_id,code,name,timezone,cutoff) select id,'BARAT','Cabang Barat','Asia/Jakarta','00:00' from pos.tenant where name='Gerai Utara'",
  );
  await owner.getByLabel("Email staf").fill("rahasia@example.org");
  await pick(other, "Gerai Utara · Cabang Barat");
  await owner.getByText("Gerai Utara · Cabang Barat").waitFor();
  await owner.getByText("Nadia", { exact: true }).waitFor();
  assert.equal(await owner.getByLabel("Email staf").inputValue(), "");
  console.log(
    "PASS IAM browser recovery code survives a dropped check, focus on result, revocation reaches an untouched second tab, same SKU files refused by direct link, switching business or outlet clears team and draft",
  );
  console.log(
    "PASS IAM browser 2 accounts, MFA, local invitation, staff acceptance, role update, revocation clears open tab and reload, 360/768/1024/1440",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
