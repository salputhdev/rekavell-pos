# Rekavell POS 0.5.0-local.1 · Tahap 05

Baca [alur pendaftaran dan keputusan](docs/Status.md) dan [indeks dokumen](docs/Sources.md). API-ORG dan UI-ORG tersedia untuk pengembangan lokal dengan data sintetis. G01 dan pilot tetap ditahan.

## Mencoba alur pendaftaran lokal

Gunakan Node 24, pnpm 11.25.0, Bash, OpenSSL dan Docker Compose v2. Gunakan basis khusus baru. Compose belum diuji di lingkungan penyusunan paket, jalur native di bawah sudah diuji.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm run org init
pnpm run org start
```

Buka [halaman awal](http://127.0.0.1:3100/start) dan [Mailpit lokal](http://127.0.0.1:8025). Gunakan email contoh. Jalankan init hanya sekali. Untuk berhenti tekan Ctrl+C lalu jalankan `pnpm run org stop`. Jangan jalankan bersamaan dengan stack fondasi atau tes native. Kredensial disimpan lokal di .env.org dan tidak disertakan dalam arsip.

## Verifikasi checkout bersih

Gunakan Linux atau macOS, Node 24, pnpm 11.25.0, Python 3.12 dengan libpq, Bash, OpenSSL, curl, Redis lokal dan Chromium. Pasang PostgreSQL 17 termasuk btree_gist dan Nginx untuk jalur native. Jalankan sebagai pengguna biasa. Gunakan lingkungan sementara tanpa akun produksi dan tanpa berkas .env lama. Port lokal 3100, 3101, 8443, 25250, 25251, 55080, 55432, 55439, 56379 dan 56388 harus bebas. Instalasi paket dan Chromium memerlukan akses internet.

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

Di macOS gunakan `shasum -a 256 -c`. Bila Chromium sudah tersedia, atur CHROME ke path executable. Pemeriksaan tipe sengaja membuat satu TS2322 di file sementara, menghapusnya lalu mewajibkan pemeriksaan bersih. Proses native membuat klaster khusus, menjalankan 38 pemeriksaan DDS di basis terpisah, lalu migrasi, tes HTTP, worker, browser, pemulihan klaster kedua, TLS, pengujian pendaftaran di basis khusus dan pemulihan 14 tabel. Kredensial lokal dibangkitkan setiap putaran. Data uji dihapus saat skrip selesai. Untuk bukti visual, ekspor ORG_SHOTS untuk pendaftaran dan SHOTS untuk fondasi ke direktori absolut yang sudah dibuat. Untuk tes objek, gunakan virtualenv kedua dengan ops/requirements.txt lalu jalankan `bash scripts/object-drill.sh`.

## Jalur Docker untuk fondasi 0.4.x saja

```bash
bash scripts/local.sh init
bash scripts/local.sh test
bash scripts/restore-local.sh
```

Docker Compose v2 dengan --wait dibutuhkan di jalur ini. Tetap sediakan redis-server lokal untuk proses yang dimatikan paksa oleh tes. init membuat .env.localdev dan memerlukan basis kosong. Jalankan test satu kali per lingkungan. restore-local membandingkan dua basis pada server lokal yang sama. Untuk klaster terpisah gunakan jalur native di atas. Template CI terletak di .github/workflows/check.yml. Belum ada eksekusi GitHub.

Gunakan dua terminal dengan `bash scripts/local.sh api` dan `bash scripts/local.sh web` untuk layar masuk di http://127.0.0.1:3100. Swagger hanya aktif saat SHOW_SPEC=1 pada port 3101 di /docs. Dokumen memuat kontrak rancangan lengkap. Hanya GET /api/v1/session dan POST /api/v1/session/scope yang terhubung ke RC1. Akun QA dibangkitkan acak oleh tes. Untuk verifikasi akun yang sudah ada, siapkan konfigurasi SMTP privat dan berikan alamat lewat stdin ke `node --import tsx scripts/verify-email.ts` dari proses operator tepercaya.

## Pemeriksaan kelulusan

Gunakan `python3 scripts/gate.py --local-org` untuk memeriksa keberadaan bukti lokal dalam paket. Jalankan `python3 scripts/gate.py` untuk memeriksa G01. Exit 1 adalah hasil yang diharapkan selama G01 belum disahkan. Skrip membaca bukti dan tidak menjalankan deployment. Lihat [panduan operasi](docs/Operations.md) untuk pembatasan staging. Jangan menerapkan migrasi ini di atas 0.4.1 yang berisi data.
