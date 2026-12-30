# UI-BIL · Langganan platform · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-BIL · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-BIL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-BIL / AC-BIL · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Mulai trial → Pilih paket → Bayar → Aktifkan → Perpanjang. Simpan hak akses per periode. Upgrade aktif setelah konfirmasi. Downgrade pada periode berikut setelah pemilik memilih cabang aktif. Tagihan platform terpisah dari kas merchant.

Layar /settings · Paket, penggunaan, tagihan, pembayaran, perubahan, berhenti

- POST /api/v1/subscriptions/{id}/change · changePlan (SDD)
- GET /api/v1/subscriptions/{id} · getPlan (Usulan)

## Kriteria penerimaan

- [ ] Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

## Skenario uji

Dua admin mengaktifkan slot terakhir. Setelah tenggang, tampilkan alasan blokir dan jalan untuk menyelesaikan transaksi lama.

- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai
