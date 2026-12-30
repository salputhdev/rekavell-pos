# API-ORG · Pendaftaran usaha · layanan dan data

Tahap 05 · Gelombang 02 · FR-ORG · P0 · Kompleksitas sedang · Backend

**Prasyarat** — INI-05, INI-06, INI-07, INI-02, INI-08, INI-09, INI-10  
**Rujukan** — PRD 15, 23, 24 · FR-ORG / AC-ORG · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan onboarding dari data latihan dan tangani pengajuan ganda. Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan.

Tabel utama · tenant, membership, outlet, onboarding_step  
Event fitur · tenant.created

- POST /api/v1/tenants · createTenant (SDD)

## Kriteria penerimaan

- [ ] Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

## Skenario uji

EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan. Jika pembuatan gagal, lanjut dari langkah tersimpan dengan kunci yang sama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-ORG, API-IAM  
**Status awal** — Belum mulai
