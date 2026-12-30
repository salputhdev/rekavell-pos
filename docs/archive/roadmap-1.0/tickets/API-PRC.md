# API-PRC · Satuan dan harga bertingkat · layanan dan data

Tahap 05 · Gelombang 03 · FR-PRC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT  
**Rujukan** — PRD 15, 23, 24 · FR-PRC / AC-PRC · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pilih harga per unit, tier, periode dan outlet dengan faktor konversi tersimpan. Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual.

Tabel utama · unit_conversion, price_rule, price_version  
Event fitur · price.published

- POST /api/v1/prices/versions · publishPrice (SDD)
- GET /api/v1/prices/{id} · getPrice (Usulan)

## Kriteria penerimaan

- [ ] Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

## Skenario uji

PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online. Tolak rentang yang tumpang tindih. Keranjang lama perlu persetujuan ulang setelah perubahan total.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PRC, API-TAX, API-SUP, API-SAL, API-MNU  
**Status awal** — Belum mulai
