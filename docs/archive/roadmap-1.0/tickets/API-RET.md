# API-RET · Retur, penukaran dan refund · layanan dan data

Tahap 05 · Gelombang 05 · FR-RET · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CSH, API-QRP, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-RET / AC-RET · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan persetujuan nilai, disposisi barang dan pengembalian dana ke kanal asal. Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar.

Tabel utama · return_line, refund, refund_allocation, stock_move  
Event fitur · return.accepted

- POST /api/v1/returns · requestReturn (SDD)
- POST /api/v1/returns/{id}/inspect · inspectReturn (Usulan)
- POST /api/v1/returns/{id}/approve · approveReturn (Usulan)
- POST /api/v1/returns/{id}/dispose · disposeReturn (Usulan)
- POST /api/v1/returns/{id}/refunds · createRefund (Usulan)
- GET /api/v1/refunds/{id} · getRefund (Usulan)

## Kriteria penerimaan

- [ ] Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

## Skenario uji

RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang. Barang rusak masuk karantina. Timeout refund mempertahankan ID lama. Kanal tanpa dukungan wajib bukti manual dan persetujuan.

- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RET, API-REC, API-CRM, API-CLS, API-DEP, API-RTL  
**Status awal** — Belum mulai
