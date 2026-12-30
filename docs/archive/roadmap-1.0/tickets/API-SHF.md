# API-SHF · Buka shift dan laci · layanan dan data

Tahap 05 · Gelombang 04 · FR-SHF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DEV, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-SHF / AC-SHF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kunci pembukaan shift aktif per laci dan pisahkan modal dari pendapatan. Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan.

Tabel utama · shift, drawer, opening_count, cash_move  
Event fitur · shift.opened

- POST /api/v1/shifts · openShift (SDD)
- GET /api/v1/shifts/{id} · getShift (Usulan)

## Kriteria penerimaan

- [ ] Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

## Skenario uji

SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil. Jika laci dipakai, tampilkan pemegang shift. Pengambilalihan memerlukan serah terima tercatat.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SHF, API-SAL, API-MOV  
**Status awal** — Belum mulai
