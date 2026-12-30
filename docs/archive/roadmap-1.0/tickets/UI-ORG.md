# UI-ORG · Pendaftaran usaha · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-ORG · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-ORG, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-ORG / AC-ORG · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Verifikasi email → Buat usaha → Pilih modul → Coba transaksi. Pisahkan data latihan dan data aktif. Buat keanggotaan pemilik dan outlet pertama dalam satu transaksi.

Layar /start · Daftar, verifikasi, profil usaha, panduan aktivasi

- POST /api/v1/tenants · createTenant (SDD)

## Kriteria penerimaan

- [ ] Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

## Skenario uji

Putuskan respons setelah outlet pertama dibuat. Buka ulang di langkah tersimpan tanpa usaha kedua.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai
