# INI-04 · Tinjau kontrak RC1 per operasi

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Arsitektur

**Prasyarat** — INI-01  
**Rujukan** — PRD 30 · M08,V43 · D27 · RC1

## Tujuan dan cakupan

Pisahkan 39 operasi SDD dari 61 usulan. Putuskan terima, revisi atau tunda beserta pemilik, alasan dan alternatif untuk setiap usulan.





## Kriteria penerimaan

- [ ] 100 operationId memiliki keputusan tercatat. Satu payOrder untuk CSH, QRP dan PAY. Kontrak yang dipakai memiliki contoh dan validasi positif serta negatif.

## Skenario uji

Bandingkan JSON dan YAML, periksa contoh, 16 input negatif dan tipe ApplyDiscountInput. Pastikan anyOf tidak membiarkan DTO tanpa penjagaan runtime.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.

## Definisi selesai

- [ ] Catatan keputusan, perubahan skema berversi, hasil generator dan pengujian kontrak. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-06  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

100 operasi, 248 skema, 200 contoh, 107 permintaan Postman dan 16 uji negatif lolos validasi statis. payOrder tunggal.

**Perlu ditinjau** — Review-RC1.csv memisahkan 39 acuan SDD dan 61 usulan. Keputusan produk per usulan belum final, termasuk getSession yang dipakai untuk uji.
