import { audit } from "./axe";
import { chromium, type Page } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { Client } from "pg";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { start } from "../apps/api/server";
import { inbox } from "./inbox";
import { stock } from "./exports";
import { ledger } from "./outlet-ledger";
import { button, walk } from "./walk";
assert(localOrg(process.env.DATABASE_URL!));
assert(localOrg(process.env.MIGRATION_URL!));
const admin = new Client({ connectionString: process.env.MIGRATION_URL });
await admin.connect();
const url = process.env.APP_ORIGIN!,
  sink = await inbox(),
  app = await start(),
  browser = await chromium.launch({ executablePath: process.env.CHROME });
const { signup, pick, found } = walk(sink);
const heading = (p: Page, name: string) =>
  p.getByRole("heading", { name, exact: true });
const card = (p: Page, name: string) =>
  p.getByRole("article", { name, exact: true });
const accept = (p: Page) => p.once("dialog", (d) => d.accept());
const choices = async (p: Page) =>
  p.evaluate(async () =>
    (await (await fetch("/api/v1/session")).json()).choices.map(
      (c: { label: string }) => c.label,
    ),
  );
async function shot(p: Page, name: string) {
  if (process.env.OUTLET_TEMP)
    await p.screenshot({
      path: process.env.OUTLET_TEMP + "/" + name + ".png",
      fullPage: true,
    });
}
// Every state is checked at four widths, in both themes.
async function inspect(p: Page, name: string) {
  for (const width of [360, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    for (const colorScheme of ["light", "dark"] as const) {
      await p.emulateMedia({ colorScheme });
      await wait(400);
      await audit(p, `outlet ${name} ${width} ${colorScheme}`);
      if (width === 360 || width === 1440)
        await shot(p, `${name}-${width}-${colorScheme}`);
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.emulateMedia({ colorScheme: "light" });
}
try {
  const person = async (options: Parameters<typeof browser.newContext>[0]) =>
    (await browser.newContext(options)).newPage();
  const owner = await person({ viewport: { width: 1024, height: 900 } }),
    staff = await person({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
    });
  await found(owner, uuid() + "@example.org", "Rizal", "Warung Timur");
  await button(owner, "Sudah disimpan").click();
  const {
    rows: [{ tenant }],
  } = await admin.query(
    "select id tenant from pos.tenant where name='Warung Timur'",
  );
  const outlets = async () =>
    (
      await admin.query(
        "select id,name from pos.outlet where tenant_id=$1 order by created_at",
        [tenant],
      )
    ).rows;
  await owner.goto(url);
  await owner.getByRole("link", { name: "Outlet dan stok" }).click();
  await heading(owner, "Tambah outlet").waitFor();

  // Create. The reply is lost after the server has saved it.
  const name = owner.getByLabel("Nama outlet");
  await name.focus();
  await owner.keyboard.type("Cabang Dago");
  await owner.keyboard.press("Tab");
  await owner.keyboard.press("Tab");
  const keys: string[] = [];
  await owner.route("**/api/v1/outlets", async (route) => {
    keys.push(route.request().headers()["idempotency-key"]);
    if (keys.length > 1) return route.continue();
    await route.fetch();
    await route.abort("failed");
  });
  await owner.keyboard.press("Enter");
  await owner.getByText(/Respons terputus/).waitFor();
  await owner.waitForFunction(() =>
    document.activeElement?.textContent?.startsWith("Respons terputus"),
  );
  assert.equal(await name.inputValue(), "Cabang Dago");
  await button(owner, "Buat outlet").click();
  await owner.getByText(/Outlet dibuat/).waitFor();
  await owner.unroute("**/api/v1/outlets");
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1]);
  assert.equal((await outlets()).length, 2);
  const draft = card(owner, "Cabang Dago");
  await draft.getByText("Belum aktif").waitFor();
  assert.deepEqual(await choices(owner), ["Warung Timur · Outlet Utama"]);

  // Assign staff by invitation, then open the outlet.
  const email = uuid() + "@example.org";
  await draft.getByText("Undang staf baru").click();
  await draft.getByLabel("Email staf").fill(email);
  await inspect(owner, "draft");
  await owner.setViewportSize({ width: 1024, height: 900 });
  await button(owner, "Kirim undangan").click();
  await owner.getByText(/Undangan terkirim/).waitFor();
  const token = await sink.next();
  await signup(staff, email, true);
  await staff.getByRole("link", { name: "Terima undangan staf" }).click();
  await staff.getByLabel("Kode undangan").fill(token);
  await button(staff, "Gabung ke usaha").tap();
  await staff.getByText(/Undangan diterima/).waitFor();
  assert.deepEqual(await choices(staff), []);
  await draft.getByText(/Nadia \(Kasir\)/).waitFor();
  // A dropped check hides the page and keeps what was typed.
  const opens = draft.getByLabel("Hari usaha mulai pukul");
  await opens.fill("04:00");
  await owner.route("**/api/v1/session", (route) => route.abort("failed"));
  await owner.getByText(/Sesi belum dapat diperiksa/).waitFor();
  assert.equal(await draft.isVisible(), false);
  await owner.unroute("**/api/v1/session");
  await button(owner, "Periksa kembali").click();
  await opens.waitFor();
  assert.equal(await opens.inputValue(), "04:00");
  await button(owner, "Aktifkan outlet").click();
  await owner.getByText(/Cabang Dago aktif/).waitFor();
  await draft.getByText(/Hari usaha mulai 04:00/).waitFor();
  assert.equal((await choices(owner)).length, 2);
  await pick(staff, "Warung Timur · Cabang Dago");
  // Staff get no management link, and the page explains why.
  assert.equal(
    await staff.getByRole("link", { name: "Outlet dan stok" }).count(),
    0,
  );
  await staff.goto(url + "/outlets");
  await heading(staff, "Khusus pemilik").waitFor();
  assert.equal(await staff.getByLabel("Nama outlet").count(), 0);

  // Move an existing member through the other form.
  await name.fill("Cabang Riau");
  await owner.getByLabel("Zona waktu").selectOption("Asia/Makassar");
  await button(owner, "Buat outlet").click();
  const riau = card(owner, "Cabang Riau");
  await riau.getByText("Tugaskan anggota tim").click();
  await riau
    .getByRole("combobox", { name: /^Peran(?! staf)/ })
    .selectOption("manager");
  accept(owner);
  await button(owner, "Tugaskan").click();
  await riau.getByText(/Nadia \(Manajer\)/).waitFor();
  await staff.getByText("Pilih usaha dan outlet", { exact: true }).waitFor();

  // Archive is refused while anything is open.
  const [main, dago] = await outlets();
  await stock(admin, tenant, "Pulpen");
  const place = async (id: string) =>
    (
      await admin.query(
        "select id from pos.stock_location where outlet_id=$1",
        [id],
      )
    ).rows[0].id as string;
  const {
    rows: [nadia],
  } = await admin.query(
    "select id from pos.membership where tenant_id=$1 and display_name='Nadia'",
    [tenant],
  );
  const books = await ledger(
    admin,
    tenant,
    { outlet: dago.id, location: await place(dago.id), member: nadia.id },
    await place(main.id),
  );
  const live = card(owner, "Cabang Dago");
  const reason = live.getByLabel("Alasan");
  const close = async () => {
    accept(owner);
    await live.getByRole("button", { name: "Arsipkan", exact: true }).click();
  };
  await live.getByText("Arsipkan outlet").click();
  await reason.fill("Sewa berakhir");
  await close();
  await owner.getByText(/belum dapat diarsipkan/).waitFor();
  for (const text of [
    "1 shift belum ditutup",
    "1 pesanan belum selesai",
    "1 jatah offline belum diselesaikan",
    "1 saldo barang masih tersisa",
    "1 transfer belum selesai",
  ])
    await owner.getByText(text, { exact: true }).waitFor();
  assert.equal(await reason.inputValue(), "Sewa berakhir");
  await inspect(owner, "busy");
  await owner.setViewportSize({ width: 1024, height: 900 });
  for (const kind of ["orders", "grants", "stock", "transfers"] as const)
    await books[kind](false);
  // UI-OUT: refused while the shift is active, accepted after reconciliation.
  await close();
  const orders = owner.getByText(/pesanan belum selesai/);
  await orders.waitFor({ state: "detached" });
  await owner.getByText("1 shift belum ditutup").waitFor();
  assert.equal(await orders.count(), 0);
  await books.shifts(false);
  await books.report("2026-12-31");
  await close();
  await owner.getByText(/Cabang Dago diarsipkan/).waitFor();
  await live.waitFor({ state: "detached" });
  await owner.getByText(/1 laporan harian tersimpan/).waitFor();
  await owner.getByText(/terakhir 31 Desember 2026/).waitFor();
  assert(!(await choices(owner)).includes("Warung Timur · Cabang Dago"));
  await inspect(owner, "archived");
  await owner.setViewportSize({ width: 1024, height: 900 });

  // The only active outlet stays, with its own explanation.
  const first = card(owner, "Outlet Utama");
  await first.getByText("Arsipkan outlet").click();
  await first.getByLabel("Alasan").fill("Coba");
  accept(owner);
  await first.getByRole("button", { name: "Arsipkan", exact: true }).click();
  await owner.getByText(/outlet aktif terakhir/).waitFor();
  // Without a fresh proof the page points to verification.
  await admin.query("delete from public.pos_stepup");
  await heading(owner, "Verifikasi pemilik").waitFor();
  assert.equal(await owner.getByText("Cabang Riau").count(), 0);
  console.log(
    "PASS OUTLET browser create with lost reply, staff by invitation and assignment, activation, dropped check keeps input, blockers listed, archive after reconciliation keeps its report, staff and expired proof refused, 360/768/1024/1440 light and dark",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
