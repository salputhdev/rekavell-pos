# API-RTL · Label, garansi dan pesanan khusus · layanan dan data

Tahap 05 · Gelombang 08 · FR-RTL · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-LOT, API-DEP, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-RTL / AC-RTL · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Tautkan serial, garansi, label, tukar tambah dan pembatalan pesanan dengan uang muka. Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian.

Tabel utama · preorder, serial_assignment, warranty, trade_in_receipt  
Event fitur · preorder.handed_over

- POST /api/v1/preorders/{id}/handover · fulfillPreorder (SDD)
- POST /api/v1/preorders · createPreorder (Usulan)

## Kriteria penerimaan

- [ ] Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

## Skenario uji

SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP. Unit belum ada memblokir serah. Serial klaim yang berbeda memerlukan pemeriksaan.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RTL  
**Status awal** — Belum mulai
