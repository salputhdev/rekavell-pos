# UI-OUT · Outlet dan lokasi stok · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-OUT · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-OUT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-OUT / AC-OUT · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Buat outlet → Kaitkan gudang → Tetapkan staf → Aktifkan. Satu lokasi fisik memiliki satu pemilik saldo. Setiap outlet memiliki tanggal usaha dan aturan pajak efektif.

Layar /settings · Outlet, gudang, lokasi stok, hari usaha

- POST /api/v1/outlets/{id}/archive · archiveOutlet (SDD)
- POST /api/v1/outlets · createOutlet (Usulan)
- GET /api/v1/outlets · listOutlets (Usulan)

## Kriteria penerimaan

- [ ] Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

## Skenario uji

Coba arsip saat shift aktif, lalu arsip setelah rekonsiliasi dan periksa laporan lama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai
