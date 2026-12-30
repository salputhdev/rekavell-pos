# UI-DEP · Uang muka dan paket layanan · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-DEP · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DEP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-DEP / AC-DEP · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Terima DP → Tautkan → Catat penggunaan → Lunasi. Pisahkan kas yang masuk dari penghasilan layanan selesai. Pemakaian paket berdasarkan sesi terlaksana. Pembatalan mengikuti syarat yang diterima saat pesan.

Layar /services · Uang muka, saldo, paket, sesi, riwayat

- POST /api/v1/jobs/{id}/deposits · applyDeposit (SDD)
- POST /api/v1/packages/{id}/usages · redeemSession (Usulan)

## Kriteria penerimaan

- [ ] Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

## Skenario uji

Gunakan DP Rp30.000 satu kali dan ulangi penyelesaian sesi. Tagihan tersisa Rp50.000 dan empat sesi.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai
