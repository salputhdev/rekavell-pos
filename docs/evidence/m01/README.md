# Bukti M01 · GitHub & CI

## GH-01 · 30 Desember 2026

- Repo: https://github.com/salputhdev/rekavell-pos · privat · branch utama main · commit awal bda353c
- Remote origin fetch dan push cocok. Izin akun: admin. GitHub Actions aktif.
- Branch persiapan `chore/ini-03-baseline` dibuat dari main, baru di clone lokal.
- **Hambatan:** organisasi memakai paket Free. API proteksi branch dan rulesets menjawab HTTP 403 "Upgrade to GitHub Pro or make this repository public". Proteksi main BELUM aktif. GH-04 dan INI-03 (merge terblokir saat CI merah) belum dapat dipenuhi sampai paket mendukung.

## GH-02 · 30 Desember 2026

- PR fondasi: https://github.com/salputhdev/rekavell-pos/pull/1 · `chore/ini-03-baseline` → `main` · commit 29f4e60 · terbuka, belum di-merge.
- Isi: 496 berkas paket cocok manifest, ditambah bukti M00/M01. Pemindaian rahasia dan data pribadi tidak menemukan temuan. Tracker HTML memakai versi asli arsip.
- ORG dan IAM dicatat pada PR sebagai kode warisan lokal.
- CI Foundation pertama lulus: https://github.com/salputhdev/rekavell-pos/actions/runs/52711634820 (pull_request) dan 52711634262 (push). Nama check: `check`.

## Perubahan visibilitas · 30 Desember 2026

- Pemilik repo memutuskan membuat repo **publik** untuk sementara. Ini menyimpang dari aturan 9 roadmap ("Jangan buka akses publik untuk mengatasi keterbatasan paket").
- Pemeriksaan sebelum perubahan: tidak ada rahasia, data pelanggan atau penanda dokumen rahasia. Dokumen PRD, SDD, DDS, riset dan roadmap ikut terbuka. Tidak ada berkas lisensi.
- Dampak: API proteksi branch dan rulesets sekarang tersedia. Aturannya belum dipasang (GH-04). Bila repo kembali privat pada paket Free, proteksi tidak lagi berlaku.

## GH-03 · 30 Desember 2026

- 11 milestone M00–M10 dan 71 issue (#2–#72) dibuat dari data tracker. Setiap issue memuat milestone, prasyarat tertaut, kriteria, langkah, uji acuan dan penanggung jawab (salputh).
- Label: P0, P1, integrasi, tertahan dan 38 label ID fitur.
- M00, GH-01 dan GH-02 ditutup dengan rujukan bukti. PR #1 menutup INI-03 (#11) saat di-merge.
- Template umum: `.github/pull_request_template.md`. Template khusus tersedia di tiap issue yang memakai branch.
- Pemindaian rahasia dan push protection GitHub diaktifkan.

## GH-04 · 30 Desember 2026

- Workflow Foundation: push hanya untuk `main`, pull_request untuk semua PR. Sebelumnya setiap push di PR menjalankan CI dua kali.
- Proteksi `main` (dibaca ulang lewat API): PR wajib, status check `check` dari GitHub Actions wajib, branch harus mutakhir, diskusi harus selesai, riwayat linear, berlaku untuk admin. Force push dan penghapusan ditolak.
- Persetujuan reviewer 0 karena dikerjakan sendiri. Self-review dicatat di PR.
- Repo hanya mengizinkan squash merge dan menghapus branch setelah merge.
- Uji: push commit kosong langsung ke `main` dengan akun admin ditolak GitHub, `main` tidak berubah.
- `MANIFEST.sha256` tetap merekam paket asli. `check.yml` berbeda dari manifest mulai perubahan ini.

## INI-03 · 30 Desember 2026

- PR fondasi: https://github.com/salputhdev/rekavell-pos/pull/1
- **Run gagal yang disengaja:** commit a0fd6fc menambah `tests/ci-negative.ts` berisi satu galat tipe tanpa menyentuh data. Lint dan validasi lulus, lalu `check` gagal dengan TS2322: https://github.com/salputhdev/rekavell-pos/actions/runs/52717690368
- **Merge terblokir:** pada commit itu GitHub melaporkan `mergeStateStatus: BLOCKED` dengan `check: FAILURE`. Proteksi `main` tetap mewajibkan `check`, termasuk untuk admin.
- **Run pemulihan:** galat dihapus pada commit b0cb5d1, `check` lulus dan status merge `CLEAN`: https://github.com/salputhdev/rekavell-pos/actions/runs/52717963911
- **Merge:** self-review dicatat di PR #1. Squash merge ke `main` sebagai 2fc898e, branch `chore/ini-03-baseline` terhapus.
- **CI final di `main`:** lulus di runner GitHub Ubuntu dari checkout bersih: https://github.com/salputhdev/rekavell-pos/actions/runs/52718610782
- **Checkout bersih di macOS:** clone baru `main` 2fc898e. BASELINE, Design, kontrak, lockfile beku, generator tanpa perubahan, lint, validasi, probe tipe, tes, build dan `scripts/native-qa.sh` semuanya exit 0. Uji native memakai `CURL_HOME` berisi `ipv4` seperti pada M00. Mac ini mesin yang sama dengan M00; lingkungan kedua adalah runner GitHub.
- **Aset:** pemilik menyatakan aset Rekavell (`rv.css`, `mark.png`) aman dipublikasikan. `icons.css` memuat 246 ikon Lucide berlisensi ISC, sebagian dari Feather berlisensi MIT. Teks lisensinya ditambahkan di `THIRD_PARTY_NOTICES.md`.
