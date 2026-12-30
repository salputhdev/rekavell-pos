# INI-01 · Bekukan bukti awal dan pisahkan PoC

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Teknik

**Prasyarat** — Bisa dimulai langsung  
**Rujukan** — PRD 38,40 · M04,V42 · D26

## Tujuan dan cakupan

Inventarisasi SQL, RC1, log, nomor build dan data sintetis. Tetapkan bagian yang boleh dipakai ulang.





## Kriteria penerimaan

- [ ] Versi sumber dan checksum dapat ditelusuri. Login lab, persetujuan otomatis dan status QR tiruan tidak masuk aplikasi operasional.

## Skenario uji

Jalankan PoC terisolasi, cocokkan struk standar dan kedua urutan jatah dengan log referensi.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.

## Definisi selesai

- [ ] Daftar aset, checksum dan daftar pengecualian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-03, INI-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Checksum DDS dan RC1 cocok. Kode simulasi dikeluarkan. Inventaris bukti PoC tersimpan.

**Perlu ditinjau** — Ulangi pengujian PoC independen bila baseline berganti.

## Audit 29 Desember 2026 • 0.4.2

**Lulus lokal**. SQL, RC1 dan tiga aset cocok. Sepuluh tes PoC independen lulus. Tidak ada rute lab, persetujuan otomatis atau QR simulasi pada aplikasi.

Bukti di bawah docs/ — evidence/042/origins.log, evidence/042/poc.log, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
