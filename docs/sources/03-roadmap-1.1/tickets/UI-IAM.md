# UI-IAM · Akses dan identitas · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-IAM · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-IAM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-IAM / AC-IAM · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Undang → Terima → Buka sesi → Cabut akses. Satu akun dapat memiliki peran berbeda per usaha. Periksa hak saat tindakan dan saat unduh. MFA wajib untuk akun istimewa.

Layar /settings · Masuk, MFA, pemulihan, undangan, peran, sesi

- POST /api/v1/memberships/{id}/roles · changeRoles (SDD)
- GET /api/v1/session · getSession (Usulan)
- POST /api/v1/session/scope · selectScope (Usulan)
- POST /api/v1/invitations · inviteStaff (Usulan)
- POST /api/v1/sessions/{id}/revoke · revokeSession (Usulan)

## Kriteria penerimaan

- [ ] Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

## Skenario uji

Cabut sesi di tab kedua. Tolak tautan langsung dan bersihkan data lama saat berpindah usaha.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai
