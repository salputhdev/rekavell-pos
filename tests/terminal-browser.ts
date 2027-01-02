import { chromium, type Page } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { Client } from "pg";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { start } from "../apps/api/server";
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
const { signup, pick, found } = walk(sink);
const inspect = inspector("terminal", process.env.TERMINAL_TEMP);
const card = (p: Page, name: string) =>
  p.getByRole("article", { name, exact: true });
const accept = (p: Page) => p.once("dialog", (d) => d.accept());
const page = url + "/settings/terminal";
try {
  const person = async (options: Parameters<typeof browser.newContext>[0]) => {
    const context = await browser.newContext(options);
    // The system print dialog would block the test. Count the calls instead.
    await context.addInitScript(() => {
      window.print = () => {
        document.documentElement.dataset.printed = String(
          Number(document.documentElement.dataset.printed ?? 0) + 1,
        );
      };
    });
    return context.newPage();
  };
  const desktop = { viewport: { width: 1024, height: 900 } },
    touch = { viewport: { width: 360, height: 800 }, hasTouch: true };
  const owner = await person(desktop),
    boss = await person(desktop),
    clerk = await person(touch);
  await found(owner, uuid() + "@example.org", "Rizal", "Warung Terminal");
  await button(owner, "Sudah disimpan").click();
  const place = "Warung Terminal · Outlet Utama";
  const hire = async (p: Page, role: string) => {
    const email = uuid() + "@example.org";
    await owner.getByLabel("Email staf").fill(email);
    await owner.getByLabel("Peran staf").selectOption(role);
    await button(owner, "Kirim undangan").click();
    const token = await sink.next();
    await owner.getByText(/Undangan terkirim/).waitFor();
    const password = await signup(p, email, true);
    await p.getByRole("link", { name: "Terima undangan staf" }).click();
    await p.getByLabel("Kode undangan").fill(token);
    await button(p, "Gabung ke usaha").click();
    await p.getByText(/Undangan diterima/).waitFor();
    await pick(p, place);
    return { email, password };
  };
  await hire(boss, "manager");
  const nadia = await hire(clerk, "cashier");

  // A cashier cannot set up, and is told who can.
  await clerk.getByRole("link", { name: "Terminal kasir" }).click();
  await clerk.getByText(/Minta kepala toko memasangkan/).waitFor();
  assert.equal(await clerk.getByLabel("Nama terminal").count(), 0);

  // The manager sets up the counter they are standing at, by keyboard.
  await boss.getByRole("link", { name: "Terminal kasir" }).click();
  const add = async (n: number) => {
    await boss.getByLabel("Nama terminal").focus();
    await boss.keyboard.type("Kasir " + n);
    await boss.keyboard.press("Tab");
    await boss.keyboard.type("Laci " + n);
    await boss.keyboard.press("Enter");
    await card(boss, "Kasir " + n).waitFor();
  };
  await add(1);
  await boss.waitForFunction(() =>
    document.activeElement?.textContent?.startsWith("Terminal dan laci dibuat"),
  );
  await add(2);
  const code = async (n: number) => {
    const c = card(boss, "Kasir " + n);
    await c.getByLabel("Laci").selectOption({ label: "Laci " + n });
    await c.getByRole("button", { name: "Buat kode pemasangan" }).click();
    return c.locator("code").innerText();
  };
  const first = await code(1);
  assert.match(first, /^([0-9A-Z]{4}-){7}[0-9A-Z]{4}$/);
  await inspect(boss, "code");
  // The reply is lost after the server has paired. Sending again is safe.
  let tries = 0;
  await boss.route("**/registers/*/pair", async (route) => {
    if (++tries > 1) return route.continue();
    await route.fetch();
    await route.abort("failed");
  });
  const here = boss.getByRole("region", { name: "Perangkat ini" });
  await card(boss, "Kasir 1")
    .getByRole("button", { name: "Pasangkan", exact: true })
    .click();
  await boss.getByText(/Respons terputus/).waitFor();
  await boss.unroute("**/registers/*/pair");
  assert.equal(tries, 1);
  // Nothing of the reply arrived, so this browser does not know it is paired.
  await boss.context().clearCookies({ name: /^pos_device_/ });
  await card(boss, "Kasir 1").getByText("Perlu disiapkan").waitFor();
  await boss.getByText(/Belum terpasang\. Pilih terminal/).waitFor();
  assert.equal(await here.count(), 0);
  await button(boss, "Kirim ulang").click();
  await here.getByText("Belum aktif").waitFor();
  const activate = here.getByRole("button", { name: "Aktifkan terminal" });
  assert.equal(await activate.isDisabled(), true);
  await here.getByRole("button", { name: "Cetak halaman uji" }).click();
  await boss.waitForFunction(
    () => document.documentElement.dataset.printed === "1",
  );
  // Only the ticket is on the paper.
  await boss.emulateMedia({ media: "print" });
  assert.equal(await boss.locator("main").isVisible(), false);
  const paper = boss.locator(".terminal-print");
  assert.match(await paper.innerText(), /Kasir 1[\s\S]*Laci 1/);
  await boss.emulateMedia({ media: "print", colorScheme: "dark" });
  assert.equal(
    await paper.evaluate((el) => getComputedStyle(el).color),
    "rgb(0, 0, 0)",
  );
  await boss.emulateMedia({ media: "screen", colorScheme: "light" });
  assert.equal(await paper.isVisible(), false);
  await inspect(boss, "test");
  await here.getByLabel(/Kertas keluar/).check();
  await here.getByRole("button", { name: "Catat hasil uji" }).click();
  // Both answers are required.
  assert.equal(await here.getByText(/Printer dan laci sudah/).count(), 0);
  await here.getByLabel(/Laci di meja ini adalah Laci 1/).check();
  await here.getByRole("button", { name: "Catat hasil uji" }).click();
  await here.getByText(/Printer dan laci sudah diperiksa/).waitFor();
  assert.equal(await activate.isDisabled(), true);
  await here.getByRole("button", { name: "Mulai sinkron awal" }).click();
  await here.getByText(/Data awal tersimpan di perangkat/).waitFor();
  await activate.click();
  await here.getByText(/Tab ini memegang terminal/).waitFor();
  await inspect(boss, "active");

  // AC-DEV: a second tab is refused until it takes over, then the first is out.
  const rival = await boss.context().newPage();
  rival.setDefaultTimeout(9500);
  await rival.goto(page);
  await rival.getByText(/dipakai di tab atau jendela lain/).waitFor();
  await here.getByText(/Tab ini memegang terminal/).waitFor();
  await button(rival, "Pakai di tab ini").click();
  await rival.getByText(/Tab ini memegang terminal/).waitFor();
  await here.getByText(/dipakai di tab atau jendela lain/).waitFor();
  await rival.close();
  await boss.reload();
  // A reload is a new tab. No other tab is alive, so it takes its place back.
  await here.getByText(/Tab ini memegang terminal/).waitFor();

  // Another counter: the code is typed there by the manager, then a cashier
  // signs in on the same device. The device stays, the person changes.
  const tablet = await person(touch);
  tablet.setDefaultTimeout(9500);
  const typed = (await code(2)).toLowerCase();
  const session = (await boss.context().cookies()).filter(
    (c) => c.name === "pos_session",
  );
  await tablet.context().addCookies(session);
  await tablet.goto(page);
  const remote = card(tablet, "Kasir 2");
  await remote.getByText("Pasangkan perangkat ini").tap();
  await remote.getByLabel("Laci").selectOption({ label: "Laci 2" });
  await remote.getByLabel("Kode pemasangan").fill(typed);
  await remote.getByRole("button", { name: "Pasangkan", exact: true }).tap();
  const there = tablet.getByRole("region", { name: "Perangkat ini" });
  await there.getByRole("button", { name: "Cetak halaman uji" }).tap();
  await there.getByLabel(/Kertas keluar/).check();
  await there.getByLabel(/Laci 2/).check();
  await there.getByRole("button", { name: "Catat hasil uji" }).tap();
  await there.getByRole("button", { name: "Mulai sinkron awal" }).tap();
  await there.getByText(/Data awal tersimpan di perangkat/).waitFor();
  await there.getByRole("button", { name: "Aktifkan terminal" }).tap();
  await there.getByText(/Tab ini memegang terminal/).waitFor();
  // Two registers hold their own terminal at the same time.
  await here.getByText(/Tab ini memegang terminal/).waitFor();
  // A used code does nothing on a third browser.
  const third = await person(desktop);
  await third.context().addCookies(session);
  await third.goto(page);
  await card(third, "Kasir 2")
    .getByText(/Chrome/)
    .waitFor();
  assert.equal(
    await card(third, "Kasir 2").getByLabel("Kode pemasangan").count(),
    0,
  );
  await third.close();
  await tablet.context().clearCookies({ name: "pos_session" });
  await tablet.goto(url);
  await tablet.getByLabel("Email").fill(nadia.email);
  await tablet.getByLabel("Kata sandi", { exact: true }).fill(nadia.password);
  await button(tablet, "Masuk").tap();
  await tablet.getByRole("heading", { name: "Sesi aktif" }).waitFor();
  await pick(tablet, place);
  await tablet.goto(page);
  await there.getByText(/Tab ini memegang terminal/).waitFor();
  await there.getByText("Kasir 2", { exact: true }).waitFor();
  assert.equal(await tablet.getByText("Cabut terminal").count(), 0);
  await inspect(tablet, "cashier");

  // The cashier picks a PIN, leaves, and comes back with six digits.
  const mine = tablet.getByRole("region", { name: "PIN kasir" });
  const choose = async (
    pin: string,
    again = pin,
    secret: string = nadia.password,
  ) => {
    await mine.getByLabel("PIN baru").fill(pin);
    await mine.getByLabel("Ulangi PIN").fill(again);
    await mine.getByLabel("Kata sandi akun").fill(secret);
    await mine.getByRole("button", { name: /PIN/ }).tap();
  };
  await choose("123456");
  await tablet.getByText(/terlalu mudah ditebak/).waitFor();
  await choose("482915", "482916");
  await tablet.getByText("Kedua PIN belum sama.").waitFor();
  await choose("482915", "482915", "salah-sandi");
  await tablet.getByText(/Kata sandi salah/).waitFor();
  await mine.getByText("Belum dibuat").waitFor();
  await choose("482915");
  await tablet.getByText(/PIN tersimpan/).waitFor();
  await mine.getByText("Aktif", { exact: true }).waitFor();
  await inspect(tablet, "pin-set");
  await tablet.goto(url);
  await button(tablet, "Keluar").tap();
  await tablet.getByRole("heading", { name: "Siapa yang bertugas?" }).waitFor();
  await tablet.getByText("Kasir 2 · Outlet Utama").waitFor();
  await inspect(tablet, "pin-names");
  // The e-mail form stays one tap away, in both directions.
  await button(tablet, "Masuk dengan email").tap();
  await tablet.getByLabel("Email").waitFor();
  await button(tablet, "Masuk dengan PIN").tap();
  await button(tablet, "Nadia").tap();
  const digits = tablet.getByLabel("PIN, 6 angka");
  await digits.fill("111111");
  await tablet.getByText("PIN salah. Coba lagi.").waitFor();
  assert.equal(await digits.inputValue(), "");
  await tablet.waitForFunction(() => document.activeElement?.id === "pin");
  await inspect(tablet, "pin-wrong");
  await tablet.keyboard.type("482915");
  await tablet.getByRole("heading", { name: "Sesi aktif" }).waitFor();
  // The outlet is already chosen, and only cashier pages are offered.
  await tablet.getByText(/Masuk dengan PIN, hanya untuk kasir/).waitFor();
  await tablet.getByRole("status").getByText(place).waitFor();
  assert.equal(
    await tablet.getByRole("link", { name: "Tim dan akses" }).count(),
    0,
  );
  await inspect(tablet, "pin-in");
  await tablet.getByRole("link", { name: "Terminal kasir" }).tap();
  await there.getByText(/Tab ini memegang terminal/).waitFor();
  assert.equal(await mine.count(), 0);

  // The tablet is lost with an open shift. Its login ends, the reason stays.
  const {
    rows: [e],
  } = await admin.query(
    `select e.tenant_id,e.id device_epoch_id,e.register_id,e.drawer_id,e.outlet_id,(select id from pos.membership m where m.tenant_id=e.tenant_id limit 1) cashier_id
 from pos.device_epoch e join pos.register r on r.id=e.register_id join pos.tenant t on t.id=e.tenant_id where r.code='Kasir 2' and t.name='Warung Terminal' and e.closed_at is null`,
  );
  await admin.query(
    `insert into pos.shift(tenant_id,device_epoch_id,register_id,drawer_id,outlet_id,cashier_id,business_date,timezone,opened_at,state)
 values($1,$2,$3,$4,$5,$6,'2027-01-02','Asia/Jakarta',now(),'open')`,
    [
      e.tenant_id,
      e.device_epoch_id,
      e.register_id,
      e.drawer_id,
      e.outlet_id,
      e.cashier_id,
    ],
  );
  const two = card(boss, "Kasir 2");
  await two.getByText("Cabut terminal").click();
  await two.getByLabel("Alasan cabut").fill("Tablet hilang");
  accept(boss);
  await two.getByRole("button", { name: "Cabut perangkat" }).click();
  await two.getByText("Karantina", { exact: true }).waitFor();
  await two.getByText("1 shift belum ditutup").waitFor();
  await two.getByText(/Jatah stok dan urutan transaksinya belum/).waitFor();
  assert.equal(
    await two.getByRole("button", { name: "Buat kode pemasangan" }).count(),
    0,
  );
  await inspect(boss, "held");
  await tablet
    .getByRole("heading", { name: /Pilih akses usaha|Masuk untuk/ })
    .waitFor();
  // Settled: the same card opens for a new device.
  await admin.query(
    "update pos.shift set state='closed',closed_at=now() where tenant_id=$1",
    [e.tenant_id],
  );
  await two.getByText("Belum terpasang").waitFor();
  await two.getByLabel("Laci").selectOption({ label: "Laci 2" });
  await two.getByRole("button", { name: "Buat kode pemasangan" }).click();
  await two.locator("code").waitFor();

  // Owners need their second factor, and the history names the terminal.
  await owner.goto(url + "/audit");
  await owner.getByRole("button", { name: "Tindak lanjuti" }).count();
  await owner
    .getByRole("heading", { name: "Perangkat terminal dicabut" })
    .first()
    .waitFor();
  await owner.goto(page);
  await card(owner, "Kasir 1").waitFor();
  await admin.query("delete from public.pos_stepup");
  await owner.getByRole("heading", { name: "Verifikasi pemilik" }).waitFor();
  console.log(
    "PASS TERMINAL browser pair with lost reply, printed ticket only, both checks required, first sync, activation, second tab refused and takeover, typed code on a tablet, cashier on the same device, PIN chosen and used with six digits, quarantine with reasons and recovery, 360/768/1024/1440 light and dark",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
