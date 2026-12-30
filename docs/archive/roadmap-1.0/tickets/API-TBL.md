# API-TBL · Meja, reservasi dan open bill · layanan dan data

Tahap 05 · Gelombang 07 · FR-TBL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-KIT, API-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-TBL / AC-TBL · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kelola perpindahan meja, reservasi dan pemisahan tagihan tanpa mengulang produksi. Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai.

Tabel utama · dining_table, table_session, bill_part, item_allocation  
Event fitur · bill.split

- POST /api/v1/bills/{id}/split · splitBill (SDD)
- POST /api/v1/table-sessions · openTable (Usulan)
- POST /api/v1/table-sessions/{id}/move · moveTable (Usulan)

## Kriteria penerimaan

- [ ] Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

## Skenario uji

BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok. Pesanan sedang dibayar tidak dapat digabung. Konflik versi memuat ulang posisi meja tanpa menghapus tiket.

- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TBL  
**Status awal** — Belum mulai
