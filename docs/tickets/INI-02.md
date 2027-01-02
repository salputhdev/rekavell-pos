# INI-02 · Tetapkan profil dan perangkat uji

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Produk

**Prasyarat** — Bisa dimulai langsung  
**Rujukan** — PRD 8,29,38 · V43 · D27

## Tujuan dan cakupan

Wawancarai merchant ritel, F&B dan jasa. Catat alur, dua outlet, laci, perangkat, penanggung jawab dan batas risiko.





## Kriteria penerimaan

- [ ] Ada profil pertama, daftar alat, aturan offline dan pemilik keputusan. Profil yang belum disetujui tetap tertutup.

## Skenario uji

Minta kasir mengulang kasus selisih terakhir, lalu konfirmasi proses ketika internet putus.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Berita acara per profil, daftar alat dan keputusan terbuka. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, INT-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Lembar profil tersedia. Simulasi A1 dan A2 di outlet A, T1 di outlet T, B1 di usaha B.

**Perlu ditinjau** — Konfirmasi merchant ritel, perangkat, batas offline dan pemilik keputusan.

## Audit 29 Desember 2026 • 0.4.2

**Tertahan**. PR-04 masih contoh. Perlu wawancara ritel, F&B dan jasa, merchant awal, dua outlet, perangkat, batas offline, serta PIC penghentian.

Bukti di bawah docs/ — Fieldwork.md, Device.csv, Fieldwork.csv, evidence/042/clean.log. Status awal dan kotak acuan di atas mengikuti Roadmap 1.1 asli. Keputusan G01 mengikuti register G01.json.


## 30 Desember 2026 · Kajian pendukung

[VAL-001 sampai VAL-009](../sources/00-reference/Rekavell_POS_VAL-001-009_Complete_Research_Validation_v1.0.pdf) telah disertakan. [Catatan pemeriksaan](../Fieldwork.md) membedakan kajian sekunder dari bukti lapangan. INI-02 tetap tertahan.

## 2 Januari 2027 · Keputusan pemilik produk

INI-02 memakai [profil sintetis dari literatur](../INI-02-Simulasi.md) untuk pengembangan. Profil, daftar alat, batas offline ritel dan peran PIC sudah ditetapkan. Ini bukan wawancara. UAT-16, UAT-44 dan UAT-49 dijalankan di INT-04 dan INT-08. Merchant nyata tetap wajib sebelum pilot.
