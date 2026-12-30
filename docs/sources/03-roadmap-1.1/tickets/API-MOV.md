# API-MOV · Kas masuk dan keluar · layanan dan data

Tahap 05 · Gelombang 04 · FR-MOV · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-SHF, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-MOV / AC-MOV · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Catat setoran dan koreksi laci melalui dokumen beralasan dan persetujuan. Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli.

Tabel utama · cash_move, approval_use, attachment_link  
Event fitur · cash.moved

- POST /api/v1/shifts/{id}/movements · moveCash (SDD)

## Kriteria penerimaan

- [ ] Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

## Skenario uji

DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih. Di atas ambang wajib persetujuan sebelum uang berpindah. Koreksi memakai gerakan lawan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-MOV, API-CLS  
**Status awal** — Belum mulai
