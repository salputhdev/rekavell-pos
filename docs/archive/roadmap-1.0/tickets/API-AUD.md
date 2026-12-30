# API-AUD · Audit dan pemberitahuan · layanan dan data

Tahap 05 · Gelombang 02 · FR-AUD · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM, API-OUT, INI-07  
**Rujukan** — PRD 15, 23, 24 · FR-AUD / AC-AUD · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan jejak pelaku, korelasi, perubahan dan percobaan pengiriman tanpa menyalin rahasia. Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif.

Tabel utama · audit_event, notification_job, delivery_attempt  
Event fitur · audit.recorded

- GET /api/v1/audit-events · readAudit (SDD)

## Kriteria penerimaan

- [ ] Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

## Skenario uji

NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal. Kegagalan kirim email tidak membatalkan penjualan. Gabungkan peringatan sama dan tampilkan di aplikasi.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-AUD, API-BIL, API-OPS, API-CAT, API-SHF, API-DSC, API-MOV, API-REP  
**Status awal** — Belum mulai
