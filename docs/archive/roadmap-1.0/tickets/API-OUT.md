# API-OUT · Outlet dan lokasi stok · layanan dan data

Tahap 05 · Gelombang 02 · FR-OUT · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM  
**Rujukan** — PRD 15, 23, 24 · FR-OUT / AC-OUT · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Tetapkan lokasi utama, zona waktu dan batas hari untuk tiap outlet. Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama.

Tabel utama · outlet, stock_location, outlet_policy  
Event fitur · outlet.archived

- POST /api/v1/outlets/{id}/archive · archiveOutlet (SDD)
- POST /api/v1/outlets · createOutlet (Usulan)
- GET /api/v1/outlets · listOutlets (Usulan)

## Kriteria penerimaan

- [ ] Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

## Skenario uji

OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404. Arsip ditolak jika ada shift, transfer atau pesanan terbuka. Tampilkan semua penghalang.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-OUT, API-AUD, API-BIL, API-DEV, API-CAT, API-STK, API-TRF, API-BKG  
**Status awal** — Belum mulai
