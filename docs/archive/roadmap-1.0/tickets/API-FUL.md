# API-FUL · Kanal dan pemenuhan pesanan · layanan dan data

Tahap 05 · Gelombang 07 · FR-FUL · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-KIT, API-QRP  
**Rujukan** — PRD 15, 23, 24 · FR-FUL / AC-FUL · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Ikat pemenuhan pada kanal, syarat bayar dan bukti serah yang unik. Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan.

Tabel utama · fulfillment, dispatch_attempt, handover_evidence  
Event fitur · fulfillment.delivered

- POST /api/v1/fulfillments/{id}/handover · handover (SDD)
- POST /api/v1/fulfillments · createFulfillment (Usulan)
- POST /api/v1/fulfillments/{id}/state · updateFulfillment (Usulan)

## Kriteria penerimaan

- [ ] Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

## Skenario uji

COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan. Penolakan kurir mengembalikan status ke siap diambil. Pembatalan setelah produksi perlu alasan dan penyelesaian dana.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-FUL  
**Status awal** — Belum mulai
