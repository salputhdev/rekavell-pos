# INI-05 · Pasang DDS dan pisahkan role database

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Data

**Prasyarat** — INI-03  
**Rujukan** — PRD 25,31 · M05,M06 · D03,D26,D31–32

## Tujuan dan cakupan

Jalankan 001_pos.sql hanya pada klaster kosong. Gunakan Drizzle, akun migrator terpisah dan runtime tanpa bypass RLS.





## Kriteria penerimaan

- [ ] 142 tabel memaksa RLS. Tenant dari sesi dibatasi per transaksi. Pool tanpa konteks melihat nol data. Trigger alokasi tetap otoritatif.

## Skenario uji

Uji dua tenant dengan SKU sama, FK lintas tenant, commit, rollback dan pemakaian ulang koneksi. Ulangi 38 pemeriksaan DDS.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Log verifikasi, katalog skema, hak runtime dan prosedur migrasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-07, INI-09, INI-10, API-ORG  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Migrasi kosong, role runtime terpisah, 142 tabel terhitung dengan FORCE RLS. Uji contoh akses silang ditolak, tanpa konteks tidak ada tenant.

**Perlu ditinjau** — Uji seluruh jalur hak akses saat pilihan usaha dan izin terhubung. Hitungan tabel tidak membuktikan setiap kebijakan.
