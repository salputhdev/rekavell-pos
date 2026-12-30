# API-STK · Kartu stok dan opname · layanan dan data

Tahap 05 · Gelombang 03 · FR-STK · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT, API-OUT  
**Rujukan** — PRD 15, 23, 24 · FR-STK / AC-STK · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Sediakan jurnal stok, pembaruan saldo bersyarat, HPP dan hitung fisik tanpa menimpa saldo. Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali.

Tabel utama · stock_count, count_line, stock_balance, stock_move  
Event fitur · count.posted

- POST /api/v1/counts/{id}/approve · approveCount (SDD)
- GET /api/v1/stock-movements · listMovements (Usulan)
- POST /api/v1/counts · beginCount (Usulan)

## Kriteria penerimaan

- [ ] Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

## Skenario uji

COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat. Jika ada mutasi setelah batas hitung, tandai konflik dan minta hitung ulang. Jangan ganti saldo dengan angka mentah.

- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-STK, API-RCV, API-TRF, API-LOT, API-SAL, API-CSH, API-RET, API-OFF, API-MNU, API-PRD  
**Status awal** — Belum mulai
