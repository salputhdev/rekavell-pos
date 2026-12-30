# REL-01 · Pilot ritel terkendali

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05  
**Rujukan** — PRD 37,40 · V42 · D24

## Tujuan dan cakupan

Jalankan minimal tujuh hari operasi dengan dua outlet, dua kasir paralel, 100 struk termasuk 20 offline, satu retur dan transfer parsial.





## Kriteria penerimaan

- [ ] Terdapat satu pencairan nyata yang sah dan disetujui pemilik setelah aktivasi resmi. Lanjutkan periode bila siklus belum lengkap.

## Skenario uji

Cocokkan bukti harian dengan kas, bank dan stok. Hentikan perluasan jika ada selisih integritas, masalah akses atau transaksi hilang.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Catatan harian dan rekonsiliasi yang ditandatangani merchant dan keuangan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai
