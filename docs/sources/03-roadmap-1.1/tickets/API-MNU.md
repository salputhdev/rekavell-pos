# API-MNU · Menu, resep dan pilihan · layanan dan data

Tahap 05 · Gelombang 07 · FR-MNU · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT, API-STK, API-PRC, INT-09  
**Rujukan** — PRD 15, 23, 24 · FR-MNU / AC-MNU · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Versikan resep per ukuran, pengubah, biaya dan hasil jadi agar bahan yang dipakai dapat diaudit. Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim.

Tabel utama · recipe_version, ingredient_line, modifier_rule  
Event fitur · recipe.published

- POST /api/v1/recipes/{id}/publish · publishRecipe (SDD)
- POST /api/v1/recipes · createRecipe (Usulan)

## Kriteria penerimaan

- [ ] Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

## Skenario uji

RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap. Tolak pilihan kurang dari minimum, stok bahan kurang atau resep melingkar.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-MNU, API-KIT, API-PRD  
**Status awal** — Belum mulai
