# API-SAL · Keranjang dan pemindaian · layanan dan data

Tahap 05 · Gelombang 04 · FR-SAL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SHF, API-PRC, API-STK, API-TAX, INT-02  
**Rujukan** — PRD 15, 23, 24 · FR-SAL / AC-SAL · SDD V09 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Bangun keranjang dinamis dan pemeriksaan versi saat melanjutkan draf. Validasi unit, katalog dan scope. Simpan salinan harga serta faktor. Tahan ritel tanpa reservasi. Resume lewat versi terbaru dan beri selisih. Bekukan isi saat ada upaya aktif.

Tabel utama · sales_order, sale_line, order_snapshot  
Event fitur · order.created

- POST /api/v1/orders · createOrder (SDD)
- GET /api/v1/orders/{id} · getOrder (Usulan)
- POST /api/v1/orders/{id}/lines · updateCart (Usulan)
- POST /api/v1/orders/{id}/hold · holdOrder (Usulan)
- POST /api/v1/orders/{id}/resume · resumeOrder (Usulan)

## Kriteria penerimaan

- [ ] Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.

## Skenario uji

ORDER_LOCKED ketika pembayaran berlangsung. STOCK_CONFLICT bila jumlah bebas berubah sebelum finalisasi. Barang asing membuka pencarian manual. Jika stok habis, minta perubahan baris dan hitung ulang.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SAL, API-DSC, API-CSH, API-KIT, API-JOB  
**Status awal** — Belum mulai
