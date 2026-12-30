# UI-REC · Rekonsiliasi pencairan · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-REC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-REC, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-REC / AC-REC · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Keuangan menjalankan alur Impor → Cocokkan referensi → Bandingkan neto → Sahkan. Cocokkan baris ke pembayaran lalu batch ke bank. Pisahkan biaya, koreksi, refund dan keterlambatan. Simpan versi berkas dan pencocok.

Layar /finance · Impor pencairan, mutasi, pencocokan, kasus

- POST /api/v1/settlements/{id}/match · matchPayout (SDD)

## Kriteria penerimaan

- [ ] Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

## Skenario uji

Impor ulang batch yang berselisih Rp1.000. Tampilkan satu kasus yang bisa ditelusuri sampai penerimaan.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai
