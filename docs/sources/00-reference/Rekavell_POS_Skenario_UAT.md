# Rekavell POS | Skenario uji penerimaan

**Versi 1.0 · 28 Desember 2026 · Ritel, satu outlet, satu terminal aktif**

Dokumen ini berisi rencana pengujian. Semua kotak sengaja kosong. Pengujian aplikasi belum dilakukan. Gunakan data fiktif dan akun pengujian untuk kasus kegagalan. Pisahkan uji pencairan produksi terbatas yang disetujui pemilik dari simulasi gangguan.

## Petunjuk pelaksanaan

- Catat versi aplikasi, model perangkat, printer, nama penguji, toko, tanggal usaha dan kondisi jaringan.
- Mulai tiap kasus dengan data baru atau pulihkan data awal. Untuk kasus turunan, buat ulang prasyaratnya. Hindari memakai saldo hasil kasus sebelumnya secara tidak sengaja.
- Centang hanya jika tampilan kasir, data yang disimpan, laporan pemilik dan jejak audit sama-sama sesuai. Simpan bukti tersamarkan. Jika gagal, catat langkah, hasil aktual, dampak, pemilik masalah dan tanggal uji ulang.
- Kasus 01–44 merupakan syarat pilot ritel. Kasus 45–48 berlaku saat modul terkait diaktifkan. Produksi terbatas untuk verifikasi pencairan memerlukan pengawasan pemilik, nilai kecil yang sah, dan satu penagihan per pembelian.

## Data contoh untuk mengulang kasus

Gunakan dua usaha fiktif A dan B dengan kode produk identik untuk menguji isolasi data. Di A siapkan seorang pemilik, kepala toko, kasir, petugas stok dan petugas keuangan dengan akun berbeda.

| Data | Nilai |
| --- | --- |
| Produk P01 | Pulpen biru. Barcode PB1 untuk satu buah dan PB12 untuk satu kotak berisi 12 buah |
| Harga | Rp3.500 per buah atau Rp36.000 per kotak. Pajak tambahan nol untuk simulasi standar |
| Stok awal | 24 buah dengan biaya Rp2.000 per buah |
| Pesanan beli | 5 kotak berisi 60 buah dengan biaya Rp2.500 per buah. Kiriman pertama 3 kotak |
| Saldo sesudah kiriman | 60 buah bernilai Rp138.000. Biaya rata-rata Rp2.300 |
| Keranjang standar | 1 kotak dan 2 buah. Diskon khusus Rp1.000 pada baris eceran setelah disetujui |
| Hasil struk standar | Rp42.000, HPP Rp32.200, laba kotor Rp9.800, sisa stok 46 buah |
| Shift standar | Modal awal Rp200.000. Sesudah satu struk standar tunai, kas seharusnya Rp242.000 |

## A. Akses, katalog dan pembelian

- [ ] **01 · Batas data usaha.** Masuk sebagai pemilik A. Buka laporan, ekspor dan pencarian struk. Seluruh hasil dan file unduhan hanya memuat data A. Ulangi sebagai B.
- [ ] **02 · Pergantian staf.** Kunci terminal pemilik lalu masuk sebagai kasir. Layar biaya, ekspor pelanggan, perubahan harga dan persetujuan pengajuan sendiri tidak tersedia. Periksa pembatasan di layanan server memakai tes izin otomatis.
- [ ] **03 · Impor salah.** Impor dua barcode identik, faktor kemasan nol dan baris tanpa SKU. Pratinjau menunjukkan nomor baris dan alasan. Katalog aktif belum berubah.
- [ ] **04 · Impor ulang.** Konfirmasi berkas valid lalu kirim ulang operasi yang sama. Satu produk, dua barcode dan saldo awal 24 buah tetap tercatat tepat sekali.
- [ ] **05 · Pembelian terbuka.** Pesan 5 kotak. Saldo siap jual tetap 24 buah, pesanan terbuka 60 buah. Laci tetap sama.
- [ ] **06 · Penerimaan parsial.** Terima 3 kotak dari pesanan tersebut. Tersedia 60 buah, tersisa 24 buah yang belum dikirim, biaya rata-rata Rp2.300.
- [ ] **07 · Kiriman rusak.** Dari 36 buah kiriman, pisahkan 2 rusak saat inspeksi. Terima 34 layak sehingga saldo jual 58. Dua rusak dapat ditelusuri ke klaim. Sisa pesanan mencerminkan keputusan penggantian yang dicatat.
- [ ] **08 · Penerimaan berulang.** Putuskan koneksi sesudah server menyimpan penerimaan, lalu ulangi pengiriman dokumen yang sama. Hanya ada satu penambahan 36 buah.

## B. Kasir dan transaksi

- [ ] **09 · Shift bertumpuk.** Buka laci dengan modal Rp200.000. Kasir kedua mencoba membuka shift pada laci yang sama. Sistem menolak dan menampilkan shift yang perlu diserahterimakan.
- [ ] **10 · Campuran unit.** Pindai PB12 sekali dan PB1 dua kali. Keranjang berisi dua baris, total 14 buah dan Rp43.000 sebelum diskon. Saldo fisik belum dipotong.
- [ ] **11 · Persetujuan diskon.** Kasir mengajukan diskon manual. Kepala toko menyetujui Rp1.000. Ubah jumlah setelah persetujuan. Persetujuan lama tidak dapat dipakai untuk versi baru.
- [ ] **12 · Tahan keranjang.** Tahan keranjang, jual unit terakhir kepada pelanggan lain, lalu buka kembali keranjang. Sistem memeriksa ulang stok dan mencegah penjualan berlebih.
- [ ] **13 · Bayar tunai.** Selesaikan struk standar dengan Rp50.000. Kembalian Rp8.000, kas Rp242.000, stok 46, satu struk dan HPP Rp32.200.
- [ ] **14 · Uang kurang.** Terima input Rp40.000 untuk tagihan Rp42.000. Sistem menunjukkan kekurangan Rp2.000, tanpa status lunas atau pengurangan stok.
- [ ] **15 · Tekan dua kali.** Tekan konfirmasi pembayaran dua kali dengan cepat. Satu ID penjualan, satu pembayaran, satu gerakan kas bersih dan total pengurangan 14 buah.
- [ ] **16 · Printer mati.** Matikan printer sebelum penyelesaian tunai. Pembayaran tetap tersimpan. Cetak ulang setelah printer hidup menghasilkan nomor sama, label salinan dan tidak memicu laci kedua kali.
- [ ] **17 · Pembulatan.** Bagi diskon Rp1.000 pada tiga barang dengan harga sama. Jumlah alokasi tepat Rp1.000, misalnya Rp334, Rp333 dan Rp333. Retur seluruh baris secara bertahap menghasilkan nilai bersih awal.
- [ ] **18 · Histori harga.** Ubah harga dan biaya P01 setelah transaksi. Cetak ulang struk dan hitung margin lama. Nilai historis tidak berubah.

## C. QRIS dan pencairan

- [ ] **19 · QR dibuat.** Buat QR dinamis Rp42.000. Nominal cocok dengan pesanan, stok direservasi sekali, saldo kas tetap, tombol bayar kedua terkunci dan struk lunas belum tersedia.
- [ ] **20 · Bukti pelanggan.** Saat penyedia masih pending, simulasikan pelanggan menunjukkan tangkapan layar. Sistem tetap menunggu verifikasi merchant dan tidak mengizinkan penyerahan sebagai lunas.
- [ ] **21 · Sukses sah.** Kirim hasil sukses terverifikasi dari simulator penyedia. Terjadi satu penjualan Rp42.000, stok 46 buah, reservasi terpakai, kas tetap Rp200.000.
- [ ] **22 · Notifikasi tidak cocok.** Gunakan fixture pengujian dengan autentisitas tidak valid, merchant berbeda, jumlah berbeda atau mata uang salah. Tidak ada penjualan yang ditandai lunas. Kasus dicatat tanpa membocorkan rahasia.
- [ ] **23 · Notifikasi berulang.** Terima dua notifikasi sukses dan satu pending lama. Hanya satu nilai dibukukan. Status akhir tetap mengikuti hasil sah penyedia.
- [ ] **24 · Respons hilang.** Simulasikan pembayaran berhasil di penyedia saat backend belum menyimpan hasil. Pengecekan status berikutnya memulihkan satu transaksi, tanpa meminta pelanggan membayar ulang.
- [ ] **25 · Batas waktu.** Matikan koneksi saat penghitung lokal habis. Status belum pasti tetap terkunci. Sesudah penyedia mengonfirmasi kedaluwarsa, reservasi dilepas sekali dan metode lain dapat dipilih.
- [ ] **26 · Dua penerimaan.** Simulasikan dua referensi sukses berbeda untuk satu tagihan. Satu penjualan, satu pengurangan stok, dua penerimaan yang dapat diaudit dan satu kasus dana lebih.
- [ ] **27 · Pencairan.** Untuk merchant reguler usaha kecil sesuai asumsi laporan, cocokkan tiga pembayaran Rp150.000 dengan fee total Rp3.150. Neto Rp446.850. Jika bank hanya mencatat Rp445.850, tandai kurang Rp1.000 tanpa mengubah laci.
- [ ] **28 · Batas MDR.** Uji tarif usaha kecil pada Rp100.000 dan Rp100.001 serta mikro pada Rp500.000 dan Rp500.001 menurut panduan BI efektif 1 Oktober 2026. Pilihan tarif mengikuti kategori, nilai per transaksi dan tanggal. Pembeli tidak dikenai tambahan MDR.

## D. Retur, stok dan kontrol kas

- [ ] **29 · Retur layak.** Dari struk standar tunai, kembalikan satu buah eceran layak jual. Refund Rp3.000, stok 47, kas Rp239.000, penjualan neto Rp39.000 dan laba kotor Rp9.100.
- [ ] **30 · Retur rusak.** Ulangi kasus 29 dengan barang rusak. Saldo jual tetap 46, karantina bertambah satu. Penghapusan berikutnya tidak memotong stok jual lagi.
- [ ] **31 · Nilai melebihi sisa.** Ajukan pengembalian tiga unit eceran dari baris berisi dua. Sistem menolak. Lakukan dua pengajuan bersamaan untuk unit terakhir. Hanya satu disetujui.
- [ ] **32 · Refund tertunda.** Putus respons penyedia setelah permohonan diterima. Tampilkan status diproses. Cek ulang memakai referensi lama, tanpa refund kedua dan tanpa menambah stok lagi.
- [ ] **33 · Retur lintas hari.** Tutup shift penjualan lalu kembalikan satu item tunai pada shift berikutnya. Kas keluar dicatat pada laci pembayar hari ini. Laporan final kemarin tetap sama.
- [ ] **34 · Opname parsial.** Saldo 47, fisik 46. Setelah hitung ulang dan persetujuan, satu koreksi −1 tercatat. SKU yang belum dihitung tidak diubah menjadi nol.
- [ ] **35 · Tutup kas.** Modal Rp200.000, tunai Rp1.250.000, refund tunai Rp30.000, kas masuk Rp50.000, setoran Rp100.000. Kas seharusnya Rp1.370.000. Fisik Rp1.365.000 memicu selisih −Rp5.000 dan tindak lanjut.
- [ ] **36 · Tutup hari.** Tambahkan QRIS Rp450.000 pada kasus 35. Penjualan neto Rp1.670.000. Pencairan masih terbuka tetapi kas tetap sama. Koreksi sesudah penguncian harus merujuk dokumen asal.

## E. Offline, pemulihan dan perangkat

- [ ] **37 · Jaringan putus.** Dengan shift aktif dan harga tersinkron, matikan internet. Penjualan tunai lokal berhasil. QRIS baru, refund dan perubahan data pusat diblokir.
- [ ] **38 · Aplikasi tertutup.** Tutup paksa aplikasi setelah transaksi lokal disimpan sebelum cetak. Buka lagi. Satu struk tetap ada, antrean belum hilang dan kasir bisa mencetak salinan.
- [ ] **39 · Sinkronisasi berulang.** Buat 20 struk tunai saat offline dengan stok cukup. Putus koneksi di tengah sinkronisasi lalu sambungkan ulang dua kali. Pusat menyimpan tepat 20 struk dengan jumlah kas dan SKU yang identik.
- [ ] **40 · Konflik persediaan.** Simulasikan perubahan stok pusat saat terminal terputus. Kasir tidak kehilangan bukti jual. Konflik tampil untuk petugas dan saldo pusat tidak ditimpa oleh salinan lokal.
- [ ] **41 · Perangkat penuh.** Uji kegagalan penyimpanan pada perangkat uji. Aplikasi tidak menampilkan sukses. Catat nota darurat bernomor lalu impor dua kali. Hanya satu efek penjualan yang tercatat.
- [ ] **42 · Penutupan tertunda.** Coba finalisasi shift dengan satu transaksi lokal belum terkirim. Draf fisik tersimpan, penutupan final dan pergantian perangkat menunggu rekonsiliasi.
- [ ] **43 · Pemulihan.** Pulihkan cadangan ke lingkungan terisolasi. Bandingkan nomor struk, total pendapatan, kartu stok, saldo shift dan audit dengan titik cadangan. Catat lama pemulihan dan selisih dari transaksi terakhir.
- [ ] **44 · Kinerja alat.** Dengan katalog setara toko, catat 100 jeda dari pemindaian sampai baris muncul. Urutkan dari tercepat. Usulan batas nilai ke-95 adalah 300 ms. Periksa juga hasil cetak panjang, sambungan ulang dan kecocokan laci.

## F. Ekspansi sesuai segmen

- [ ] **45 · Kedai.** Buat dua gelas masing-masing 200 ml susu. Kirim ulang tiket. Stok turun 400 ml sekali. Batal satu setelah selesai dibuat menghasilkan catatan pemborosan tanpa menambah susu.
- [ ] **46 · Restoran.** Pindah meja, tambah satu hidangan dan bagi tagihan. Dapur hanya menerima tambahan. Total seluruh tagihan anak sama dengan induk. Meja bebas setelah saldo habis.
- [ ] **47 · Jasa.** Pekerjaan Rp80.000 menerima uang muka Rp30.000. Sistem menagih Rp50.000 saat selesai. Dua pembayaran terkait satu pekerjaan.
- [ ] **48 · Cabang.** Kirim 12 unit dari A1 ke A2 dalam satu usaha. Saat di perjalanan, stok asal turun 12 dan transit naik 12. Terima 11 di tujuan. Satu unit tersisa sebagai selisih transit sampai bukti penyelesaian tersedia.

## Bukti dan keputusan rilis

| ID kasus | Versi dan perangkat | Hasil aktual | Bukti tersamarkan | Status | Penanggung jawab dan uji ulang |
| --- | --- | --- | --- | --- | --- |
| | | | | Belum diuji | |

Hentikan perluasan bila satu transaksi hilang, pelanggan tertagih ganda, data terlihat lintas usaha, atau bukti koreksi tidak dapat ditelusuri. Simpan data yang belum terkirim sebelum pemulihan dan cocokkan kas secara independen.

Acuan biaya dapat diperiksa pada [panduan MDR Bank Indonesia](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/mdr-qris.aspx). Gunakan [panduan QRIS POS](https://docs.midtrans.com/docs/gopay-qris-pos-integration), [notifikasi](https://docs.midtrans.com/reference/handle-notifications) dan [refund Midtrans](https://docs.midtrans.com/reference/refund-transaction) jika penyedia ini dipilih.
