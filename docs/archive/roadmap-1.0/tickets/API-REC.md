# API-REC · Rekonsiliasi pencairan · layanan dan data

Tahap 05 · Gelombang 05 · FR-REC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-QRP, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-REC / AC-REC · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Cocokkan pembayaran, refund, biaya, payout dan mutasi bank per batch. Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut.

Tabel utama · payout_batch, payout_line, bank_match, fee_component  
Event fitur · payout.matched

- POST /api/v1/settlements/{id}/match · matchPayout (SDD)

## Kriteria penerimaan

- [ ] Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

## Skenario uji

PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan. Referensi asing, duplikat atau selisih nominal masuk daftar pengecualian. Koreksi perlu alasan.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-REC, API-CLS  
**Status awal** — Belum mulai
