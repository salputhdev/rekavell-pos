# Rekavell POS · Tahap 03

Development Roadmap & Engineering Backlog · Rencana 1.1 · 28 Desember 2026

Mulai dari INI-01 dan INI-02. Urutan nomor memberi satu cara pengerjaan yang sah. Dependensi pada tiket menentukan pekerjaan yang dapat dijalankan bersamaan. Gunakan 03-Review-API.csv untuk memutuskan usulan sebelum menerapkan operasinya dan 04-UAT.csv untuk merekam hasil tiap build. Kode UI di dalam 05-Layar.csv merujuk urutan PRD V1 bab 23. Status awal pada lembar ini terpisah dari bukti build 0.4.1. Hasil laboratorium Tahap 02 tidak menggantikan pengujian kandidat rilis.

P0 wajib untuk profil yang memakainya. P1 dapat menyusul pilot awal kecuali digunakan oleh profil itu. Seluruh P1 wajib untuk V1 lengkap. Ukuran kecil, sedang dan tinggi menunjukkan kompleksitas teknis, bukan jumlah hari. Peran bertindak sebagai pemilik usulan, nama PIC diisi saat penugasan. Pengikatan opsional untuk profil harus ditambahkan ke syarat QA-05. Satu payOrder melayani tiga fitur. Selalu gunakan kontrak dan audit tunggal untuk operasi yang sama.

# INI-01 · Bekukan bukti awal dan pisahkan PoC

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Teknik

**Prasyarat** — Bisa dimulai langsung  
**Rujukan** — PRD 38,40 · M04,V42 · D26

## Tujuan dan cakupan

Inventarisasi SQL, RC1, log, nomor build dan data sintetis. Tetapkan bagian yang boleh dipakai ulang.





## Kriteria penerimaan

- [ ] Versi sumber dan checksum dapat ditelusuri. Login lab, persetujuan otomatis dan status QR tiruan tidak masuk aplikasi operasional.

## Skenario uji

Jalankan PoC terisolasi, cocokkan struk standar dan kedua urutan jatah dengan log referensi.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.

## Definisi selesai

- [ ] Daftar aset, checksum dan daftar pengecualian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-03, INI-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Checksum DDS dan RC1 cocok. Kode simulasi dikeluarkan. Inventaris bukti PoC tersimpan.

**Perlu ditinjau** — Ulangi pengujian PoC independen bila baseline berganti.


---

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


---

# INI-03 · Siapkan workspace dan pipeline

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Teknik

**Prasyarat** — INI-01  
**Rujukan** — PRD 12,34 · M04,M14 · D26

## Tujuan dan cakupan

Siapkan pnpm, Turborepo, Node 24 sebagai kandidat, TypeScript strict, apps/web, api, worker, paket domain, contracts dan database.





## Kriteria penerimaan

- [ ] Instalasi dari lockfile, pemeriksaan tipe, lint, Vitest dan build lulus pada checkout bersih. CI menolak perubahan tidak kompatibel.

## Skenario uji

Masukkan galat tipe pada cabang uji. Pastikan pipeline gagal dan pulih setelah perbaikan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Log CI bersih, inventaris versi dan petunjuk lokal. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-05, INI-06, INI-08, INI-10  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Instalasi bersih dengan cache paket lokal, lint, TypeScript strict, Vitest dan tiga build lulus.

**Perlu ditinjau** — Jalankan workflow di GitHub dan verifikasi di lingkungan pengembang lain.


---

# INI-04 · Tinjau kontrak RC1 per operasi

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Arsitektur

**Prasyarat** — INI-01  
**Rujukan** — PRD 30 · M08,V43 · D27 · RC1

## Tujuan dan cakupan

Pisahkan 39 operasi SDD dari 61 usulan. Putuskan terima, revisi atau tunda beserta pemilik, alasan dan alternatif untuk setiap usulan.





## Kriteria penerimaan

- [ ] 100 operationId memiliki keputusan tercatat. Satu payOrder untuk CSH, QRP dan PAY. Kontrak yang dipakai memiliki contoh dan validasi positif serta negatif.

## Skenario uji

Bandingkan JSON dan YAML, periksa contoh, 16 input negatif dan tipe ApplyDiscountInput. Pastikan anyOf tidak membiarkan DTO tanpa penjagaan runtime.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.

## Definisi selesai

- [ ] Catatan keputusan, perubahan skema berversi, hasil generator dan pengujian kontrak. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-06  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

100 operasi, 248 skema, 200 contoh, 107 permintaan Postman dan 16 uji negatif lolos validasi statis. payOrder tunggal.

**Perlu ditinjau** — Review-RC1.csv memisahkan 39 acuan SDD dan 61 usulan. Keputusan produk per usulan belum final, termasuk getSession yang dipakai untuk uji.


---

# INI-05 · Pasang DDS dan pisahkan role database

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Data

**Prasyarat** — INI-03  
**Rujukan** — PRD 25,31 · M05,M06 · D03,D26,D31–32

## Tujuan dan cakupan

Jalankan 001_pos.sql hanya pada klaster kosong. Gunakan Drizzle, akun migrator terpisah dan runtime tanpa bypass RLS.





## Kriteria penerimaan

- [ ] 142 tabel memaksa RLS. Tenant dari sesi dibatasi per transaksi. Pool tanpa konteks melihat nol data. Trigger alokasi tetap otoritatif.

## Skenario uji

Uji dua tenant dengan SKU sama, FK lintas tenant, commit, rollback dan pemakaian ulang koneksi. Ulangi 38 pemeriksaan DDS.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Log verifikasi, katalog skema, hak runtime dan prosedur migrasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-07, INI-09, INI-10, API-ORG  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Migrasi kosong, role runtime terpisah, 142 tabel terhitung dengan FORCE RLS. Uji contoh akses silang ditolak, tanpa konteks tidak ada tenant.

**Perlu ditinjau** — Uji seluruh jalur hak akses saat pilihan usaha dan izin terhubung. Hitungan tabel tidak membuktikan setiap kebijakan.


---

# INI-06 · Siapkan identitas dan transport API

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Backend

**Prasyarat** — INI-03, INI-04  
**Rujukan** — PRD 24,30–31 · M05,M08 · D03

## Tujuan dan cakupan

Integrasikan Better Auth, NestJS, REST /api/v1, sesi, CSRF, pemeriksaan Origin, korelasi, Zod, Swagger UI dan tipe klien.





## Kriteria penerimaan

- [ ] Sesi terverifikasi tersedia sebelum pembuatan tenant. Identitas dan tenant tidak dapat dipilih lewat payload bebas. Endpoint lab tidak terdaftar.

## Skenario uji

Uji sesi kedaluwarsa, asal tak diizinkan, token salah dan field tulis asing. Cocokkan format error RC1.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Tes HTTP, tabel status, kebijakan sesi dan contoh aman. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-07, INI-09, API-ORG, API-IAM  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Better Auth, NestJS, cookie sesi, pemeriksaan Origin dan token CSRF, penolakan sesi kedaluwarsa dan korelasi error diuji lewat HTTP.

**Perlu ditinjau** — Hubungkan verifikasi email nyata, pemilihan scope, pencabutan izin dan validasi payload mutasi.


---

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


---

# INI-08 · Hubungkan Design System Rekavell

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Frontend

**Prasyarat** — INI-03  
**Rujukan** — PRD 16,21–24 · M12,V34 · D03

## Tujuan dan cakupan

Gunakan ekspor Rekavell Studio 1.9 dan verifikasi checksum aset. Petakan token dan komponen yang tersedia ke Next.js App Router, Tailwind dan shadcn/ui. Siapkan TanStack Query, Zustand, React Hook Form dan Zod.





## Kriteria penerimaan

- [ ] Paket atau ekspor komponen dapat dirujuk beserta versi. Shell mendukung izin, keadaan gagal, fokus, status terbaca dan cache terpisah.

## Skenario uji

Uji 360, 768, 1024 dan 1440 px. Ganti tenant saat ada draf. Pastikan data lama tidak tampil dan tombol utama tetap terjangkau.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.

## Definisi selesai

- [ ] Peta komponen dan hasil uji visual, keyboard serta sentuh. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, UI-CAT, UI-PRC, UI-TAX, UI-STK, UI-SUP, UI-RCV, UI-TRF, UI-LOT, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV, UI-QRP, UI-RET, UI-REC, UI-PAY, UI-CRM, UI-OFF, UI-CLS, UI-REP, UI-MNU, UI-KIT, UI-TBL, UI-FUL, UI-PRD, UI-BKG, UI-JOB, UI-DEP, UI-COM, UI-RTL  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Rekavell Studio v1.9, CSS dan logo asli, formulir masuk, sesi dan keluar. Tema terang dan gelap diuji di empat ukuran.

**Perlu ditinjau** — Uji pergantian izin, cache dan draf setelah tersedia pemilihan usaha.


---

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


---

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


---

# API-ORG · Pendaftaran usaha · layanan dan data

Tahap 05 · Gelombang 02 · FR-ORG · P0 · Kompleksitas sedang · Backend

**Prasyarat** — INI-05, INI-06, INI-07, INI-02, INI-08, INI-09, INI-10  
**Rujukan** — PRD 15, 23, 24 · FR-ORG / AC-ORG · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan onboarding dari data latihan dan tangani pengajuan ganda. Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan.

Tabel utama · tenant, membership, outlet, onboarding_step  
Event fitur · tenant.created

- POST /api/v1/tenants · createTenant (SDD)

## Kriteria penerimaan

- [ ] Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

## Skenario uji

EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan. Jika pembuatan gagal, lanjut dari langkah tersimpan dengan kunci yang sama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-ORG, API-IAM  
**Status awal** — Belum mulai


---

# UI-ORG · Pendaftaran usaha · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-ORG · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-ORG, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-ORG / AC-ORG · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Verifikasi email → Buat usaha → Pilih modul → Coba transaksi. Pisahkan data latihan dan data aktif. Buat keanggotaan pemilik dan outlet pertama dalam satu transaksi.

Layar /start · Daftar, verifikasi, profil usaha, panduan aktivasi

- POST /api/v1/tenants · createTenant (SDD)

## Kriteria penerimaan

- [ ] Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

## Skenario uji

Putuskan respons setelah outlet pertama dibuat. Buka ulang di langkah tersimpan tanpa usaha kedua.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-IAM · Akses dan identitas · layanan dan data

Tahap 05 · Gelombang 02 · FR-IAM · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-ORG, INI-06  
**Rujukan** — PRD 15, 23, 24 · FR-IAM / AC-IAM · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Hubungkan sesi Better Auth dengan membership, hak per outlet dan versi otorisasi. Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor.

Tabel utama · membership, role_assignment, session_revocation  
Event fitur · membership.changed

- POST /api/v1/memberships/{id}/roles · changeRoles (SDD)
- GET /api/v1/session · getSession (Usulan)
- POST /api/v1/session/scope · selectScope (Usulan)
- POST /api/v1/invitations · inviteStaff (Usulan)
- POST /api/v1/sessions/{id}/revoke · revokeSession (Usulan)

## Kriteria penerimaan

- [ ] Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

## Skenario uji

LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat. Undangan kedaluwarsa perlu diterbitkan ulang. Sesi online yang dicabut kehilangan akses pada permintaan berikut.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-IAM, API-OUT, API-AUD, API-OPS, API-CRM  
**Status awal** — Belum mulai


---

# UI-IAM · Akses dan identitas · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-IAM · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-IAM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-IAM / AC-IAM · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Undang → Terima → Buka sesi → Cabut akses. Satu akun dapat memiliki peran berbeda per usaha. Periksa hak saat tindakan dan saat unduh. MFA wajib untuk akun istimewa.

Layar /settings · Masuk, MFA, pemulihan, undangan, peran, sesi

- POST /api/v1/memberships/{id}/roles · changeRoles (SDD)
- GET /api/v1/session · getSession (Usulan)
- POST /api/v1/session/scope · selectScope (Usulan)
- POST /api/v1/invitations · inviteStaff (Usulan)
- POST /api/v1/sessions/{id}/revoke · revokeSession (Usulan)

## Kriteria penerimaan

- [ ] Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

## Skenario uji

Cabut sesi di tab kedua. Tolak tautan langsung dan bersihkan data lama saat berpindah usaha.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-OUT · Outlet dan lokasi stok · layanan dan data

Tahap 05 · Gelombang 02 · FR-OUT · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM  
**Rujukan** — PRD 15, 23, 24 · FR-OUT / AC-OUT · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Tetapkan lokasi utama, zona waktu dan batas hari untuk tiap outlet. Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama.

Tabel utama · outlet, stock_location, outlet_policy  
Event fitur · outlet.archived

- POST /api/v1/outlets/{id}/archive · archiveOutlet (SDD)
- POST /api/v1/outlets · createOutlet (Usulan)
- GET /api/v1/outlets · listOutlets (Usulan)

## Kriteria penerimaan

- [ ] Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

## Skenario uji

OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404. Arsip ditolak jika ada shift, transfer atau pesanan terbuka. Tampilkan semua penghalang.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-OUT, API-AUD, API-BIL, API-DEV, API-CAT, API-STK, API-TRF, API-BKG  
**Status awal** — Belum mulai


---

# UI-OUT · Outlet dan lokasi stok · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-OUT · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-OUT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-OUT / AC-OUT · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Buat outlet → Kaitkan gudang → Tetapkan staf → Aktifkan. Satu lokasi fisik memiliki satu pemilik saldo. Setiap outlet memiliki tanggal usaha dan aturan pajak efektif.

Layar /settings · Outlet, gudang, lokasi stok, hari usaha

- POST /api/v1/outlets/{id}/archive · archiveOutlet (SDD)
- POST /api/v1/outlets · createOutlet (Usulan)
- GET /api/v1/outlets · listOutlets (Usulan)

## Kriteria penerimaan

- [ ] Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

## Skenario uji

Coba arsip saat shift aktif, lalu arsip setelah rekonsiliasi dan periksa laporan lama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-AUD · Audit dan pemberitahuan · layanan dan data

Tahap 05 · Gelombang 02 · FR-AUD · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM, API-OUT, INI-07  
**Rujukan** — PRD 15, 23, 24 · FR-AUD / AC-AUD · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan jejak pelaku, korelasi, perubahan dan percobaan pengiriman tanpa menyalin rahasia. Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif.

Tabel utama · audit_event, notification_job, delivery_attempt  
Event fitur · audit.recorded

- GET /api/v1/audit-events · readAudit (SDD)

## Kriteria penerimaan

- [ ] Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

## Skenario uji

NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal. Kegagalan kirim email tidak membatalkan penjualan. Gabungkan peringatan sama dan tampilkan di aplikasi.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-AUD, API-BIL, API-OPS, API-CAT, API-SHF, API-DSC, API-MOV, API-REP  
**Status awal** — Belum mulai


---

# UI-AUD · Audit dan pemberitahuan · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-AUD · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-AUD, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-AUD / AC-AUD · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Rekam → Kelompokkan → Beri tahu → Tindak lanjuti. Rekam pelaku, pemberi izin, nilai lama dan baru yang disamarkan, perangkat serta korelasi. Penerima dibatasi outlet. Catat gagal kirim.

Layar /settings · Audit, persetujuan, notifikasi, preferensi

- GET /api/v1/audit-events · readAudit (SDD)

## Kriteria penerimaan

- [ ] Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

## Skenario uji

Buka detail satu perubahan lalu kirim ulang notifikasi. Pastikan linimasa tidak bertambah dua kali.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-BIL · Langganan platform · layanan dan data

Tahap 05 · Gelombang 02 · FR-BIL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-BIL / AC-BIL · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan invoice platform dari dana merchant dan kunci pemakaian kuota saat aktivasi. Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko.

Tabel utama · subscription, platform_invoice, entitlement, quota_usage  
Event fitur · entitlement.changed

- POST /api/v1/subscriptions/{id}/change · changePlan (SDD)
- GET /api/v1/subscriptions/{id} · getPlan (Usulan)

## Kriteria penerimaan

- [ ] Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

## Skenario uji

PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah. Tunggakan memasuki masa tenggang. Lindungi ekspor, sinkronisasi lama dan penutupan shift. Tidak ada penghapusan karena batas paket.

- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-BIL, API-DEV, API-OPS, API-OFF  
**Status awal** — Belum mulai


---

# UI-BIL · Langganan platform · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-BIL · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-BIL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-BIL / AC-BIL · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Mulai trial → Pilih paket → Bayar → Aktifkan → Perpanjang. Simpan hak akses per periode. Upgrade aktif setelah konfirmasi. Downgrade pada periode berikut setelah pemilik memilih cabang aktif. Tagihan platform terpisah dari kas merchant.

Layar /settings · Paket, penggunaan, tagihan, pembayaran, perubahan, berhenti

- POST /api/v1/subscriptions/{id}/change · changePlan (SDD)
- GET /api/v1/subscriptions/{id} · getPlan (Usulan)

## Kriteria penerimaan

- [ ] Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

## Skenario uji

Dua admin mengaktifkan slot terakhir. Setelah tenggang, tampilkan alasan blokir dan jalan untuk menyelesaikan transaksi lama.

- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-DEV · Registrasi terminal · layanan dan data

Tahap 05 · Gelombang 02 · FR-DEV · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-BIL  
**Rujukan** — PRD 15, 23, 24 · FR-DEV / AC-DEV · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Ikat perangkat, register, laci dan epoch dengan token sekali pakai. Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline.

Tabel utama · register, device_binding, drawer, device_epoch  
Event fitur · register.paired

- POST /api/v1/registers/{id}/pair · pairRegister (SDD)
- POST /api/v1/registers · createRegister (Usulan)
- POST /api/v1/registers/{id}/pair-tokens · issuePairToken (Usulan)
- POST /api/v1/devices/{id}/block · blockDevice (Usulan)

## Kriteria penerimaan

- [ ] Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

## Skenario uji

DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko. Perangkat hilang masuk karantina. Jangan alihkan jatah stok offline sebelum rekonsiliasi.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DEV, API-SHF, API-OFF  
**Status awal** — Belum mulai


---

# UI-DEV · Registrasi terminal · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-DEV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DEV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-DEV / AC-DEV · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Pasangkan → Uji alat → Sinkron awal → Aktifkan. Batasi satu sesi penulis per register dan satu shift aktif per laci. Bedakan ID perangkat dari ID staf.

Layar /settings · Perangkat, pasangan laci, tes printer, cabut terminal

- POST /api/v1/registers/{id}/pair · pairRegister (SDD)
- POST /api/v1/registers · createRegister (Usulan)
- POST /api/v1/registers/{id}/pair-tokens · issuePairToken (Usulan)
- POST /api/v1/devices/{id}/block · blockDevice (Usulan)

## Kriteria penerimaan

- [ ] Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

## Skenario uji

Gunakan ulang token dan coba tukar terminal yang memiliki antrean. Tampilkan alasan karantina tanpa melepaskan jatah.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01, INT-07  
**Status awal** — Belum mulai


---

# API-OPS · Pengelolaan SaaS dan bantuan · layanan dan data

Tahap 05 · Gelombang 02 · FR-OPS · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-IAM, API-BIL, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-OPS / AC-OPS · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Beri dukungan akses terbatas pada tiket, waktu dan ruang lingkup yang disetujui. Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan.

Tabel utama · support_ticket, access_grant, access_audit  
Event fitur · support.granted

- POST /api/v1/support-grants · grantSupport (SDD)
- POST /api/v1/support-grants/{id}/revoke · revokeGrant (Usulan)

## Kriteria penerimaan

- [ ] Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

## Skenario uji

GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening. Akses darurat memakai persetujuan ganda serta tinjauan. Dilarang membuat refund atas nama merchant.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-OPS, API-REP  
**Status awal** — Belum mulai


---

# UI-OPS · Pengelolaan SaaS dan bantuan · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-OPS · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-OPS, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-OPS / AC-OPS · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Admin platform menjalankan alur Tinjau kesehatan → Buka tiket → Minta izin → Tutup akses. Dasbor menampilkan tenant aktif, pendapatan langganan, error dan antrean. Dukungan hanya melihat data pelanggan dengan izin terbatas, tercatat dan dapat dicabut.

Layar /platform · Tenant, paket, MRR, tiket, akses bantuan, kesehatan

- POST /api/v1/support-grants · grantSupport (SDD)
- POST /api/v1/support-grants/{id}/revoke · revokeGrant (Usulan)

## Kriteria penerimaan

- [ ] Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

## Skenario uji

Cabut akses saat petugas membuka berkas. Tautan lama wajib ditolak dan jejak terlihat oleh pemilik.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# INT-01 · Uji isolasi pengguna dan perangkat

Tahap 05 · Gelombang 02 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, INI-09, INI-10  
**Rujukan** — PRD 24,31 · M05,M13 · D03

## Tujuan dan cakupan

Jalankan dua usaha pada API, pekerjaan latar, cache, ekspor contoh dan URL berkas. Bedakan dukungan platform dari akses merchant.





## Kriteria penerimaan

- [ ] Pencabutan berlaku segera pada permintaan berikut. Satu laci tidak memiliki dua sesi aktif dan satu slot tidak terpakai dua kali.

## Skenario uji

Cabut staf saat job berjalan dan habiskan slot terakhir dari dua admin. Periksa akses tautan lama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Matriks izin dan hasil pengujian negatif lintas usaha. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-CAT, INT-03  
**Status awal** — Belum mulai


---

# API-CAT · Katalog dan impor · layanan dan data

Tahap 05 · Gelombang 03 · FR-CAT · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-AUD, INT-01  
**Rujukan** — PRD 15, 23, 24 · FR-CAT / AC-CAT · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Validasi impor di area sementara dan terbitkan katalog berversi secara atomik. Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah.

Tabel utama · import_row, product, variant, barcode, catalog_version  
Event fitur · catalog.published

- POST /api/v1/imports/{id}/publish · publishCatalog (SDD)
- POST /api/v1/imports · previewImport (Usulan)
- GET /api/v1/products · listProducts (Usulan)

## Kriteria penerimaan

- [ ] Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

## Skenario uji

IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang. Laporkan nomor baris bermasalah. Jangan aktifkan impor parsial tanpa keputusan eksplisit.

- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-04** · Impor ulang. Bandingkan ID impor, SKU, barcode dan saldo awal.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CAT, API-PRC, API-STK, API-SUP, API-MNU, API-BKG  
**Status awal** — Belum mulai


---

# UI-CAT · Katalog dan impor · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-CAT · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-CAT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-CAT / AC-CAT · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Admin katalog menjalankan alur Unggah → Validasi → Pratinjau → Terbitkan. Bedakan produk fisik, bahan, jasa dan menu. Simpan barcode sebagai teks. Kombinasi kode dan satuan menunjuk satu varian aktif per usaha.

Layar /office · Katalog, kategori, varian, editor, impor, hasil validasi

- POST /api/v1/imports/{id}/publish · publishCatalog (SDD)
- POST /api/v1/imports · previewImport (Usulan)
- GET /api/v1/products · listProducts (Usulan)

## Kriteria penerimaan

- [ ] Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

## Skenario uji

Impor barcode ganda, faktor nol dan SKU kosong. Tampilkan nomor baris, perbaiki, lalu ulangi impor valid.

- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-04** · Impor ulang. Bandingkan ID impor, SKU, barcode dan saldo awal.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02, UI-SAL  
**Status awal** — Belum mulai


---

# API-PRC · Satuan dan harga bertingkat · layanan dan data

Tahap 05 · Gelombang 03 · FR-PRC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT  
**Rujukan** — PRD 15, 23, 24 · FR-PRC / AC-PRC · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pilih harga per unit, tier, periode dan outlet dengan faktor konversi tersimpan. Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual.

Tabel utama · unit_conversion, price_rule, price_version  
Event fitur · price.published

- POST /api/v1/prices/versions · publishPrice (SDD)
- GET /api/v1/prices/{id} · getPrice (Usulan)

## Kriteria penerimaan

- [ ] Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

## Skenario uji

PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online. Tolak rentang yang tumpang tindih. Keranjang lama perlu persetujuan ulang setelah perubahan total.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PRC, API-TAX, API-SUP, API-SAL, API-MNU  
**Status awal** — Belum mulai


---

# UI-PRC · Satuan dan harga bertingkat · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-PRC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-PRC, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PRC / AC-PRC · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Admin katalog menjalankan alur Pilih unit → Tentukan harga → Simulasikan → Terbitkan. Rasio harus positif. Dahulukan harga outlet untuk unit dan tingkat yang cocok. Simpan versi harga, faktor serta aturan terpilih di baris jual.

Layar /office · Satuan, daftar harga, grosir, simulasi

- POST /api/v1/prices/versions · publishPrice (SDD)
- GET /api/v1/prices/{id} · getPrice (Usulan)

## Kriteria penerimaan

- [ ] Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

## Skenario uji

Simulasikan harga kotak dan buah. Cegah periode bertumpuk dan minta konfirmasi saat harga keranjang berubah.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-TAX · Pajak, biaya layanan dan struk · layanan dan data

Tahap 05 · Gelombang 03 · FR-TAX · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-PRC  
**Rujukan** — PRD 15, 23, 24 · FR-TAX / AC-TAX · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan basis tarif inklusif, eksklusif, biaya layanan dan versi templat. Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber.

Tabel utama · tax_rule, service_charge_rule, receipt_template  
Event fitur · tax.published

- POST /api/v1/tax-profiles/{id}/publish · publishTax (SDD)

## Kriteria penerimaan

- [ ] Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

## Skenario uji

TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis. Hentikan publikasi bila profil wajib belum diverifikasi atau aturan bertentangan.

- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TAX, API-SAL  
**Status awal** — Belum mulai


---

# UI-TAX · Pajak, biaya layanan dan struk · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-TAX · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-TAX, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TAX / AC-TAX · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Keuangan menjalankan alur Konfigurasi → Tinjau contoh → Setujui → Aktifkan. Simpan dasar, tarif, urutan, pembulatan dan pemisahan biaya layanan. Gunakan versi saat jual untuk koreksi. Konfigurasi dikunci per periode.

Layar /settings · Profil pajak, biaya layanan, simulasi, templat struk

- POST /api/v1/tax-profiles/{id}/publish · publishTax (SDD)

## Kriteria penerimaan

- [ ] Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

## Skenario uji

Bandingkan contoh Rp110.000 inklusif dengan dasar Rp100.000. Perubahan tarif tidak mengubah salinan struk lama.

- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03  
**Status awal** — Belum mulai


---

# API-STK · Kartu stok dan opname · layanan dan data

Tahap 05 · Gelombang 03 · FR-STK · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT, API-OUT  
**Rujukan** — PRD 15, 23, 24 · FR-STK / AC-STK · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Sediakan jurnal stok, pembaruan saldo bersyarat, HPP dan hitung fisik tanpa menimpa saldo. Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali.

Tabel utama · stock_count, count_line, stock_balance, stock_move  
Event fitur · count.posted

- POST /api/v1/counts/{id}/approve · approveCount (SDD)
- GET /api/v1/stock-movements · listMovements (Usulan)
- POST /api/v1/counts · beginCount (Usulan)

## Kriteria penerimaan

- [ ] Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

## Skenario uji

COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat. Jika ada mutasi setelah batas hitung, tandai konflik dan minta hitung ulang. Jangan ganti saldo dengan angka mentah.

- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-STK, API-RCV, API-TRF, API-LOT, API-SAL, API-CSH, API-RET, API-OFF, API-MNU, API-PRD  
**Status awal** — Belum mulai


---

# UI-STK · Kartu stok dan opname · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-STK · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-STK, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-STK / AC-STK · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Bekukan SKU → Hitung buta → Bandingkan → Sahkan. Tuntaskan sinkronisasi semua jatah yang terpengaruh. Bedakan jumlah nol dari belum dihitung. Koreksi menyimpan petugas dan penelaah.

Layar /office · Kartu stok, stok minimum, opname, koreksi

- POST /api/v1/counts/{id}/approve · approveCount (SDD)
- GET /api/v1/stock-movements · listMovements (Usulan)
- POST /api/v1/counts · beginCount (Usulan)

## Kriteria penerimaan

- [ ] Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

## Skenario uji

Biarkan satu SKU kosong dan hitung SKU lain nol. Mutasi saat penghitungan memicu hitung ulang.

- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-SUP · Pemasok dan pesanan beli · layanan dan data

Tahap 05 · Gelombang 03 · FR-SUP · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-CAT, API-PRC  
**Rujukan** — PRD 15, 23, 24 · FR-SUP / AC-SUP · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kelola pemasok dan revisi PO dengan persetujuan atas versi biaya aktif. Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup.

Tabel utama · supplier, purchase_order, po_line, approval  
Event fitur · po.submitted

- POST /api/v1/purchase-orders/{id}/submit · submitPO (SDD)
- POST /api/v1/suppliers · createSupplier (Usulan)
- POST /api/v1/purchase-orders · createPO (Usulan)
- POST /api/v1/purchase-orders/{id}/approve · approvePO (Usulan)

## Kriteria penerimaan

- [ ] Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

## Skenario uji

PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan. Revisi jumlah mengikuti persetujuan baru. Tutup sisa dengan alasan yang terlihat pada riwayat.

- **UAT-05** · Pembelian terbuka. Periksa PO terbuka tanpa mutasi laci atau stok.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SUP, API-RCV  
**Status awal** — Belum mulai


---

# UI-SUP · Pemasok dan pesanan beli · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-SUP · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-SUP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-SUP / AC-SUP · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pembelian menjalankan alur Buat PO → Minta persetujuan → Kirim → Pantau sisa. Pesanan beli yang disetujui mengikat harga versi tersebut. Stok bertambah setelah penerimaan. Catat referensi pembayaran pemasok terpisah.

Layar /office · Pemasok, pesanan beli, revisi, pemantauan

- POST /api/v1/purchase-orders/{id}/submit · submitPO (SDD)
- POST /api/v1/suppliers · createSupplier (Usulan)
- POST /api/v1/purchase-orders · createPO (Usulan)
- POST /api/v1/purchase-orders/{id}/approve · approvePO (Usulan)

## Kriteria penerimaan

- [ ] Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

## Skenario uji

Ubah biaya setelah persetujuan. Minta revisi tanpa menggerakkan kas ataupun stok.

- **UAT-05** · Pembelian terbuka. Periksa PO terbuka tanpa mutasi laci atau stok.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-RCV · Penerimaan dan klaim · layanan dan data

Tahap 05 · Gelombang 03 · FR-RCV · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SUP, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-RCV / AC-RCV · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Posting penerimaan parsial dan karantina terhadap sisa PO dengan referensi kiriman unik. Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba.

Tabel utama · goods_receipt, receipt_line, supplier_claim, stock_move  
Event fitur · goods.received

- POST /api/v1/purchase-orders/{id}/receipts · receivePO (SDD)
- POST /api/v1/goods-receipts/{id}/claims · claimDamage (Usulan)

## Kriteria penerimaan

- [ ] Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

## Skenario uji

OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit. Blokir penerimaan berlebih tanpa otorisasi. Koreksi melalui pembalikan terkait.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RCV, API-TRF, API-LOT  
**Status awal** — Belum mulai


---

# UI-RCV · Penerimaan dan klaim · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-RCV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-RCV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RCV / AC-RCV · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Cocokkan → Periksa → Terima sebagian → Buat klaim. Terima per baris. Alokasikan biaya perolehan sesuai dasar terdokumentasi. Barang rusak masuk karantina, menunggu penggantian atau kredit pemasok.

Layar /office · Penerimaan, inspeksi, klaim, retur pemasok

- POST /api/v1/purchase-orders/{id}/receipts · receivePO (SDD)
- POST /api/v1/goods-receipts/{id}/claims · claimDamage (Usulan)

## Kriteria penerimaan

- [ ] Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

## Skenario uji

Ulangi bukti kiriman. Dari 36 unit rusak dua, tampilkan 34 layak dan dua dalam klaim.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-TRF · Transfer antarlokasi · layanan dan data

Tahap 05 · Gelombang 03 · FR-TRF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-RCV, API-STK, API-OUT  
**Rujukan** — PRD 15, 23, 24 · FR-TRF / AC-TRF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan pengiriman, saldo transit dan penerimaan berdasarkan baris dengan biaya asal. Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka.

Tabel utama · transfer_line, transfer_receipt, stock_move, transit_balance  
Event fitur · transfer.received

- POST /api/v1/transfers/{id}/receive · receiveTransfer (SDD)
- POST /api/v1/transfers · createTransfer (Usulan)
- POST /api/v1/transfers/{id}/dispatch · dispatchTransfer (Usulan)

## Kriteria penerimaan

- [ ] Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

## Skenario uji

TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama. Selisih tetap di transit sampai diterima susulan, diretur atau dihapus dengan persetujuan. Kiriman tidak bisa dihapus.

- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TRF  
**Status awal** — Belum mulai


---

# UI-TRF · Transfer antarlokasi · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-TRF · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-TRF, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TRF / AC-TRF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Ajukan → Setujui → Kirim → Terima → Selesaikan. Saat kirim, kurangi asal dan tambah transit. Saat terima, kurangi transit hanya untuk jumlah yang diterima. Pertahankan biaya asal.

Layar /office · Transfer, pengambilan, transit, penerimaan, sengketa

- POST /api/v1/transfers/{id}/receive · receiveTransfer (SDD)
- POST /api/v1/transfers · createTransfer (Usulan)
- POST /api/v1/transfers/{id}/dispatch · dispatchTransfer (Usulan)

## Kriteria penerimaan

- [ ] Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

## Skenario uji

Terima 11 dari 12 lalu ulangi pemindaian. Beri petugas cara membuka bukti sengketa untuk satu unit.

- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-LOT · Lot, masa simpan dan nomor seri · layanan dan data

Tahap 05 · Gelombang 03 · FR-LOT · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-RCV, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-LOT / AC-LOT · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Tautkan lot, masa simpan dan serial dengan pencatatan keluar serta penahanan produk. Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline.

Tabel utama · lot, serial_unit, stock_hold, sale_line_lot  
Event fitur · lot.held

- POST /api/v1/lots/{id}/hold · holdLot (SDD)

## Kriteria penerimaan

- [ ] Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

## Skenario uji

LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka. Blokir serial ganda, barang kedaluwarsa atau lot ditarik. Pisahkan penjualan yang perlu ditindaklanjuti.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-LOT, API-RTL  
**Status awal** — Belum mulai


---

# UI-LOT · Lot, masa simpan dan nomor seri · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-LOT · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-LOT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-LOT / AC-LOT · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Terima → Identifikasi → Alokasikan → Telusuri. Untuk stok berlot pilih tanggal kedaluwarsa terdekat yang masih layak. Setiap unit berserial memiliki identitas dan riwayat lokasi sendiri.

Layar /office · Lot, serial, kedaluwarsa, penarikan

- POST /api/v1/lots/{id}/hold · holdLot (SDD)

## Kriteria penerimaan

- [ ] Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

## Skenario uji

Tahan lot saat order aktif. Uji serial yang sama pada dua penjualan dan telusuri bukti asal.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-02 · Rekonsiliasi jurnal multi-outlet

Tahap 05 · Gelombang 03 · Lintas fitur · Wajib · Kompleksitas tinggi · Data

**Prasyarat** — UI-CAT, UI-PRC, UI-SUP, UI-RCV, UI-STK, UI-TRF, INI-09  
**Rujukan** — PRD 17,27 · V24 · D23–24

## Tujuan dan cakupan

Hubungkan pembelian, penerimaan, biaya rata-rata, karantina, koreksi dan transit. Pisahkan kasus independen.





## Kriteria penerimaan

- [ ] Saldo dan nilai kartu stok sama dengan penjumlahan jurnal. HPP awal Rp2.300 per unit dan selisih transit tercatat.

## Skenario uji

Ulang posting penerimaan dan transfer. Coba opname saat saldo berubah dan uji penghabisan nilai pada unit terakhir.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.
- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Kueri rekonsiliasi tanpa selisih yang tak dijelaskan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-SAL, INT-03  
**Status awal** — Belum mulai


---

# API-SHF · Buka shift dan laci · layanan dan data

Tahap 05 · Gelombang 04 · FR-SHF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DEV, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-SHF / AC-SHF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kunci pembukaan shift aktif per laci dan pisahkan modal dari pendapatan. Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan.

Tabel utama · shift, drawer, opening_count, cash_move  
Event fitur · shift.opened

- POST /api/v1/shifts · openShift (SDD)
- GET /api/v1/shifts/{id} · getShift (Usulan)

## Kriteria penerimaan

- [ ] Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

## Skenario uji

SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil. Jika laci dipakai, tampilkan pemegang shift. Pengambilalihan memerlukan serah terima tercatat.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SHF, API-SAL, API-MOV  
**Status awal** — Belum mulai


---

# UI-SHF · Buka shift dan laci · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-SHF · P0 · Kompleksitas kecil · Frontend + QA

**Prasyarat** — API-SHF, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-SHF / AC-SHF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Masuk → Hitung modal → Periksa sinkron → Buka shift. Wajib online saat buka. Modal masuk ke saldo laci tanpa menambah pendapatan. Tetapkan kasir penanggung jawab dan waktu server.

Layar /pos · Buka shift, pecahan, serah terima

- POST /api/v1/shifts · openShift (SDD)
- GET /api/v1/shifts/{id} · getShift (Usulan)

## Kriteria penerimaan

- [ ] Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

## Skenario uji

Buka laci sama dari dua sesi. Arahkan pengguna kedua ke proses serah terima.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SAL, INT-03  
**Status awal** — Belum mulai


---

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


---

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


---

# API-DSC · Diskon, voucher dan paket · layanan dan data

Tahap 05 · Gelombang 04 · FR-DSC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SAL, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-DSC / AC-DSC · SDD V09 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kaitkan persetujuan penelaah dengan revisi dan distribusikan sisa rupiah secara deterministik. Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval.

Tabel utama · discount_allocation, redemption, approval  
Event fitur · discount.applied

- POST /api/v1/orders/{id}/discounts · applyDiscount (SDD)
- POST /api/v1/orders/{id}/discount-requests · requestDiscount (Usulan)
- POST /api/v1/approvals/{id}/decisions · decideApproval (Usulan)

## Kriteria penerimaan

- [ ] Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

## Skenario uji

APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline. Jika kuota habis, tampilkan selisih dan minta konfirmasi. Perubahan isi membatalkan persetujuan lama.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DSC, API-CSH  
**Status awal** — Belum mulai


---

# UI-DSC · Diskon, voucher dan paket · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-DSC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DSC, INI-08, INI-09, UI-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-DSC / AC-DSC · SDD V09 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Pilih promo → Simulasikan → Setujui → Alokasikan. Urutkan promo menurut prioritas, lalu ID. Promo eksklusif menghentikan penggabungan. Paket mengurangi komponen. Diskon manual terikat versi.

Layar /pos · Promosi, voucher, bundel, persetujuan

- POST /api/v1/orders/{id}/discounts · applyDiscount (SDD)
- POST /api/v1/orders/{id}/discount-requests · requestDiscount (Usulan)
- POST /api/v1/approvals/{id}/decisions · decideApproval (Usulan)

## Kriteria penerimaan

- [ ] Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

## Skenario uji

Ubah jumlah setelah persetujuan. Tampilkan permintaan baru dan cek jumlah tiga alokasi sama dengan diskon.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03  
**Status awal** — Belum mulai


---

# API-CSH · Pembayaran tunai dan bukti jual · layanan dan data

Tahap 05 · Gelombang 04 · FR-CSH · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DSC, API-SAL, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-CSH / AC-CSH · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Finalisasi order, kas bersih, stok, alokasi, audit dan outbox dalam satu transaksi. Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit.

Tabel utama · payment, payment_allocation, cash_move, receipt, stock_move  
Event fitur · cash.accepted

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/operations/{operation_id} · getOperation (SDD)
- GET /api/v1/orders/{id}/receipt · getReceipt (Usulan)
- POST /api/v1/orders/{id}/receipt/copies · reprintReceipt (Usulan)

## Kriteria penerimaan

- [ ] Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

## Skenario uji

TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru. Uang kurang tidak melunasi. Printer mati menghasilkan opsi cetak ulang dengan nomor sama dan tanda salinan.

- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CSH, API-QRP, API-RET, API-PAY, API-OFF, API-TBL, API-DEP  
**Status awal** — Belum mulai


---

# UI-CSH · Pembayaran tunai dan bukti jual · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-CSH · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-CSH, INI-08, INI-09, UI-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-CSH / AC-CSH · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Hitung kembali → Konfirmasi → Simpan → Cetak. Simpan sale, payment, stock move, cash move, audit dan antrean terkait secara atomik pada penyimpan otoritatif. Cetak setelah berhasil.

Layar /pos · Tunai, kembalian, selesai, riwayat, cetak ulang

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/operations/{operation_id} · getOperation (SDD)
- GET /api/v1/orders/{id}/receipt · getReceipt (Usulan)
- POST /api/v1/orders/{id}/receipt/copies · reprintReceipt (Usulan)

## Kriteria penerimaan

- [ ] Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

## Skenario uji

Putuskan koneksi sesudah commit. Buka operasi lama, pulihkan struk dan cetak ulang tanpa perintah laci kedua.

- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03, UI-QRP, INT-07  
**Status awal** — Belum mulai


---

# API-MOV · Kas masuk dan keluar · layanan dan data

Tahap 05 · Gelombang 04 · FR-MOV · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-SHF, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-MOV / AC-MOV · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Catat setoran dan koreksi laci melalui dokumen beralasan dan persetujuan. Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli.

Tabel utama · cash_move, approval_use, attachment_link  
Event fitur · cash.moved

- POST /api/v1/shifts/{id}/movements · moveCash (SDD)

## Kriteria penerimaan

- [ ] Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

## Skenario uji

DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih. Di atas ambang wajib persetujuan sebelum uang berpindah. Koreksi memakai gerakan lawan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-MOV, API-CLS  
**Status awal** — Belum mulai


---

# UI-MOV · Kas masuk dan keluar · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-MOV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-MOV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-MOV / AC-MOV · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Ajukan → Periksa batas → Catat → Konfirmasi fisik. Setoran brankas, biaya kecil dan tambahan uang pecahan punya kategori terpisah. Nominal positif, arah ditentukan jenis gerakan.

Layar /pos · Kas masuk, kas keluar, setoran, bukti

- POST /api/v1/shifts/{id}/movements · moveCash (SDD)

## Kriteria penerimaan

- [ ] Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

## Skenario uji

Kirim setoran dua kali dengan ID sama dan lihat perubahan kas sekali. Omzet harus tetap.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03, UI-CLS  
**Status awal** — Belum mulai


---

# INT-03 · Buktikan penjualan tunai melalui UI

Tahap 05 · Gelombang 04 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-01, INT-02, UI-TAX, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV  
**Rujukan** — PRD 17–18 · V22–25 · D22–24 · payOrder

## Tujuan dan cakupan

Gunakan staf dan persetujuan nyata di staging, kas awal Rp200.000 dan hasil penerimaan. Uji dua koneksi berbeda.





## Kriteria penerimaan

- [ ] Tagihan Rp42.000, kembali Rp8.000, kas Rp242.000, HPP Rp32.200 dan stok 46. Tepat satu efek per order.

## Skenario uji

Dua klik, dua UUID, timeout setelah commit dan kompetisi A1/A2 untuk unit bebas terakhir. Bandingkan audit, kas, struk dan jurnal.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Trace Playwright dan kueri SQL independen. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-04, API-QRP, INT-05, API-OFF  
**Status awal** — Belum mulai


---

# INT-04 · Sertifikasi printer, scanner dan dua laci

Tahap 05 · Gelombang 04 · Lintas fitur · Wajib · Kompleksitas tinggi · Perangkat

**Prasyarat** — INT-03, INI-02  
**Rujukan** — PRD 29,34 · V34 · D07,D13 · reprintReceipt

## Tujuan dan cakupan

Pasangkan alat nyata per profil. Uji driver 58/80 mm yang ditawarkan, scanner HID, pemotong dan laci terpisah.





## Kriteria penerimaan

- [ ] Cetak sesudah commit. Salinan, QRIS dan pembatalan tidak membuka laci. Target p95 pindai ≤300 ms dan 0 hilang untuk 100 input dari 10.000 SKU.

## Skenario uji

Cabut printer, habiskan kertas, cetak ulang nama panjang dan ganti laci. Ulangi saat offline bersama INT-08.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.

## Definisi selesai

- [ ] Nomor model, OS, driver, hasil per cakupan dan foto struk uji. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-08  
**Status awal** — Belum mulai


---

# API-QRP · Pembayaran QRIS dinamis · layanan dan data

Tahap 05 · Gelombang 05 · FR-QRP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CSH, INI-07, INT-03  
**Rujukan** — PRD 15, 23, 24 · FR-QRP / AC-QRP · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan niat dan reservasi sebelum memanggil gateway. Proses inbox terverifikasi dan pemulihan status. Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans.

Tabel utama · payment_attempt, stock_reservation, provider_inbox  
Event fitur · payment.updated

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/payments/{id} · getPayment (SDD)
- POST /api/v1/hooks/midtrans · receiveMidtrans (SDD)
- POST /api/v1/payments/{id}/cancel · cancelAttempt (Usulan)

## Kriteria penerimaan

- [ ] Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

## Skenario uji

PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau. Saat respons hilang, cek status dengan ID lama. Batasi pembayaran lain. Dana sukses kedua masuk kasus kelebihan bayar.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-QRP, API-RET, API-REC, API-PAY, API-FUL  
**Status awal** — Belum mulai


---

# UI-QRP · Pembayaran QRIS dinamis · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-QRP · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-QRP, INI-08, INI-09, UI-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-QRP / AC-QRP · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Reservasi → Buat QR → Verifikasi server → Alokasikan. Satu upaya aktif per bagian tagihan. Verifikasi sumber, merchant, nominal, mata uang dan status penyedia. Serahkan barang setelah konfirmasi sesuai alur usaha.

Layar /pos · QR, hitung mundur, cek status, pembayaran ambigu

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/payments/{id} · getPayment (SDD)
- POST /api/v1/hooks/midtrans · receiveMidtrans (SDD)
- POST /api/v1/payments/{id}/cancel · cancelAttempt (Usulan)

## Kriteria penerimaan

- [ ] Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

## Skenario uji

Putuskan respons lalu putar ulang sukses dan pending terbalik. Kasir harus bisa memeriksa referensi awal tanpa QR baru.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-05  
**Status awal** — Belum mulai


---

# API-RET · Retur, penukaran dan refund · layanan dan data

Tahap 05 · Gelombang 05 · FR-RET · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CSH, API-QRP, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-RET / AC-RET · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan persetujuan nilai, disposisi barang dan pengembalian dana ke kanal asal. Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar.

Tabel utama · return_line, refund, refund_allocation, stock_move  
Event fitur · return.accepted

- POST /api/v1/returns · requestReturn (SDD)
- POST /api/v1/returns/{id}/inspect · inspectReturn (Usulan)
- POST /api/v1/returns/{id}/approve · approveReturn (Usulan)
- POST /api/v1/returns/{id}/dispose · disposeReturn (Usulan)
- POST /api/v1/returns/{id}/refunds · createRefund (Usulan)
- GET /api/v1/refunds/{id} · getRefund (Usulan)

## Kriteria penerimaan

- [ ] Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

## Skenario uji

RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang. Barang rusak masuk karantina. Timeout refund mempertahankan ID lama. Kanal tanpa dukungan wajib bukti manual dan persetujuan.

- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RET, API-REC, API-CRM, API-CLS, API-DEP, API-RTL  
**Status awal** — Belum mulai


---

# UI-RET · Retur, penukaran dan refund · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-RET · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-RET, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RET / AC-RET · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Ajukan → Periksa fisik → Otorisasi → Kembalikan dana. Hitung sisa dari unit dan nilai neto asli dikurangi retur selesai serta tertunda. Tautkan penukaran ke penjualan pengganti. Pisahkan status fisik dan dana.

Layar /pos · Cari struk, retur, inspeksi, refund, tukar

- POST /api/v1/returns · requestReturn (SDD)
- POST /api/v1/returns/{id}/inspect · inspectReturn (Usulan)
- POST /api/v1/returns/{id}/approve · approveReturn (Usulan)
- POST /api/v1/returns/{id}/dispose · disposeReturn (Usulan)
- POST /api/v1/returns/{id}/refunds · createRefund (Usulan)
- GET /api/v1/refunds/{id} · getRefund (Usulan)

## Kriteria penerimaan

- [ ] Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

## Skenario uji

Ajukan dua retur untuk unit terakhir. Tampilkan satu izin saja dan tahan refund ambigu pada referensi semula.

- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai


---

# API-REC · Rekonsiliasi pencairan · layanan dan data

Tahap 05 · Gelombang 05 · FR-REC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-QRP, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-REC / AC-REC · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Cocokkan pembayaran, refund, biaya, payout dan mutasi bank per batch. Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut.

Tabel utama · payout_batch, payout_line, bank_match, fee_component  
Event fitur · payout.matched

- POST /api/v1/settlements/{id}/match · matchPayout (SDD)

## Kriteria penerimaan

- [ ] Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

## Skenario uji

PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan. Referensi asing, duplikat atau selisih nominal masuk daftar pengecualian. Koreksi perlu alasan.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-REC, API-CLS  
**Status awal** — Belum mulai


---

# UI-REC · Rekonsiliasi pencairan · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-REC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-REC, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-REC / AC-REC · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Keuangan menjalankan alur Impor → Cocokkan referensi → Bandingkan neto → Sahkan. Cocokkan baris ke pembayaran lalu batch ke bank. Pisahkan biaya, koreksi, refund dan keterlambatan. Simpan versi berkas dan pencocok.

Layar /finance · Impor pencairan, mutasi, pencocokan, kasus

- POST /api/v1/settlements/{id}/match · matchPayout (SDD)

## Kriteria penerimaan

- [ ] Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

## Skenario uji

Impor ulang batch yang berselisih Rp1.000. Tampilkan satu kasus yang bisa ditelusuri sampai penerimaan.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai


---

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


---

# UI-PAY · Pembayaran campuran dan EDC · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-PAY · P1 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-PAY, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PAY / AC-PAY · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Tentukan bagian → Terima → Cek saldo → Selesaikan. Catat referensi EDC dan bukti persetujuan tanpa data kartu rahasia. Pisahkan alokasi per kanal. Blokir selisih di atas saldo kecuali kembalian tunai.

Layar /pos · Bagi pembayaran, EDC, pembayaran sebagian

- POST /api/v1/orders/{id}/pay · payOrder (SDD)

## Kriteria penerimaan

- [ ] Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

## Skenario uji

Setelah tunai Rp40.000, gagalkan QR Rp60.000. Tampilkan hanya saldo terutang dan tahan pengulangan tunai.

- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# API-CRM · Pelanggan dan program loyalitas · layanan dan data

Tahap 05 · Gelombang 05 · FR-CRM · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-CRM / AC-CRM · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan izin kontak, profil dan jurnal poin dengan pembatalan yang merujuk transaksi asal. Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil.

Tabel utama · customer, consent, points_ledger, points_balance  
Event fitur · points.redeemed

- POST /api/v1/members/{id}/redemptions · redeemPoints (SDD)
- POST /api/v1/members · createMember (Usulan)
- POST /api/v1/members/{id}/consents · changeConsent (Usulan)

## Kriteria penerimaan

- [ ] Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

## Skenario uji

POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre. Jika dua terminal menukar saldo sama, kunci saldo dan minta konfirmasi nilai terbaru pada terminal kedua.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CRM  
**Status awal** — Belum mulai


---

# UI-CRM · Pelanggan dan program loyalitas · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-CRM · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-CRM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-CRM / AC-CRM · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Cari anggota → Terapkan manfaat → Catat poin → Tinjau saldo. Belanja tamu tetap tersedia. Jurnal poin memiliki sumber, masa berlaku dan pembalikan saat retur. Penukaran hanya online.

Layar /office · Pelanggan, izin, keanggotaan, poin, histori

- POST /api/v1/members/{id}/redemptions · redeemPoints (SDD)
- POST /api/v1/members · createMember (Usulan)
- POST /api/v1/members/{id}/consents · changeConsent (Usulan)

## Kriteria penerimaan

- [ ] Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

## Skenario uji

Tukar 80 poin dari saldo 100 secara serentak. Tunjukkan saldo 20 dan izin yang telah dicabut.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-05 · Hubungkan sandbox Midtrans ke pembukuan

Tahap 05 · Gelombang 05 · Lintas fitur · Wajib · Kompleksitas tinggi · Pembayaran

**Prasyarat** — UI-QRP, INT-03, INI-10  
**Rujukan** — PRD 26,30 · M10,V26 · D14 · receiveMidtrans

## Tujuan dan cakupan

Gunakan akun sandbox merchant terpisah. Hubungkan charge, webhook terverifikasi, status server dan worker pemulihan pada database sama.





## Kriteria penerimaan

- [ ] Satu settlement sah menyelesaikan order. Referensi kedua yang sah tercatat sebagai dana belum dialokasikan dengan kasus selisih.

## Skenario uji

Uji merchant atau nominal salah, pending terlambat, kedaluwarsa sah, timeout dan dua pembayaran berbeda. Cocokkan dashboard dengan jurnal.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Referensi tersamarkan, bukti status, inbox dan mutasi stok. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai


---

# INT-06 · Uji refund dan pencairan

Tahap 05 · Gelombang 05 · Lintas fitur · Wajib · Kompleksitas tinggi · Keuangan

**Prasyarat** — INT-05, UI-RET, UI-REC  
**Rujukan** — PRD 27 · V27 · D15 · matchPayout

## Tujuan dan cakupan

Gunakan skenario tunai dan digital terpisah. Rekonsiliasi sumber, status refund, nilai bersih dan bank tanpa menimpa shift final.





## Kriteria penerimaan

- [ ] Retur satu eceran layak menghasilkan stok 47, kas Rp239.000 dan HPP Rp29.900. Kasus rusak masuk karantina. Impor ulang tidak menggandakan biaya.

## Skenario uji

Putuskan respons refund lalu ulangi pemeriksaan referensi. Uji perubahan hari dan selisih Rp1.000 pada payout contoh.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Kertas kerja transaksi sampai bank dan persetujuan keuangan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-CLS, INT-09  
**Status awal** — Belum mulai


---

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


---

# INT-07 · Lindungi penyimpanan PWA saat perubahan versi

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · Frontend

**Prasyarat** — API-OFF, UI-CSH, UI-DEV  
**Rujukan** — PRD 28 · M11–12,V28–30 · D12

## Tujuan dan cakupan

Versikan Dexie dan Serwist, tahan aktivasi saat bayar, gunakan satu penulis dan isolasi basis lokal per konteks.





## Kriteria penerimaan

- [ ] Tulis atomik bukti, kas, stok, urutan, jatah dan antrean. Migrasi gagal tetap bisa dibaca. Tidak ada respons privat di cache umum.

## Skenario uji

Paksa kuota penuh pada mutasi akhir, mundurkan jam, buka dua tab, matikan proses dan coba muat versi sebelumnya.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Snapshot tersamarkan sebelum dan sesudah kerusakan serta bukti rollback. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — UI-OFF, INT-08  
**Status awal** — Belum mulai


---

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


---

# API-CLS · Tutup shift dan tanggal usaha · layanan dan data

Tahap 05 · Gelombang 06 · FR-CLS · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MOV, API-OFF, API-RET, API-REC, INT-06  
**Rujukan** — PRD 15, 23, 24 · FR-CLS / AC-CLS · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Bekukan transaksi, simpan hitung buta, selesaikan penghalang dan kunci rekap per tanggal usaha. Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register.

Tabel utama · closing_count, shift_close, day_close, discrepancy  
Event fitur · shift.closed

- POST /api/v1/shifts/{id}/close · closeShift (SDD)
- POST /api/v1/shifts/{id}/counting · beginClosing (Usulan)
- POST /api/v1/day-closures · closeDay (Usulan)

## Kriteria penerimaan

- [ ] Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

## Skenario uji

SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal. Selisih wajib diberi alasan, bukti dan tindak lanjut. Offline hanya menyimpan hitung sementara. Kasus pembayaran ambigu perlu resolusi atau eskalasi yang disahkan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CLS, API-REP  
**Status awal** — Belum mulai


---

# UI-CLS · Tutup shift dan tanggal usaha · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-CLS · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-CLS, INI-08, INI-09, UI-OFF, UI-MOV  
**Rujukan** — PRD 15, 23, 24 · FR-CLS / AC-CLS · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Hitung buta → Bandingkan → Tinjau → Kunci. Satu laporan final per shift. Tutup hari setelah seluruh register selesai sinkron. Pencairan bank boleh terbuka dengan penanggung jawab.

Layar /pos · Hitung kas, selisih, laporan shift, tutup hari

- POST /api/v1/shifts/{id}/close · closeShift (SDD)
- POST /api/v1/shifts/{id}/counting · beginClosing (Usulan)
- POST /api/v1/day-closures · closeDay (Usulan)

## Kriteria penerimaan

- [ ] Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

## Skenario uji

Tutup shift dengan satu struk tertahan. Simpan hitungan, tampilkan penghalang, lalu selesaikan setelah sinkron.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai


---

# API-REP · Dasbor dan laporan operasional · layanan dan data

Tahap 05 · Gelombang 06 · FR-REP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CLS, API-AUD, API-OPS  
**Rujukan** — PRD 15, 23, 24 · FR-REP / AC-REP · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Bangun proyeksi berpenanda waktu, ekspor privat dan verifikasi ulang hak saat unduh. Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data.

Tabel utama · report_job, projection_cursor, file_grant  
Event fitur · export.ready

- POST /api/v1/reports/exports · buildExport (SDD)
- GET /api/v1/reports/exports/{id} · getExport (Usulan)
- GET /api/v1/reports/sales · salesSummary (Usulan)

## Kriteria penerimaan

- [ ] Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

## Skenario uji

EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah. Jangan tampilkan margin definitif pada HPP kosong. Tandai register tertinggal dan nol transaksi secara berbeda.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-REP  
**Status awal** — Belum mulai


---

# UI-REP · Dasbor dan laporan operasional · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-REP · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-REP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-REP / AC-REP · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Pilih filter → Lihat tren → Telusuri dokumen → Ekspor. Tampilkan omzet, neto, HPP, margin, jumlah struk, retur, selisih, stok dan kesegaran data. Arsipkan parameter ekspor serta waktu pembuatan.

Layar /office · Ringkasan, penjualan, margin, stok, kas, ekspor

- POST /api/v1/reports/exports · buildExport (SDD)
- GET /api/v1/reports/exports/{id} · getExport (Usulan)
- GET /api/v1/reports/sales · salesSummary (Usulan)

## Kriteria penerimaan

- [ ] Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

## Skenario uji

Cabut hak di tengah ekspor. Tolak unduhan dan tandai ringkasan sementara jika ada register tertinggal.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai


---

# INT-08 · Buktikan pemulihan lintas perangkat

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-07, INT-04, UI-OFF  
**Rujukan** — PRD 28,34 · V28–30 · D12 · syncBatch

## Tujuan dan cakupan

Uji dua terminal, urutan terbalik, gap, perangkat hilang, perubahan harga, nota darurat dan restart OS.





## Kriteria penerimaan

- [ ] 20 struk tetap identik setelah dua gangguan. Jatah empat dan tiga tidak saling terpakai. Pada 10 Mbps, 100 struk per terminal selesai ≤120 detik.

## Skenario uji

Kirim 17 dan 19 tanpa 18. Tahan ACK lalu isi celah. Impor nota dua kali dan kaitkan operasi perangkat lama tanpa penjualan kedua.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Daftar nomor, waktu, kas, saldo per SKU, versi dan hasil fisik cetak offline. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai


---

# INT-09 · Kunci satu hari usaha dua outlet

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · Keuangan

**Prasyarat** — INT-06, INT-08, UI-CLS, UI-REP  
**Rujukan** — PRD 27,33 · V27,V30 · D07,D24

## Tujuan dan cakupan

Uji hitung buta, saldo dua laci, laporan tertunda, blokir shift dan akses ketika paket dibatasi.





## Kriteria penerimaan

- [ ] Kas harapan Rp1.370.000, fisik Rp1.365.000 dan neto Rp1.670.000 sesuai kasus terpisah. QRIS tidak masuk laci.

## Skenario uji

Tinggalkan satu antrean dan satu payout belum cair. Hanya antrean menghalangi finalisasi kas. Cabut hak ekspor saat job berjalan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Rekap shift, bukti selisih, ekspor dan cap waktu proyeksi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-MNU, INT-10, API-BKG, INT-11, QA-01, QA-02, QA-03, QA-04  
**Status awal** — Belum mulai


---

# API-MNU · Menu, resep dan pilihan · layanan dan data

Tahap 05 · Gelombang 07 · FR-MNU · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT, API-STK, API-PRC, INT-09  
**Rujukan** — PRD 15, 23, 24 · FR-MNU / AC-MNU · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Versikan resep per ukuran, pengubah, biaya dan hasil jadi agar bahan yang dipakai dapat diaudit. Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim.

Tabel utama · recipe_version, ingredient_line, modifier_rule  
Event fitur · recipe.published

- POST /api/v1/recipes/{id}/publish · publishRecipe (SDD)
- POST /api/v1/recipes · createRecipe (Usulan)

## Kriteria penerimaan

- [ ] Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

## Skenario uji

RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap. Tolak pilihan kurang dari minimum, stok bahan kurang atau resep melingkar.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-MNU, API-KIT, API-PRD  
**Status awal** — Belum mulai


---

# UI-MNU · Menu, resep dan pilihan · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-MNU · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-MNU, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-MNU / AC-MNU · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Manajer F&B menjalankan alur Susun menu → Pilih versi resep → Uji biaya → Terbitkan. Tambahan menu mengubah harga dan kebutuhan bahan. Pisahkan resep produksi awal dari perakitan saat pesan. Simpan versi tiket.

Layar /food · Menu, kelompok pilihan, resep, hasil, biaya

- POST /api/v1/recipes/{id}/publish · publishRecipe (SDD)
- POST /api/v1/recipes · createRecipe (Usulan)

## Kriteria penerimaan

- [ ] Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

## Skenario uji

Dua gelas susu dengan satu tambahan shot. Tunjukkan jumlah dasar 400 ml dan hanya satu tambahan.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai


---

# API-KIT · Tiket dapur, bar dan antrean · layanan dan data

Tahap 05 · Gelombang 07 · FR-KIT · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MNU, API-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-KIT / AC-KIT · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kirim selisih baris tiket per stasiun dan konsumsi bahan satu kali saat produksi dimulai. Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua.

Tabel utama · kitchen_ticket, kitchen_ticket_line, ingredient_issue  
Event fitur · ticket.started

- POST /api/v1/tickets/{id}/start · startTicket (SDD)
- POST /api/v1/tickets · createTicket (Usulan)
- POST /api/v1/tickets/{id}/ready · readyTicket (Usulan)

## Kriteria penerimaan

- [ ] Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

## Skenario uji

STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru. Tiket tanpa konfirmasi memicu peringatan. Kirim ulang sebagai salinan. Pembatalan setelah mulai memerlukan catatan waste.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-KIT, API-TBL, API-FUL  
**Status awal** — Belum mulai


---

# UI-KIT · Tiket dapur, bar dan antrean · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-KIT · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-KIT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-KIT / AC-KIT · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas dapur menjalankan alur Kirim → Terima → Mulai → Siap → Serahkan. Kirim selisih item ke stasiun tujuan melalui layar atau printer. Potong bahan saat produksi dimulai. Gunakan ID baris dan revisi untuk deduplikasi.

Layar /food · Antrean, KDS, dapur, bar, panggil nomor, cetak tiket

- POST /api/v1/tickets/{id}/start · startTicket (SDD)
- POST /api/v1/tickets · createTicket (Usulan)
- POST /api/v1/tickets/{id}/ready · readyTicket (Usulan)

## Kriteria penerimaan

- [ ] Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

## Skenario uji

Sambungkan ulang layar dapur. Tambahkan satu menu, cetak ulang lalu batalkan sesudah mulai dan periksa limbah.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai


---

# API-TBL · Meja, reservasi dan open bill · layanan dan data

Tahap 05 · Gelombang 07 · FR-TBL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-KIT, API-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-TBL / AC-TBL · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kelola perpindahan meja, reservasi dan pemisahan tagihan tanpa mengulang produksi. Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai.

Tabel utama · dining_table, table_session, bill_part, item_allocation  
Event fitur · bill.split

- POST /api/v1/bills/{id}/split · splitBill (SDD)
- POST /api/v1/table-sessions · openTable (Usulan)
- POST /api/v1/table-sessions/{id}/move · moveTable (Usulan)

## Kriteria penerimaan

- [ ] Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

## Skenario uji

BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok. Pesanan sedang dibayar tidak dapat digabung. Konflik versi memuat ulang posisi meja tanpa menghapus tiket.

- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TBL  
**Status awal** — Belum mulai


---

# UI-TBL · Meja, reservasi dan open bill · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-TBL · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-TBL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TBL / AC-TBL · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pramusaji menjalankan alur Reservasi → Dudukkan → Buka bill → Pindah → Tutup. Cegah benturan kapasitas. Pemindahan memeriksa versi kedua meja. Pemisahan tagihan mengalokasikan unit, pajak dan diskon tepat sekali.

Layar /food · Denah, reservasi, meja, open bill, pindah, pisah, gabung

- POST /api/v1/bills/{id}/split · splitBill (SDD)
- POST /api/v1/table-sessions · openTable (Usulan)
- POST /api/v1/table-sessions/{id}/move · moveTable (Usulan)

## Kriteria penerimaan

- [ ] Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

## Skenario uji

Pindahkan meja, bagi Rp101.001, lunasi satu bagian dan pastikan meja masih terpakai sampai seluruh bagian selesai.

- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai


---

# API-FUL · Kanal dan pemenuhan pesanan · layanan dan data

Tahap 05 · Gelombang 07 · FR-FUL · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-KIT, API-QRP  
**Rujukan** — PRD 15, 23, 24 · FR-FUL / AC-FUL · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Ikat pemenuhan pada kanal, syarat bayar dan bukti serah yang unik. Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan.

Tabel utama · fulfillment, dispatch_attempt, handover_evidence  
Event fitur · fulfillment.delivered

- POST /api/v1/fulfillments/{id}/handover · handover (SDD)
- POST /api/v1/fulfillments · createFulfillment (Usulan)
- POST /api/v1/fulfillments/{id}/state · updateFulfillment (Usulan)

## Kriteria penerimaan

- [ ] Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

## Skenario uji

COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan. Penolakan kurir mengembalikan status ke siap diambil. Pembatalan setelah produksi perlu alasan dan penyelesaian dana.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-FUL  
**Status awal** — Belum mulai


---

# UI-FUL · Kanal dan pemenuhan pesanan · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-FUL · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-FUL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-FUL / AC-FUL · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pramusaji menjalankan alur Pilih kanal → Tetapkan tenggat → Siapkan → Serah terima. Kedai prabayar menunggu lunas sebelum produksi. Layanan meja dapat menagih setelah saji. Simpan bukti penyerahan dan identitas kurir secukupnya.

Layar /food · Kanal, pesanan terjadwal, pengantaran, bukti terima

- POST /api/v1/fulfillments/{id}/handover · handover (SDD)
- POST /api/v1/fulfillments · createFulfillment (Usulan)
- POST /api/v1/fulfillments/{id}/state · updateFulfillment (Usulan)

## Kriteria penerimaan

- [ ] Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

## Skenario uji

Pertahankan QR prabayar pada pending. Tiket belum boleh keluar. Ulangi serah setelah lunas.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# API-PRD · Produksi batch dan limbah · layanan dan data

Tahap 05 · Gelombang 07 · FR-PRD · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MNU, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-PRD / AC-PRD · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan pengeluaran bahan untuk batch dari penjualan barang hasil produksi. Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu.

Tabel utama · production_batch, material_issue, output_lot, waste_line  
Event fitur · production.completed

- POST /api/v1/production-batches/{id}/complete · completeBatch (SDD)
- POST /api/v1/production-batches · startProduction (Usulan)

## Kriteria penerimaan

- [ ] Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

## Skenario uji

ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol. Hasil nol menahan alokasi biaya. Hasil di luar toleransi wajib disahkan oleh manajer.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PRD  
**Status awal** — Belum mulai


---

# UI-PRD · Produksi batch dan limbah · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-PRD · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-PRD, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PRD / AC-PRD · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas produksi menjalankan alur Cadangkan → Pakai bahan → Catat hasil → Tutup batch. Kurangi bahan dan tambah hasil jadi per lot. Penjualan hasil jadi hanya mengurangi hasil. Bedakan susut wajar dan limbah dengan alasan.

Layar /food · Rencana produksi, batch, hasil jadi, limbah

- POST /api/v1/production-batches/{id}/complete · completeBatch (SDD)
- POST /api/v1/production-batches · startProduction (Usulan)

## Kriteria penerimaan

- [ ] Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

## Skenario uji

Masukkan hasil 9 layak dan 1 rusak. Jual dua lalu periksa sisa tujuh. Tolak pembagian biaya jika hasil nol.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-10 · Validasi satu siklus restoran

Tahap 05 · Gelombang 07 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-MNU, UI-KIT, UI-TBL, INT-09  
**Rujukan** — PRD 17,36 · V31 · D17–18

## Tujuan dan cakupan

Jalankan pesanan dari meja sampai pembayaran. Uji pindah meja, tambahan hidangan, cetak ulang dan pembatalan.





## Kriteria penerimaan

- [ ] Dua minuman memakai 400 ml sekali. Tiket hanya membawa tambahan dan alasan limbah dapat ditelusuri.

## Skenario uji

Simulasikan koneksi KDS terputus, bayar bagian terakhir dan periksa meja bebas. Ulangi modul P1 bila aktif.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Rekap tiket, bahan, waste dan tagihan per bagian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-12, REL-02  
**Status awal** — Belum mulai


---

# API-BKG · Jadwal, reservasi dan antrean · layanan dan data

Tahap 05 · Gelombang 08 · FR-BKG · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-CAT, INT-09  
**Rujukan** — PRD 15, 23, 24 · FR-BKG / AC-BKG · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Tahan jadwal petugas dan fasilitas sesuai interval dan masa berlaku. Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi.

Tabel utama · booking, resource_slot, waitlist_entry  
Event fitur · booking.held

- POST /api/v1/bookings · reserveSlot (SDD)
- POST /api/v1/bookings/{id}/confirm · confirmBooking (Usulan)

## Kriteria penerimaan

- [ ] Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

## Skenario uji

SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis. Slot berlomba diberikan kepada satu pemesan. Kedaluwarsa penahanan melepaskan slot, tanpa otomatis menyita uang muka.

- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-BKG, API-JOB  
**Status awal** — Belum mulai


---

# UI-BKG · Jadwal, reservasi dan antrean · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-BKG · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-BKG, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-BKG / AC-BKG · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Resepsionis menjalankan alur Cari slot → Tahan → Konfirmasi → Check-in → Panggil. Cek benturan untuk petugas dan fasilitas termasuk jeda. Walk-in masuk antrean. Tampilkan jadwal lokal dan batas no-show.

Layar /services · Kalender, layanan, slot, antrean, check-in, no-show

- POST /api/v1/bookings · reserveSlot (SDD)
- POST /api/v1/bookings/{id}/confirm · confirmBooking (Usulan)

## Kriteria penerimaan

- [ ] Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

## Skenario uji

Dua perangkat memilih kursi dan jam sama. Tampilkan alternatif kepada satu pengguna tanpa mengubah urutan antrean.

- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai


---

# API-JOB · Penerimaan dan perintah kerja · layanan dan data

Tahap 05 · Gelombang 08 · FR-JOB · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-BKG, API-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-JOB / AC-JOB · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Simpan bukti terima, revisi pekerjaan, pemeriksaan dan pemakaian tanda pengambilan. Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui.

Tabel utama · work_order, work_event, inspection, claim_redemption  
Event fitur · job.handed_over

- POST /api/v1/jobs/{id}/handover · handoverJob (SDD)
- POST /api/v1/jobs · createJob (Usulan)
- POST /api/v1/jobs/{id}/state · updateJob (Usulan)

## Kriteria penerimaan

- [ ] Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

## Skenario uji

QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain. Gagal pemeriksaan mengembalikan tugas ke petugas. Saldo belum lunas menahan penyerahan kecuali kebijakan kredit aktif.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-JOB, API-DEP, API-COM  
**Status awal** — Belum mulai


---

# UI-JOB · Penerimaan dan perintah kerja · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-JOB · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-JOB, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-JOB / AC-JOB · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas jasa menjalankan alur Terima → Tugaskan → Kerjakan → Periksa → Serahkan. Simpan riwayat pergantian staf, catatan kondisi sebelum dan sesudah serta persetujuan perubahan biaya. Validasi bukti pengambilan.

Layar /services · Tanda terima, papan kerja, penugasan, pemeriksaan, pengambilan

- POST /api/v1/jobs/{id}/handover · handoverJob (SDD)
- POST /api/v1/jobs · createJob (Usulan)
- POST /api/v1/jobs/{id}/state · updateJob (Usulan)

## Kriteria penerimaan

- [ ] Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

## Skenario uji

Serahkan pekerjaan lintas shift. Pindai kembali bukti yang sama dan pastikan pengambilan kedua ditolak.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai


---

# API-DEP · Uang muka dan paket layanan · layanan dan data

Tahap 05 · Gelombang 08 · FR-DEP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-JOB, API-CSH, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-DEP / AC-DEP · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan penerimaan DP, pemakaian saldo dan konsumsi sesi dengan batas per sumber. Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai.

Tabel utama · deposit_ledger, deposit_allocation, package_usage  
Event fitur · deposit.applied

- POST /api/v1/jobs/{id}/deposits · applyDeposit (SDD)
- POST /api/v1/packages/{id}/usages · redeemSession (Usulan)

## Kriteria penerimaan

- [ ] Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

## Skenario uji

DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda. DP melebihi tagihan ditolak. Sisa DP setelah revisi perlu penyelesaian yang diotorisasi.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DEP, API-COM, API-RTL  
**Status awal** — Belum mulai


---

# UI-DEP · Uang muka dan paket layanan · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-DEP · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DEP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-DEP / AC-DEP · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Terima DP → Tautkan → Catat penggunaan → Lunasi. Pisahkan kas yang masuk dari penghasilan layanan selesai. Pemakaian paket berdasarkan sesi terlaksana. Pembatalan mengikuti syarat yang diterima saat pesan.

Layar /services · Uang muka, saldo, paket, sesi, riwayat

- POST /api/v1/jobs/{id}/deposits · applyDeposit (SDD)
- POST /api/v1/packages/{id}/usages · redeemSession (Usulan)

## Kriteria penerimaan

- [ ] Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

## Skenario uji

Gunakan DP Rp30.000 satu kali dan ulangi penyelesaian sesi. Tagihan tersisa Rp50.000 dan empat sesi.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai


---

# API-COM · Komisi dan kinerja staf · layanan dan data

Tahap 05 · Gelombang 08 · FR-COM · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-JOB, API-DEP  
**Rujukan** — PRD 15, 23, 24 · FR-COM / AC-COM · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Hitung komisi dari kontribusi neto terverifikasi dan buat pembalikan saat pembatalan. Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut.

Tabel utama · commission_rule, contribution, commission_entry  
Event fitur · commission.approved

- POST /api/v1/commission-runs/{id}/approve · approveCommission (SDD)
- POST /api/v1/commission-runs · createRun (Usulan)

## Kriteria penerimaan

- [ ] Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

## Skenario uji

WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah. Aturan tidak lengkap menahan komisi, tanpa menahan pembayaran pelanggan.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-COM  
**Status awal** — Belum mulai


---

# UI-COM · Komisi dan kinerja staf · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-COM · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-COM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-COM / AC-COM · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Tetapkan kebijakan → Selesaikan jasa → Hitung → Setujui. Tarif versi saat layanan berlaku pada basis yang ditentukan. Alokasi petugas harus 100%. Retur setelah tutup menghasilkan koreksi berikutnya.

Layar /services · Karyawan, kebijakan komisi, kontribusi, rekap

- POST /api/v1/commission-runs/{id}/approve · approveCommission (SDD)
- POST /api/v1/commission-runs · createRun (Usulan)

## Kriteria penerimaan

- [ ] Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

## Skenario uji

Alihkan petugas, bagi kontribusi 60 dan 40 persen lalu batalkan. Cegah pembayaran ganda.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# API-RTL · Label, garansi dan pesanan khusus · layanan dan data

Tahap 05 · Gelombang 08 · FR-RTL · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-LOT, API-DEP, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-RTL / AC-RTL · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Tautkan serial, garansi, label, tukar tambah dan pembatalan pesanan dengan uang muka. Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian.

Tabel utama · preorder, serial_assignment, warranty, trade_in_receipt  
Event fitur · preorder.handed_over

- POST /api/v1/preorders/{id}/handover · fulfillPreorder (SDD)
- POST /api/v1/preorders · createPreorder (Usulan)

## Kriteria penerimaan

- [ ] Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

## Skenario uji

SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP. Unit belum ada memblokir serah. Serial klaim yang berbeda memerlukan pemeriksaan.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RTL  
**Status awal** — Belum mulai


---

# UI-RTL · Label, garansi dan pesanan khusus · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-RTL · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-RTL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RTL / AC-RTL · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Staf ritel menjalankan alur Cetak label → Catat pesanan → Serahkan → Aktifkan garansi. Garansi terkait unit dan tanggal serah. Pesanan khusus dapat menerima DP dengan tanggal janji dan saldo tersisa. Trade-in dicatat sebagai penerimaan terpisah dengan penilaian berizin.

Layar /office · Label, pre-order, trade-in, garansi, klaim

- POST /api/v1/preorders/{id}/handover · fulfillPreorder (SDD)
- POST /api/v1/preorders · createPreorder (Usulan)

## Kriteria penerimaan

- [ ] Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

## Skenario uji

Batalkan pesanan ber-DP, periksa keputusan dana dan pelepasan reservasi. Cari garansi berdasarkan serial.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-11 · Validasi pekerjaan lintas shift

Tahap 05 · Gelombang 08 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-BKG, UI-JOB, UI-DEP, INT-09  
**Rujukan** — PRD 17,36 · V32 · D19–20

## Tujuan dan cakupan

Hubungkan kalender, pemeriksaan, uang muka, saldo dan serah terima memakai dua pengguna.





## Kriteria penerimaan

- [ ] Dua permintaan bersamaan untuk satu slot hanya menghasilkan satu konfirmasi. Sisa tagihan Rp50.000 dari harga Rp80.000.

## Skenario uji

Pindah staf lalu ulangi pemakaian paket dan tanda terima. Periksa pembalikan komisi jika fitur aktif.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Riwayat slot, pekerjaan, saldo, tanda terima dan pembayaran. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-12, REL-03  
**Status awal** — Belum mulai


---

# INT-12 · Tuntaskan fitur P1 lintas profil

Tahap 05 · Gelombang 08 · Lintas fitur · P1 · Kompleksitas tinggi · QA

**Prasyarat** — UI-LOT, UI-PAY, UI-CRM, UI-FUL, UI-PRD, UI-COM, UI-RTL, INT-10, INT-11  
**Rujukan** — PRD 14–15,40 · V17–21 · D28–30

## Tujuan dan cakupan

Jalankan seluruh tujuh AC P1 termasuk pengujian yang tidak mempunyai UAT khusus. Aktifkan satu per satu sesuai profil.





## Kriteria penerimaan

- [ ] Setiap P1 mempunyai bukti mandiri. Kombinasi modul tidak menggandakan penerimaan, bahan, komisi atau hak pelanggan.

## Skenario uji

Uji serial, pembayaran campuran, poin, serah prabayar, hasil batch nol, garansi dan komisi yang dibalik.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Tujuh bukti AC, daftar kompatibilitas dan hasil regresi kombinasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# QA-01 · Jalankan regresi profil dan aksesibilitas

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-09  
**Rujukan** — PRD 16,36 · M12,V38–41 · D28–30

## Tujuan dan cakupan

Uji semua P0 ritel dan P1 yang dipilih dari data baru. Tambahkan INT-10 untuk F&B dan INT-11 untuk jasa sebelum sertifikasi masing-masing.





## Kriteria penerimaan

- [ ] Semua kasus berlaku lulus pada build kandidat. Uji keyboard, pembaca layar, kontras dan fokus dengan target WCAG 2.2 AA untuk tugas inti.

## Skenario uji

Gunakan 360, 768, 1024 dan 1440 px. Uji data kosong, izin hilang, jaringan putus, konflik dan pemulihan di tiap alur inti.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Matriks AC dan UAT bertanda build, profil, penguji dan bukti. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-02 · Buktikan kapasitas V1 dan pemulihan worker

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · DevOps

**Prasyarat** — INT-09, INI-10  
**Rujukan** — PRD 34 · M09,M15 · D25

## Tujuan dan cakupan

Uji 20 register dan 5 checkout per detik selama 15 menit. Siapkan dasbor 30 hari dengan 100.000 struk per tenant.





## Kriteria penerimaan

- [ ] p95 checkout internal ≤2 detik, galat server <0,5%, duplikasi nol, p95 dasbor ≤3 detik. Satu ekspor berat tidak menghambat tenant lain.

## Skenario uji

Putus Redis, mulai ulang worker, pulihkan niat outbox. Periksa latensi, jumlah final dan hak cache.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Profil beban, p50, p95, p99 dan rekonsiliasi akhir. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-03 · Latih pemulihan bencana dan rollback

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · DevOps

**Prasyarat** — INT-09, INI-10  
**Rujukan** — PRD 35 · M16 · D26

## Tujuan dan cakupan

Pulihkan cadangan terisolasi dan ulangi antrean dengan ID asli. Matikan efek eksternal, cek berkas, sesi, pusat dan perangkat.





## Kriteria penerimaan

- [ ] Ukur terhadap sasaran awal RPO 5 menit dan RTO 2 jam. Selisih diinvestigasi. Tidak ada pengiriman atau tagihan ulang.

## Skenario uji

Rollback aplikasi dengan skema kompatibel. Bandingkan stok, shift, pembayaran, audit dan seluruh dokumen antara backup dan hasil pemulihan.

- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Catatan durasi, kehilangan aktual, selisih, persetujuan pembukaan kembali. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-04 · Tinjau hak akses dan perlindungan data

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · Keamanan

**Prasyarat** — INT-09, INI-10  
**Rujukan** — PRD 24,31–32 · M13 · D03

## Tujuan dan cakupan

Periksa cakupan peran, audit bantuan, berkas privat, pemisahan cache, kebijakan retensi, rahasia dan kebersihan log.





## Kriteria penerimaan

- [ ] Tidak ada isu kritis atau tinggi terbuka yang memengaruhi uang, data atau ketersediaan. Semua aktivitas sensitif memiliki pemilik.

## Skenario uji

Gunakan akun uji A dan B. Cabut hak staf, cek ulang unduhan, pengiriman job, laporan, koneksi socket dan sesi dukungan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Persetujuan keamanan dan bukti perbaikan yang diuji ulang. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-05 · Putuskan kesiapan per profil

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas sedang · Operasi

**Prasyarat** — QA-01, QA-02, QA-03, QA-04  
**Rujukan** — PRD 38–40 · V42–43 · D27

## Tujuan dan cakupan

Cocokkan saldo awal, alat, akun, pelatihan dan SOP cadangan. Tetapkan siapa yang menghentikan penjualan atau perluasan.





## Kriteria penerimaan

- [ ] Keputusan tertulis untuk satu profil, build dan perangkat. Seluruh P0 terkait dan P1 terpakai disahkan. Profil lain tetap tertutup.

## Skenario uji

Latih prosedur salah harga, terminal hilang, nota manual dan buka kembali setelah rekonsiliasi.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Daftar kesiapan merchant, tanda tangan dan skenario penghentian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-01, REL-02, REL-03  
**Status awal** — Belum mulai


---

# REL-01 · Pilot ritel terkendali

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05  
**Rujukan** — PRD 37,40 · V42 · D24

## Tujuan dan cakupan

Jalankan minimal tujuh hari operasi dengan dua outlet, dua kasir paralel, 100 struk termasuk 20 offline, satu retur dan transfer parsial.





## Kriteria penerimaan

- [ ] Terdapat satu pencairan nyata yang sah dan disetujui pemilik setelah aktivasi resmi. Lanjutkan periode bila siklus belum lengkap.

## Skenario uji

Cocokkan bukti harian dengan kas, bank dan stok. Hentikan perluasan jika ada selisih integritas, masalah akses atau transaksi hilang.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Catatan harian dan rekonsiliasi yang ditandatangani merchant dan keuangan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# REL-02 · Pilot F&B per profil

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05, INT-10  
**Rujukan** — PRD 37,40 · V31,V42 · D17–18

## Tujuan dan cakupan

Ulangi QA-01 sampai QA-05 untuk konfigurasi F&B dan setiap P1 aktif. Amati dapur, bar serta meja pada jam ramai.





## Kriteria penerimaan

- [ ] Penuhi seluruh ambang lapangan REL-01 secara mandiri untuk kategori ini, termasuk pencairan sah, retur dan transfer parsial.

## Skenario uji

Kumpulkan waktu tiket, selisih bahan, pembatalan, tagihan dan limbah. Tahan profil jika bahan keluar dua kali.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Persetujuan merchant F&B dan laporan operasional minimal tujuh hari. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# REL-03 · Pilot jasa per profil

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05, INT-11  
**Rujukan** — PRD 37,40 · V32,V42 · D19–20

## Tujuan dan cakupan

Ulangi QA-01 sampai QA-05 untuk jasa dan P1 aktif. Ikuti satu pekerjaan dari pemesanan sampai pengambilan lintas shift.





## Kriteria penerimaan

- [ ] Penuhi seluruh ambang lapangan REL-01 secara mandiri untuk kategori ini. Catat persetujuan sebelum membuka profil baru.

## Skenario uji

Cocokkan slot, DP, pembayaran, sesi dan komisi bila aktif. Periksa serah terima berulang.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Persetujuan merchant jasa dan laporan operasional minimal tujuh hari. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# REL-04 · Putuskan rilis V1 lengkap

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Produk

**Prasyarat** — REL-01, REL-02, REL-03, INT-12  
**Rujukan** — PRD 40–41 · M17,V42 · D26–27

## Tujuan dan cakupan

Tinjau 38 AC, 58 UAT dengan alasan tertulis untuk kasus tidak berlaku, sertifikasi profil, masalah terbuka dan keputusan kontrak.





## Kriteria penerimaan

- [ ] Seluruh P0 dan P1 selesai. Profil belum tersertifikasi tidak dijual. Pengecualian nonkritis mempunyai pemilik dan tenggat.

## Skenario uji

Buka kelompok kecil, amati satu hari usaha dan satu siklus pembayaran, cek kondisi rollback dan putuskan lanjut atau tahan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Persetujuan produk, teknik, QA, keuangan dan merchant disertai versi rilis. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — Keputusan akhir  
**Status awal** — Belum mulai
