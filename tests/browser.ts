import { chromium } from "playwright";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { auth } from "../apps/api/server";
import { grant, b, isolated } from "./fixtures";
import { db, scoped } from "../packages/db/index";
import { audit } from "./axe";
assert.equal(process.env.FIXTURE_MODE, "isolated");
const body = {
  email: randomUUID() + "@example.org",
  password: randomUUID(),
  name: "UI",
};
isolated();
const { user } = await auth.api.signUpEmail({ body });
const [, y] = await grant(user.id);
await db.query('update public."user" set "emailVerified"=true where email=$1', [
  body.email,
]);

const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  for (const width of [360, 768, 1024, 1440]) {
    const page = await browser.newPage({
      hasTouch: true,
      viewport: { width, height: 740 },
    });
    page.setDefaultTimeout(6500);
    await page.goto("http://127.0.0.1:3100");
    const email = page.getByLabel("Email", { exact: true });
    const pass = page.locator("#password");
    const login = page.getByRole("button", { name: "Masuk", exact: true });
    await email.waitFor();
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          getComputedStyle(document.body).getPropertyValue("--surface-app") !==
            "",
      ),
    );
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.waitForTimeout(400);
      await audit(page, `masuk ${width} ${colorScheme}`);
      if (process.env.SHOTS)
        await page.screenshot({
          animations: "disabled",
          path: process.env.SHOTS + "/" + width + "-" + colorScheme + ".png",
        });
    }
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      "email",
    );
    await login.click();
    await page.getByText(/alamat email yang valid/).waitFor();
    await audit(page, `validasi ${width}`);
    await email.fill(body.email);
    await pass.fill("invalid-password");
    await page.getByLabel("Lihat kata sandi").click();
    assert.equal(await pass.getAttribute("type"), "text");
    await page.getByLabel("Sembunyikan kata sandi").click();
    {
      await login.click();
      await page.getByText(/Gagal masuk/).waitFor();
      await pass.fill(body.password);
      await login.click();
      await page.getByText("Sesi aktif").waitFor();
      const picker = page.locator("#scope");
      const apply = page.getByRole("button", { name: "Gunakan akses" });
      const draft = page.locator("#draft");
      await picker.selectOption({ label: "Usaha A · A" });
      const box = await apply.boundingBox();
      assert(box && box.height >= 44 && box.y + box.height <= 740);
      await apply.tap();
      await draft.fill("Hanya untuk A");
      for (const colorScheme of ["dark", "light"] as const) {
        await page.emulateMedia({ colorScheme });
        await page.waitForTimeout(400);
        await audit(page, `akses ${width} ${colorScheme}`);
      }
      // A failed check locks the screen without destroying unsaved work.
      await page.route("**/api/v1/session", (route) =>
        route.fulfill({ status: 503, body: "{}" }),
      );
      await page.getByText("Akses terkunci").waitFor({ timeout: 10000 });
      assert.equal(await draft.isVisible(), false);
      assert.equal(await apply.isVisible(), false);
      await audit(page, `terkunci ${width}`);
      if (process.env.SHOTS)
        await page.screenshot({
          path: process.env.SHOTS + "/" + width + "-locked.png",
        });
      await page.unroute("**/api/v1/session");
      await page.getByRole("button", { name: "Periksa kembali" }).tap();
      await draft.waitFor();
      assert.equal(await draft.inputValue(), "Hanya untuk A");
      await picker.selectOption({ label: "Usaha B · B" });
      await apply.focus();
      await page.keyboard.press("Enter");
      await page
        .getByRole("status")
        .getByText("Usaha B · B")
        .or(page.locator("p[role=status]").filter({ hasText: "Usaha B · B" }))
        .first()
        .waitFor();
      assert.equal(await draft.inputValue(), "");
      await draft.fill("Hanya untuk B");
      await page.reload();
      await draft.waitFor();
      assert.equal(await draft.inputValue(), "");
      if (process.env.SHOTS)
        await page.screenshot({
          path: process.env.SHOTS + "/" + width + "-scope.png",
        });
      if (width === 1440) {
        await scoped(b, (c) =>
          c.query(
            "update pos.role_assignment set revoked_at=now() where membership_id=$1",
            [y.membership_id],
          ),
        );
        await draft.waitFor({ state: "detached", timeout: 10000 });
        await picker.selectOption({ label: "Usaha A · A" });
        await apply.tap();
        await draft.fill("Rahasia");
        await db.query('delete from public.session where "userId"=$1', [
          user.id,
        ]);
        await email.waitFor({ timeout: 10000 });
        assert.equal(await draft.count(), 0);
        console.log("PASS screen clears on role and session revocation");
      } else await page.getByRole("button", { name: "Keluar" }).click();
      await email.waitFor();
      assert.equal(await pass.inputValue(), "");
      console.log(
        "PASS touch, switch A to B, draft cleared, reload, session ended",
      );
    }
    await page.route("**/api/v1/session", (route) =>
      route.fulfill({ status: 503, body: "{}" }),
    );
    await page.reload();
    await page.getByText(/belum dapat diperiksa/).waitFor();
    await audit(page, `gagal ${width}`);
    await page.unroute("**/api/v1/session");
    await page.getByText("Periksa kembali").click();
    await email.waitFor();
    console.log("PASS light/dark, focus, validation, visibility, retry", width);
    await page.close();
  }
} finally {
  await browser.close();
  await db.end();
}
