import { audit } from "./axe";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { inbox } from "./inbox";
import { start } from "../apps/api/server";
import { db, scoped } from "../packages/db/index";
import { localOrg } from "../packages/db/local";
import { mkdirSync } from "node:fs";
assert(localOrg(process.env.DATABASE_URL!));
const rows = (tenant: string) =>
  scoped(tenant, async (c) => {
    const tables = await c.query<{ name: string }>(
      "select tablename name from pg_tables where schemaname='pos' order by 1",
    );
    assert(tables.rowCount! > 140);
    const count: Record<string, number> = {};
    for (const { name } of tables.rows)
      count[name] = (await c.query(`select 1 from pos."${name}"`)).rowCount!;
    return count;
  });
const sink = await inbox();
const app = await start();
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const shots = process.env.ORG_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
try {
  for (const width of [360, 768, 1024, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 360 ? 800 : 900 },
      hasTouch: true,
      colorScheme: "light",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8500);
    const btn = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const title = (name: string) =>
      page.getByRole("heading", { name, exact: true }).waitFor();
    const shot = async (step: string) => {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await audit(page, `${step} ${width}`);
      if (shots)
        await page.screenshot({
          path: shots + "/" + width + "-" + step + ".png",
          animations: "disabled",
          fullPage: true,
        });
    };
    await page.goto(process.env.APP_ORIGIN + "/start");
    await title("Buat akun pemilik");
    await audit(page, `daftar ${width}`);
    const email = uuid() + "@example.org",
      password = uuid();
    const enter = async () => {
      await page.getByLabel("Email", { exact: true }).fill(email);
      await page.getByLabel("Kata sandi").fill(password);
    };
    await enter();
    await btn("Daftar").tap();
    await title("Periksa email");
    const url = await sink.next();
    await page.goto(url);
    await title("Masuk ke akun");
    await enter();
    await btn("Masuk").click();
    await title("Profil usaha");
    const name = page.getByLabel("Nama usaha");
    await name.fill("Kertas Pagi");
    await page.getByRole("radio", { name: "Jasa" }).check();
    await page.getByRole("radio", { name: "Ritel" }).check();
    await page.getByLabel("Zona waktu").selectOption("Asia/Jakarta");
    await shot("profile");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForTimeout(280);
    await shot("dark");
    await page.emulateMedia({ colorScheme: "light" });
    const action = btn("Buat usaha");
    const size = await action.boundingBox();
    assert(size && size.height >= 44);
    const keys: string[] = [];
    let tenant = "";
    await page.route("**/api/v1/tenants", async (route) => {
      keys.push(route.request().headers()["idempotency-key"]);
      // 1024: the first attempt never reaches the service.
      if (width === 1024 && keys.length === 1)
        return route.fulfill({ status: 503, json: {} });
      const response = await route.fetch();
      if (width === 768 && keys.length === 2)
        assert.equal(response.status(), 409);
      else {
        assert.equal(response.status(), 201);
        tenant = (await response.json()).tenant_id;
      }
      if (width < 1024 && keys.length === 1) return route.abort("failed");
      return route.fulfill({ response });
    });
    const alert = page.locator(".org-message[role=alert]");
    // 1440: a second tab holds the same form before the business exists.
    const tab = width === 1440 ? await context.newPage() : null;
    if (tab) {
      await tab.goto(process.env.APP_ORIGIN + "/start");
      await tab.getByLabel("Nama usaha").fill("Kertas Pagi");
    }
    await action.focus();
    await page.keyboard.press("Enter");
    if (width === 360) {
      await alert.waitFor();
      await page.reload();
    }
    if (width === 768) {
      await alert.waitFor();
      await name.fill("Kertas Sore");
      await action.tap();
    }
    if (width === 1024) {
      await alert.waitFor();
      assert.equal(await name.inputValue(), "Kertas Pagi");
      await action.tap();
    }
    await title("Pilih modul");
    assert.equal(keys.length, [768, 1024].includes(width) ? 2 : 1);
    if (width === 768) {
      assert.notEqual(keys[0], keys[1]);
      await alert.filter({ hasText: "sudah tersimpan" }).waitFor();
    }
    if (width === 1024) assert.equal(keys[0], keys[1]);
    if (tab) {
      let again = "";
      await tab.route("**/api/v1/tenants", async (route) => {
        const response = await route.fetch();
        assert.equal(response.status(), 201);
        again = (await response.json()).tenant_id;
        return route.fulfill({ response });
      });
      await tab.getByRole("button", { name: "Buat usaha" }).click();
      await tab.getByRole("heading", { name: "Pilih modul" }).waitFor();
      assert.equal(again, tenant);
      await tab.close();
    }
    await page.getByRole("checkbox", { name: /Pelanggan/ }).check();
    await shot("modules");
    await btn("Lanjut ke latihan").tap();
    await title("Coba transaksi");
    await page.reload();
    await title("Coba transaksi");
    const before = await rows(tenant);
    await btn("Tambah Pulpen satu kotak").tap();
    await btn("Tambah Pulpen satuan").tap();
    await btn("Tambah Pulpen satuan").tap();
    await page.getByText("Rp43.000", { exact: true }).waitFor();
    await shot("practice");
    await btn("Selesaikan latihan").click();
    await title("Latihan selesai");
    // Practice may only record its own completion, in every tenant table.
    const after = await rows(tenant);
    assert.deepEqual(after, {
      ...before,
      onboarding_step: before.onboarding_step + 1,
      audit_event: before.audit_event + 1,
    });
    await page.reload();
    await title("Latihan selesai");
    await shot("complete");
    await scoped(tenant, async (c) => {
      const { rows } = await c.query(
        "select step_key,details from pos.onboarding_step order by step_key",
      );
      assert.deepEqual(
        rows.map((r) => r.step_key),
        ["business", "modules", "practice"],
      );
      assert.deepEqual(rows[1].details.enabled, [
        "customers",
        "inventory",
        "reports",
      ]);
      for (const table of ["outlet", "membership", "outbox", "operation"])
        assert.equal((await c.query("select 1 from pos." + table)).rowCount, 1);
      for (const table of [
        "sales_order",
        "receipt",
        "cash_move",
        "payment",
        "stock_move",
      ])
        assert.equal((await c.query("select 1 from pos." + table)).rowCount, 0);
    });
    await page.getByRole("link", { name: /Buka akses usaha/ }).click();
    await title("Sesi aktif");
    await page
      .locator("#scope")
      .selectOption({ label: "Kertas Pagi · Outlet Utama" });
    await btn("Gunakan akses").click();
    await page
      .locator("p[role=status]")
      .filter({ hasText: "Kertas Pagi" })
      .waitFor();
    await btn("Keluar").click();
    await title("Masuk");
    console.log(
      "PASS",
      width,
      "signup, SMTP verify, login, keyboard, touch, themes, modules saved, isolated practice, resume, select scope, logout",
      {
        360: "(response cut after 201, reloaded)",
        768: "(response cut after 201, resubmitted with another name)",
        1024: "(first attempt failed, retried with the same key)",
        1440: "(second tab submitted the same form)",
      }[width],
    );
    await context.close();
  }
} finally {
  await browser.close();
  await app.close();
  await db.end();
  sink.close();
}
