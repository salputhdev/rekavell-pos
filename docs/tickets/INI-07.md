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

## Tinjauan build lokal 0.4.1

Dua permintaan identik bersamaan menghasilkan satu dokumen, audit dan outbox. Isi berbeda ditolak. Worker terlambat mengambil satu event dan menolak duplikasi.

**Perlu ditinjau** — Uji penghentian paksa Redis dan worker di tengah proses, efek bisnis, rekonsiliasi dan Socket.IO.

## Audit 29 Desember 2026 • 0.4.2

**Lulus lokal**. Replay paralel dan respons diabaikan tidak menggandakan dokumen. Worker dihentikan saat transaksi, Redis dimatikan dan antrean dimulai kosong. Satu efek indeks dan satu sinyal pada skenario uji.

Bukti di bawah docs/ — Operations.md, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
