# API-KIT · Tiket dapur, bar dan antrean · layanan dan data

Tahap 05 · Gelombang 07 · FR-KIT · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MNU, API-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-KIT / AC-KIT · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kirim selisih baris tiket per stasiun dan konsumsi bahan satu kali saat produksi dimulai. Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua.

Tabel utama · kitchen_ticket, kitchen_ticket_line, ingredient_issue  
Event fitur · ticket.started

- POST /api/v1/tickets/{id}/start · startTicket (SDD)
- POST /api/v1/tickets · createTicket (Usulan)
- POST /api/v1/tickets/{id}/ready · readyTicket (Usulan)

## Kriteria penerimaan

- [ ] Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

## Skenario uji

STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru. Tiket tanpa konfirmasi memicu peringatan. Kirim ulang sebagai salinan. Pembatalan setelah mulai memerlukan catatan waste.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-KIT, API-TBL, API-FUL  
**Status awal** — Belum mulai
