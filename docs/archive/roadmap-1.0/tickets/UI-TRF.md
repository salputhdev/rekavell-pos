# UI-TRF · Transfer antarlokasi · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-TRF · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-TRF, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TRF / AC-TRF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Ajukan → Setujui → Kirim → Terima → Selesaikan. Saat kirim, kurangi asal dan tambah transit. Saat terima, kurangi transit hanya untuk jumlah yang diterima. Pertahankan biaya asal.

Layar /office · Transfer, pengambilan, transit, penerimaan, sengketa

- POST /api/v1/transfers/{id}/receive · receiveTransfer (SDD)
- POST /api/v1/transfers · createTransfer (Usulan)
- POST /api/v1/transfers/{id}/dispatch · dispatchTransfer (Usulan)

## Kriteria penerimaan

- [ ] Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

## Skenario uji

Terima 11 dari 12 lalu ulangi pemindaian. Beri petugas cara membuka bukti sengketa untuk satu unit.

- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai
