# INT-02 · Rekonsiliasi jurnal multi-outlet

Tahap 05 · Gelombang 03 · Lintas fitur · Wajib · Kompleksitas tinggi · Data

**Prasyarat** — UI-CAT, UI-PRC, UI-SUP, UI-RCV, UI-STK, UI-TRF, INI-09  
**Rujukan** — PRD 17,27 · V24 · D23–24

## Tujuan dan cakupan

Hubungkan pembelian, penerimaan, biaya rata-rata, karantina, koreksi dan transit. Pisahkan kasus independen.





## Kriteria penerimaan

- [ ] Saldo dan nilai kartu stok sama dengan penjumlahan jurnal. HPP awal Rp2.300 per unit dan selisih transit tercatat.

## Skenario uji

Ulang posting penerimaan dan transfer. Coba opname saat saldo berubah dan uji penghabisan nilai pada unit terakhir.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.
- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Kueri rekonsiliasi tanpa selisih yang tak dijelaskan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-SAL, INT-03  
**Status awal** — Belum mulai
