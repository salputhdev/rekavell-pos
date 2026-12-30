# API-CSH · Pembayaran tunai dan bukti jual · layanan dan data

Tahap 05 · Gelombang 04 · FR-CSH · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DSC, API-SAL, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-CSH / AC-CSH · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Finalisasi order, kas bersih, stok, alokasi, audit dan outbox dalam satu transaksi. Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit.

Tabel utama · payment, payment_allocation, cash_move, receipt, stock_move  
Event fitur · cash.accepted

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/operations/{operation_id} · getOperation (SDD)
- GET /api/v1/orders/{id}/receipt · getReceipt (Usulan)
- POST /api/v1/orders/{id}/receipt/copies · reprintReceipt (Usulan)

## Kriteria penerimaan

- [ ] Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

## Skenario uji

TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru. Uang kurang tidak melunasi. Printer mati menghasilkan opsi cetak ulang dengan nomor sama dan tanda salinan.

- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CSH, API-QRP, API-RET, API-PAY, API-OFF, API-TBL, API-DEP  
**Status awal** — Belum mulai
