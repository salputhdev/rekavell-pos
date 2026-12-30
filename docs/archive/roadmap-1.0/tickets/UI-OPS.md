# UI-OPS · Pengelolaan SaaS dan bantuan · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-OPS · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-OPS, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-OPS / AC-OPS · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Admin platform menjalankan alur Tinjau kesehatan → Buka tiket → Minta izin → Tutup akses. Dasbor menampilkan tenant aktif, pendapatan langganan, error dan antrean. Dukungan hanya melihat data pelanggan dengan izin terbatas, tercatat dan dapat dicabut.

Layar /platform · Tenant, paket, MRR, tiket, akses bantuan, kesehatan

- POST /api/v1/support-grants · grantSupport (SDD)
- POST /api/v1/support-grants/{id}/revoke · revokeGrant (Usulan)

## Kriteria penerimaan

- [ ] Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

## Skenario uji

Cabut akses saat petugas membuka berkas. Tautan lama wajib ditolak dan jejak terlihat oleh pemilik.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai
