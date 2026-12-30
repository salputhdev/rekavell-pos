# UI-CAT · Katalog dan impor · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-CAT · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-CAT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-CAT / AC-CAT · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Admin katalog menjalankan alur Unggah → Validasi → Pratinjau → Terbitkan. Bedakan produk fisik, bahan, jasa dan menu. Simpan barcode sebagai teks. Kombinasi kode dan satuan menunjuk satu varian aktif per usaha.

Layar /office · Katalog, kategori, varian, editor, impor, hasil validasi

- POST /api/v1/imports/{id}/publish · publishCatalog (SDD)
- POST /api/v1/imports · previewImport (Usulan)
- GET /api/v1/products · listProducts (Usulan)

## Kriteria penerimaan

- [ ] Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

## Skenario uji

Impor barcode ganda, faktor nol dan SKU kosong. Tampilkan nomor baris, perbaiki, lalu ulangi impor valid.

- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-04** · Impor ulang. Bandingkan ID impor, SKU, barcode dan saldo awal.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02, UI-SAL  
**Status awal** — Belum mulai
