# Bukti M02 · Fondasi proyek

## INI-04 · 30 Desember 2026

Kontrak aktif: `packages/contract`, versi 1.0.0-rc.2, dikunci pada checksum `docs/evidence/rc2/files.sha256`.

### Register keputusan
- `Review-RC2.csv` memuat 100 operationId unik: 39 acuan SDD, 21 terima, 24 revisi, 16 tunda. Kategorinya sama dengan rekomendasi `Review-RC1.csv`.
- Semua baris memiliki pemilik, alasan dan alternatif. Seluruh 61 usulan tercatat disetujui Produk 30-12-2026.
- Metode dan rute 39 acuan ditemukan di `Rekavell_POS_SDD_V1.md`.
- Tidak ada metode dan rute ganda. Enam belas operasi tertunda tidak ada di kontrak aktif.

### Kontrak
- `verify_contract.py` lulus: JSON = YAML, 84 operasi, 217 skema, 192 contoh, 91 permintaan Postman, 86 relasi, 16 + 83 kasus negatif ditolak dan 153 bentuk permintaan/respons diuji positif serta negatif.
- Hanya satu `payOrder`, terkait FR-CSH, FR-QRP dan FR-PAY.
- `ApplyDiscountInput` menolak campuran promo dan diskon manual.
- `schema.d.ts` memuat tepat 84 operasi yang sama. Generator tidak mengubah berkas.

### Uji kunci
Setiap baris mengubah salinan kontrak, lalu menjalankan tiga pemeriksaan.

| Perubahan | verify_contract.py | BASELINE.sha256 | rc2/files.sha256 |
|---|---|---|---|
| tanpa perubahan | lulus | lulus | lulus |
| YAML beda dari JSON | DITOLAK | DITOLAK | DITOLAK |
| operasi bayar kedua payQris (JSON+YAML) | DITOLAK | DITOLAK | DITOLAK |
| CreateTenantInput menerima field asing (JSON+YAML) | lulus | DITOLAK | DITOLAK |
| keputusan Tunda diubah jadi Terima | DITOLAK | lulus | DITOLAK |
| persetujuan Produk dihapus | lulus | lulus | DITOLAK |
| assert dihapus dari verifikator | lulus | lulus | DITOLAK |

Sebelumnya CI hanya menjalankan dua pemeriksaan pertama, sehingga penghapusan persetujuan atau pelemahan verifikator tidak tertangkap. Workflow sekarang juga memeriksa `docs/evidence/rc2/files.sha256`. Perubahan kontrak yang sah harus memperbarui checksum dalam PR yang sama. Checksum menandai perubahan, bukan mencegah orang memperbarui keduanya, sehingga tinjauan PR tetap diperlukan.

### Batas
Validasi ini statis. Bukti HTTP masih terbatas pada enam operasi ORG dan IAM. UAT-11, UAT-15 dan UAT-23 menunggu pembuktian lintas modul.
