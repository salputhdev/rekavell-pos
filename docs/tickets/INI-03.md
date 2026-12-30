# INI-03 · Siapkan workspace dan pipeline

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Teknik

**Prasyarat** — INI-01  
**Rujukan** — PRD 12,34 · M04,M14 · D26

## Tujuan dan cakupan

Siapkan pnpm, Turborepo, Node 24 sebagai kandidat, TypeScript strict, apps/web, api, worker, paket domain, contracts dan database.





## Kriteria penerimaan

- [ ] Instalasi dari lockfile, pemeriksaan tipe, lint, Vitest dan build lulus pada checkout bersih. CI menolak perubahan tidak kompatibel.

## Skenario uji

Masukkan galat tipe pada cabang uji. Pastikan pipeline gagal dan pulih setelah perbaikan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Log CI bersih, inventaris versi dan petunjuk lokal. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-05, INI-06, INI-08, INI-10  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Instalasi bersih dengan cache paket lokal, lint, TypeScript strict, Vitest dan tiga build lulus.

**Perlu ditinjau** — Jalankan workflow di GitHub dan verifikasi di lingkungan pengembang lain.

## Audit 29 Desember 2026 • 0.4.2

**Menunggu CI**. Checkout bersih lulus instalasi terkunci, lint, tes, tipe dan tiga build. Kesalahan TS2322 sengaja ditolak. Repo GitHub dan mesin kedua belum tersedia.

Bukti di bawah docs/ — evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
