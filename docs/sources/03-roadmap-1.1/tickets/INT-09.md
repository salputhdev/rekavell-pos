# INT-09 · Kunci satu hari usaha dua outlet

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · Keuangan

**Prasyarat** — INT-06, INT-08, UI-CLS, UI-REP  
**Rujukan** — PRD 27,33 · V27,V30 · D07,D24

## Tujuan dan cakupan

Uji hitung buta, saldo dua laci, laporan tertunda, blokir shift dan akses ketika paket dibatasi.





## Kriteria penerimaan

- [ ] Kas harapan Rp1.370.000, fisik Rp1.365.000 dan neto Rp1.670.000 sesuai kasus terpisah. QRIS tidak masuk laci.

## Skenario uji

Tinggalkan satu antrean dan satu payout belum cair. Hanya antrean menghalangi finalisasi kas. Cabut hak ekspor saat job berjalan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Rekap shift, bukti selisih, ekspor dan cap waktu proyeksi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-MNU, INT-10, API-BKG, INT-11, QA-01, QA-02, QA-03, QA-04  
**Status awal** — Belum mulai
