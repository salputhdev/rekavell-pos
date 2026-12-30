# API-PAY · Pembayaran campuran dan EDC · layanan dan data

Tahap 05 · Gelombang 05 · FR-PAY · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-QRP, API-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-PAY / AC-PAY · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Perluas payOrder untuk tender campuran, bukti EDC dan sisa tagihan. Hitung saldo per bagian di bawah lock. Kunci referensi EDC per merchant dan terminal sesuai bukti. Pertahankan pembayaran sah jika kanal kedua gagal. Rekap semua bagian pada order.

Tabel utama · bill_part, payment, payment_allocation, tender_evidence  
Event fitur · tender.allocated

- POST /api/v1/orders/{id}/pay · payOrder (SDD)

## Kriteria penerimaan

- [ ] Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

## Skenario uji

PART_ALREADY_PAID atau EDC_REF_USED. Periksa penyesuaian kredit bila nilai melebihi saldo. Jika bagian kedua gagal, pertahankan bagian pertama, lanjutkan sisa atau kembalikan dana lewat prosedur resmi.

- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PAY  
**Status awal** — Belum mulai
