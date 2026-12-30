# API-QRP · Pembayaran QRIS dinamis · layanan dan data

Tahap 05 · Gelombang 05 · FR-QRP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CSH, INI-07, INT-03  
**Rujukan** — PRD 15, 23, 24 · FR-QRP / AC-QRP · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan niat dan reservasi sebelum memanggil gateway. Proses inbox terverifikasi dan pemulihan status. Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans.

Tabel utama · payment_attempt, stock_reservation, provider_inbox  
Event fitur · payment.updated

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/payments/{id} · getPayment (SDD)
- POST /api/v1/hooks/midtrans · receiveMidtrans (SDD)
- POST /api/v1/payments/{id}/cancel · cancelAttempt (Usulan)

## Kriteria penerimaan

- [ ] Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

## Skenario uji

PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau. Saat respons hilang, cek status dengan ID lama. Batasi pembayaran lain. Dana sukses kedua masuk kasus kelebihan bayar.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-QRP, API-RET, API-REC, API-PAY, API-FUL  
**Status awal** — Belum mulai
