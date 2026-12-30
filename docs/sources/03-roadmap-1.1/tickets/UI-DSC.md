# UI-DSC · Diskon, voucher dan paket · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-DSC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DSC, INI-08, INI-09, UI-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-DSC / AC-DSC · SDD V09 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Pilih promo → Simulasikan → Setujui → Alokasikan. Urutkan promo menurut prioritas, lalu ID. Promo eksklusif menghentikan penggabungan. Paket mengurangi komponen. Diskon manual terikat versi.

Layar /pos · Promosi, voucher, bundel, persetujuan

- POST /api/v1/orders/{id}/discounts · applyDiscount (SDD)
- POST /api/v1/orders/{id}/discount-requests · requestDiscount (Usulan)
- POST /api/v1/approvals/{id}/decisions · decideApproval (Usulan)

## Kriteria penerimaan

- [ ] Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

## Skenario uji

Ubah jumlah setelah persetujuan. Tampilkan permintaan baru dan cek jumlah tiga alokasi sama dengan diskon.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03  
**Status awal** — Belum mulai
