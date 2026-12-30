# API-CLS · Tutup shift dan tanggal usaha · layanan dan data

Tahap 05 · Gelombang 06 · FR-CLS · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MOV, API-OFF, API-RET, API-REC, INT-06  
**Rujukan** — PRD 15, 23, 24 · FR-CLS / AC-CLS · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Bekukan transaksi, simpan hitung buta, selesaikan penghalang dan kunci rekap per tanggal usaha. Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register.

Tabel utama · closing_count, shift_close, day_close, discrepancy  
Event fitur · shift.closed

- POST /api/v1/shifts/{id}/close · closeShift (SDD)
- POST /api/v1/shifts/{id}/counting · beginClosing (Usulan)
- POST /api/v1/day-closures · closeDay (Usulan)

## Kriteria penerimaan

- [ ] Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

## Skenario uji

SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal. Selisih wajib diberi alasan, bukti dan tindak lanjut. Offline hanya menyimpan hitung sementara. Kasus pembayaran ambigu perlu resolusi atau eskalasi yang disahkan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CLS, API-REP  
**Status awal** — Belum mulai
