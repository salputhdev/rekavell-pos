# UI-PRD · Produksi batch dan limbah · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-PRD · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-PRD, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PRD / AC-PRD · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas produksi menjalankan alur Cadangkan → Pakai bahan → Catat hasil → Tutup batch. Kurangi bahan dan tambah hasil jadi per lot. Penjualan hasil jadi hanya mengurangi hasil. Bedakan susut wajar dan limbah dengan alasan.

Layar /food · Rencana produksi, batch, hasil jadi, limbah

- POST /api/v1/production-batches/{id}/complete · completeBatch (SDD)
- POST /api/v1/production-batches · startProduction (Usulan)

## Kriteria penerimaan

- [ ] Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

## Skenario uji

Masukkan hasil 9 layak dan 1 rusak. Jual dua lalu periksa sisa tujuh. Tolak pembagian biaya jika hasil nol.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai
