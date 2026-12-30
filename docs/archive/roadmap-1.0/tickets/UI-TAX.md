# UI-TAX · Pajak, biaya layanan dan struk · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-TAX · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-TAX, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TAX / AC-TAX · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Keuangan menjalankan alur Konfigurasi → Tinjau contoh → Setujui → Aktifkan. Simpan dasar, tarif, urutan, pembulatan dan pemisahan biaya layanan. Gunakan versi saat jual untuk koreksi. Konfigurasi dikunci per periode.

Layar /settings · Profil pajak, biaya layanan, simulasi, templat struk

- POST /api/v1/tax-profiles/{id}/publish · publishTax (SDD)

## Kriteria penerimaan

- [ ] Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

## Skenario uji

Bandingkan contoh Rp110.000 inklusif dengan dasar Rp100.000. Perubahan tarif tidak mengubah salinan struk lama.

- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03  
**Status awal** — Belum mulai
