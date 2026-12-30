# API-CRM · Pelanggan dan program loyalitas · layanan dan data

Tahap 05 · Gelombang 05 · FR-CRM · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-CRM / AC-CRM · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan izin kontak, profil dan jurnal poin dengan pembatalan yang merujuk transaksi asal. Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil.

Tabel utama · customer, consent, points_ledger, points_balance  
Event fitur · points.redeemed

- POST /api/v1/members/{id}/redemptions · redeemPoints (SDD)
- POST /api/v1/members · createMember (Usulan)
- POST /api/v1/members/{id}/consents · changeConsent (Usulan)

## Kriteria penerimaan

- [ ] Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

## Skenario uji

POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre. Jika dua terminal menukar saldo sama, kunci saldo dan minta konfirmasi nilai terbaru pada terminal kedua.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CRM  
**Status awal** — Belum mulai
