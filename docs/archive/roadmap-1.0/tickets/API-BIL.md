# API-BIL · Langganan platform · layanan dan data

Tahap 05 · Gelombang 02 · FR-BIL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-BIL / AC-BIL · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan invoice platform dari dana merchant dan kunci pemakaian kuota saat aktivasi. Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko.

Tabel utama · subscription, platform_invoice, entitlement, quota_usage  
Event fitur · entitlement.changed

- POST /api/v1/subscriptions/{id}/change · changePlan (SDD)
- GET /api/v1/subscriptions/{id} · getPlan (Usulan)

## Kriteria penerimaan

- [ ] Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

## Skenario uji

PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah. Tunggakan memasuki masa tenggang. Lindungi ekspor, sinkronisasi lama dan penutupan shift. Tidak ada penghapusan karena batas paket.

- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-BIL, API-DEV, API-OPS, API-OFF  
**Status awal** — Belum mulai
