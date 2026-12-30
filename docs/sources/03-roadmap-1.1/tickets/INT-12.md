# INT-12 · Tuntaskan fitur P1 lintas profil

Tahap 05 · Gelombang 08 · Lintas fitur · P1 · Kompleksitas tinggi · QA

**Prasyarat** — UI-LOT, UI-PAY, UI-CRM, UI-FUL, UI-PRD, UI-COM, UI-RTL, INT-10, INT-11  
**Rujukan** — PRD 14–15,40 · V17–21 · D28–30

## Tujuan dan cakupan

Jalankan seluruh tujuh AC P1 termasuk pengujian yang tidak mempunyai UAT khusus. Aktifkan satu per satu sesuai profil.





## Kriteria penerimaan

- [ ] Setiap P1 mempunyai bukti mandiri. Kombinasi modul tidak menggandakan penerimaan, bahan, komisi atau hak pelanggan.

## Skenario uji

Uji serial, pembayaran campuran, poin, serah prabayar, hasil batch nol, garansi dan komisi yang dibalik.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Tujuh bukti AC, daftar kompatibilitas dan hasil regresi kombinasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai
