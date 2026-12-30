# REL-02 · Pilot F&B per profil

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05, INT-10  
**Rujukan** — PRD 37,40 · V31,V42 · D17–18

## Tujuan dan cakupan

Ulangi QA-01 sampai QA-05 untuk konfigurasi F&B dan setiap P1 aktif. Amati dapur, bar serta meja pada jam ramai.





## Kriteria penerimaan

- [ ] Penuhi seluruh ambang lapangan REL-01 secara mandiri untuk kategori ini, termasuk pencairan sah, retur dan transfer parsial.

## Skenario uji

Kumpulkan waktu tiket, selisih bahan, pembatalan, tagihan dan limbah. Tahan profil jika bahan keluar dua kali.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Persetujuan merchant F&B dan laporan operasional minimal tujuh hari. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai
