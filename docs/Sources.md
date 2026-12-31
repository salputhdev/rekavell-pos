# Indeks sumber POS Rekavell

**Rencana development V1** · [Tracker interaktif](Rekavell_POS_V1_Milestone_Development.html) dan [checklist Markdown](Rekavell_POS_V1_Milestone_Development.md). Ikuti M00–M10 untuk urutan kerja lokal dan GitHub. Kode M00–M10 adalah nomor milestone dalam tracker. Pemetaan tiket mengikuti Roadmap 1.1. Simpan ekspor JSON terpisah dari progres backlog lama.

Untuk API V1, gunakan [keputusan RC2](sources/01-api/Rekavell_POS_API_V1_RC2.pdf), [register seluruh operasi](Review-RC2.csv) dan [OpenAPI aktif](../packages/contract/openapi.yaml). Berkas OpenAPI di docs/sources/01-api tetap merekam RC1. Hasil validasi RC2 ada di docs/evidence/rc2.

Gunakan Status.md untuk keputusan terbaru. Berkas sumber terdahulu menyimpan riwayat pada tanggal masing-masing.

| Lokasi pada paket | Isi dan prioritas |
|---|---|
| docs/Status.md dan docs/evidence/051 | 0.5.1-local.1, pengaturan tim, MFA, undangan, peran dan pencabutan. |
| docs/sources/05-history dan docs/evidence/050 | Tahap 05 lokal, API-ORG dan UI-ORG. Bukti 0.5.0-local.1, 20 tangkapan layar serta pembagian INI-10. |
| docs/sources/00-reference | Seluruh 12 sumber awal proyek. PRD V1, SDD Master, SDD V1, DDS, riset, UAT lama dan PRD V2. Termasuk katalog basis dan ERD. PRD V2 hanya perluasan. |
| [VAL-001 sampai VAL-009](sources/00-reference/Rekavell_POS_VAL-001-009_Complete_Research_Validation_v1.0.pdf) | Kajian sekunder versi 1.0, 26 halaman. Lihat [catatan INI-02](Fieldwork.md) untuk pemetaan dan batas bukti. |
| docs/sources/01-api | Dokumen API RC2 dan arsip RC1. OpenAPI RC1 JSON dan YAML, Postman serta matriks 102 hubungan. Kontrak kerja di packages/contract. |
| docs/sources/02-poc | Laporan, contoh struk dan log PoC. Kode lab disimpan terpisah dari monorepo. |
| docs/sources/03-roadmap-1.1 | Roadmap, backlog HTML, 107 tiket, peta profil, 58 UAT, daftar keputusan dan QA per profil. PDF dari paket Engineering dan PDF terpisah berbeda byte, hasil ekstraksi teks sama. |
| docs/archive/roadmap-1.0 | Arsip perencanaan yang telah digantikan revisi 1.1. |
| docs/sources/04-history | Status historis 0.4.0, 0.4.1 dan 0.4.2, catatan desain, bukti build lama dan tampilan masuk. |
| docs/sources/studio-1.9 | Panduan desain asli. Aset yang dipakai berada di apps/web/public/rekavell. |
| docs/10-Bukti-041.csv | Peninjauan ulang sepuluh bukti awal dan rujukan ke tes baru. |
| docs/Review-RC1.csv | Perbandingan 100 operasi, usulan keputusan, pemilik, alternatif, status dan bukti. |
| docs/G01.json dan docs/Progres-1.1.json | Register keputusan dan data impor backlog. Impor hanya pada salinan baru karena data progres browser dapat tergantikan. |
| docs/Fieldwork.md, Fieldwork.csv, Device.csv dan Pilot.csv | Wawancara, matriks perangkat dan keputusan yang belum disahkan. |
| docs/Perangkat.md dan Perangkat-Profil.csv | Standar alat untuk 40 profil dan set uji minimum. Belum diuji pada alat fisik. |
| docs/Operations.md dan Design.md | Kontrak sesi, pemulihan, batas staging, komponen dan perilaku antarusaha. |
| docs/evidence/042 | clean.log adalah putaran akhir. previous.log dan recovery-first.log merupakan putaran pengembangan terdahulu. 041.log, initial.log dan install.log adalah audit ulang build awal. dds.log dan poc.log berasal dari tes independen. |
| docs/Inputs.sha256 dan MANIFEST.sha256 | Sidik arsip masukan dan seluruh file distribusi selain manifest itu sendiri. |

Gunakan penomoran PRD V1 dan Roadmap 1.1 untuk pelacakan. Skenario UAT lama hanya referensi historis. File sumber proyek di dalam arsip ini merupakan salinan dokumentasi. Daftar Sumber pada antarmuka ChatGPT disimpan terpisah.
