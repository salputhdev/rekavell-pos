# API-SUP · Pemasok dan pesanan beli · layanan dan data

Tahap 05 · Gelombang 03 · FR-SUP · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-CAT, API-PRC  
**Rujukan** — PRD 15, 23, 24 · FR-SUP / AC-SUP · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kelola pemasok dan revisi PO dengan persetujuan atas versi biaya aktif. Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup.

Tabel utama · supplier, purchase_order, po_line, approval  
Event fitur · po.submitted

- POST /api/v1/purchase-orders/{id}/submit · submitPO (SDD)
- POST /api/v1/suppliers · createSupplier (Usulan)
- POST /api/v1/purchase-orders · createPO (Usulan)
- POST /api/v1/purchase-orders/{id}/approve · approvePO (Usulan)

## Kriteria penerimaan

- [ ] Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

## Skenario uji

PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan. Revisi jumlah mengikuti persetujuan baru. Tutup sisa dengan alasan yang terlihat pada riwayat.

- **UAT-05** · Pembelian terbuka. Periksa PO terbuka tanpa mutasi laci atau stok.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SUP, API-RCV  
**Status awal** — Belum mulai
