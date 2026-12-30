# API-BKG · Jadwal, reservasi dan antrean · layanan dan data

Tahap 05 · Gelombang 08 · FR-BKG · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-CAT, INT-09  
**Rujukan** — PRD 15, 23, 24 · FR-BKG / AC-BKG · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Tahan jadwal petugas dan fasilitas sesuai interval dan masa berlaku. Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi.

Tabel utama · booking, resource_slot, waitlist_entry  
Event fitur · booking.held

- POST /api/v1/bookings · reserveSlot (SDD)
- POST /api/v1/bookings/{id}/confirm · confirmBooking (Usulan)

## Kriteria penerimaan

- [ ] Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

## Skenario uji

SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis. Slot berlomba diberikan kepada satu pemesan. Kedaluwarsa penahanan melepaskan slot, tanpa otomatis menyita uang muka.

- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-BKG, API-JOB  
**Status awal** — Belum mulai
