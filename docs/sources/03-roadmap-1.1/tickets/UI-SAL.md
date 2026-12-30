# UI-SAL · Keranjang dan pemindaian · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-SAL · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-SAL, INI-08, INI-09, UI-SHF, UI-CAT  
**Rujukan** — PRD 15, 23, 24 · FR-SAL / AC-SAL · SDD V09 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Pindai → Ubah jumlah → Tahan atau lanjut → Hitung ulang. Fokus kembali ke kolom pindai setelah tambah. Menahan keranjang ritel tidak mereservasi stok. Periksa versi, harga dan stok saat melanjutkan.

Layar /pos · Jual, cari, detail baris, tahan, lanjutkan

- POST /api/v1/orders · createOrder (SDD)
- GET /api/v1/orders/{id} · getOrder (Usulan)
- POST /api/v1/orders/{id}/lines · updateCart (Usulan)
- POST /api/v1/orders/{id}/hold · holdOrder (Usulan)
- POST /api/v1/orders/{id}/resume · resumeOrder (Usulan)

## Kriteria penerimaan

- [ ] Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.

## Skenario uji

Pindai dua kali dengan sengaja lalu tahan order. Ketika stok habis, tampilkan koreksi sebelum pembayaran.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DSC, UI-CSH, INT-03  
**Status awal** — Belum mulai
