# API-IAM · Akses dan identitas · layanan dan data

Tahap 05 · Gelombang 02 · FR-IAM · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-ORG, INI-06  
**Rujukan** — PRD 15, 23, 24 · FR-IAM / AC-IAM · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Hubungkan sesi Better Auth dengan membership, hak per outlet dan versi otorisasi. Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor.

Tabel utama · membership, role_assignment, session_revocation  
Event fitur · membership.changed

- POST /api/v1/memberships/{id}/roles · changeRoles (SDD)
- GET /api/v1/session · getSession (Usulan)
- POST /api/v1/session/scope · selectScope (Usulan)
- POST /api/v1/invitations · inviteStaff (Usulan)
- POST /api/v1/sessions/{id}/revoke · revokeSession (Usulan)

## Kriteria penerimaan

- [ ] Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

## Skenario uji

LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat. Undangan kedaluwarsa perlu diterbitkan ulang. Sesi online yang dicabut kehilangan akses pada permintaan berikut.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-IAM, API-OUT, API-AUD, API-OPS, API-CRM  
**Status awal** — Belum mulai
