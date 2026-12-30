# INT-11 · Validasi pekerjaan lintas shift

Tahap 05 · Gelombang 08 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-BKG, UI-JOB, UI-DEP, INT-09  
**Rujukan** — PRD 17,36 · V32 · D19–20

## Tujuan dan cakupan

Hubungkan kalender, pemeriksaan, uang muka, saldo dan serah terima memakai dua pengguna.





## Kriteria penerimaan

- [ ] Dua permintaan bersamaan untuk satu slot hanya menghasilkan satu konfirmasi. Sisa tagihan Rp50.000 dari harga Rp80.000.

## Skenario uji

Pindah staf lalu ulangi pemakaian paket dan tanda terima. Periksa pembalikan komisi jika fitur aktif.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Riwayat slot, pekerjaan, saldo, tanda terima dan pembayaran. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-12, REL-03  
**Status awal** — Belum mulai
