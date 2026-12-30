# API-JOB · Penerimaan dan perintah kerja · layanan dan data

Tahap 05 · Gelombang 08 · FR-JOB · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-BKG, API-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-JOB / AC-JOB · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Simpan bukti terima, revisi pekerjaan, pemeriksaan dan pemakaian tanda pengambilan. Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui.

Tabel utama · work_order, work_event, inspection, claim_redemption  
Event fitur · job.handed_over

- POST /api/v1/jobs/{id}/handover · handoverJob (SDD)
- POST /api/v1/jobs · createJob (Usulan)
- POST /api/v1/jobs/{id}/state · updateJob (Usulan)

## Kriteria penerimaan

- [ ] Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

## Skenario uji

QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain. Gagal pemeriksaan mengembalikan tugas ke petugas. Saldo belum lunas menahan penyerahan kecuali kebijakan kredit aktif.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-JOB, API-DEP, API-COM  
**Status awal** — Belum mulai
