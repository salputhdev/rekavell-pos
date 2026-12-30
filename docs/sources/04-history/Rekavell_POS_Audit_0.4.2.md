# Rekavell POS • Audit Tahap 04

**29 Desember 2026 · Roadmap 1.1 · Build asal 0.4.1 → kandidat lokal 0.4.2**

**G01 tertahan. Tahap 05 belum dimulai.** Sepuluh tiket ditinjau. Enam memiliki bukti teknis lokal yang memenuhi skenario fondasi. Empat masih membutuhkan bukti eksternal atau keputusan produk. Penutupan resmi mengikuti seluruh dependensi. Belum ada pilot, akun produksi, pembayaran, deploy atau perubahan GitHub.

| Tiket | Hasil pada 0.4.2 | Bukti dan batas keputusan |
|---|---|---|
| INI-01 | Lulus lokal | SQL, RC1 dan tiga aset cocok. Sepuluh tes PoC independen lulus. Tidak ada rute lab, persetujuan otomatis atau QR simulasi pada aplikasi. |
| INI-02 | Tertahan | PR-04 masih contoh. Perlu wawancara ritel, F&B dan jasa, merchant awal, dua outlet, perangkat, batas offline, serta PIC penghentian. |
| INI-03 | Menunggu CI | Checkout bersih lulus instalasi terkunci, lint, tes, tipe dan tiga build. Kesalahan TS2322 sengaja ditolak. Repo GitHub dan mesin kedua belum tersedia. |
| INI-04 | Menunggu Produk | 39 acuan SDD dan 61 rekomendasi telah ditelaah. Perlu ratifikasi 21 terima, 24 revisi, 16 tunda beserta pemiliknya. |
| INI-05 | Lulus lokal | Migrasi ulang ditolak. Seluruh 38 tes DDS lulus. Periksa 142 kebijakan baca dan tulis, koneksi berulang, FK silang, session scope dan pencabutan hak fixture. |
| INI-06 | Lulus lokal | Verifikasi tautan email SMTP lokal sebelum ada anggota, Origin, CSRF, DTO ketat, izin, kedaluwarsa, pencabutan serta format respons dan galat diuji. Pengiriman eksternal belum diuji. |
| INI-07 | Lulus lokal | Replay paralel dan respons diabaikan tidak menggandakan dokumen. Worker dihentikan saat transaksi, Redis dimatikan dan antrean dimulai kosong. Satu efek indeks dan satu sinyal pada skenario uji. |
| INI-08 | Lulus lokal | Studio 1.9 dengan dua tema, empat lebar, keyboard, sentuhan emulasi, pergantian usaha, draf dan pencabutan izin. |
| INI-09 | Lulus lokal | Data sintetis dua usaha, tiga outlet, empat terminal. Jam bisnis tetap, empat reset dua urutan, SKU 001 dan barcode 0000123. |
| INI-10 | Tertahan | Restore terpisah, rotasi sandi basis, Nginx TLS, probe, monitor dan penyimpanan S3 tiruan lulus lokal. Belum ada staging, R2 nyata, bukti pemantauan dan persetujuan pemulihan. |

## Apa yang berubah setelah audit 0.4.1

Instalasi, lint, pemeriksaan tipe, Vitest, build, sesi, integrasi dan browser 0.4.1 berhasil diulang. Uji awal dijalankan bersamaan dengan PoC dan bertabrakan pada port 3101. Pengulangan terpisah menggunakan Chromium yang tersedia sebagai biner pengujian berhasil pada empat lebar. Hasil lama dan hasil ulang disimpan terpisah.

Generator awal menghasilkan ApplyDiscountInput dengan cabang unknown. Generator baru menyebarkan field wajib ke setiap pilihan tanpa mengubah berkas RC1. Guard Zod menolak diskon campuran manual dan promo sampai aturan produk diputuskan. Seluruh 100 operasi, 248 skema, 200 contoh, 107 permintaan Postman dan 16 input negatif diperiksa secara statis. Hanya getSession dan selectScope yang dihubungkan untuk fondasi. Respons nyata kedua operasi dan struktur Error diuji terhadap skema. Satu payOrder melayani CSH, QRP dan PAY di dokumen. Operasi impor nota darurat, administrasi, dan callback invoice SaaS tetap perlu keputusan kontrak. Tidak ada rute bisnis baru.

## Bukti angka

- PoC terpisah menghasilkan satu pembayaran Rp42.000, kas akhir Rp242.000, stok 46, HPP Rp32.200. Kedua urutan jatah 4 dan 3 menghasilkan tujuh struk, pendapatan Rp24.500 dan stok 53.
- Fixture 0.4.2 dimulai dari 24 unit bernilai Rp48.000. PO lima kotak berisi 12 per kotak. Penerimaan tiga kotak menambah 36 unit senilai Rp90.000. Kartu dan saldo menjadi 60 unit bernilai Rp138.000, rata-rata Rp2.300 dan sisa PO 24.
- Klaster kedua memulihkan dua ID usaha, enam operasi termasuk dokumen fixture, kas awal Rp200.000, 60 unit dan dua bukti konsumsi. Tidak ada operasi snapshot yang hilang. Durasi lokal putaran akhir 2,385 detik mencakup initdb, restore, rotasi dan pembandingan setelah dump. Tidak ada lalu lintas tulis saat pencadangan. Angka ini tidak membuktikan RPO lima menit atau RTO dua jam di staging.
- Setelah pemulihan worker, pemeriksaan outbox pada usaha A menemukan nol event tertunda dan nol bukti konsumsi yang hilang. Efeknya berupa indeks internal. UAT modul penjualan dan pembayaran belum dinyatakan lulus.

## Keputusan sebelum membuka tahap selanjutnya

Produk dan merchant melengkapi Fieldwork.csv serta Device.csv. Pimpinan teknik menghubungkan repo yang disetujui, memeriksa Actions pada SHA yang sama dan mengulang dari mesin lain. Produk dan arsitektur menandatangani keputusan per operasi dalam Review-RC1.csv. DevOps menjalankan latihan dengan R2 privat, TLS dan pemantauan staging, mencatat RPO/RTO aktual dan memperoleh persetujuan. Setelah seluruh bukti diperiksa, perbarui G01.json dan tinjau kembali dependensi. Gate saat ini mengembalikan kode keluar 1. Tidak ada mekanisme pembukaan otomatis.
