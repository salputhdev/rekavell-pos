// Browser steps shared by the team and outlet tests.
import type { Page } from "playwright";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import assert from "node:assert/strict";
import { audit } from "./axe";
import type { inbox } from "./inbox";
const url = process.env.APP_ORIGIN!;
export const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
export function walk(sink: Awaited<ReturnType<typeof inbox>>) {
  async function signup(
    p: Page,
    email: string,
    isStaff = false,
    name = "Rizal",
  ) {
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
  return { signup, pick, choose, found, invite };
}
// Checks one screen state at four widths, in both themes.
export function inspector(area: string, folder?: string) {
  return async (p: Page, name: string) => {
    const size = p.viewportSize()!;
    for (const width of [360, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      for (const colorScheme of ["light", "dark"] as const) {
        await p.emulateMedia({ colorScheme });
        await wait(400);
        await audit(p, `${area} ${name} ${width} ${colorScheme}`);
        if (folder && (width === 360 || width === 1440))
          await p.screenshot({
            path: `${folder}/${area}-${name}-${width}-${colorScheme}.png`,
            fullPage: true,
          });
      }
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await p.emulateMedia({ colorScheme: "light" });
    await p.setViewportSize(size);
  };
}
