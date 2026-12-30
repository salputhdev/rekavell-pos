# UI-MOV · Kas masuk dan keluar · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-MOV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-MOV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-MOV / AC-MOV · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Ajukan → Periksa batas → Catat → Konfirmasi fisik. Setoran brankas, biaya kecil dan tambahan uang pecahan punya kategori terpisah. Nominal positif, arah ditentukan jenis gerakan.

Layar /pos · Kas masuk, kas keluar, setoran, bukti

- POST /api/v1/shifts/{id}/movements · moveCash (SDD)

## Kriteria penerimaan

- [ ] Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

## Skenario uji

Kirim setoran dua kali dengan ID sama dan lihat perubahan kas sekali. Omzet harus tetap.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03, UI-CLS  
**Status awal** — Belum mulai
