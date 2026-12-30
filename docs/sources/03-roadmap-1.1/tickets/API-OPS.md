# API-OPS · Pengelolaan SaaS dan bantuan · layanan dan data

Tahap 05 · Gelombang 02 · FR-OPS · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-IAM, API-BIL, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-OPS / AC-OPS · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Beri dukungan akses terbatas pada tiket, waktu dan ruang lingkup yang disetujui. Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan.

Tabel utama · support_ticket, access_grant, access_audit  
Event fitur · support.granted

- POST /api/v1/support-grants · grantSupport (SDD)
- POST /api/v1/support-grants/{id}/revoke · revokeGrant (Usulan)

## Kriteria penerimaan

- [ ] Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

## Skenario uji

GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening. Akses darurat memakai persetujuan ganda serta tinjauan. Dilarang membuat refund atas nama merchant.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-OPS, API-REP  
**Status awal** — Belum mulai
