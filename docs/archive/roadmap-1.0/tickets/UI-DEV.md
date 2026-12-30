# UI-DEV · Registrasi terminal · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-DEV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DEV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-DEV / AC-DEV · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Pasangkan → Uji alat → Sinkron awal → Aktifkan. Batasi satu sesi penulis per register dan satu shift aktif per laci. Bedakan ID perangkat dari ID staf.

Layar /settings · Perangkat, pasangan laci, tes printer, cabut terminal

- POST /api/v1/registers/{id}/pair · pairRegister (SDD)
- POST /api/v1/registers · createRegister (Usulan)
- POST /api/v1/registers/{id}/pair-tokens · issuePairToken (Usulan)
- POST /api/v1/devices/{id}/block · blockDevice (Usulan)

## Kriteria penerimaan

- [ ] Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

## Skenario uji

Gunakan ulang token dan coba tukar terminal yang memiliki antrean. Tampilkan alasan karantina tanpa melepaskan jatah.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01, INT-07  
**Status awal** — Belum mulai
