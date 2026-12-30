# UI-STK · Kartu stok dan opname · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-STK · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-STK, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-STK / AC-STK · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Bekukan SKU → Hitung buta → Bandingkan → Sahkan. Tuntaskan sinkronisasi semua jatah yang terpengaruh. Bedakan jumlah nol dari belum dihitung. Koreksi menyimpan petugas dan penelaah.

Layar /office · Kartu stok, stok minimum, opname, koreksi

- POST /api/v1/counts/{id}/approve · approveCount (SDD)
- GET /api/v1/stock-movements · listMovements (Usulan)
- POST /api/v1/counts · beginCount (Usulan)

## Kriteria penerimaan

- [ ] Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

## Skenario uji

Biarkan satu SKU kosong dan hitung SKU lain nol. Mutasi saat penghitungan memicu hitung ulang.

- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai
