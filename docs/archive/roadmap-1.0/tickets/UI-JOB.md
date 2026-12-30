# UI-JOB · Penerimaan dan perintah kerja · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-JOB · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-JOB, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-JOB / AC-JOB · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas jasa menjalankan alur Terima → Tugaskan → Kerjakan → Periksa → Serahkan. Simpan riwayat pergantian staf, catatan kondisi sebelum dan sesudah serta persetujuan perubahan biaya. Validasi bukti pengambilan.

Layar /services · Tanda terima, papan kerja, penugasan, pemeriksaan, pengambilan

- POST /api/v1/jobs/{id}/handover · handoverJob (SDD)
- POST /api/v1/jobs · createJob (Usulan)
- POST /api/v1/jobs/{id}/state · updateJob (Usulan)

## Kriteria penerimaan

- [ ] Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

## Skenario uji

Serahkan pekerjaan lintas shift. Pindai kembali bukti yang sama dan pastikan pengambilan kedua ditolak.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai
