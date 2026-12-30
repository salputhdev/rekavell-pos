# UI-SHF · Buka shift dan laci · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-SHF · P0 · Kompleksitas kecil · Frontend + QA

**Prasyarat** — API-SHF, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-SHF / AC-SHF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Masuk → Hitung modal → Periksa sinkron → Buka shift. Wajib online saat buka. Modal masuk ke saldo laci tanpa menambah pendapatan. Tetapkan kasir penanggung jawab dan waktu server.

Layar /pos · Buka shift, pecahan, serah terima

- POST /api/v1/shifts · openShift (SDD)
- GET /api/v1/shifts/{id} · getShift (Usulan)

## Kriteria penerimaan

- [ ] Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

## Skenario uji

Buka laci sama dari dua sesi. Arahkan pengguna kedua ke proses serah terima.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SAL, INT-03  
**Status awal** — Belum mulai
