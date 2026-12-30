# INI-09 · Siapkan data deterministik dan pengujian

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · QA

**Prasyarat** — INI-05, INI-06  
**Rujukan** — PRD 17,36 · V38–41 · D31–32

## Tujuan dan cakupan

Buat usaha A dan B, A1, A2 dan T1 di dua outlet A. Petakan A3 lab ke T1 hanya untuk data contoh. Sediakan fixture independen dan jam uji.





## Kriteria penerimaan

- [ ] Skenario dapat diulang dari keadaan awal tanpa pengaruh urutan. SKU dan barcode bernol awal tetap utuh.

## Skenario uji

Bandingkan dua reset. Siapkan 24 unit awal dan PO 60 unit. Pastikan 36 unit berikutnya berasal dari penerimaan untuk E2E.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.

## Definisi selesai

- [ ] Seed, reset lingkungan sementara dan bukti isolasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, INT-01, UI-CAT, UI-PRC, UI-TAX, UI-STK, UI-SUP, UI-RCV, UI-TRF, UI-LOT, INT-02, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV, UI-QRP, UI-RET, UI-REC, UI-PAY, UI-CRM, UI-OFF, UI-CLS, UI-REP, UI-MNU, UI-KIT, UI-TBL, UI-FUL, UI-PRD, UI-BKG, UI-JOB, UI-DEP, UI-COM, UI-RTL  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Dua tenant sintetis, SKU 001 dan barcode 0000123 tetap utuh. Fixture diisolasi dengan basis data baru.

**Perlu ditinjau** — Lengkapi jam terkendali, skenario transaksi dan pengacakan urutan kasus.

## Audit 29 Desember 2026 • 0.4.2

**Lulus lokal**. Data sintetis dua usaha, tiga outlet, empat terminal. Jam bisnis tetap, empat reset dua urutan, SKU 001 dan barcode 0000123.

Bukti di bawah docs/ — evidence/042/previous.log, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
