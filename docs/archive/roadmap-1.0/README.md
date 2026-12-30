# Rekavell POS · Tahap 03

**Development Roadmap & Engineering Backlog, V1.0 · 28 Desember 2026**

Tahap ini menyusun rencana implementasi. Belum ada tugas produksi yang ditutup. Tidak ada perubahan pada repository, database, akun pembayaran, tiket GitHub atau Design System.

## Mulai dari dua tiket

- [INI-01](tickets/INI-01.md) mengunci bukti laboratorium sebelum inisialisasi. Gunakan SQL DDS dan RC1 asli, simpan fixture di lingkungan pengujian dan hapus jalur lab dari aplikasi operasional.
- [INI-02](tickets/INI-02.md) menetapkan profil, merchant, perangkat dan paparan offline. Lakukan paralel dengan INI-01. Siapkan akses ke aset Design System yang telah tersedia dan akun sandbox melalui pengelola rahasia.

## Isi paket

- 01-Urutan.csv memuat 10 gelombang dan bukti keluar.
- 02-Backlog.csv berisi 107 tiket dengan urutan, dependensi langsung, tiket turunan, prioritas, pemilik usulan, kompleksitas, kriteria, tes dan acuan. Isikan PIC, build, bukti serta catatan.
- 03-Review-API.csv memuat 100 operasi unik. Tinjau DTO, shape respons, error, kewenangan dan idempotensi untuk seluruh rute. Tandai setiap usulan diterima, direvisi atau ditunda. Penundaan harus mempunyai jalur alternatif dan pemilik. Satu payOrder muncul dalam tiga fitur sehingga matriks sumber berisi 102 hubungan.
- 04-UAT.csv berisi 58 skenario PRD V1 bab 36 serta verifikasi SDD V38–V41. Salin satu baris untuk setiap kombinasi profil, konfigurasi, build dan uji ulang. Status awal selalu belum diuji pada build V1.
- 05-Layar.csv mencakup 177 layar dan dialog menurut penomoran PRD V1 bab 23. Rute yang dicantumkan adalah area induk usulan. Komponen mengikuti Design System Rekavell yang telah disiapkan.
- 06-Keputusan.csv berisi keputusan lintas tim beserta penanggung jawab usulan, waktu keputusan dan bukti yang diminta. 07-Profil.csv menjadi lembar keputusan per profil dan rilis.
- tickets/ memuat satu berkas Markdown per tiket. Backlog_Lengkap.md menyatukan seluruh deskripsi. backlog.json memuat hubungan antartiket dan menjadi data awal dokumen HTML. CSV dan Markdown merupakan snapshot. Mengubah HTML tidak menulis ulang berkas lain.
- Untuk pelacakan pribadi, buka salinan HTML di browser lalu ekspor progres JSON sebelum berganti perangkat. Opsi impor menerima ekspor progres dari versi ini, bukan backlog.json. Progres tidak tersinkron ke server. Bila bekerja dalam tim, tetapkan satu catatan utama dan pindahkan status serta bukti secara terkendali.
- Periksa isi paket dengan menjalankan python3 verify.py dari direktori ini. Skrip memakai pustaka standar. Pemeriksaan hanya memvalidasi konsistensi rencana, bukan perilaku sistem.

## Membaca urutan

Tahap 03 merencanakan pekerjaan Tahap 04, 05, dan 06. G01 sampai G10 adalah kelompok kerja usulan, bukan nomor versi produk atau sprint kalender. Kolom seq memberikan urutan aman. depends mencatat prasyarat langsung. Tiket yang tidak saling bergantung boleh berjalan paralel. Tanggal, biaya dan jumlah sprint memerlukan kapasitas aktual. Pilih pekerjaan yang tidak lagi mempunyai prasyarat lalu pecah tiket berisiko tinggi sebelum estimasi sprint.

Tiket API menangani aturan dan data. Tiket UI mengintegrasikan alur pengguna dengan komponen dan pengujian. Selesaikan pengujian modul dengan fixture versi tetap dalam lingkungan tes bila modul terkait belum tersedia. Bukti lintas modul harus diulang pada INT dan QA dengan jalur yang sesungguhnya. Rujukan UAT pada satu tiket menunjukkan keterkaitan dan tidak meluluskan keseluruhan kasus terkait. Jangan memakai persentase tiket selesai sebagai keputusan untuk membuka pilot.

Untuk pilot ritel awal, selesaikan QA-01 sampai QA-05 setelah INT-09. Sebelum pilot F&B, tambahkan INT-10 dan ulangi QA untuk profil tersebut. Sebelum pilot jasa tambahkan INT-11 dan ulangi QA. P1 yang diaktifkan selalu menambah prasyarat manual pada QA-05. Semua P1 dan INT-12 wajib sebelum rilis V1 lengkap. Bukti akses, pembayaran, pemulihan, perangkat dan otorisasi merchant dinilai per profil dan tidak bisa digantikan oleh status tiket. REL-04 menggabungkan bukti dari tiga kategori. Tidak ada prasyarat berupa transaksi nyata sebelum persetujuan merchant dan aktivasi resmi.

## Acuan dan asumsi

PRD V1 bab 12–40 mengatur cakupan. PRD V2 hanya acuan perluasan. SDD Master M01–M19 dan SDD V1 V01–V43 mengatur pembagian tanggung jawab. D28–30 menunjuk pemetaan fitur DDS. Tabel tambahan, FK dan trigger tetap mengikuti 001_pos.sql. Riset POS Indonesia dan daftar UAT pilot 48 kasus memberi konteks awal. Penomoran saat ini mengacu pada 58 kasus PRD V1. Label A3 di lab dipetakan ke T1 di data uji V1. Dalam pengujian transfer lintas outlet, gunakan ID lokasi dan outlet sebenarnya, jangan menyimpulkan lokasi dari nama register A2 pada contoh UAT-48.

Stack tetap TypeScript strict, Next.js App Router, NestJS, Node.js LTS, PostgreSQL, Drizzle, REST /api/v1, OpenAPI 3.1, Swagger UI, Zod, openapi-typescript dan openapi-fetch. Gunakan Better Auth, Redis, BullMQ, Socket.IO, Dexie, Serwist, TanStack Query, Zustand, Tailwind, shadcn/ui dan token yang ada. Versi lab adalah kandidat sampai matriks kompatibilitas disetujui. Bukti lab tidak menjamin kesiapan lapangan. Kode sumber dan kredensial tidak dibundel dalam rencana.
