# API-TAX · Pajak, biaya layanan dan struk · layanan dan data

Tahap 05 · Gelombang 03 · FR-TAX · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-PRC  
**Rujukan** — PRD 15, 23, 24 · FR-TAX / AC-TAX · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan basis tarif inklusif, eksklusif, biaya layanan dan versi templat. Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber.

Tabel utama · tax_rule, service_charge_rule, receipt_template  
Event fitur · tax.published

- POST /api/v1/tax-profiles/{id}/publish · publishTax (SDD)

## Kriteria penerimaan

- [ ] Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

## Skenario uji

TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis. Hentikan publikasi bila profil wajib belum diverifikasi atau aturan bertentangan.

- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TAX, API-SAL  
**Status awal** — Belum mulai
