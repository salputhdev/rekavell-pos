# API-TRF · Transfer antarlokasi · layanan dan data

Tahap 05 · Gelombang 03 · FR-TRF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-RCV, API-STK, API-OUT  
**Rujukan** — PRD 15, 23, 24 · FR-TRF / AC-TRF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan pengiriman, saldo transit dan penerimaan berdasarkan baris dengan biaya asal. Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka.

Tabel utama · transfer_line, transfer_receipt, stock_move, transit_balance  
Event fitur · transfer.received

- POST /api/v1/transfers/{id}/receive · receiveTransfer (SDD)
- POST /api/v1/transfers · createTransfer (Usulan)
- POST /api/v1/transfers/{id}/dispatch · dispatchTransfer (Usulan)

## Kriteria penerimaan

- [ ] Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

## Skenario uji

TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama. Selisih tetap di transit sampai diterima susulan, diretur atau dihapus dengan persetujuan. Kiriman tidak bisa dihapus.

- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TRF  
**Status awal** — Belum mulai
