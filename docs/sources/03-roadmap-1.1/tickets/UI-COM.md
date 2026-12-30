# UI-COM · Komisi dan kinerja staf · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-COM · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-COM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-COM / AC-COM · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Tetapkan kebijakan → Selesaikan jasa → Hitung → Setujui. Tarif versi saat layanan berlaku pada basis yang ditentukan. Alokasi petugas harus 100%. Retur setelah tutup menghasilkan koreksi berikutnya.

Layar /services · Karyawan, kebijakan komisi, kontribusi, rekap

- POST /api/v1/commission-runs/{id}/approve · approveCommission (SDD)
- POST /api/v1/commission-runs · createRun (Usulan)

## Kriteria penerimaan

- [ ] Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

## Skenario uji

Alihkan petugas, bagi kontribusi 60 dan 40 persen lalu batalkan. Cegah pembayaran ganda.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
