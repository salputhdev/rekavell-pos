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

## Audit 29 Desember 2026 • 0.4.2

**Menunggu Produk**. 39 acuan SDD dan 61 rekomendasi telah ditelaah. Perlu ratifikasi 21 terima, 24 revisi, 16 tunda beserta pemiliknya.

Bukti di bawah docs/ — Review-RC1.csv, evidence/042/contract.log, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.

## Keputusan Produk dan pengujian RC2 · 30 Desember 2026

**Lulus lokal · Arsitektur API · build 0.5.1-local.1 · versi kontrak 1.0.0-rc.2.** Keputusan ini menggantikan status INI-04 tanggal 29 Desember. Produk menyetujui 21 penerimaan, arahan 24 revisi dan 16 penundaan. Rincian teknis RC2 mengikuti keputusan tersebut. Tidak ada persetujuan rilis dalam keputusan ini.

- [x] Review-RC2.csv mencatat 100 operasi termasuk pemilik, alasan, alternatif dan rujukan halaman. Sebanyak 16 penundaan tetap tercatat di roadmap.
- [x] Tersedia 84 operasi dengan satu payOrder, 217 skema, 192 contoh, 91 permintaan Postman dan 86 relasi. Penjagaan ApplyDiscountInput menggunakan oneOf dengan cabang tertutup.
- [x] Pengujian lokal meliputi pasangan positif dan negatif pada 153 bentuk permintaan dan respons, pemeriksaan contoh kas, lint, TypeScript, build, enam operasi HTTP, serta regresi aplikasi dan pemulihan lokal.

Dari akar proyek, jalankan `python packages/contract/verify_contract.py` dan `sha256sum -c docs/evidence/rc2/files.sha256` setelah memasang dependensi. Bukti ada di `docs/evidence/rc2`. Lihat halaman 78 untuk batas pengujian. UAT-11, UAT-15 dan UAT-23 tetap menunggu pembuktian lintas modul. Resolusi nota darurat hanya menerima rujukan bukti yang sudah dicatat. Impor mandiri, administrasi terperinci dan callback invoice SaaS belum memiliki rute khusus.
