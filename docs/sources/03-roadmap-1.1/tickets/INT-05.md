# INT-05 · Hubungkan sandbox Midtrans ke pembukuan

Tahap 05 · Gelombang 05 · Lintas fitur · Wajib · Kompleksitas tinggi · Pembayaran

**Prasyarat** — UI-QRP, INT-03, INI-10  
**Rujukan** — PRD 26,30 · M10,V26 · D14 · receiveMidtrans

## Tujuan dan cakupan

Gunakan akun sandbox merchant terpisah. Hubungkan charge, webhook terverifikasi, status server dan worker pemulihan pada database sama.





## Kriteria penerimaan

- [ ] Satu settlement sah menyelesaikan order. Referensi kedua yang sah tercatat sebagai dana belum dialokasikan dengan kasus selisih.

## Skenario uji

Uji merchant atau nominal salah, pending terlambat, kedaluwarsa sah, timeout dan dua pembayaran berbeda. Cocokkan dashboard dengan jurnal.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Referensi tersamarkan, bukti status, inbox dan mutasi stok. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai
