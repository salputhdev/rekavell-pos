# UI-RET · Retur, penukaran dan refund · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-RET · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-RET, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RET / AC-RET · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Ajukan → Periksa fisik → Otorisasi → Kembalikan dana. Hitung sisa dari unit dan nilai neto asli dikurangi retur selesai serta tertunda. Tautkan penukaran ke penjualan pengganti. Pisahkan status fisik dan dana.

Layar /pos · Cari struk, retur, inspeksi, refund, tukar

- POST /api/v1/returns · requestReturn (SDD)
- POST /api/v1/returns/{id}/inspect · inspectReturn (Usulan)
- POST /api/v1/returns/{id}/approve · approveReturn (Usulan)
- POST /api/v1/returns/{id}/dispose · disposeReturn (Usulan)
- POST /api/v1/returns/{id}/refunds · createRefund (Usulan)
- GET /api/v1/refunds/{id} · getRefund (Usulan)

## Kriteria penerimaan

- [ ] Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

## Skenario uji

Ajukan dua retur untuk unit terakhir. Tampilkan satu izin saja dan tahan refund ambigu pada referensi semula.

- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai
