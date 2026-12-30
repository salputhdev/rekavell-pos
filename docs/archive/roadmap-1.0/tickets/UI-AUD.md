# UI-AUD · Audit dan pemberitahuan · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-AUD · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-AUD, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-AUD / AC-AUD · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Rekam → Kelompokkan → Beri tahu → Tindak lanjuti. Rekam pelaku, pemberi izin, nilai lama dan baru yang disamarkan, perangkat serta korelasi. Penerima dibatasi outlet. Catat gagal kirim.

Layar /settings · Audit, persetujuan, notifikasi, preferensi

- GET /api/v1/audit-events · readAudit (SDD)

## Kriteria penerimaan

- [ ] Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

## Skenario uji

Buka detail satu perubahan lalu kirim ulang notifikasi. Pastikan linimasa tidak bertambah dua kali.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai
