# UI-CRM · Pelanggan dan program loyalitas · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-CRM · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-CRM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-CRM / AC-CRM · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Cari anggota → Terapkan manfaat → Catat poin → Tinjau saldo. Belanja tamu tetap tersedia. Jurnal poin memiliki sumber, masa berlaku dan pembalikan saat retur. Penukaran hanya online.

Layar /office · Pelanggan, izin, keanggotaan, poin, histori

- POST /api/v1/members/{id}/redemptions · redeemPoints (SDD)
- POST /api/v1/members · createMember (Usulan)
- POST /api/v1/members/{id}/consents · changeConsent (Usulan)

## Kriteria penerimaan

- [ ] Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

## Skenario uji

Tukar 80 poin dari saldo 100 secara serentak. Tunjukkan saldo 20 dan izin yang telah dicabut.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
