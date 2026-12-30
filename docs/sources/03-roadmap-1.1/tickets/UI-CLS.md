# UI-CLS · Tutup shift dan tanggal usaha · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-CLS · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-CLS, INI-08, INI-09, UI-OFF, UI-MOV  
**Rujukan** — PRD 15, 23, 24 · FR-CLS / AC-CLS · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Hitung buta → Bandingkan → Tinjau → Kunci. Satu laporan final per shift. Tutup hari setelah seluruh register selesai sinkron. Pencairan bank boleh terbuka dengan penanggung jawab.

Layar /pos · Hitung kas, selisih, laporan shift, tutup hari

- POST /api/v1/shifts/{id}/close · closeShift (SDD)
- POST /api/v1/shifts/{id}/counting · beginClosing (Usulan)
- POST /api/v1/day-closures · closeDay (Usulan)

## Kriteria penerimaan

- [ ] Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

## Skenario uji

Tutup shift dengan satu struk tertahan. Simpan hitungan, tampilkan penghalang, lalu selesaikan setelah sinkron.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai
