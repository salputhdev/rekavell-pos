# Rekavell POS 0.4.2 • Tahap 04

Baca [keputusan G01](docs/Status.md) dan [indeks dokumen](docs/Sources.md) lebih dahulu. Tahap 05 ditahan. Build ini menyediakan pemeriksaan akun dan batas akses. Tidak ada pendaftaran publik, transaksi pelanggan, akun bawaan, pembayaran atau penerbitan ke server.

## Verifikasi checkout bersih

Gunakan Linux atau macOS, Node 24, pnpm 11.25.0, Python 3.12 dengan libpq, Bash, OpenSSL, curl, Redis lokal dan Chromium. Pasang PostgreSQL 17 termasuk btree_gist dan Nginx untuk jalur native. Jalankan sebagai pengguna biasa. Gunakan lingkungan sementara tanpa akun produksi dan tanpa berkas .env lama. Port lokal 3100, 3101, 8443, 25250, 55080, 55432, 55439, 56379 dan 56388 harus bebas. Instalasi paket dan Chromium memerlukan akses internet.

```bash
python3 -m venv ../venv-pos
source ../venv-pos/bin/activate
python -m pip install -r packages/contract/requirements.txt
sha256sum -c docs/BASELINE.sha256
sha256sum -c docs/Design.sha256
python packages/contract/verify_contract.py
python scripts/validate.py
pnpm install --frozen-lockfile
pnpm generate
pnpm lint
bash scripts/type-probe.sh
pnpm test
pnpm build
pnpm exec playwright install chromium
bash scripts/native-qa.sh
```

Di macOS gunakan `shasum -a 256 -c`. Bila Chromium sudah tersedia, atur CHROME ke path executable. Pemeriksaan tipe sengaja membuat satu TS2322 di file sementara, menghapusnya lalu mewajibkan pemeriksaan bersih. Proses native membuat klaster khusus, menjalankan 38 pemeriksaan DDS di basis terpisah, lalu migrasi, tes HTTP, worker, browser, pemulihan klaster kedua dan TLS. Kredensial lokal dibangkitkan setiap putaran. Data uji dihapus saat skrip selesai. Untuk bukti visual, ekspor SHOTS ke direktori absolut yang sudah dibuat. Untuk tes objek, gunakan virtualenv kedua dengan ops/requirements.txt lalu jalankan `bash scripts/object-drill.sh`.

## Jalur Docker alternatif

```bash
bash scripts/local.sh init
bash scripts/local.sh test
bash scripts/restore-local.sh
```

Docker Compose v2 dengan --wait dibutuhkan di jalur ini. Tetap sediakan redis-server lokal untuk proses yang dimatikan paksa oleh tes. init membuat .env.localdev dan memerlukan basis kosong. Jalankan test satu kali per lingkungan. restore-local membandingkan dua basis pada server lokal yang sama. Untuk klaster terpisah gunakan jalur native di atas. Template CI terletak di .github/workflows/check.yml. Belum ada eksekusi GitHub.

Gunakan dua terminal dengan `bash scripts/local.sh api` dan `bash scripts/local.sh web` untuk layar masuk di http://127.0.0.1:3100. Swagger hanya aktif saat SHOW_SPEC=1 pada port 3101 di /docs. Dokumen memuat kontrak rancangan lengkap. Hanya GET /api/v1/session dan POST /api/v1/session/scope yang terhubung ke RC1. Akun QA dibangkitkan acak oleh tes. Untuk verifikasi akun yang sudah ada, siapkan konfigurasi SMTP privat dan berikan alamat lewat stdin ke `node --import tsx scripts/verify-email.ts` dari proses operator tepercaya.

## Pemeriksaan kelulusan

Jalankan `python scripts/gate.py`. Exit 1 adalah hasil yang diharapkan selama G01 belum disahkan. Skrip membaca bukti dan tidak menjalankan deployment. Lihat [panduan operasi](docs/Operations.md) untuk pembatasan staging. Jangan menerapkan migrasi ini di atas 0.4.1 yang berisi data.
