# INI-02 · Usulan nilai dan lembar wawancara

**2 Januari 2027.** Pemilik produk memakai [profil sintetis dari literatur](INI-02-Simulasi.md) sebagai dasar pengembangan. Profil itu bukan wawancara. Persetujuan merchant dan uji alat fisik tetap wajib sebelum pilot. Catatan di bawah adalah riwayat sebelum keputusan ini.

30 Desember 2026, diperbarui 31 Desember 2026. **Status INI-02 tetap tertahan.** Belum ada wawancara, merchant, atau alat fisik. Batas offline dan peran PIC pilot ritel sudah disetujui pemilik produk. Nilai lain di bawah masih usulan, kecuali daftar alat. Pemilik meminta alat mengikuti penelitian untuk seluruh merchant, dan hasilnya ada di [Perangkat.md](Perangkat.md). Ketiga profil dan mode offline tetap tertutup.

## Keputusan 31 Desember 2026

Pemilik produk menyetujui nilai berikut untuk pilot ritel. Merchant belum mengonfirmasinya.

- Lama offline paling banyak 120 menit sejak verifikasi.
- Per terminal paling banyak 100 struk atau Rp5.000.000 per shift, mana yang lebih dulu.
- Per nota paling banyak Rp500.000.
- Jatah per SKU: total semua terminal paling banyak 70% stok bebas.
- PIC penghentian: pemilik usaha atau kepala toko. PIC rekonsiliasi: keuangan. Nama orang ditetapkan bersama merchant dan disimpan di luar repositori.

Persetujuan ini menetapkan aturan, bukan mengaktifkan mode offline. Mode itu tetap tertutup sampai FR-OFF dibuat dan lulus uji.

## Usulan nilai

| Hal | Usulan | Asal |
|---|---|---|
| Profil pertama | Ritel, 04 Alat tulis | PRD bab 08. Data uji PB12 dan PB1 sudah memakai alur ini. Sampai sekarang hanya contoh. |
| Profil F&B | 17 Coffee shop | Pilihan penyusun. Mencakup resep dan tiket dapur (MNU, KIT). |
| Profil jasa | 31 Barbershop | Pilihan penyusun. Memakai BKG dan COM, tanpa penerimaan pekerjaan (`createJob`) yang masih ditunda di RC2. |
| Lama offline | 120 menit sejak verifikasi | Disetujui 31 Des 2026. PRD bab 28, SDD V43 |
| Batas per terminal | 100 struk atau Rp5.000.000 per shift, mana yang lebih dulu | Disetujui 31 Des 2026. PRD bab 28, SDD V43 |
| Batas per nota | Rp500.000 | Disetujui 31 Des 2026. Pilihan penyusun. Tidak ada angka di PRD atau SDD. |
| Jatah per SKU | Total semua terminal paling banyak 70% stok bebas | Disetujui 31 Des 2026. Pilihan penyusun, diturunkan dari contoh PRD bab 28 (4 dan 3 dari 10 unit) |
| Barang berisiko | Jatah 0 | Pilihan penyusun. SDD V43 hanya meminta pembatasan. |
| Transaksi offline | Tunai, SKU berjatah, shift aktif. QRIS baru dan refund ditolak. | PRD FR-OFF dan bab 28 |
| Offline F&B dan jasa | Ditutup | Pilihan penyusun, sampai ada wawancara |
| PIC penghentian | Pemilik usaha atau kepala toko | Disetujui 31 Des 2026. Pilihan penyusun. Nama orang belum ada. |
| PIC rekonsiliasi | Keuangan | Disetujui 31 Des 2026. Pilihan penyusun, dari persona PRD bab 09. Nama orang belum ada. |
| Izin beroperasi lagi | PIC penghentian dan PIC rekonsiliasi, dua orang berbeda | Pilihan penyusun, dari prinsip dua pihak SDD V43 |
| Alat kasir | Standar untuk 40 profil di [Perangkat.md](Perangkat.md) | PRD bab 08 dan 29, SDD V34, VAL-005, Riset POS |
| Susunan | Dua outlet; dua kasir bersamaan di outlet pertama | PRD, SDD tahap pilot |

Pembatasan per nota dan persentase jatah belum punya kolom khusus di `offline_grant`. Tabel itu menyimpan `receipt_limit` dan `amount_limit`; jatah unit ada di `grant_line.issued`. Batas per nota sudah disetujui, jadi tempat penyimpanannya harus diputuskan sebelum FR-OFF.

## Lembar wawancara

Salin satu kali per merchant. Minta izin sebelum merekam atau memotret. Pisahkan jawaban langsung, pengamatan, dan kesimpulan Anda.

**Repositori ini publik.** Tulis kode merchant seperti R-01, F-01, atau J-01. Simpan nama usaha, nama orang, nomor telepon, foto, dan rekaman di luar repositori.

### Umum

1. Kode merchant, peran narasumber, tanggal, dan izin mencatat:
2. Jenis usaha, jumlah outlet, dan jumlah kasir per outlet:
3. Kisaran transaksi per hari dan jam ramai:
4. Cara bayar yang diterima dan aplikasi yang dipakai sekarang:
5. Ceritakan cara membuka dan menutup kas kemarin:

### Selisih terakhir

6. Kapan uang atau stok terakhir tidak cocok, dan berapa besarnya:
7. Minta kasir mengulang langkahnya. Catat urutannya:
8. Siapa yang menemukan, memeriksa, dan menyetujui koreksinya:

### Internet atau printer mati

9. Kapan terakhir terjadi, berapa lama, dan apa yang dilakukan:
10. Transaksi apa yang boleh diterima saat internet putus:
11. Apakah 120 menit, 100 struk, Rp5.000.000 per shift, dan Rp500.000 per nota masuk akal? Tulis angka pilihan merchant:
12. Barang apa yang tidak boleh dijual saat internet putus:

### Khusus kategori

- **Ritel:** pindai satu kotak dan dua satuan. Apa yang terjadi jika dua kasir menjual unit terakhir?
- **F&B:** ulangi pesanan yang berubah setelah tiket masuk dapur, lalu saat printer mati.
- **Jasa:** ulangi pindah jadwal, pemakaian uang muka, dan serah terima antarstaf. Apakah tanda terima pekerjaan diperlukan?

### Alat, per kasir

Catat alat yang sudah dimiliki merchant, lalu bandingkan dengan [standar perangkat](Perangkat.md).

| Outlet | Kasir | Komputer atau tablet | Versi OS | Browser | Printer dan lebar struk | Pemindai | Laci | Internet |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | | | | | | | |
| 1 | 2 | | | | | | | |
| 2 | 1 | | | | | | | |

### Keputusan

13. Siapa yang boleh menghentikan uji coba, dan siapa penggantinya:
14. Siapa yang mencocokkan uang dan stok sesudah gangguan:
15. Siapa yang mengizinkan operasi dilanjutkan:
16. Fitur tambahan yang wajib ada:
17. Disetujui, disetujui dengan perubahan, atau ditolak, beserta tanggalnya:

## Syarat menutup INI-02

- Tiga wawancara nyata: ritel, F&B, dan jasa.
- Satu merchant ritel dengan dua outlet. Alatnya mengikuti standar perangkat; model yang dipakai dicatat di Device.csv.
- Batas offline dan peran PIC pilot ritel: disetujui pemilik produk 31 Desember 2026. Masih perlu konfirmasi merchant dan nama PIC. Awalan `Usulan:` lain di CSV diganti sesudah disetujui.
- UAT-16, UAT-44, dan UAT-49 dijalankan pada alat sebenarnya saat fiturnya tersedia.
