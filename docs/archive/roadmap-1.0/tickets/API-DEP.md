# API-DEP · Uang muka dan paket layanan · layanan dan data

Tahap 05 · Gelombang 08 · FR-DEP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-JOB, API-CSH, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-DEP / AC-DEP · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan penerimaan DP, pemakaian saldo dan konsumsi sesi dengan batas per sumber. Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai.

Tabel utama · deposit_ledger, deposit_allocation, package_usage  
Event fitur · deposit.applied

- POST /api/v1/jobs/{id}/deposits · applyDeposit (SDD)
- POST /api/v1/packages/{id}/usages · redeemSession (Usulan)

## Kriteria penerimaan

- [ ] Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

## Skenario uji

DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda. DP melebihi tagihan ditolak. Sisa DP setelah revisi perlu penyelesaian yang diotorisasi.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DEP, API-COM, API-RTL  
**Status awal** — Belum mulai
