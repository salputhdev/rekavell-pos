# UI-RCV · Penerimaan dan klaim · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-RCV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-RCV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RCV / AC-RCV · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Cocokkan → Periksa → Terima sebagian → Buat klaim. Terima per baris. Alokasikan biaya perolehan sesuai dasar terdokumentasi. Barang rusak masuk karantina, menunggu penggantian atau kredit pemasok.

Layar /office · Penerimaan, inspeksi, klaim, retur pemasok

- POST /api/v1/purchase-orders/{id}/receipts · receivePO (SDD)
- POST /api/v1/goods-receipts/{id}/claims · claimDamage (Usulan)

## Kriteria penerimaan

- [ ] Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

## Skenario uji

Ulangi bukti kiriman. Dari 36 unit rusak dua, tampilkan 34 layak dan dua dalam klaim.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai
