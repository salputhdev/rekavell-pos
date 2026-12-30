# INT-06 · Uji refund dan pencairan

Tahap 05 · Gelombang 05 · Lintas fitur · Wajib · Kompleksitas tinggi · Keuangan

**Prasyarat** — INT-05, UI-RET, UI-REC  
**Rujukan** — PRD 27 · V27 · D15 · matchPayout

## Tujuan dan cakupan

Gunakan skenario tunai dan digital terpisah. Rekonsiliasi sumber, status refund, nilai bersih dan bank tanpa menimpa shift final.





## Kriteria penerimaan

- [ ] Retur satu eceran layak menghasilkan stok 47, kas Rp239.000 dan HPP Rp29.900. Kasus rusak masuk karantina. Impor ulang tidak menggandakan biaya.

## Skenario uji

Putuskan respons refund lalu ulangi pemeriksaan referensi. Uji perubahan hari dan selisih Rp1.000 pada payout contoh.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Kertas kerja transaksi sampai bank dan persetujuan keuangan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-CLS, INT-09  
**Status awal** — Belum mulai
