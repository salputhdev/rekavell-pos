# API-DSC · Diskon, voucher dan paket · layanan dan data

Tahap 05 · Gelombang 04 · FR-DSC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SAL, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-DSC / AC-DSC · SDD V09 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kaitkan persetujuan penelaah dengan revisi dan distribusikan sisa rupiah secara deterministik. Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval.

Tabel utama · discount_allocation, redemption, approval  
Event fitur · discount.applied

- POST /api/v1/orders/{id}/discounts · applyDiscount (SDD)
- POST /api/v1/orders/{id}/discount-requests · requestDiscount (Usulan)
- POST /api/v1/approvals/{id}/decisions · decideApproval (Usulan)

## Kriteria penerimaan

- [ ] Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

## Skenario uji

APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline. Jika kuota habis, tampilkan selisih dan minta konfirmasi. Perubahan isi membatalkan persetujuan lama.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DSC, API-CSH  
**Status awal** — Belum mulai
