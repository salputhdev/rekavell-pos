# API-DEV · Registrasi terminal · layanan dan data

Tahap 05 · Gelombang 02 · FR-DEV · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-BIL  
**Rujukan** — PRD 15, 23, 24 · FR-DEV / AC-DEV · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Ikat perangkat, register, laci dan epoch dengan token sekali pakai. Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline.

Tabel utama · register, device_binding, drawer, device_epoch  
Event fitur · register.paired

- POST /api/v1/registers/{id}/pair · pairRegister (SDD)
- POST /api/v1/registers · createRegister (Usulan)
- POST /api/v1/registers/{id}/pair-tokens · issuePairToken (Usulan)
- POST /api/v1/devices/{id}/block · blockDevice (Usulan)

## Kriteria penerimaan

- [ ] Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

## Skenario uji

DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko. Perangkat hilang masuk karantina. Jangan alihkan jatah stok offline sebelum rekonsiliasi.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DEV, API-SHF, API-OFF  
**Status awal** — Belum mulai
