# INT-01 · Uji isolasi pengguna dan perangkat

Tahap 05 · Gelombang 02 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, INI-09, INI-10  
**Rujukan** — PRD 24,31 · M05,M13 · D03

## Tujuan dan cakupan

Jalankan dua usaha pada API, pekerjaan latar, cache, ekspor contoh dan URL berkas. Bedakan dukungan platform dari akses merchant.





## Kriteria penerimaan

- [ ] Pencabutan berlaku segera pada permintaan berikut. Satu laci tidak memiliki dua sesi aktif dan satu slot tidak terpakai dua kali.

## Skenario uji

Cabut staf saat job berjalan dan habiskan slot terakhir dari dua admin. Periksa akses tautan lama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Matriks izin dan hasil pengujian negatif lintas usaha. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-CAT, INT-03  
**Status awal** — Belum mulai
