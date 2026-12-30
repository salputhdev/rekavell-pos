# INT-03 · Buktikan penjualan tunai melalui UI

Tahap 05 · Gelombang 04 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-01, INT-02, UI-TAX, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV  
**Rujukan** — PRD 17–18 · V22–25 · D22–24 · payOrder

## Tujuan dan cakupan

Gunakan staf dan persetujuan nyata di staging, kas awal Rp200.000 dan hasil penerimaan. Uji dua koneksi berbeda.





## Kriteria penerimaan

- [ ] Tagihan Rp42.000, kembali Rp8.000, kas Rp242.000, HPP Rp32.200 dan stok 46. Tepat satu efek per order.

## Skenario uji

Dua klik, dua UUID, timeout setelah commit dan kompetisi A1/A2 untuk unit bebas terakhir. Bandingkan audit, kas, struk dan jurnal.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Trace Playwright dan kueri SQL independen. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-04, API-QRP, INT-05, API-OFF  
**Status awal** — Belum mulai
