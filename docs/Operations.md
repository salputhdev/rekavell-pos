# Operasi, akses, dan pemulihan • 0.4.2

## Pemisahan lingkungan

```mermaid
flowchart TB
  A["QA sintetis"] --> B["API dan web lokal"]
  B --> C["PostgreSQL QA"]
  B --> D["Redis lokal"]
  C --> E["Dump sementara"]
  E --> F["Klaster pemulihan terisolasi"]
  G["Staging yang direncanakan"] --> H["Nginx TLS"]
  H --> I["Web dan API staging"]
  I --> J["Basis data staging"]
  I --> K["R2 privat staging"]
```

Jalur atas dijalankan lokal. Staging belum tersedia. Tidak ada aliran data ke produksi. Jangan salin .env, akun, bucket atau antrean antarlingkungan. Jalankan migrator sekali di basis kosong. Role pos_runtime tidak boleh menjadi superuser, BYPASSRLS, pembuat basis, pembuat role atau anggota role pemilik schema. 001_pos.sql tidak berubah. 002_session.sql hanya menambah metadata pada schema public setelah migrasi Better Auth. FORCE RLS berlaku pada 142 tabel pos. Aturan akses ke tabel sesi publik tetap bergantung pada server. Hak fixture bersifat sementara pada basis loopback qa atau rekavell. Periksa pencabutan dengan tests/permissions.ts. Buang lingkungan QA jika pengujian terputus secara paksa.

## Pelayanan sesi

| HTTP | Kondisi | Respons |
|---|---|---|
| 200 | Akun terverifikasi tanpa keanggotaan | Identitas, pilihan kosong, izin kosong dan CSRF pada header |
| 200 | Pilihan aktif dan hak masih berlaku | ID keanggotaan dan outlet, versi hak, daftar izin |
| 400 atau 422 | JSON rusak, tipe konten salah, field asing atau UUID tidak valid | INVALID_REQUEST atau INVALID_SCOPE |
| 401 | Sesi absen, dicabut atau kedaluwarsa | UNAUTHENTICATED |
| 403 | Origin atau CSRF salah, email belum sah, akses di luar cakupan | ORIGIN_INVALID, CSRF_INVALID, EMAIL_UNVERIFIED atau SCOPE_DENIED |
| 404 | Rute tidak terdaftar sesudah autentikasi | NOT_FOUND |
| 409 | Kunci lama untuk pilihan atau versi berbeda | OP_CONFLICT |
| 503 | Dependensi gagal | TEMPORARY_UNAVAILABLE dan retryable. API menulis REQUEST_FAILED dengan request_id yang sama, tanpa pesan galat atau data pengguna |

Tabel berlaku untuk /api/v1. Rute /api/auth memakai respons Better Auth. Server menetapkan X-Request-Id, Cache-Control private/no-store dan memeriksa Origin. Login memakai email dan kata sandi. Sesi berlaku 7 hari dan diperpanjang paling sering sekali sehari saat dipakai. Di luar FIXTURE_MODE=isolated, login dibatasi tiga percobaan per 10 detik per alamat dan dijawab 429. Penghitungnya ada di memori tiap proses, dan alamat diambil dari X-Forwarded-For, sehingga API hanya boleh diakses lewat proxy yang menimpa header itu. Keluar dan pemilihan akses membutuhkan token CSRF. Pemilihan akses memakai dua field membership_id dan outlet_id serta Idempotency-Key berbentuk UUID. Server menentukan tenant dari daftar tepercaya SCOPE_TENANTS, maksimum 32 UUID pada build ini. Tanpa daftar tersebut tidak ada akses usaha. Setelah perubahan hak, server membaca ulang izin dan versi dari basis. Browser memeriksa sesi aktif setiap empat detik dan saat kembali fokus. Perangkat tidur atau terputus dapat menunda pembaruan tampilan.

Setiap kunci pemilihan diserialisasi pada baris sesi. Replay yang masih sah membaca hasil lama tanpa mengganti pilihan aktif yang lebih baru. Pencabutan mengalahkan replay. Kolom tambahan choices hanya dipakai shell internal dan masih memerlukan ratifikasi RC1. MFA dan alur administrasi tidak diaktifkan. Jangan membuka akses istimewa. SMTP lokal menggunakan kotak masuk sementara. Untuk staging, injeksikan SMTP_FROM, SMTP_HOST, SMTP_PORT, SMTP_USER dan SMTP_PASSWORD melalui pengelola rahasia khusus API. Uji dengan alamat milik tim yang diizinkan. Jangan menyimpan tautan verifikasi di log.

## Transaksi dan reliabilitas

record membutuhkan tenant tepercaya, aktor, aksi, UUID dan string input yang sudah dikanonisasi. Klaim, dokumen, audit, outbox dan snapshot disimpan dalam satu transaksi. Untuk document.created, konsumen mencatat inbox dan menaikkan watermark document-index satu kali. PostgreSQL menyampaikan sinyal setelah commit. Saat ENABLE_LIVE=1, Socket.IO hanya mengirim invalidasi tanpa isi dokumen setelah mengecek izin document.read. Sinyal bisa hilang. Ambil ulang data dari basis bila koneksi pulih. Worker menerima WORKER_TENANTS dari server. Jangan gunakan cursor teknis ini sebagai bukti pembayaran atau pencatatan stok.

Jalankan ops/monitor.sql sebagai runtime dengan UUID tepercaya. Periksa outstanding, oldest_seconds dan missing_receipts. Untuk latihan, selidiki setiap missing_receipts atau antrean yang terus bertambah selama dua siklus. Periksa proses worker, konektivitas Redis dan status koneksi LISTEN. Bila LIVE_DISCONNECTED muncul, pulihkan koneksi basis dan mulai ulang API. Jangan mengubah status sent secara manual. Event yang gagal diproses ditunda mulai 5 detik dan berlipat dua tiap siklus, lalu menjadi dead sesudah 10 siklus atau sekitar 43 menit. Worker menulis OUTBOX_DEFERRED atau OUTBOX_DEAD beserta ID event. Pantau kolom deferred dan dead. Sesudah penyebabnya diperbaiki, jalankan ops/requeue.sql per usaha dengan cara yang sama seperti monitor.sql. Periksa respons 401 untuk probe sesi anonim dan 503 untuk kegagalan dependensi. Pencatatan akses Nginx hanya memuat waktu, metode, status, durasi dan ID korelasi. Pemantauan serta notifikasi staging belum dihubungkan.

## Latihan staging yang masih diperlukan

1. Sediakan lingkungan khusus nonproduksi dengan Nginx, TLS tepercaya, PostgreSQL, Redis, akses objek privat, dan penerima email uji. Pisahkan akun backup, migrator, API, worker, dan pemantauan. ops/staging.env.example adalah inventaris tanpa nilai. Hanya berikan variabel yang digunakan tiap proses. Jangan edarkan kredensial lewat chat.
2. Gunakan snapshot sintetis dan sebuah penanda waktu sebelum gangguan. Bekukan tulisan. Hentikan semua penerbit outbox, notifikasi, webhook dan pembayaran. Tolak egress eksternal pada klaster pemulihan. Verifikasi aturan jaringan. Catat waktu snapshot dan posisi WAL. Pulihkan ke klaster kosong dengan role yang setara. Jangan hidupkan worker pada salinan. Tandai salinan sebelum data masuk dengan `alter database <nama> set default_transaction_read_only=on`. API dan worker menolak mulai dengan DATABASE_READ_ONLY selama tanda itu ada. Cabut hanya sesudah salinan disetujui menjadi basis aktif. Tanda ini mencegah salah jalan, bukan pengganti pemblokiran jaringan.
3. Cocokkan ID usaha dan operasi, saldo per laci, kuantitas dan nilai stok, audit, inbox, outbox, serta digest objek. Untuk R2 gunakan objek sintetis privat isolated/canary.txt berukuran kurang dari 4 KiB. Berikan izin baca terbatas lewat lingkungan yang dikelola. Jalankan OBJECT_CHECK=r2-staging dengan scripts/private-object.py. Periksa juga domain publik dan pengaturan akses bucket dari panel penyedia karena pemeriksaan API saja tidak membuktikan seluruh jalur publik ditutup. Rotasi kunci dan buktikan kunci lama ditolak.
4. Ukur RPO dari selisih transaksi terakhir yang diakui sebelum insiden terhadap transaksi terakhir yang pulih. Ukur RTO dari awal insiden sampai layanan dinyatakan aman oleh penanggung jawab. Sasaran usulan PRD adalah lima menit dan dua jam. Dump lokal saat tulisan berhenti tidak membuktikan sasaran tersebut. Uji arsip WAL dan pemulihan pada titik waktu, pantau keterlambatan cadangan, lalu arsipkan bukti teredaksi.
5. Jika hasil berbeda, pertahankan blokir efek, isolasi target, simpan bukti dan gunakan snapshot valid terakhir. Jangan menimpa sumber atau menggabungkan kedua ledger. Untuk rollback aplikasi, pilih artefak sebelumnya hanya jika skema kompatibel. Jika tidak, pulihkan pasangan skema dan build ke lingkungan baru lalu verifikasi ulang. Minta keputusan teknis dan operasional sebelum perpindahan. Catat peninjau, waktu, hasil dan lokasi bukti di G01.

## Rincian pembuktian

Lingkungan lokal menggunakan Debian 13 x64, Node 24.24.0, pnpm 11.25.0, TypeScript 5.9.3, Next 16.5.3, React 19.3.1, Nest 11.2.15, Better Auth 1.7.32, Drizzle 0.45.4, PostgreSQL 17.11, klien PostgreSQL 17.12, Redis 8.0.2, BullMQ 6.9.3, Chromium 158, Playwright 1.66.1 dan Nginx 1.26.3. Compose menargetkan Redis 7. Kompatibilitas Compose dan runner GitHub masih perlu diuji.
