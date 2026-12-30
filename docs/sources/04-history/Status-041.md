# Rekavell POS · Tahap 04 — Project Initialization

28 Desember 2026 · Build lokal 0.4.1 · Keputusan melanjutkan ke API-ORG masih terbuka

Monorepo sudah dapat dibangun dari lockfile. Satu operasi RC1 aktif untuk pemeriksaan sesi tanpa hak usaha. Pilot, aktivasi merchant, pembayaran dan deployment belum dilakukan. Belum ada perubahan ke GitHub atau layanan eksternal.

| Tiket | Bukti lokal | Pekerjaan tersisa |
|---|---|---|
| INI-01 | Checksum DDS dan RC1 cocok. Kode simulasi dikeluarkan. Inventaris bukti PoC tersimpan. | Ulangi pengujian PoC independen bila baseline berganti. |
| INI-02 | Lembar profil tersedia. Simulasi A1 dan A2 di outlet A, T1 di outlet T, B1 di usaha B. | Konfirmasi merchant ritel, perangkat, batas offline dan pemilik keputusan. |
| INI-03 | Instalasi bersih dengan cache paket lokal, lint, TypeScript strict, Vitest dan tiga build lulus. | Jalankan workflow di GitHub dan verifikasi di lingkungan pengembang lain. |
| INI-04 | 100 operasi, 248 skema, 200 contoh, 107 permintaan Postman dan 16 uji negatif lolos validasi statis. payOrder tunggal. | Review-RC1.csv memisahkan 39 acuan SDD dan 61 usulan. Keputusan produk per usulan belum final, termasuk getSession yang dipakai untuk uji. |
| INI-05 | Migrasi kosong, role runtime terpisah, 142 tabel terhitung dengan FORCE RLS. Uji contoh akses silang ditolak, tanpa konteks tidak ada tenant. | Uji seluruh jalur hak akses saat pilihan usaha dan izin terhubung. Hitungan tabel tidak membuktikan setiap kebijakan. |
| INI-06 | Better Auth, NestJS, cookie sesi, pemeriksaan Origin dan token CSRF, penolakan sesi kedaluwarsa dan korelasi error diuji lewat HTTP. | Hubungkan verifikasi email nyata, pemilihan scope, pencabutan izin dan validasi payload mutasi. |
| INI-07 | Dua permintaan identik bersamaan menghasilkan satu dokumen, audit dan outbox. Isi berbeda ditolak. Worker terlambat mengambil satu event dan menolak duplikasi. | Uji penghentian paksa Redis dan worker di tengah proses, efek bisnis, rekonsiliasi dan Socket.IO. |
| INI-08 | Rekavell Studio v1.9, CSS dan logo asli, formulir masuk, sesi dan keluar. Tema terang dan gelap diuji di empat ukuran. | Uji pergantian izin, cache dan draf setelah tersedia pemilihan usaha. |
| INI-09 | Dua tenant sintetis, SKU 001 dan barcode 0000123 tetap utuh. Fixture diisolasi dengan basis data baru. | Lengkapi jam terkendali, skenario transaksi dan pengacakan urutan kasus. |
| INI-10 | PostgreSQL lokal dipadamkan, data disalin ke direktori terpisah dan dijalankan pada port lain. ID kedua tenant serta ID, status dan hasil operasi cocok. | Latihan staging dengan saldo kas, penyimpanan privat R2, rotasi rahasia, TLS, pemantauan dan persetujuan pemulihan. |

## Cara membaca bukti

Pengujian langsung memakai Node 24, pnpm 11.25.0, PostgreSQL 17, Redis 6.2.14 dan Chromium lokal. Skrip Docker Compose menargetkan Redis 7. Konfigurasi Compose, pemulihan pg_dump dan GitHub Actions sudah disiapkan. Docker tidak tersedia di lingkungan uji. Pemulihan yang dijalankan memakai salinan fisik lokal setelah shutdown.

Uji awal menemukan dependensi ioredis yang belum terpasang dan pembacaan ganda saat pemeriksaan pemulihan memakai akun migrasi. Versi ini memasang dependensi dan membaca operasi memakai role runtime per tenant. Penghentian API kini menunggu penutupan koneksi. Hasil akhir ada di docs/evidence dalam paket kode.

## Urutan berikutnya

1. Tetapkan merchant dan perangkat pilot, lalu dokumentasikan keputusan offline di docs/Pilot.csv.
2. Gunakan komponen Rekavell yang sudah terhubung untuk alur berikutnya. Selesaikan review kontrak yang berdampak pada identitas dan onboarding lebih dahulu.
3. Tuntaskan verifikasi email, pemilihan usaha dan isolasi cache, pengujian worker serta lingkungan staging. Periksa kriteria setiap tiket di docs/tickets sebelum menutup G01.
