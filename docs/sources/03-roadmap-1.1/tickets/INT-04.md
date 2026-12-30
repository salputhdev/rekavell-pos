# INT-04 · Sertifikasi printer, scanner dan dua laci

Tahap 05 · Gelombang 04 · Lintas fitur · Wajib · Kompleksitas tinggi · Perangkat

**Prasyarat** — INT-03, INI-02  
**Rujukan** — PRD 29,34 · V34 · D07,D13 · reprintReceipt

## Tujuan dan cakupan

Pasangkan alat nyata per profil. Uji driver 58/80 mm yang ditawarkan, scanner HID, pemotong dan laci terpisah.





## Kriteria penerimaan

- [ ] Cetak sesudah commit. Salinan, QRIS dan pembatalan tidak membuka laci. Target p95 pindai ≤300 ms dan 0 hilang untuk 100 input dari 10.000 SKU.

## Skenario uji

Cabut printer, habiskan kertas, cetak ulang nama panjang dan ganti laci. Ulangi saat offline bersama INT-08.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.

## Definisi selesai

- [ ] Nomor model, OS, driver, hasil per cakupan dan foto struk uji. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-08  
**Status awal** — Belum mulai
