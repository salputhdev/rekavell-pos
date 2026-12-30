# UI-QRP · Pembayaran QRIS dinamis · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-QRP · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-QRP, INI-08, INI-09, UI-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-QRP / AC-QRP · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Reservasi → Buat QR → Verifikasi server → Alokasikan. Satu upaya aktif per bagian tagihan. Verifikasi sumber, merchant, nominal, mata uang dan status penyedia. Serahkan barang setelah konfirmasi sesuai alur usaha.

Layar /pos · QR, hitung mundur, cek status, pembayaran ambigu

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/payments/{id} · getPayment (SDD)
- POST /api/v1/hooks/midtrans · receiveMidtrans (SDD)
- POST /api/v1/payments/{id}/cancel · cancelAttempt (Usulan)

## Kriteria penerimaan

- [ ] Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

## Skenario uji

Putuskan respons lalu putar ulang sukses dan pending terbalik. Kasir harus bisa memeriksa referensi awal tanpa QR baru.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-05  
**Status awal** — Belum mulai
