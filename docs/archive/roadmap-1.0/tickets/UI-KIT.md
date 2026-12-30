# UI-KIT · Tiket dapur, bar dan antrean · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-KIT · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-KIT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-KIT / AC-KIT · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas dapur menjalankan alur Kirim → Terima → Mulai → Siap → Serahkan. Kirim selisih item ke stasiun tujuan melalui layar atau printer. Potong bahan saat produksi dimulai. Gunakan ID baris dan revisi untuk deduplikasi.

Layar /food · Antrean, KDS, dapur, bar, panggil nomor, cetak tiket

- POST /api/v1/tickets/{id}/start · startTicket (SDD)
- POST /api/v1/tickets · createTicket (Usulan)
- POST /api/v1/tickets/{id}/ready · readyTicket (Usulan)

## Kriteria penerimaan

- [ ] Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

## Skenario uji

Sambungkan ulang layar dapur. Tambahkan satu menu, cetak ulang lalu batalkan sesudah mulai dan periksa limbah.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai
