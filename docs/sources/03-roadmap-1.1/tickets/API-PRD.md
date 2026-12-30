# API-PRD · Produksi batch dan limbah · layanan dan data

Tahap 05 · Gelombang 07 · FR-PRD · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MNU, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-PRD / AC-PRD · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan pengeluaran bahan untuk batch dari penjualan barang hasil produksi. Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu.

Tabel utama · production_batch, material_issue, output_lot, waste_line  
Event fitur · production.completed

- POST /api/v1/production-batches/{id}/complete · completeBatch (SDD)
- POST /api/v1/production-batches · startProduction (Usulan)

## Kriteria penerimaan

- [ ] Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

## Skenario uji

ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol. Hasil nol menahan alokasi biaya. Hasil di luar toleransi wajib disahkan oleh manajer.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PRD  
**Status awal** — Belum mulai
