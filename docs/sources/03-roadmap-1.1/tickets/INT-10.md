# INT-10 · Validasi satu siklus restoran

Tahap 05 · Gelombang 07 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-MNU, UI-KIT, UI-TBL, INT-09  
**Rujukan** — PRD 17,36 · V31 · D17–18

## Tujuan dan cakupan

Jalankan pesanan dari meja sampai pembayaran. Uji pindah meja, tambahan hidangan, cetak ulang dan pembatalan.





## Kriteria penerimaan

- [ ] Dua minuman memakai 400 ml sekali. Tiket hanya membawa tambahan dan alasan limbah dapat ditelusuri.

## Skenario uji

Simulasikan koneksi KDS terputus, bayar bagian terakhir dan periksa meja bebas. Ulangi modul P1 bila aktif.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Rekap tiket, bahan, waste dan tagihan per bagian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-12, REL-02  
**Status awal** — Belum mulai
