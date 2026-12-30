# UI-BKG · Jadwal, reservasi dan antrean · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-BKG · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-BKG, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-BKG / AC-BKG · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Resepsionis menjalankan alur Cari slot → Tahan → Konfirmasi → Check-in → Panggil. Cek benturan untuk petugas dan fasilitas termasuk jeda. Walk-in masuk antrean. Tampilkan jadwal lokal dan batas no-show.

Layar /services · Kalender, layanan, slot, antrean, check-in, no-show

- POST /api/v1/bookings · reserveSlot (SDD)
- POST /api/v1/bookings/{id}/confirm · confirmBooking (Usulan)

## Kriteria penerimaan

- [ ] Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

## Skenario uji

Dua perangkat memilih kursi dan jam sama. Tampilkan alternatif kepada satu pengguna tanpa mengubah urutan antrean.

- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai
