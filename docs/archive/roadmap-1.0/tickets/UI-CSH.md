# UI-CSH · Pembayaran tunai dan bukti jual · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-CSH · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-CSH, INI-08, INI-09, UI-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-CSH / AC-CSH · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Hitung kembali → Konfirmasi → Simpan → Cetak. Simpan sale, payment, stock move, cash move, audit dan antrean terkait secara atomik pada penyimpan otoritatif. Cetak setelah berhasil.

Layar /pos · Tunai, kembalian, selesai, riwayat, cetak ulang

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/operations/{operation_id} · getOperation (SDD)
- GET /api/v1/orders/{id}/receipt · getReceipt (Usulan)
- POST /api/v1/orders/{id}/receipt/copies · reprintReceipt (Usulan)

## Kriteria penerimaan

- [ ] Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

## Skenario uji

Putuskan koneksi sesudah commit. Buka operasi lama, pulihkan struk dan cetak ulang tanpa perintah laci kedua.

- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03, UI-QRP, INT-07  
**Status awal** — Belum mulai
