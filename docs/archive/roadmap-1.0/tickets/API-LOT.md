# API-LOT · Lot, masa simpan dan nomor seri · layanan dan data

Tahap 05 · Gelombang 03 · FR-LOT · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-RCV, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-LOT / AC-LOT · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Tautkan lot, masa simpan dan serial dengan pencatatan keluar serta penahanan produk. Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline.

Tabel utama · lot, serial_unit, stock_hold, sale_line_lot  
Event fitur · lot.held

- POST /api/v1/lots/{id}/hold · holdLot (SDD)

## Kriteria penerimaan

- [ ] Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

## Skenario uji

LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka. Blokir serial ganda, barang kedaluwarsa atau lot ditarik. Pisahkan penjualan yang perlu ditindaklanjuti.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-LOT, API-RTL  
**Status awal** — Belum mulai
