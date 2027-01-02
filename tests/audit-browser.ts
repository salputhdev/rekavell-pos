import { chromium, type Page } from "playwright";
import assert from "node:assert/strict";
import { randomUUID as uuid } from "node:crypto";
import { Client } from "pg";
import { db } from "../packages/db";
import { localOrg } from "../packages/db/local";
import { start } from "../apps/api/server";
import { ATTEMPTS, deliver, fanOut } from "../apps/worker/notify";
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
const inspect = inspector("audit", process.env.AUDIT_TEMP);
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
  await found(owner, uuid() + "@example.org", "Rizal", "Warung Jejak");
  await button(owner, "Sudah disimpan").click();
  const {
    rows: [{ tenant }],
  } = await admin.query(
    "select id tenant from pos.tenant where name='Warung Jejak'",
  );
  // A manager joins, then becomes a cashier.
  const email = uuid() + "@example.org";
  await owner.getByLabel("Email staf").fill(email);
  await owner.getByLabel("Peran staf").selectOption("manager");
  await button(owner, "Kirim undangan").click();
  await owner.getByText(/Undangan terkirim/).waitFor();
  const token = await sink.next();
  await signup(staff, email, true);
  await staff.getByRole("link", { name: "Terima undangan staf" }).click();
  await staff.getByLabel("Kode undangan").fill(token);
  await button(staff, "Gabung ke usaha").tap();
  await staff.getByText(/Undangan diterima/).waitFor();
  await fanOut(tenant);
  await pick(staff, "Warung Jejak · Outlet Utama");
  await staff.getByRole("link", { name: "Riwayat dan pemberitahuan" }).tap();
  // The manager sees the warning but never the history.
  await heading(staff, "Peran anggota berubah").waitFor();
  assert.equal(await heading(staff, "Riwayat").count(), 0);

  await owner.goto(url);
  await owner.getByRole("link", { name: "Riwayat dan pemberitahuan" }).click();
  const list = owner.getByRole("list", { name: "Riwayat perubahan" });
  const lines = list.locator(":scope > li");
  const changes = lines.filter({
    has: heading(owner, "Peran anggota berubah"),
  });
  await changes.first().waitFor();
  assert.equal(await changes.count(), 1);
  await changes.first().getByText("Lihat detail").click();
  await changes.first().getByText("Tidak ada → Manajer").waitFor();
  const invited = lines.filter({ has: heading(owner, "Staf diundang") });
  await invited.getByText("Lihat detail").click();
  await invited.getByText(email.slice(0, 1) + "***@example.org").waitFor();
  assert.equal(await owner.getByText(email).count(), 0);

  // Change the role in another tab. Polling shows the warning, not a new read.
  const tab = await owner.context().newPage();
  await tab.goto(url + "/settings");
  await tab.getByText("Kelola akses", { exact: true }).click();
  await tab.getByLabel("Peran di outlet ini").selectOption("cashier");
  tab.once("dialog", (d) => d.accept());
  await button(tab, "Simpan peran").click();
  await tab.getByText(/Peran diperbarui/).waitFor();
  await tab.close();
  await fanOut(tenant);
  await owner.getByText(/2 kali, terakhir/).waitFor();
  // The mail server is down until the job gives up.
  for (let n = 0; n < ATTEMPTS; n++) {
    await admin.query(
      "update pos.notification_job set next_attempt_at=now() where tenant_id=$1 and state='queued'",
      [tenant],
    );
    await deliver(tenant, async () => {
      throw Error("smtp down");
    });
  }
  await button(owner, "Muat yang terbaru").click();
  await owner.waitForFunction(
    () =>
      [...document.querySelectorAll("ol h3")].filter(
        (x) => x.textContent === "Peran anggota berubah",
      ).length === 2,
  );
  const latest = changes.first();
  await latest.getByText("Lihat detail").click();
  await latest.getByText("Manajer → Kasir").waitFor();
  await latest.getByText(/Gagal terkirim · 6 percobaan/).waitFor();
  await inspect(owner, "history");

  // Resend. The timeline keeps its length.
  const before = await lines.count();
  await latest.getByRole("button", { name: "Kirim ulang email" }).click();
  await owner.getByText(/Riwayat tidak bertambah/).waitFor();
  await latest.getByText(/Menunggu kirim/).waitFor();
  await deliver(tenant);
  await button(owner, "Muat yang terbaru").click();
  await latest.getByText(/Terkirim · 7 percobaan/).waitFor();
  assert.equal(await lines.count(), before);
  assert.equal(await changes.count(), 2);
  assert.equal(sink.alerts.length, 1);

  // Follow up. A dropped check keeps the note.
  await owner.getByText("Tindak lanjuti", { exact: true }).click();
  const note = owner.getByLabel("Catatan");
  await note.fill("Sudah dikonfirmasi ke Nadia");
  await owner.route("**/api/v1/session", (route) => route.abort("failed"));
  await owner.getByText(/Sesi belum dapat diperiksa/).waitFor();
  assert.equal(await list.isVisible(), false);
  await owner.unroute("**/api/v1/session");
  await button(owner, "Periksa kembali").click();
  await note.waitFor();
  assert.equal(await note.inputValue(), "Sudah dikonfirmasi ke Nadia");
  await button(owner, "Tandai selesai").click();
  await owner.getByText("Tindak lanjut dicatat di riwayat.").waitFor();
  await owner.getByText("Semua pemberitahuan sudah ditindaklanjuti.").waitFor();
  const closed = lines.filter({
    has: heading(owner, "Pemberitahuan ditindaklanjuti"),
  });
  await closed.getByText("Lihat detail").click();
  await closed.getByText("Sudah dikonfirmasi ke Nadia").waitFor();

  // One subject, then one outlet.
  await button(owner, "Lihat semua riwayat Nadia").first().click();
  await owner.getByText(/Hanya menampilkan Nadia/).waitFor();
  await lines
    .filter({ has: heading(owner, "Usaha dibuat") })
    .waitFor({ state: "detached" });
  await closed.waitFor();
  assert.equal(await lines.count(), 3);
  await button(owner, "Tampilkan semua").click();
  await owner.getByLabel("Outlet").selectOption({ label: "Outlet Utama" });
  await changes.first().waitFor();
  await inspect(owner, "clear");

  // The history call fails on its own without hiding the rest.
  await owner.route("**/api/v1/audit-events?*", (r) => r.abort("failed"));
  await button(owner, "Muat yang terbaru").click();
  await owner.getByText(/Riwayat belum dapat dimuat/).waitFor();
  await owner.unroute("**/api/v1/audit-events?*");
  await button(owner, "Muat yang terbaru").click();
  await owner.getByText(/Riwayat belum dapat dimuat/).waitFor({
    state: "detached",
  });

  // The role change ended the manager's session. An expired proof hides the
  // history from the owner.
  await heading(staff, "Pilih akses usaha").waitFor();
  assert.equal(await staff.getByText("Nadia").count(), 0);
  await admin.query("delete from public.pos_stepup");
  await heading(owner, "Verifikasi pemilik").waitFor();
  assert.equal(await owner.getByText("Nadia").count(), 0);
  console.log(
    "PASS AUDIT browser old and new values, masked contact, failed mail resent without a new history line, grouped warning, follow-up note survives a dropped check, filters, manager and expired proof limits, 360/768/1024/1440 light and dark",
  );
} finally {
  await browser.close();
  await app.close();
  await db.end();
  await admin.end();
  sink.close();
}
