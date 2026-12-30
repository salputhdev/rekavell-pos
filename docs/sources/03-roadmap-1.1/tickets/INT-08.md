# INT-08 · Buktikan pemulihan lintas perangkat

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-07, INT-04, UI-OFF  
**Rujukan** — PRD 28,34 · V28–30 · D12 · syncBatch

## Tujuan dan cakupan

Uji dua terminal, urutan terbalik, gap, perangkat hilang, perubahan harga, nota darurat dan restart OS.





## Kriteria penerimaan

- [ ] 20 struk tetap identik setelah dua gangguan. Jatah empat dan tiga tidak saling terpakai. Pada 10 Mbps, 100 struk per terminal selesai ≤120 detik.

## Skenario uji

Kirim 17 dan 19 tanpa 18. Tahan ACK lalu isi celah. Impor nota dua kali dan kaitkan operasi perangkat lama tanpa penjualan kedua.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Daftar nomor, waktu, kas, saldo per SKU, versi dan hasil fisik cetak offline. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai
