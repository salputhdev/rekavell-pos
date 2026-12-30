# UI-LOT · Lot, masa simpan dan nomor seri · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-LOT · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-LOT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-LOT / AC-LOT · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Terima → Identifikasi → Alokasikan → Telusuri. Untuk stok berlot pilih tanggal kedaluwarsa terdekat yang masih layak. Setiap unit berserial memiliki identitas dan riwayat lokasi sendiri.

Layar /office · Lot, serial, kedaluwarsa, penarikan

- POST /api/v1/lots/{id}/hold · holdLot (SDD)

## Kriteria penerimaan

- [ ] Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

## Skenario uji

Tahan lot saat order aktif. Uji serial yang sama pada dua penjualan dan telusuri bukti asal.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
