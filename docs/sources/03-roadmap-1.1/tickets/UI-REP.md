# UI-REP · Dasbor dan laporan operasional · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-REP · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-REP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-REP / AC-REP · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Pilih filter → Lihat tren → Telusuri dokumen → Ekspor. Tampilkan omzet, neto, HPP, margin, jumlah struk, retur, selisih, stok dan kesegaran data. Arsipkan parameter ekspor serta waktu pembuatan.

Layar /office · Ringkasan, penjualan, margin, stok, kas, ekspor

- POST /api/v1/reports/exports · buildExport (SDD)
- GET /api/v1/reports/exports/{id} · getExport (Usulan)
- GET /api/v1/reports/sales · salesSummary (Usulan)

## Kriteria penerimaan

- [ ] Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

## Skenario uji

Cabut hak di tengah ekspor. Tolak unduhan dan tandai ringkasan sementara jika ada register tertinggal.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai
