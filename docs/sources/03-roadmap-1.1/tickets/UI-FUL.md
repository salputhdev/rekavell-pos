# UI-FUL · Kanal dan pemenuhan pesanan · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-FUL · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-FUL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-FUL / AC-FUL · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pramusaji menjalankan alur Pilih kanal → Tetapkan tenggat → Siapkan → Serah terima. Kedai prabayar menunggu lunas sebelum produksi. Layanan meja dapat menagih setelah saji. Simpan bukti penyerahan dan identitas kurir secukupnya.

Layar /food · Kanal, pesanan terjadwal, pengantaran, bukti terima

- POST /api/v1/fulfillments/{id}/handover · handover (SDD)
- POST /api/v1/fulfillments · createFulfillment (Usulan)
- POST /api/v1/fulfillments/{id}/state · updateFulfillment (Usulan)

## Kriteria penerimaan

- [ ] Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

## Skenario uji

Pertahankan QR prabayar pada pending. Tiket belum boleh keluar. Ulangi serah setelah lunas.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
