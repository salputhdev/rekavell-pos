# INI-07 · Bangun transaksi dan outbox bersama

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Backend

**Prasyarat** — INI-05, INI-06  
**Rujukan** — PRD 26,34 · M07–09 · D04,D08

## Tujuan dan cakupan

Klaim operation per tenant dan sidik isi. Simpan dokumen, audit dan outbox dalam transaksi. Pakai Redis, BullMQ serta Socket.IO untuk efek sesudah commit.

## Kriteria penerimaan

- [ ] Replay identik mengembalikan snapshot. Konflik isi menolak perubahan. Konsumen mengulang pekerjaan tanpa efek bisnis kedua.

## Skenario uji

Putuskan respons sesudah commit, matikan Redis dan worker, lalu pulihkan. Pastikan transaksi dapat dicari dengan ID asal.

- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.

## Definisi selesai

- [ ] Log replay, korelasi, uji konsumen dan rekonsiliasi outbox. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, API-AUD, API-QRP  
**Status awal** — Belum mulai
