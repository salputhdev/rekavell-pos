# INI-06 · Siapkan identitas dan transport API

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Backend

**Prasyarat** — INI-03, INI-04  
**Rujukan** — PRD 24,30–31 · M05,M08 · D03

## Tujuan dan cakupan

Integrasikan Better Auth, NestJS, REST /api/v1, sesi, CSRF, pemeriksaan Origin, korelasi, Zod, Swagger UI dan tipe klien.





## Kriteria penerimaan

- [ ] Sesi terverifikasi tersedia sebelum pembuatan tenant. Identitas dan tenant tidak dapat dipilih lewat payload bebas. Endpoint lab tidak terdaftar.

## Skenario uji

Uji sesi kedaluwarsa, asal tak diizinkan, token salah dan field tulis asing. Cocokkan format error RC1.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Tes HTTP, tabel status, kebijakan sesi dan contoh aman. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-07, INI-09, API-ORG, API-IAM  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Better Auth, NestJS, cookie sesi, pemeriksaan Origin dan token CSRF, penolakan sesi kedaluwarsa dan korelasi error diuji lewat HTTP.

**Perlu ditinjau** — Hubungkan verifikasi email nyata, pemilihan scope, pencabutan izin dan validasi payload mutasi.

## Audit 29 Desember 2026 • 0.4.2

**Lulus lokal**. Verifikasi tautan email SMTP lokal sebelum ada anggota, Origin, CSRF, DTO ketat, izin, kedaluwarsa, pencabutan serta format respons dan galat diuji. Pengiriman eksternal belum diuji.

Bukti di bawah docs/ — Operations.md, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
