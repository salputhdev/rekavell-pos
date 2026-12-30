# UI-MNU · Menu, resep dan pilihan · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-MNU · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-MNU, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-MNU / AC-MNU · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Manajer F&B menjalankan alur Susun menu → Pilih versi resep → Uji biaya → Terbitkan. Tambahan menu mengubah harga dan kebutuhan bahan. Pisahkan resep produksi awal dari perakitan saat pesan. Simpan versi tiket.

Layar /food · Menu, kelompok pilihan, resep, hasil, biaya

- POST /api/v1/recipes/{id}/publish · publishRecipe (SDD)
- POST /api/v1/recipes · createRecipe (Usulan)

## Kriteria penerimaan

- [ ] Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

## Skenario uji

Dua gelas susu dengan satu tambahan shot. Tunjukkan jumlah dasar 400 ml dan hanya satu tambahan.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai
