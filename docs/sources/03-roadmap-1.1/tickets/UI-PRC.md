# UI-PRC · Satuan dan harga bertingkat · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-PRC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-PRC, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PRC / AC-PRC · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Admin katalog menjalankan alur Pilih unit → Tentukan harga → Simulasikan → Terbitkan. Rasio harus positif. Dahulukan harga outlet untuk unit dan tingkat yang cocok. Simpan versi harga, faktor serta aturan terpilih di baris jual.

Layar /office · Satuan, daftar harga, grosir, simulasi

- POST /api/v1/prices/versions · publishPrice (SDD)
- GET /api/v1/prices/{id} · getPrice (Usulan)

## Kriteria penerimaan

- [ ] Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

## Skenario uji

Simulasikan harga kotak dan buah. Cegah periode bertumpuk dan minta konfirmasi saat harga keranjang berubah.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai
