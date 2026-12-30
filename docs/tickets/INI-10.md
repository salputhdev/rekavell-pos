# INI-10 · Pisahkan staging dan latihan pemulihan

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · DevOps

**Prasyarat** — INI-03, INI-05  
**Rujukan** — PRD 31–35 · M13–16 · D26

## Tujuan dan cakupan

Siapkan Docker, Nginx, TLS, penyimpanan privat R2, rahasia per layanan, log tersamarkan, pemantauan dan cadangan.





## Kriteria penerimaan

- [ ] Tidak ada akun produksi pada lab. Backup staging dapat dipulihkan ke klaster terisolasi tanpa efek pembayaran atau pemberitahuan.

## Skenario uji

Pulihkan snapshot contoh, blokir efek eksternal, verifikasi akses objek privat dan rotasi kunci pada lingkungan tes.

- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Diagram lingkungan, bukti restore pertama dan petunjuk rollback. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, INT-01, INT-05, QA-02, QA-03, QA-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

PostgreSQL lokal dipadamkan, data disalin ke direktori terpisah dan dijalankan pada port lain. ID kedua tenant serta ID, status dan hasil operasi cocok.

**Perlu ditinjau** — Latihan staging dengan saldo kas, penyimpanan privat R2, rotasi rahasia, TLS, pemantauan dan persetujuan pemulihan.

## Audit 29 Desember 2026 • 0.4.2

**Tertahan**. Restore terpisah, rotasi sandi basis, Nginx TLS, probe, monitor dan penyimpanan S3 tiruan lulus lokal. Belum ada staging, R2 nyata, bukti pemantauan dan persetujuan pemulihan.

Bukti di bawah docs/ — Operations.md, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.
