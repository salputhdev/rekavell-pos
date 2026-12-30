# UI-OFF · Penjualan offline terbatas · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-OFF · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-OFF, INI-08, INI-09, INT-07  
**Rujukan** — PRD 15, 23, 24 · FR-OFF / AC-OFF · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Periksa izin → Simpan lokal → Cetak → Kirim ulang. Offline hanya untuk tunai dan SKU berjatah. Satu transaksi IndexedDB mencakup baris, kas, stok, ID operasi dan antrean. Tampilkan status lokal.

Layar /pos · Status jaringan, jatah, antrean, konflik, nota darurat

- POST /api/v1/sync/batches · syncBatch (SDD)
- POST /api/v1/offline-grants · issueGrant (Usulan)
- GET /api/v1/devices/{id}/sync-cursor · getCursor (Usulan)
- POST /api/v1/offline-grants/{id}/release · releaseGrant (Usulan)
- POST /api/v1/sync/conflicts/{id}/resolve · resolveConflict (Usulan)

## Kriteria penerimaan

- [ ] Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.

## Skenario uji

Putus dua kali, buat celah urutan dan buka ulang. Blokir QR serta refund saat offline dan tahan bukti konflik.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CLS, INT-08  
**Status awal** — Belum mulai
