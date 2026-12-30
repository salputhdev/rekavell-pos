# UI-RTL · Label, garansi dan pesanan khusus · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-RTL · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-RTL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RTL / AC-RTL · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Staf ritel menjalankan alur Cetak label → Catat pesanan → Serahkan → Aktifkan garansi. Garansi terkait unit dan tanggal serah. Pesanan khusus dapat menerima DP dengan tanggal janji dan saldo tersisa. Trade-in dicatat sebagai penerimaan terpisah dengan penilaian berizin.

Layar /office · Label, pre-order, trade-in, garansi, klaim

- POST /api/v1/preorders/{id}/handover · fulfillPreorder (SDD)
- POST /api/v1/preorders · createPreorder (Usulan)

## Kriteria penerimaan

- [ ] Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

## Skenario uji

Batalkan pesanan ber-DP, periksa keputusan dana dan pelepasan reservasi. Cari garansi berdasarkan serial.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
