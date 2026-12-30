# Rekavell POS · Tahap 05 · Pendaftaran usaha

**29 Desember 2026 · Roadmap 1.1 · 0.5.0-local.1 · Rekavell Studio 1.9**

Pengembangan lokal dimulai dari API-ORG dan UI-ORG sesuai arahan pemilik proyek. Keduanya masuk tinjauan. G01 masih terbuka. Belum ada persetujuan pilot, penggunaan data merchant, pembayaran nyata atau rilis ke server.

## Alur yang bisa dicoba

1. Buka halaman `/start`. Buat akun pemilik dengan email uji dan kata sandi khusus latihan. Buka kotak masuk lokal dan ikuti tautan verifikasi yang berlaku 15 menit.
2. Masuk kembali. Beri nama usaha, pilih ritel, F&B atau jasa, lalu pilih zona waktu WIB, WITA atau WIT. Sistem membuat usaha, keanggotaan pemilik dan Outlet Utama dalam satu transaksi.
3. Pilih modul tambahan. Pilihan tersimpan sebagai preferensi. Layanan stok, pelanggan dan laporan operasional belum diaktifkan oleh pilihan ini.
4. Tambahkan dua pulpen satuan seharga Rp3.500 per buah dan satu kotak seharga Rp36.000. Total latihan Rp43.000. Selesaikan latihan, buka akses usaha, lalu pilih outlet. Jumlah barang hanya ada di layar selama latihan. Server menyimpan progres dan audit, tanpa menerbitkan struk atau mencatat penjualan.

## Menjalankan aplikasi secara lokal

Gunakan Node 24, pnpm 11.25.0, Bash, OpenSSL, Docker Compose v2 dengan dukungan `--wait` dan basis data baru. Siapkan port lokal 3100, 3101, 8025, 25251 dan 55432. Hentikan layanan fondasi bila menggunakan port yang sama.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm run org init
pnpm run org start
```

Buka [halaman pendaftaran](http://127.0.0.1:3100/start) dan [kotak masuk Mailpit](http://127.0.0.1:8025). Gunakan alamat sintetis seperti `pemilik@example.test`. Setiap orang yang dapat membuka Mailpit lokal bisa melihat tautan verifikasi. Jangan gunakan akun, kata sandi, email atau data merchant sungguhan.

Jalankan `init` sekali pada basis kosong. Tekan Ctrl+C untuk menghentikan aplikasi, kemudian jalankan `pnpm run org stop`. Volume PostgreSQL dan berkas lokal `.env.org` tetap tersimpan. Pada sesi berikutnya cukup jalankan `pnpm run org start`. Kotak surat bersifat sementara. Tautan baru dapat diminta dari layar verifikasi.

Pengujian aktual memakai PostgreSQL 17, server SMTP uji lokal, Redis dan Chromium secara native. Jalur Docker Compose dan Mailpit di atas disiapkan untuk pengembang dan belum dijalankan. Petunjuk untuk mengulang tes native ada di README.md.

## Hasil pemeriksaan

| Skenario | Hasil pengujian lokal |
|---|---|
| Empat pengajuan serentak | Kunci sama dan berbeda dengan isi yang sama menghasilkan satu usaha, pemilik, outlet, audit pembuatan dan event. Akun lain dapat memakai kunci yang sama tanpa berbagi usaha. |
| Gagal saat mencatat event terakhir | Klaim dan delapan tabel bisnis kembali ke keadaan awal. Percobaan ulang dengan kunci semula berhasil. |
| Respons HTTP 201 terputus | Pada lebar 360 piksel, browser kehilangan respons setelah server berhasil menyimpan. Setelah halaman dimuat ulang, pemilik langsung masuk ke langkah pemilihan modul. Hanya satu permintaan pembuatan yang terkirim. |
| Izin dan kontrak | Permintaan anonim, akun belum terverifikasi, CSRF tidak sah, sembilan masukan tidak valid dan pemilik yang diblokir ditolak. Sampel respons diperiksa terhadap skema RC1. |
| Layar dan pemulihan progres | Chromium pada 360, 768, 1024 dan 1440 piksel. Uji mencakup keyboard, sentuhan emulasi, tampilan terang dan gelap, muat ulang, pemilihan akses dan keluar. Belum diuji pada perangkat merchant fisik. |
| Dampak latihan | Nol baris penjualan, struk, pembayaran, mutasi kas dan pergerakan stok pada setiap usaha uji browser. |
| Pemulihan | Fondasi dipulihkan ke klaster lokal kedua. Cadangan pendaftaran dipulihkan ke basis terpisah pada klaster uji. Isi 14 tabel dibandingkan baris demi baris. Hasil ini belum menetapkan RPO atau RTO lingkungan pilot. |

Log ada di `docs/evidence/050/clean.log`, bersama 20 tangkapan layar dalam subfolder `shots`. Pemeriksaan tipe menyisipkan satu kesalahan TS2322 yang wajib ditolak, lalu menjalankan pemeriksaan bersih. Peringatan kata sandi salah berasal dari pengujian login negatif. Untuk memeriksa bukti arsip, jalankan `python3 scripts/gate.py --local-org`. Untuk memeriksa status pilot gunakan `python3 scripts/gate.py`. Kode keluar 1 berarti pilot masih ditahan.

## Batas implementasi

- Lingkungan pendaftaran memakai basis terpisah `rekavell_org`, alamat loopback, `ORG_LOCAL=1` dan `FIXTURE_MODE=isolated`. Migrasi 003 hanya berlaku untuk basis itu. Jangan memasang paket di atas basis 0.4.x berisi data.
- Untuk menghindari duplikasi, build ini membatasi pembuatan awal ke satu usaha per akun terverifikasi, memakai locale id-ID dan rupiah. Pengelolaan banyak usaha oleh pemilik yang sama belum diputuskan. PR-04 alat tulis hanya contoh latihan.
- `POST /api/v1/tenants` mengikuti operasi createTenant RC1. Aplikasi mengirim Idempotency-Key, sesi dan token CSRF. Bila data yang telah tersimpan berbeda, server mengembalikan konflik 409. Pencatatan event tenant.created dilakukan dalam transaksi. Konsumen event lanjutan belum diimplementasikan.
- Atribut onboarding di sesi dan `POST /api/v1/session/onboarding` merupakan perluasan internal lokal untuk menyimpan langkah. Berkas OpenAPI RC1 dan matriks keputusan 0.4.2 dipertahankan. Perluasan ini perlu ditinjau sebelum dijadikan kontrak publik.
- Bukti API dan dua akun belum menutup UAT-01 lintas berkas, cache dan pekerjaan latar. Tinjauan migrasi, izin dan kode serta penyelesaian prasyarat masih diperlukan sebelum tiket dinyatakan selesai.

## Keputusan terhadap Tahap 04

INI-10A dan INI-10B adalah pembagian tindak lanjut untuk INI-10 di register kerja. Roadmap 1.1 asli tetap disimpan utuh.

| Tiket | Keputusan |
|---|---|
| INI-01, INI-05 hingga INI-09 | Bukti lokal fondasi tetap tersedia di docs/evidence/042. Regresi ada di docs/evidence/050. |
| INI-02 | Menunggu validasi merchant ritel, F&B dan jasa, dua outlet, perangkat, batas offline dan PIC penghentian. |
| INI-03 | Instalasi terkunci, lint, pemeriksaan tipe, tes dan tiga build diuji dari salinan bersih lokal. Repo GitHub, CI jarak jauh dan mesin kedua belum terverifikasi. |
| INI-04 | Keputusan Produk untuk 61 usulan operasi masih terbuka. Matriks mencatat 21 usulan diterima, 24 direvisi dan 16 ditunda. |
| INI-10A | Uji lokal pemulihan, rotasi kredensial, TLS, pemantauan dasar dan penyimpanan objek tiruan. |
| INI-10B | Ditunda sampai sebelum pilot. Perlu VPS dan domain staging, TLS, email uji, R2 privat, alarm, pemulihan ke tujuan terpisah, pengukuran kehilangan data dan waktu pemulihan serta persetujuan hasil. |

Belum ada perubahan pada infrastruktur eksternal. Langkah pengembangan berikutnya menurut urutan dependensi adalah API-IAM untuk identitas dan kewenangan. Tiket itu belum dimulai dalam paket ini.

## Sumber dan pelacakan

Paket memuat dokumen Tahap 01–04, audit 0.4.2, tiket asli, panduan Studio 1.9 dan bukti baru. Buka `docs/Sources.md` untuk indeks, `docs/G01.json` untuk keputusan, serta `docs/Progres-1.1.json` untuk progres kerja. Sumber masukan adalah Rekavell_POS_0.4.2.zip dengan SHA-256 `23aff1ebdde6bbd2bb4ceaa06a9c1da469857836d9af3f32de0067f2e471c09a`.
