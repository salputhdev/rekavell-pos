# API-REP · Dasbor dan laporan operasional · layanan dan data

Tahap 05 · Gelombang 06 · FR-REP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CLS, API-AUD, API-OPS  
**Rujukan** — PRD 15, 23, 24 · FR-REP / AC-REP · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Bangun proyeksi berpenanda waktu, ekspor privat dan verifikasi ulang hak saat unduh. Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data.

Tabel utama · report_job, projection_cursor, file_grant  
Event fitur · export.ready

- POST /api/v1/reports/exports · buildExport (SDD)
- GET /api/v1/reports/exports/{id} · getExport (Usulan)
- GET /api/v1/reports/sales · salesSummary (Usulan)

## Kriteria penerimaan

- [ ] Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

## Skenario uji

EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah. Jangan tampilkan margin definitif pada HPP kosong. Tandai register tertinggal dan nol transaksi secara berbeda.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-REP  
**Status awal** — Belum mulai
