# UI-TBL · Meja, reservasi dan open bill · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-TBL · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-TBL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TBL / AC-TBL · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pramusaji menjalankan alur Reservasi → Dudukkan → Buka bill → Pindah → Tutup. Cegah benturan kapasitas. Pemindahan memeriksa versi kedua meja. Pemisahan tagihan mengalokasikan unit, pajak dan diskon tepat sekali.

Layar /food · Denah, reservasi, meja, open bill, pindah, pisah, gabung

- POST /api/v1/bills/{id}/split · splitBill (SDD)
- POST /api/v1/table-sessions · openTable (Usulan)
- POST /api/v1/table-sessions/{id}/move · moveTable (Usulan)

## Kriteria penerimaan

- [ ] Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

## Skenario uji

Pindahkan meja, bagi Rp101.001, lunasi satu bagian dan pastikan meja masih terpakai sampai seluruh bagian selesai.

- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai
