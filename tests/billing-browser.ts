import { chromium, type Page } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { Client } from "pg";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { start } from "../apps/api/server";
import { inbox } from "./inbox";
import { stock } from "./exports";
import { ledger } from "./outlet-ledger";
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
const inspect = inspector("billing", process.env.BILLING_TEMP);
const heading = (p: Page, name: string) =>
  p.getByRole("heading", { name, exact: true });
try {
  const person = async (options: Parameters<typeof browser.newContext>[0]) =>
    (await browser.newContext(options)).newPage();
  const owner = await person({ viewport: { width: 1024, height: 900 } }),
    staff = await person({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
    });
  await found(owner, uuid() + "@example.org", "Rizal", "Warung Paket");
  await button(owner, "Sudah disimpan").click();
  const {
    rows: [{ tenant, outlet }],
  } = await admin.query(
    "select t.id tenant,o.id outlet from pos.tenant t join pos.outlet o on o.tenant_id=t.id where t.name='Warung Paket'",
  );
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
  await pick(staff, "Warung Paket · Outlet Utama");
  assert.equal(
    await staff.getByRole("link", { name: "Paket dan tagihan" }).count(),
    0,
  );
  await staff.goto(url + "/billing");
  await heading(staff, "Khusus pemilik").waitFor();
  assert.equal(await staff.getByText(/Rp59/).count(), 0);

  // Two more outlets during the trial.
  await owner.goto(url + "/outlets");
  for (const name of ["Cabang Dago", "Cabang Riau"]) {
    await owner.getByLabel("Nama outlet").fill(name);
    await button(owner, "Buat outlet").click();
    await owner.getByRole("article", { name }).waitFor();
  }
  await owner.goto(url);
  await owner.getByRole("link", { name: "Paket dan tagihan" }).click();
  const now = owner.getByRole("region", { name: "Paket sekarang" }),
    bill = owner.getByRole("region", { name: "Tagihan" }),
    offer = (name: string) => owner.getByRole("article", { name, exact: true });
  await now.getByText("3 dari 10").waitFor();
  await now.getByText(/WIB/).first().waitFor();

  // More outlets than the plan allows: none chosen, then one chosen by keyboard.
  await offer("Business")
    .getByText("Pilih 1 outlet yang tetap aktif")
    .waitFor();
  owner.once("dialog", (d) => d.accept());
  await button(owner, "Pilih Business").click();
  await owner.getByText(/Pilih outlet aktif sesuai jumlah/).waitFor();
  await owner.waitForFunction(() =>
    document.activeElement?.textContent?.startsWith("Pilih outlet aktif"),
  );
  await offer("Professional").getByLabel("Outlet Utama").focus();
  await owner.keyboard.press("Space");
  await offer("Professional").getByLabel("Cabang Dago").check();
  await inspect(owner, "trial");
  let asked = "";
  owner.once("dialog", (d) => {
    asked = d.message();
    return d.accept();
  });
  await button(owner, "Pilih Professional").click();
  await owner.getByText(/Tagihan Professional dibuat/).waitFor();
  assert.match(asked, /^Cabang Riau akan diarsipkan/);
  await bill.getByText("Akan diarsipkan: Cabang Riau.").waitFor();
  await bill.getByText("Rp249.000").waitFor();

  // The reply to the payment is lost. Sending it again pays once.
  const keys: string[] = [];
  await owner.route("**/api/v1/iam/subscription/pay", async (route) => {
    keys.push(route.request().headers()["idempotency-key"]);
    if (keys.length > 1) return route.continue();
    await route.abort("failed");
  });
  await button(owner, "Bayar dengan simulasi").click();
  await owner.getByText(/Respons terputus/).waitFor();
  await inspect(owner, "invoice");
  await button(owner, "Bayar dengan simulasi").click();
  await owner.getByText("Pembayaran simulasi diterima.").waitFor();
  assert.equal(keys[0], keys[1]);
  await heading(owner, "Professional").first().waitFor();
  await now.getByText("2 dari 2").waitFor();
  await now.getByText("Aktif", { exact: true }).waitFor();
  const months = async () =>
    (
      await admin.query(
        "select count(*)::int n from pos.platform_invoice_term where tenant_id=$1 and applied_at is not null",
        [tenant],
      )
    ).rows[0].n;
  assert.equal(await months(), 1);
  await owner.goto(url + "/outlets");
  await owner.getByText(/2 dari 2 outlet terpakai/).waitFor();
  await heading(owner, "Cabang Riau").waitFor();
  // UI-OUT: the limit explains itself.
  await owner.getByLabel("Nama outlet").fill("Cabang Lebih");
  await button(owner, "Buat outlet").click();
  await owner.getByText(/Batas jumlah outlet tercapai/).waitFor();
  await owner.getByRole("link", { name: "Paket", exact: true }).click();

  // Downgrade: choose, schedule, take back, schedule again and pay.
  await offer("Starter").getByLabel("Outlet Utama").check();
  owner.once("dialog", (d) => d.accept());
  await button(owner, "Pilih Starter").click();
  await button(owner, "Jadwalkan dulu, bayar nanti").click();
  await now.getByText(/Turun ke Starter pada/).waitFor();
  await inspect(owner, "scheduled");
  await button(owner, "Batalkan rencana ini").click();
  await owner.getByText("Paket Professional dilanjutkan.").waitFor();
  await offer("Starter").getByLabel("Outlet Utama").check();
  owner.once("dialog", (d) => d.accept());
  await button(owner, "Pilih Starter").click();
  await button(owner, "Bayar dengan simulasi").click();
  await now.getByText(/Sudah dibayar/).waitFor();
  assert.equal(await button(owner, "Pilih Business").count(), 0);

  // The period ends with an open shift at the closing outlet.
  const {
    rows: [dago],
  } = await admin.query(
    "select o.id,l.id place from pos.outlet o join pos.stock_location l on l.outlet_id=o.id where o.tenant_id=$1 and o.name='Cabang Dago'",
    [tenant],
  );
  const {
    rows: [main],
  } = await admin.query(
    "select l.id,m.id member from pos.stock_location l join pos.membership m on m.tenant_id=l.tenant_id and m.display_name='Nadia' where l.outlet_id=$1",
    [outlet],
  );
  await stock(admin, tenant, "Pulpen");
  const books = await ledger(
    admin,
    tenant,
    { outlet: dago.id, location: dago.place, member: main.member },
    main.id,
  );
  for (const kind of ["orders", "grants", "stock", "transfers"] as const)
    await books[kind](false);
  await books.report("2026-12-31");
  await admin.query(
    "update pos.subscription set starts_at=starts_at-interval '35 days',ends_at=ends_at-interval '35 days',change_at=change_at-interval '35 days' where tenant_id=$1",
    [tenant],
  );
  await now.getByText(/menunggu outlet yang akan ditutup/).waitFor();
  await button(owner, "Terapkan sekarang").click();
  await owner.getByText("1 shift belum ditutup").waitFor();
  await inspect(owner, "held");
  await books.shifts(false);
  await heading(owner, "Starter").first().waitFor();
  await now.getByText("1 dari 1").waitFor();

  // Arrears, then read-only with the reason and the way out.
  const late = (days: number) =>
    admin.query(
      "update pos.subscription set starts_at=now()-interval '60 days',ends_at=now()-$2*interval '1 day' where tenant_id=$1",
      [tenant, days],
    );
  await late(2);
  await now.getByText("Masa tenggang").waitFor();
  await now.getByText(/Semua fitur tetap berjalan sampai/).waitFor();
  await late(8);
  await now.getByText("Hanya baca").waitFor();
  await now.getByText(/Struk lama tetap bisa disinkronkan/).waitFor();
  await inspect(owner, "readonly");
  await owner.goto(url + "/outlets");
  await owner.getByText(/1 laporan harian tersimpan/).waitFor();
  await owner.getByLabel("Nama outlet").fill("Cabang Baru");
  await button(owner, "Buat outlet").click();
  await owner.getByText(/Masa bayar sudah berakhir/).waitFor();
  await owner.getByRole("link", { name: "Paket", exact: true }).click();
  await button(owner, "Perpanjang Starter").click();
  await button(owner, "Bayar dengan simulasi").click();
  await now.getByText("Aktif", { exact: true }).waitFor();

  // Stop, then take it back.
  await now.getByText("Berhenti berlangganan").click();
  owner.once("dialog", (d) => d.accept());
  await button(owner, "Berhenti di akhir periode").click();
  await now.getByText(/Langganan berhenti pada/).waitFor();
  await button(owner, "Batalkan rencana ini").click();
  await now.getByText("Berhenti berlangganan").waitFor();
  await bill.getByText("Riwayat tagihan").click();
  await bill.getByText(/Mulai paket Professional · Rp249.000/).waitFor();
  await admin.query("delete from public.pos_stepup");
  await heading(owner, "Verifikasi pemilik").waitFor();
  assert.equal(await owner.getByText(/RKV-/).count(), 0);
  console.log(
    "PASS BILLING browser outlets chosen by keyboard, lost payment reply pays once, downgrade scheduled, taken back and held by a shift, grace and read-only explain the way out, stop, staff and expired proof refused, 360/768/1024/1440 light and dark",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
