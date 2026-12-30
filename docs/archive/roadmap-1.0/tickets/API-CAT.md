# API-CAT · Katalog dan impor · layanan dan data

Tahap 05 · Gelombang 03 · FR-CAT · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-AUD, INT-01  
**Rujukan** — PRD 15, 23, 24 · FR-CAT / AC-CAT · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Validasi impor di area sementara dan terbitkan katalog berversi secara atomik. Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah.

Tabel utama · import_row, product, variant, barcode, catalog_version  
Event fitur · catalog.published

- POST /api/v1/imports/{id}/publish · publishCatalog (SDD)
- POST /api/v1/imports · previewImport (Usulan)
- GET /api/v1/products · listProducts (Usulan)

## Kriteria penerimaan

- [ ] Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

## Skenario uji

IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang. Laporkan nomor baris bermasalah. Jangan aktifkan impor parsial tanpa keputusan eksplisit.

- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-04** · Impor ulang. Bandingkan ID impor, SKU, barcode dan saldo awal.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CAT, API-PRC, API-STK, API-SUP, API-MNU, API-BKG  
**Status awal** — Belum mulai
