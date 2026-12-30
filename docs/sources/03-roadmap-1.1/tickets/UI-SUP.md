# UI-SUP · Pemasok dan pesanan beli · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-SUP · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-SUP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-SUP / AC-SUP · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pembelian menjalankan alur Buat PO → Minta persetujuan → Kirim → Pantau sisa. Pesanan beli yang disetujui mengikat harga versi tersebut. Stok bertambah setelah penerimaan. Catat referensi pembayaran pemasok terpisah.

Layar /office · Pemasok, pesanan beli, revisi, pemantauan

- POST /api/v1/purchase-orders/{id}/submit · submitPO (SDD)
- POST /api/v1/suppliers · createSupplier (Usulan)
- POST /api/v1/purchase-orders · createPO (Usulan)
- POST /api/v1/purchase-orders/{id}/approve · approvePO (Usulan)

## Kriteria penerimaan

- [ ] Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

## Skenario uji

Ubah biaya setelah persetujuan. Minta revisi tanpa menggerakkan kas ataupun stok.

- **UAT-05** · Pembelian terbuka. Periksa PO terbuka tanpa mutasi laci atau stok.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai
