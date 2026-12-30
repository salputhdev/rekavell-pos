# REL-04 · Putuskan rilis V1 lengkap

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Produk

**Prasyarat** — REL-01, REL-02, REL-03, INT-12  
**Rujukan** — PRD 40–41 · M17,V42 · D26–27

## Tujuan dan cakupan

Tinjau 38 AC, 58 UAT dengan alasan tertulis untuk kasus tidak berlaku, sertifikasi profil, masalah terbuka dan keputusan kontrak.





## Kriteria penerimaan

- [ ] Seluruh P0 dan P1 selesai. Profil belum tersertifikasi tidak dijual. Pengecualian nonkritis mempunyai pemilik dan tenggat.

## Skenario uji

Buka kelompok kecil, amati satu hari usaha dan satu siklus pembayaran, cek kondisi rollback dan putuskan lanjut atau tahan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Persetujuan produk, teknik, QA, keuangan dan merchant disertai versi rilis. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — Keputusan akhir  
**Status awal** — Belum mulai
