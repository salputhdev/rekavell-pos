# API-RCV · Penerimaan dan klaim · layanan dan data

Tahap 05 · Gelombang 03 · FR-RCV · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SUP, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-RCV / AC-RCV · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Posting penerimaan parsial dan karantina terhadap sisa PO dengan referensi kiriman unik. Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba.

Tabel utama · goods_receipt, receipt_line, supplier_claim, stock_move  
Event fitur · goods.received

- POST /api/v1/purchase-orders/{id}/receipts · receivePO (SDD)
- POST /api/v1/goods-receipts/{id}/claims · claimDamage (Usulan)

## Kriteria penerimaan

- [ ] Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

## Skenario uji

OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit. Blokir penerimaan berlebih tanpa otorisasi. Koreksi melalui pembalikan terkait.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RCV, API-TRF, API-LOT  
**Status awal** — Belum mulai
