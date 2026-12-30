# INI-08 · Hubungkan Design System Rekavell

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Frontend

**Prasyarat** — INI-03  
**Rujukan** — PRD 16,21–24 · M12,V34 · D03

## Tujuan dan cakupan

Gunakan ekspor Rekavell Studio 1.9 dan verifikasi checksum aset. Petakan token dan komponen yang tersedia ke Next.js App Router, Tailwind dan shadcn/ui. Siapkan TanStack Query, Zustand, React Hook Form dan Zod.





## Kriteria penerimaan

- [ ] Paket atau ekspor komponen dapat dirujuk beserta versi. Shell mendukung izin, keadaan gagal, fokus, status terbaca dan cache terpisah.

## Skenario uji

Uji 360, 768, 1024 dan 1440 px. Ganti tenant saat ada draf. Pastikan data lama tidak tampil dan tombol utama tetap terjangkau.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.

## Definisi selesai

- [ ] Peta komponen dan hasil uji visual, keyboard serta sentuh. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, UI-CAT, UI-PRC, UI-TAX, UI-STK, UI-SUP, UI-RCV, UI-TRF, UI-LOT, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV, UI-QRP, UI-RET, UI-REC, UI-PAY, UI-CRM, UI-OFF, UI-CLS, UI-REP, UI-MNU, UI-KIT, UI-TBL, UI-FUL, UI-PRD, UI-BKG, UI-JOB, UI-DEP, UI-COM, UI-RTL  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Rekavell Studio v1.9, CSS dan logo asli, formulir masuk, sesi dan keluar. Tema terang dan gelap diuji di empat ukuran.

**Perlu ditinjau** — Uji pergantian izin, cache dan draf setelah tersedia pemilihan usaha.

## Audit 29 Desember 2026 • 0.4.2

**Lulus lokal**. Studio 1.9 dengan dua tema, empat lebar, keyboard, sentuhan emulasi, pergantian usaha, draf dan pencabutan izin.

Bukti di bawah docs/ — Design.md, evidence/042/shots/360-scope.png, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
