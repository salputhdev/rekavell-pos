# UI-PAY · Pembayaran campuran dan EDC · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-PAY · P1 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-PAY, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PAY / AC-PAY · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Tentukan bagian → Terima → Cek saldo → Selesaikan. Catat referensi EDC dan bukti persetujuan tanpa data kartu rahasia. Pisahkan alokasi per kanal. Blokir selisih di atas saldo kecuali kembalian tunai.

Layar /pos · Bagi pembayaran, EDC, pembayaran sebagian

- POST /api/v1/orders/{id}/pay · payOrder (SDD)

## Kriteria penerimaan

- [ ] Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

## Skenario uji

Setelah tunai Rp40.000, gagalkan QR Rp60.000. Tampilkan hanya saldo terutang dan tahan pengulangan tunai.

- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
