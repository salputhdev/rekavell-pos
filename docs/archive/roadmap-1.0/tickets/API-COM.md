# API-COM · Komisi dan kinerja staf · layanan dan data

Tahap 05 · Gelombang 08 · FR-COM · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-JOB, API-DEP  
**Rujukan** — PRD 15, 23, 24 · FR-COM / AC-COM · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Hitung komisi dari kontribusi neto terverifikasi dan buat pembalikan saat pembatalan. Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut.

Tabel utama · commission_rule, contribution, commission_entry  
Event fitur · commission.approved

- POST /api/v1/commission-runs/{id}/approve · approveCommission (SDD)
- POST /api/v1/commission-runs · createRun (Usulan)

## Kriteria penerimaan

- [ ] Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

## Skenario uji

WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah. Aturan tidak lengkap menahan komisi, tanpa menahan pembayaran pelanggan.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-COM  
**Status awal** — Belum mulai
