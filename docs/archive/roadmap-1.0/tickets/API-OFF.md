# API-OFF · Penjualan offline terbatas · layanan dan data

Tahap 05 · Gelombang 06 · FR-OFF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DEV, API-CSH, API-STK, API-BIL, INT-03  
**Rujukan** — PRD 15, 23, 24 · FR-OFF / AC-OFF · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan grant, sequence, bukti, mutasi dan antrean lokal atomik. Terapkan ACK berurutan per epoch. Proses urut, satu transaksi per operasi. Cek identitas, versi, kuota dan saldo jatah. ACK untuk urutan berkesinambungan saja. Kirim hasil dan referensi bukti per ID.

Tabel utama · offline_grant, grant_line, sync_operation, device_cursor  
Event fitur · sync.applied

- POST /api/v1/sync/batches · syncBatch (SDD)
- POST /api/v1/offline-grants · issueGrant (Usulan)
- GET /api/v1/devices/{id}/sync-cursor · getCursor (Usulan)
- POST /api/v1/offline-grants/{id}/release · releaseGrant (Usulan)
- POST /api/v1/sync/conflicts/{id}/resolve · resolveConflict (Usulan)

## Kriteria penerimaan

- [ ] Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.

## Skenario uji

SEQ_GAP menghentikan operasi berikut. OP_CONFLICT mengarantina identitas ganda dengan isi berbeda. Jika penyimpanan penuh atau batas terlampaui, hentikan transaksi digital. Catat nota darurat unik untuk rekonsiliasi.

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

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-07, UI-OFF, API-CLS  
**Status awal** — Belum mulai
