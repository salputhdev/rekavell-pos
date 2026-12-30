# Rekavell POS V1 · Milestone dan daftar tugas development

30 Desember 2026 · Roadmap 1.1 · OpenAPI RC2 · Build awal 0.5.1-local.1

Buka [tracker interaktif](Rekavell_POS_V1_Milestone_Development.html) di browser. Gunakan GitHub sebagai acuan progres. Versi ini mengelompokkan 98 tiket inisialisasi dan development menjadi 71 pekerjaan termasuk persiapan serta penutupan. 38 fitur terdiri dari 31 P0 dan 7 P1. Ada 12 integrasi. ORG dan IAM sudah diuji lokal dan tetap memerlukan verifikasi melalui PR.

## Aturan GitHub

1. Gunakan main sebagai branch integrasi. Mulai dari main terbaru, buat satu issue dan satu branch feat/ per fitur. Satukan API, UI, perubahan data, pengujian dan dokumentasi yang terkait dalam satu PR.
2. Untuk perbaikan, pekerjaan teknis dan pengujian lintas fitur gunakan fix/, chore/ atau test/ dengan alur PR dan CI yang sama. INT-07 menjadi bagian dari fitur OFF.
3. Buka PR ke main. Tulis Closes #nomor, tiket, lingkup, kriteria penerimaan, hasil tes, bukti UI dan risiko migrasi. Perbarui branch yang sama jika ada koreksi.
4. Jalankan workflow Foundation melalui GitHub Actions pada PR. Periksa checksum, OpenAPI, tipe hasil generator, lint, tes unit, build, integrasi, browser dan pemulihan lokal. Setiap push koreksi wajib diuji lagi. Hasil tes lokal saja belum menutup PR.
5. Wajibkan PR dan status check pada main. Pilih nama check aktual yang muncul di GitHub. Jangan izinkan push langsung atau bypass admin. Jika bekerja sendiri, dokumentasikan self-review. Bila tersedia reviewer lain, minta review sebelum merge.
6. Setelah CI revisi terbaru hijau dan diskusi selesai, squash merge. Pastikan CI main lulus, hapus branch dan tutup issue. Membatalkan PR tidak menyelesaikan fitur.
7. Gunakan GitHub sebagai catatan utama. Tracker ini manual. Setiap pekerjaan memerlukan centang dan bukti. Pekerjaan dengan branch juga memerlukan URL PR dan run CI. Isi keputusan bila ada operasi tertunda. Periksa prasyarat sebelum menutup pekerjaan.
8. Bukti lokal lama ditampilkan sebagai konteks. Hitungan dimulai dari nol untuk siklus verifikasi ini. Satu pekerjaan dapat menaungi beberapa tiket. INI-10 hanya mencakup bagian lokal 10A dan INT-03 memakai pengujian lokal. G01 penuh tetap terpisah.
9. Repositori privat adalah usulan. Proteksi branch privat memerlukan paket GitHub yang mendukungnya. Jangan buka akses publik untuk mengatasi keterbatasan paket.

[Dokumentasi proteksi branch GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

## Ringkasan milestone

| ID | Milestone | Pekerjaan | Hasil yang diperiksa |
|---|---|---:|---|
| M00 | Environment lokal | 5 | Dari folder bersih, instalasi, lint, tes, build, dan uji lokal dapat diulang. Simpan versi alat dan hasilnya. |
| M01 | GitHub & CI | 5 | Satu PR percobaan harus gagal lalu lulus setelah diperbaiki. Periksa aturan main dan simpan tautan PR serta run CI yang berhasil. |
| M02 | Fondasi proyek | 8 | Tinjau seluruh INI-01–09 dan bagian lokal INI-10A. Selesaikan bukti merchant dan CI. Status G01 penuh tetap terpisah. |
| M03 | Usaha, akses dan terminal | 8 | Dua tenant tidak saling melihat. Aktivasi terakhir tidak melebihi paket dan pencabutan berlaku pada permintaan berikut. |
| M04 | Katalog dan persediaan | 9 | 24 unit ditambah 36 menjadi 60 senilai Rp138.000. Transfer 12 dengan penerimaan 11 meninggalkan satu unit transit. |
| M05 | Kasir dan penjualan tunai | 7 | Klik ganda menghasilkan satu penjualan. Setelah bayar, kas Rp242.000, HPP Rp32.200 dan stok 46. Satu kasir memenangkan unit terakhir. |
| M06 | Pembayaran dan koreksi | 7 | Dana terverifikasi hanya teralokasi sekali. Selisih bank muncul sebagai kasus. Retur lintas shift mempertahankan histori. |
| M07 | Offline dan tutup hari | 5 | Dua kali putus tidak menggandakan 20 struk. Nomor hilang menahan penutupan. Kas fisik Rp1.365.000 memicu selisih minus Rp5.000. |
| M08 | Makanan dan minuman | 6 | Uji satu siklus ramai. Tiket tidak menggandakan bahan, pembatalan tercatat dan meja bebas setelah semua bagian lunas. |
| M09 | Jasa dan pesanan khusus | 7 | Satu slot hanya terpesan sekali. DP Rp30.000 dari tagihan Rp80.000 menyisakan Rp50.000 dan paket berkurang sekali. |
| M10 | Penutupan development V1 | 4 | Seluruh 38 fitur dan 12 integrasi punya bukti, tidak ada pemblokir terbuka, semua PR sudah digabung dan CI pada main lulus. |

## M00 · Environment lokal

Siapkan Mac dan periksa paket awal sebelum membuat repositori.

**Kriteria selesai** · Dari folder bersih, instalasi, lint, tes, build, dan uji lokal dapat diulang. Simpan versi alat dan hasilnya.

- [ ] **ENV-01 · Siapkan alat pengembangan di Mac**
  - [ ] Periksa Git, Node.js 24, pnpm 11.25.0, Python 3.12, Bash, OpenSSL dan curl.
  - [ ] Siapkan Docker Compose v2 untuk jalur kontainer. Untuk pengujian native, sediakan PostgreSQL 17 dengan btree_gist dan libpq, Redis, Nginx serta Chromium.
  - [ ] Pastikan port lokal yang dipakai bebas. Hindari menjalankan dua konfigurasi Compose bersamaan karena keduanya memakai 55432.

  ```bash
  git --version
  node -v
  pnpm -v
  python3 --version
  docker compose version
  ```

  - Bukti · Catat versi dan jalur pengujian yang dipakai.

- [ ] **INI-01 · Periksa integritas paket awal**
  - Bukti awal · Lulus lokal
  - SQL, kontrak awal dan aset Studio sudah dicek pada build awal. Verifikasi paket RC2 yang sekarang sebelum memulai.
  - Uji acuan · UAT-01, UAT-13, UAT-50
  - [ ] Ekstrak paket RC2 + VAL ke folder kerja bersih. Periksa manifest sebelum mengedit berkas.
  - [ ] Pisahkan kode PoC dari aplikasi. Gunakan data sintetis dan abaikan salinan lama OpenAPI di docs/sources/01-api untuk implementasi.

  ```bash
  shasum -a 256 -c MANIFEST.sha256
  shasum -a 256 -c docs/BASELINE.sha256
  shasum -a 256 -c docs/Design.sha256
  ```

  - Bukti · Versi sumber dan checksum dapat ditelusuri. Login lab, persetujuan otomatis dan status QR tiruan tidak masuk aplikasi operasional.

- [ ] **ENV-02 · Pasang dependensi dari lockfile**
  - [ ] Buat virtualenv di luar monorepo dan pasang validator Python.
  - [ ] Pasang dependensi pnpm dan Chromium. Pertahankan versi lockfile.

  ```bash
  python3 -m venv ../venv-pos
  source ../venv-pos/bin/activate
  python -m pip install -r packages/contract/requirements.txt
  pnpm install --frozen-lockfile
  pnpm exec playwright install chromium
  ```

  - Bukti · Semua perintah selesai tanpa galat.

- [ ] **ENV-03 · Validasi kontrak, tipe dan build**
  - [ ] Periksa OpenAPI RC2, hasil generator dan validasi arsip sumber.
  - [ ] Jalankan lint, pemeriksaan tipe, Vitest dan build web, API serta worker. Galat TS2322 pada probe harus diikuti hasil bersih.

  ```bash
  python packages/contract/verify_contract.py
  python scripts/validate.py
  pnpm generate
  pnpm lint
  bash scripts/type-probe.sh
  pnpm test
  pnpm build
  ```

  - Bukti · Simpan log sukses. Generator tidak boleh meninggalkan perubahan tak terduga.

- [ ] **ENV-04 · Uji aplikasi lokal dengan data contoh**
  - [ ] Gunakan database khusus yang kosong. Jalankan init hanya sekali untuk basis baru, lalu start.
  - [ ] Buka http://127.0.0.1:3100/start dan kotak email uji di http://127.0.0.1:8025. Coba pendaftaran, verifikasi, pemilihan outlet dan undangan staf.
  - [ ] Hentikan dengan Ctrl+C lalu pnpm run org stop. Untuk regresi native gunakan bash scripts/native-qa.sh setelah layanan lain berhenti.

  ```bash
  pnpm run org init
  pnpm run org start
  ```

  - Bukti · Lampirkan hasil pengujian, tanpa token atau data pribadi. Periksa konfigurasi Docker di mesin sendiri.


## M01 · GitHub & CI

Buat repositori dan buktikan bahwa PR dengan tes gagal tidak dapat digabung.

**Kriteria selesai** · Satu PR percobaan harus gagal lalu lulus setelah diperbaiki. Periksa aturan main dan simpan tautan PR serta run CI yang berhasil.

- [ ] **GH-01 · Buat repo privat dan tetapkan main**
  - [ ] Pilih pemilik repo dan buat rekavell-pos privat dengan README awal jika belum ada. Gunakan main sebagai basis tunggal.
  - [ ] Periksa izin, autentikasi Git serta dukungan proteksi branch. Jika paket tidak mendukung, catat hambatan dan jangan nyatakan proteksi aktif.
  - [ ] Clone repo ke direktori baru. Buat branch chore/ini-03-baseline dari main.

  ```bash
  git remote -v
  git switch main
  git pull --ff-only origin main
  git switch -c chore/ini-03-baseline
  ```

  - Bukti · Catat URL repo dan verifikasi remote yang benar.

- [ ] **GH-02 · Masukkan fondasi melalui PR pertama**
  - [ ] Salin isi root paket ke clone pada branch persiapan, termasuk .github dan .gitignore. Pertahankan .git milik clone.
  - [ ] Periksa diff dan file tersembunyi. Kecualikan .env*, token, kredensial, data pelanggan, dump dan node_modules. Pertahankan berkas contoh tanpa rahasia.
  - [ ] Push branch dan buka PR ke main. Catat ORG dan IAM sebagai kode warisan lokal. Buat PR verifikasi masing-masing sesudah fondasi masuk.

  ```bash
  git status --short
  git add -A
  git diff --cached --stat
  git diff --cached --check
  # Tinjau isi staged sebelum commit.
  git commit -m "chore: import POS V1 baseline RC2"
  git push -u origin chore/ini-03-baseline
  ```

  - Bukti · PR awal berisi sumber yang ditinjau. Jangan merge sebelum konfigurasi dan pemeriksaan selesai.

- [ ] **GH-03 · Siapkan daftar kerja dan template PR**
  - [ ] Buat milestone sesuai daftar M00–M10. Catat pekerjaan awal yang sudah dilakukan beserta bukti.
  - [ ] Buat satu issue per fitur yang mencakup tiket API dan UI. Gunakan label P0, P1, integrasi, tertahan dan ID fitur.
  - [ ] Sertakan ID, perubahan, AC, bukti UAT, migrasi dan hasil pemeriksaan di tiap deskripsi PR. Salin template dari detail fitur.
  - Bukti · Pastikan setiap issue memiliki milestone, prasyarat, penanggung jawab dan kriteria penerimaan.

- [ ] **GH-04 · Aktifkan GitHub Actions dan lindungi main**
  - [ ] Periksa workflow .github/workflows/check.yml. Saat ini Foundation memiliki job check untuk push dan pull_request. Batasi push ke main jika ingin menghindari eksekusi ganda.
  - [ ] Periksa log run awal. Pilih nama check yang benar-benar muncul di GitHub sebagai required status check. Wajibkan PR, branch mutakhir, penyelesaian diskusi dan penerapan aturan juga untuk admin.
  - [ ] Blokir push langsung, force push dan penghapusan main. Aktifkan squash merge dan hapus branch setelah merge. Untuk solo gunakan self-review terdokumentasi, tanpa mewajibkan approval sendiri.
  - Bukti · Buktikan proteksi aktif di Settings. Jika workflow baru belum terdeteksi, periksa run push awal sebelum memilih check.

- [ ] **INI-03 · Buktikan CI menolak galat dan pulih**
  - Branch `chore/ini-03-baseline` → `main` · INI-03
  - Prasyarat · INI-01
  - Bukti awal · Menunggu CI
  - Checkout bersih lulus instalasi terkunci, lint, tes, tipe dan tiga build. Kesalahan TS2322 sengaja ditolak. Repo GitHub dan mesin kedua belum tersedia.
  - Uji acuan · UAT-01
  - [ ] Di PR fondasi tambahkan galat tipe yang disengaja dan tidak menyentuh data. Buktikan CI merah dan merge terblokir.
  - [ ] Hapus galat, push ulang, periksa seluruh job hijau pada revisi terbaru. Pasang pemeriksaan wajib sebelum merge.
  - [ ] Selesaikan review, squash merge, hapus branch dan verifikasi CI main. Ulangi checkout bersih pada runner atau mesin lain.
  - Bukti · Simpan URL PR fondasi dan run CI final. Catat juga run gagal dan hasil checkout baru.


## M02 · Fondasi proyek

Cocokkan hasil lokal yang sudah ada dengan sumber di GitHub. Catat bukti yang masih kurang.

**Kriteria selesai** · Tinjau seluruh INI-01–09 dan bagian lokal INI-10A. Selesaikan bukti merchant dan CI. Status G01 penuh tetap terpisah.

- [ ] **INI-02 · Konfirmasi profil dan perangkat uji**
  - Bukti awal · Tertahan
  - PR-04 masih contoh. Perlu wawancara ritel, F&B dan jasa, merchant awal, dua outlet, perangkat, batas offline, serta PIC penghentian.
  - Uji acuan · UAT-16, UAT-44, UAT-49
  - [ ] Gunakan kajian VAL-001–009 sebagai panduan. Wawancarai ritel, F&B dan jasa, dokumentasikan alur selisih dan gangguan koneksi.
  - [ ] Konfirmasi profil pertama, dua outlet, terminal, printer, scanner dan laci. PR-04 masih contoh.
  - [ ] Catat batas offline yang disetujui, PIC penghentian dan rekonsiliasi. Isi Fieldwork.csv dan Device.csv.
  - Bukti · Ada profil pertama, daftar alat, aturan offline dan pemilik keputusan. Profil yang belum disetujui tetap tertutup.

- [ ] **INI-04 · Kunci OpenAPI RC2 dan 84 operasi aktif**
  - Prasyarat · INI-01
  - Bukti awal · Lulus lokal
  - 30 Desember 2026 • Produk menyetujui 21 penerimaan, 24 revisi dan 16 penundaan. RC2 memuat 39 acuan SDD dan 45 operasi tambahan. Seluruh kontrak lulus validasi lokal. Bukti HTTP terbatas pada enam operasi ORG dan IAM.
  - Uji acuan · UAT-11, UAT-15, UAT-23
  - [ ] Periksa 39 acuan SDD, 21 penerimaan, 24 revisi dan 16 penundaan di Review-RC2.csv.
  - [ ] Gunakan packages/contract sebagai kontrak aktif. Uji JSON, YAML, Postman, matriks, tipe dan validasi negatif.
  - Bukti · 100 operationId memiliki keputusan tercatat. Satu payOrder untuk CSH, QRP dan PAY. Kontrak yang dipakai memiliki contoh dan validasi positif serta negatif.

- [ ] **INI-05 · Pasang DDS dan pisahkan role database**
  - Prasyarat · INI-03
  - Bukti awal · Lulus lokal
  - Migrasi ulang ditolak. Seluruh 38 tes DDS lulus. Periksa 142 kebijakan baca dan tulis, koneksi berulang, FK silang, session scope dan pencabutan hak fixture.
  - Uji acuan · UAT-01, UAT-15, UAT-58
  - [ ] Jalankan 001_pos.sql hanya pada klaster kosong. Gunakan Drizzle, akun migrator terpisah dan runtime tanpa bypass RLS.
  - [ ] Uji dua tenant dengan SKU sama, FK lintas tenant, commit, rollback dan pemakaian ulang koneksi. Ulangi 38 pemeriksaan DDS.
  - Bukti · 142 tabel memaksa RLS. Tenant dari sesi dibatasi per transaksi. Pool tanpa konteks melihat nol data. Trigger alokasi tetap otoritatif.

- [ ] **INI-06 · Siapkan identitas dan transport API**
  - Prasyarat · INI-03, INI-04
  - Bukti awal · Lulus lokal
  - Verifikasi tautan email SMTP lokal sebelum ada anggota, Origin, CSRF, DTO ketat, izin, kedaluwarsa, pencabutan serta format respons dan galat diuji. Pengiriman eksternal belum diuji.
  - Uji acuan · UAT-01, UAT-02, UAT-56
  - [ ] Integrasikan Better Auth, NestJS, REST /api/v1, sesi, CSRF, pemeriksaan Origin, korelasi, Zod, Swagger UI dan tipe klien.
  - [ ] Uji sesi kedaluwarsa, asal tak diizinkan, token salah dan field tulis asing. Cocokkan format error RC2.
  - Bukti · Sesi terverifikasi tersedia sebelum pembuatan tenant. Identitas dan tenant tidak dapat dipilih lewat payload bebas. Endpoint lab tidak terdaftar.

- [ ] **INI-07 · Bangun transaksi dan outbox bersama**
  - Prasyarat · INI-05, INI-06
  - Bukti awal · Lulus lokal
  - Replay paralel dan respons diabaikan tidak menggandakan dokumen. Worker dihentikan saat transaksi, Redis dimatikan dan antrean dimulai kosong. Satu efek indeks dan satu sinyal pada skenario uji.
  - Uji acuan · UAT-08, UAT-15, UAT-23
  - [ ] Klaim operation per tenant dan sidik isi. Simpan dokumen, audit dan outbox dalam transaksi. Pakai Redis, BullMQ serta Socket.IO untuk efek sesudah commit.
  - [ ] Putuskan respons sesudah commit, matikan Redis dan worker, lalu pulihkan. Pastikan transaksi dapat dicari dengan ID asal.
  - Bukti · Replay identik mengembalikan snapshot. Konflik isi menolak perubahan. Konsumen mengulang pekerjaan tanpa efek bisnis kedua.

- [ ] **INI-08 · Hubungkan Design System Rekavell**
  - Prasyarat · INI-03
  - Bukti awal · Lulus lokal
  - Studio 1.9 dengan dua tema, empat lebar, keyboard, sentuhan emulasi, pergantian usaha, draf dan pencabutan izin.
  - Uji acuan · UAT-02, UAT-10, UAT-44
  - [ ] Gunakan ekspor Rekavell Studio 1.9 dan verifikasi checksum aset. Petakan token dan komponen yang tersedia ke Next.js App Router, Tailwind dan shadcn/ui. Siapkan TanStack Query, Zustand, React Hook Form dan Zod.
  - [ ] Uji 360, 768, 1024 dan 1440 px. Ganti tenant saat ada draf. Pastikan data lama tidak tampil dan tombol utama tetap terjangkau.
  - Bukti · Paket atau ekspor komponen dapat dirujuk beserta versi. Shell mendukung izin, keadaan gagal, fokus, status terbaca dan cache terpisah.

- [ ] **INI-09 · Siapkan data deterministik dan pengujian**
  - Prasyarat · INI-05, INI-06
  - Bukti awal · Lulus lokal
  - Data sintetis dua usaha, tiga outlet, empat terminal. Jam bisnis tetap, empat reset dua urutan, SKU 001 dan barcode 0000123.
  - Uji acuan · UAT-01, UAT-03, UAT-06, UAT-13
  - [ ] Buat usaha A dan B, A1, A2 dan T1 di dua outlet A. Petakan A3 lab ke T1 hanya untuk data contoh. Sediakan fixture independen dan jam uji.
  - [ ] Bandingkan dua reset. Siapkan 24 unit awal dan PO 60 unit. Pastikan 36 unit berikutnya berasal dari penerimaan untuk E2E.
  - Bukti · Skenario dapat diulang dari keadaan awal tanpa pengaruh urutan. SKU dan barcode bernol awal tetap utuh.

- [ ] **INI-10A · INI-10A · Pemulihan lokal**
  - Prasyarat · INI-03, INI-05
  - Bukti awal · 10A lulus lokal
  - Hanya latihan pemulihan lokal INI-10A yang dihitung dalam rencana ini.
  - Uji acuan · UAT-43, UAT-56, UAT-58
  - [ ] Uji pencadangan dan pemulihan lokal ke database terpisah dengan data sintetis.
  - [ ] Cocokkan tabel, izin, isolasi usaha dan pastikan tidak ada pengiriman email atau pembayaran eksternal.
  - Bukti · Simpan log pemulihan dan perbandingan data. Hanya cakupan 10A.


## M03 · Usaha, akses dan terminal

Daftarkan usaha, tetapkan hak, pasangkan laci dan batasi akses bantuan.

**Kriteria selesai** · Dua tenant tidak saling melihat. Aktivasi terakhir tidak melebihi paket dan pencabutan berlaku pada permintaan berikut.

- [ ] **FR-ORG · Pendaftaran usaha** (P0)
  - Branch `feat/org-onboarding` → `main` · API-ORG, UI-ORG
  - Prasyarat · INI-05, INI-06, INI-07, INI-02, INI-08, INI-09, INI-10A
  - Bukti awal · Diuji lokal
  - **API-ORG** · Pisahkan onboarding dari data latihan dan tangani pengajuan ganda. Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan.
  - Kriteria · Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.
  - Uji · EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan. Jika pembuatan gagal, lanjut dari langkah tersimpan dengan kunci yang sama.
  - **UI-ORG** · Pemilik menjalankan alur Verifikasi email → Buat usaha → Pilih modul → Coba transaksi. Pisahkan data latihan dan data aktif. Buat keanggotaan pemilik dan outlet pertama dalam satu transaksi.
  - Kriteria · Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.
  - Uji · Putuskan respons setelah outlet pertama dibuat. Buka ulang di langkah tersimpan tanpa usaha kedua.
  - Uji acuan · UAT-01
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-IAM · Akses dan identitas** (P0)
  - Branch `feat/iam-akses` → `main` · API-IAM, UI-IAM
  - Prasyarat · API-ORG, INI-06, INI-08, INI-09
  - Bukti awal · Diuji lokal
  - **API-IAM** · Hubungkan sesi Better Auth dengan membership, hak per outlet dan versi otorisasi. Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor.
  - Kriteria · Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.
  - Uji · LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat. Undangan kedaluwarsa perlu diterbitkan ulang. Sesi online yang dicabut kehilangan akses pada permintaan berikut.
  - **UI-IAM** · Pemilik menjalankan alur Undang → Terima → Buka sesi → Cabut akses. Satu akun dapat memiliki peran berbeda per usaha. Periksa hak saat tindakan dan saat unduh. MFA wajib untuk akun istimewa.
  - Kriteria · Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.
  - Uji · Cabut sesi di tab kedua. Tolak tautan langsung dan bersihkan data lama saat berpindah usaha.
  - Uji acuan · UAT-01, UAT-02, UAT-56
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-OUT · Outlet dan lokasi stok** (P0)
  - Branch `feat/out-outlet` → `main` · API-OUT, UI-OUT
  - Prasyarat · API-IAM, INI-08, INI-09
  - **API-OUT** · Tetapkan lokasi utama, zona waktu dan batas hari untuk tiap outlet. Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama.
  - Kriteria · Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.
  - Uji · OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404. Arsip ditolak jika ada shift, transfer atau pesanan terbuka. Tampilkan semua penghalang.
  - **UI-OUT** · Pemilik menjalankan alur Buat outlet → Kaitkan gudang → Tetapkan staf → Aktifkan. Satu lokasi fisik memiliki satu pemilik saldo. Setiap outlet memiliki tanggal usaha dan aturan pajak efektif.
  - Kriteria · Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.
  - Uji · Coba arsip saat shift aktif, lalu arsip setelah rekonsiliasi dan periksa laporan lama.
  - Uji acuan · UAT-01, UAT-36, UAT-48
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-AUD · Audit dan pemberitahuan** (P0)
  - Branch `feat/aud-audit` → `main` · API-AUD, UI-AUD
  - Prasyarat · API-IAM, API-OUT, INI-07, INI-08, INI-09
  - **API-AUD** · Simpan jejak pelaku, korelasi, perubahan dan percobaan pengiriman tanpa menyalin rahasia. Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif.
  - Kriteria · Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.
  - Uji · NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal. Kegagalan kirim email tidak membatalkan penjualan. Gabungkan peringatan sama dan tampilkan di aplikasi.
  - **UI-AUD** · Pemilik menjalankan alur Rekam → Kelompokkan → Beri tahu → Tindak lanjuti. Rekam pelaku, pemberi izin, nilai lama dan baru yang disamarkan, perangkat serta korelasi. Penerima dibatasi outlet. Catat gagal kirim.
  - Kriteria · Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.
  - Uji · Buka detail satu perubahan lalu kirim ulang notifikasi. Pastikan linimasa tidak bertambah dua kali.
  - Uji acuan · UAT-02, UAT-11, UAT-56
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-BIL · Langganan platform** (P0)
  - Branch `feat/bil-langganan` → `main` · API-BIL, UI-BIL
  - Prasyarat · API-OUT, API-AUD, INI-08, INI-09
  - **API-BIL** · Pisahkan invoice platform dari dana merchant dan kunci pemakaian kuota saat aktivasi. Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko.
  - Kriteria · Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.
  - Uji · PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah. Tunggakan memasuki masa tenggang. Lindungi ekspor, sinkronisasi lama dan penutupan shift. Tidak ada penghapusan karena batas paket.
  - **UI-BIL** · Pemilik menjalankan alur Mulai trial → Pilih paket → Bayar → Aktifkan → Perpanjang. Simpan hak akses per periode. Upgrade aktif setelah konfirmasi. Downgrade pada periode berikut setelah pemilik memilih cabang aktif. Tagihan platform terpisah dari kas merchant.
  - Kriteria · Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.
  - Uji · Dua admin mengaktifkan slot terakhir. Setelah tenggang, tampilkan alasan blokir dan jalan untuk menyelesaikan transaksi lama.
  - Uji acuan · UAT-52, UAT-53
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-DEV · Registrasi terminal** (P0)
  - Branch `feat/dev-terminal` → `main` · API-DEV, UI-DEV
  - Prasyarat · API-OUT, API-BIL, INI-08, INI-09
  - **API-DEV** · Ikat perangkat, register, laci dan epoch dengan token sekali pakai. Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline.
  - Kriteria · Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.
  - Uji · DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko. Perangkat hilang masuk karantina. Jangan alihkan jatah stok offline sebelum rekonsiliasi.
  - **UI-DEV** · Kepala toko menjalankan alur Pasangkan → Uji alat → Sinkron awal → Aktifkan. Batasi satu sesi penulis per register dan satu shift aktif per laci. Bedakan ID perangkat dari ID staf.
  - Kriteria · Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.
  - Uji · Gunakan ulang token dan coba tukar terminal yang memiliki antrean. Tampilkan alasan karantina tanpa melepaskan jatah.
  - Uji acuan · UAT-09, UAT-44, UAT-51, UAT-52
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-OPS · Pengelolaan SaaS dan bantuan** (P0)
  - Branch `feat/ops-bantuan` → `main` · API-OPS, UI-OPS
  - Prasyarat · API-IAM, API-BIL, API-AUD, INI-08, INI-09
  - **API-OPS** · Beri dukungan akses terbatas pada tiket, waktu dan ruang lingkup yang disetujui. Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan.
  - Kriteria · Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.
  - Uji · GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening. Akses darurat memakai persetujuan ganda serta tinjauan. Dilarang membuat refund atas nama merchant.
  - **UI-OPS** · Admin platform menjalankan alur Tinjau kesehatan → Buka tiket → Minta izin → Tutup akses. Dasbor menampilkan tenant aktif, pendapatan langganan, error dan antrean. Dukungan hanya melihat data pelanggan dengan izin terbatas, tercatat dan dapat dicabut.
  - Kriteria · Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.
  - Uji · Cabut akses saat petugas membuka berkas. Tautan lama wajib ditolak dan jejak terlihat oleh pemilik.
  - Uji acuan · UAT-01, UAT-02, UAT-56, UAT-58
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-01 · Uji isolasi pengguna dan perangkat** (Wajib)
  - Branch `test/int-01-isolasi` → `main` · INT-01
  - Prasyarat · UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, INI-09, INI-10A
  - **INT-01** · Jalankan dua usaha pada API, pekerjaan latar, cache, ekspor contoh dan URL berkas. Bedakan dukungan platform dari akses merchant.
  - Kriteria · Pencabutan berlaku segera pada permintaan berikut. Satu laci tidak memiliki dua sesi aktif dan satu slot tidak terpakai dua kali.
  - Uji · Cabut staf saat job berjalan dan habiskan slot terakhir dari dua admin. Periksa akses tautan lama.
  - Uji acuan · UAT-01, UAT-02, UAT-09, UAT-52, UAT-56
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M04 · Katalog dan persediaan

Lacak setiap unit dari pemasok sampai lokasi penjualan.

**Kriteria selesai** · 24 unit ditambah 36 menjadi 60 senilai Rp138.000. Transfer 12 dengan penerimaan 11 meninggalkan satu unit transit.

- [ ] **FR-CAT · Katalog dan impor** (P0)
  - Branch `feat/cat-katalog` → `main` · API-CAT, UI-CAT
  - Prasyarat · API-OUT, API-AUD, INT-01, INI-08, INI-09
  - **API-CAT** · Validasi impor di area sementara dan terbitkan katalog berversi secara atomik. Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah.
  - Kriteria · Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.
  - Uji · IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang. Laporkan nomor baris bermasalah. Jangan aktifkan impor parsial tanpa keputusan eksplisit.
  - **UI-CAT** · Admin katalog menjalankan alur Unggah → Validasi → Pratinjau → Terbitkan. Bedakan produk fisik, bahan, jasa dan menu. Simpan barcode sebagai teks. Kombinasi kode dan satuan menunjuk satu varian aktif per usaha.
  - Kriteria · Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.
  - Uji · Impor barcode ganda, faktor nol dan SKU kosong. Tampilkan nomor baris, perbaiki, lalu ulangi impor valid.
  - Uji acuan · UAT-03, UAT-04, UAT-10
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-PRC · Satuan dan harga bertingkat** (P0)
  - Branch `feat/prc-harga` → `main` · API-PRC, UI-PRC
  - Prasyarat · API-CAT, INI-08, INI-09
  - **API-PRC** · Pilih harga per unit, tier, periode dan outlet dengan faktor konversi tersimpan. Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual.
  - Kriteria · Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.
  - Uji · PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online. Tolak rentang yang tumpang tindih. Keranjang lama perlu persetujuan ulang setelah perubahan total.
  - **UI-PRC** · Admin katalog menjalankan alur Pilih unit → Tentukan harga → Simulasikan → Terbitkan. Rasio harus positif. Dahulukan harga outlet untuk unit dan tingkat yang cocok. Simpan versi harga, faktor serta aturan terpilih di baris jual.
  - Kriteria · Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.
  - Uji · Simulasikan harga kotak dan buah. Cegah periode bertumpuk dan minta konfirmasi saat harga keranjang berubah.
  - Uji acuan · UAT-10, UAT-12, UAT-18, UAT-57
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-TAX · Pajak, biaya layanan dan struk** (P0)
  - Branch `feat/tax-pajak-struk` → `main` · API-TAX, UI-TAX
  - Prasyarat · API-PRC, INI-08, INI-09
  - **API-TAX** · Pisahkan basis tarif inklusif, eksklusif, biaya layanan dan versi templat. Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber.
  - Kriteria · Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.
  - Uji · TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis. Hentikan publikasi bila profil wajib belum diverifikasi atau aturan bertentangan.
  - **UI-TAX** · Keuangan menjalankan alur Konfigurasi → Tinjau contoh → Setujui → Aktifkan. Simpan dasar, tarif, urutan, pembulatan dan pemisahan biaya layanan. Gunakan versi saat jual untuk koreksi. Konfigurasi dikunci per periode.
  - Kriteria · Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.
  - Uji · Bandingkan contoh Rp110.000 inklusif dengan dasar Rp100.000. Perubahan tarif tidak mengubah salinan struk lama.
  - Uji acuan · UAT-17, UAT-18
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-STK · Kartu stok dan opname** (P0)
  - Branch `feat/stk-stok` → `main` · API-STK, UI-STK
  - Prasyarat · API-CAT, API-OUT, INI-08, INI-09
  - **API-STK** · Sediakan jurnal stok, pembaruan saldo bersyarat, HPP dan hitung fisik tanpa menimpa saldo. Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali.
  - Kriteria · Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.
  - Uji · COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat. Jika ada mutasi setelah batas hitung, tandai konflik dan minta hitung ulang. Jangan ganti saldo dengan angka mentah.
  - **UI-STK** · Petugas stok menjalankan alur Bekukan SKU → Hitung buta → Bandingkan → Sahkan. Tuntaskan sinkronisasi semua jatah yang terpengaruh. Bedakan jumlah nol dari belum dihitung. Koreksi menyimpan petugas dan penelaah.
  - Kriteria · Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.
  - Uji · Biarkan satu SKU kosong dan hitung SKU lain nol. Mutasi saat penghitungan memicu hitung ulang.
  - Uji acuan · UAT-34, UAT-40
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-SUP · Pemasok dan pesanan beli** (P0)
  - Branch `feat/sup-pemasok` → `main` · API-SUP, UI-SUP
  - Prasyarat · API-CAT, API-PRC, INI-08, INI-09
  - **API-SUP** · Kelola pemasok dan revisi PO dengan persetujuan atas versi biaya aktif. Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup.
  - Kriteria · Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.
  - Uji · PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan. Revisi jumlah mengikuti persetujuan baru. Tutup sisa dengan alasan yang terlihat pada riwayat.
  - **UI-SUP** · Pembelian menjalankan alur Buat PO → Minta persetujuan → Kirim → Pantau sisa. Pesanan beli yang disetujui mengikat harga versi tersebut. Stok bertambah setelah penerimaan. Catat referensi pembayaran pemasok terpisah.
  - Kriteria · Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.
  - Uji · Ubah biaya setelah persetujuan. Minta revisi tanpa menggerakkan kas ataupun stok.
  - Uji acuan · UAT-05
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-RCV · Penerimaan dan klaim** (P0)
  - Branch `feat/rcv-penerimaan` → `main` · API-RCV, UI-RCV
  - Prasyarat · API-SUP, API-STK, INI-08, INI-09
  - **API-RCV** · Posting penerimaan parsial dan karantina terhadap sisa PO dengan referensi kiriman unik. Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba.
  - Kriteria · Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.
  - Uji · OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit. Blokir penerimaan berlebih tanpa otorisasi. Koreksi melalui pembalikan terkait.
  - **UI-RCV** · Petugas stok menjalankan alur Cocokkan → Periksa → Terima sebagian → Buat klaim. Terima per baris. Alokasikan biaya perolehan sesuai dasar terdokumentasi. Barang rusak masuk karantina, menunggu penggantian atau kredit pemasok.
  - Kriteria · Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.
  - Uji · Ulangi bukti kiriman. Dari 36 unit rusak dua, tampilkan 34 layak dan dua dalam klaim.
  - Uji acuan · UAT-06, UAT-07, UAT-08
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-TRF · Transfer antarlokasi** (P0)
  - Branch `feat/trf-transfer` → `main` · API-TRF, UI-TRF
  - Prasyarat · API-RCV, API-STK, API-OUT, INI-08, INI-09
  - **API-TRF** · Pisahkan pengiriman, saldo transit dan penerimaan berdasarkan baris dengan biaya asal. Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka.
  - Kriteria · Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.
  - Uji · TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama. Selisih tetap di transit sampai diterima susulan, diretur atau dihapus dengan persetujuan. Kiriman tidak bisa dihapus.
  - **UI-TRF** · Petugas stok menjalankan alur Ajukan → Setujui → Kirim → Terima → Selesaikan. Saat kirim, kurangi asal dan tambah transit. Saat terima, kurangi transit hanya untuk jumlah yang diterima. Pertahankan biaya asal.
  - Kriteria · Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.
  - Uji · Terima 11 dari 12 lalu ulangi pemindaian. Beri petugas cara membuka bukti sengketa untuk satu unit.
  - Uji acuan · UAT-48
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-LOT · Lot, masa simpan dan nomor seri** (P1)
  - Branch `feat/lot-lot-seri` → `main` · API-LOT, UI-LOT
  - Prasyarat · API-RCV, API-STK, INI-08, INI-09
  - **API-LOT** · Tautkan lot, masa simpan dan serial dengan pencatatan keluar serta penahanan produk. Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline.
  - Kriteria · Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.
  - Uji · LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka. Blokir serial ganda, barang kedaluwarsa atau lot ditarik. Pisahkan penjualan yang perlu ditindaklanjuti.
  - **UI-LOT** · Petugas stok menjalankan alur Terima → Identifikasi → Alokasikan → Telusuri. Untuk stok berlot pilih tanggal kedaluwarsa terdekat yang masih layak. Setiap unit berserial memiliki identitas dan riwayat lokasi sendiri.
  - Kriteria · Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.
  - Uji · Tahan lot saat order aktif. Uji serial yang sama pada dua penjualan dan telusuri bukti asal.
  - Uji acuan · UAT-07, UAT-10
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-02 · Rekonsiliasi jurnal multi-outlet** (Wajib)
  - Branch `test/int-02-jurnal` → `main` · INT-02
  - Prasyarat · UI-CAT, UI-PRC, UI-SUP, UI-RCV, UI-STK, UI-TRF, INI-09
  - **INT-02** · Hubungkan pembelian, penerimaan, biaya rata-rata, karantina, koreksi dan transit. Pisahkan kasus independen.
  - Kriteria · Saldo dan nilai kartu stok sama dengan penjumlahan jurnal. HPP awal Rp2.300 per unit dan selisih transit tercatat.
  - Uji · Ulang posting penerimaan dan transfer. Coba opname saat saldo berubah dan uji penghabisan nilai pada unit terakhir.
  - Uji acuan · UAT-06, UAT-07, UAT-08, UAT-34, UAT-48
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M05 · Kasir dan penjualan tunai

Selesaikan satu transaksi dari pembukaan shift hingga struk fisik.

**Kriteria selesai** · Klik ganda menghasilkan satu penjualan. Setelah bayar, kas Rp242.000, HPP Rp32.200 dan stok 46. Satu kasir memenangkan unit terakhir.

- [ ] **FR-SHF · Buka shift dan laci** (P0)
  - Branch `feat/shf-shift` → `main` · API-SHF, UI-SHF
  - Prasyarat · API-DEV, API-AUD, INI-08, INI-09
  - **API-SHF** · Kunci pembukaan shift aktif per laci dan pisahkan modal dari pendapatan. Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan.
  - Kriteria · Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.
  - Uji · SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil. Jika laci dipakai, tampilkan pemegang shift. Pengambilalihan memerlukan serah terima tercatat.
  - **UI-SHF** · Kasir menjalankan alur Masuk → Hitung modal → Periksa sinkron → Buka shift. Wajib online saat buka. Modal masuk ke saldo laci tanpa menambah pendapatan. Tetapkan kasir penanggung jawab dan waktu server.
  - Kriteria · Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.
  - Uji · Buka laci sama dari dua sesi. Arahkan pengguna kedua ke proses serah terima.
  - Uji acuan · UAT-09, UAT-35
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-SAL · Keranjang dan pemindaian** (P0)
  - Branch `feat/sal-keranjang` → `main` · API-SAL, UI-SAL
  - Prasyarat · API-SHF, API-PRC, API-STK, API-TAX, INT-02, INI-08, INI-09, UI-SHF, UI-CAT
  - **API-SAL** · Bangun keranjang dinamis dan pemeriksaan versi saat melanjutkan draf. Validasi unit, katalog dan scope. Simpan salinan harga serta faktor. Tahan ritel tanpa reservasi. Resume lewat versi terbaru dan beri selisih. Bekukan isi saat ada upaya aktif.
  - Kriteria · Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.
  - Uji · ORDER_LOCKED ketika pembayaran berlangsung. STOCK_CONFLICT bila jumlah bebas berubah sebelum finalisasi. Barang asing membuka pencarian manual. Jika stok habis, minta perubahan baris dan hitung ulang.
  - **UI-SAL** · Kasir menjalankan alur Pindai → Ubah jumlah → Tahan atau lanjut → Hitung ulang. Fokus kembali ke kolom pindai setelah tambah. Menahan keranjang ritel tidak mereservasi stok. Periksa versi, harga dan stok saat melanjutkan.
  - Kriteria · Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.
  - Uji · Pindai dua kali dengan sengaja lalu tahan order. Ketika stok habis, tampilkan koreksi sebelum pembayaran.
  - Uji acuan · UAT-10, UAT-12, UAT-44, UAT-49
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-DSC · Diskon, voucher dan paket** (P0)
  - Branch `feat/dsc-diskon` → `main` · API-DSC, UI-DSC
  - Prasyarat · API-SAL, API-AUD, INI-08, INI-09, UI-SAL
  - **API-DSC** · Kaitkan persetujuan penelaah dengan revisi dan distribusikan sisa rupiah secara deterministik. Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval.
  - Kriteria · Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.
  - Uji · APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline. Jika kuota habis, tampilkan selisih dan minta konfirmasi. Perubahan isi membatalkan persetujuan lama.
  - **UI-DSC** · Kepala toko menjalankan alur Pilih promo → Simulasikan → Setujui → Alokasikan. Urutkan promo menurut prioritas, lalu ID. Promo eksklusif menghentikan penggabungan. Paket mengurangi komponen. Diskon manual terikat versi.
  - Kriteria · Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.
  - Uji · Ubah jumlah setelah persetujuan. Tampilkan permintaan baru dan cek jumlah tiga alokasi sama dengan diskon.
  - Uji acuan · UAT-11, UAT-17
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-CSH · Pembayaran tunai dan bukti jual** (P0)
  - Branch `feat/csh-tunai` → `main` · API-CSH, UI-CSH
  - Prasyarat · API-DSC, API-SAL, API-STK, INI-08, INI-09, UI-SAL
  - **API-CSH** · Finalisasi order, kas bersih, stok, alokasi, audit dan outbox dalam satu transaksi. Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit.
  - Kriteria · Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.
  - Uji · TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru. Uang kurang tidak melunasi. Printer mati menghasilkan opsi cetak ulang dengan nomor sama dan tanda salinan.
  - **UI-CSH** · Kasir menjalankan alur Hitung kembali → Konfirmasi → Simpan → Cetak. Simpan sale, payment, stock move, cash move, audit dan antrean terkait secara atomik pada penyimpan otoritatif. Cetak setelah berhasil.
  - Kriteria · Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.
  - Uji · Putuskan koneksi sesudah commit. Buka operasi lama, pulihkan struk dan cetak ulang tanpa perintah laci kedua.
  - Uji acuan · UAT-13, UAT-14, UAT-15, UAT-16
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-MOV · Kas masuk dan keluar** (P0)
  - Branch `feat/mov-mutasi-kas` → `main` · API-MOV, UI-MOV
  - Prasyarat · API-SHF, API-AUD, INI-08, INI-09
  - **API-MOV** · Catat setoran dan koreksi laci melalui dokumen beralasan dan persetujuan. Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli.
  - Kriteria · Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.
  - Uji · DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih. Di atas ambang wajib persetujuan sebelum uang berpindah. Koreksi memakai gerakan lawan.
  - **UI-MOV** · Kasir menjalankan alur Ajukan → Periksa batas → Catat → Konfirmasi fisik. Setoran brankas, biaya kecil dan tambahan uang pecahan punya kategori terpisah. Nominal positif, arah ditentukan jenis gerakan.
  - Kriteria · Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.
  - Uji · Kirim setoran dua kali dengan ID sama dan lihat perubahan kas sekali. Omzet harus tetap.
  - Uji acuan · UAT-35
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-03 · Uji penjualan tunai lewat UI lokal** (Wajib)
  - Branch `test/int-03-tunai` → `main` · INT-03
  - Prasyarat · INT-01, INT-02, UI-TAX, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV
  - Bukti dalam rencana ini terbatas pada uji lokal. Simpan hasil sesuai lingkungannya.
  - **INT-03** · Gunakan akun staf uji dan alur persetujuan aplikasi di lingkungan lokal, kas awal Rp200.000 dan hasil penerimaan. Uji dua koneksi berbeda.
  - Kriteria · Tagihan Rp42.000, kembali Rp8.000, kas Rp242.000, HPP Rp32.200 dan stok 46. Tepat satu efek per order.
  - Uji · Dua klik, dua UUID, timeout setelah commit dan kompetisi A1/A2 untuk unit bebas terakhir. Bandingkan audit, kas, struk dan jurnal.
  - Uji acuan · UAT-09, UAT-10, UAT-11, UAT-13, UAT-14, UAT-15, UAT-49
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-04 · Sertifikasi printer, scanner dan dua laci** (Wajib)
  - Branch `test/int-04-perangkat` → `main` · INT-04
  - Prasyarat · INT-03, INI-02
  - **INT-04** · Pasangkan alat nyata per profil. Uji driver 58/80 mm yang ditawarkan, scanner HID, pemotong dan laci terpisah.
  - Kriteria · Cetak sesudah commit. Salinan, QRIS dan pembatalan tidak membuka laci. Target p95 pindai ≤300 ms dan 0 hilang untuk 100 input dari 10.000 SKU.
  - Uji · Cabut printer, habiskan kertas, cetak ulang nama panjang dan ganti laci. Ulangi saat offline bersama INT-08.
  - Uji acuan · UAT-16, UAT-18, UAT-44
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M06 · Pembayaran dan koreksi

Hubungkan QRIS, retur, pencairan, pembayaran sebagian dan loyalitas.

**Kriteria selesai** · Dana terverifikasi hanya teralokasi sekali. Selisih bank muncul sebagai kasus. Retur lintas shift mempertahankan histori.

- [ ] **FR-QRP · Pembayaran QRIS dinamis** (P0)
  - Branch `feat/qrp-qris` → `main` · API-QRP, UI-QRP
  - Prasyarat · API-CSH, INI-07, INT-03, INI-08, INI-09, UI-CSH
  - **API-QRP** · Simpan niat dan reservasi sebelum memanggil gateway. Proses inbox terverifikasi dan pemulihan status. Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans.
  - Kriteria · Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.
  - Uji · PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau. Saat respons hilang, cek status dengan ID lama. Batasi pembayaran lain. Dana sukses kedua masuk kasus kelebihan bayar.
  - **UI-QRP** · Kasir menjalankan alur Reservasi → Buat QR → Verifikasi server → Alokasikan. Satu upaya aktif per bagian tagihan. Verifikasi sumber, merchant, nominal, mata uang dan status penyedia. Serahkan barang setelah konfirmasi sesuai alur usaha.
  - Kriteria · Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.
  - Uji · Putuskan respons lalu putar ulang sukses dan pending terbalik. Kasir harus bisa memeriksa referensi awal tanpa QR baru.
  - Uji acuan · UAT-19, UAT-20, UAT-21, UAT-22, UAT-23, UAT-24, UAT-25, UAT-26
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-RET · Retur, penukaran dan refund** (P0)
  - Branch `feat/ret-retur` → `main` · API-RET, UI-RET
  - Prasyarat · API-CSH, API-QRP, API-STK, INI-08, INI-09
  - **API-RET** · Pisahkan persetujuan nilai, disposisi barang dan pengembalian dana ke kanal asal. Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar.
  - Kriteria · Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.
  - Uji · RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang. Barang rusak masuk karantina. Timeout refund mempertahankan ID lama. Kanal tanpa dukungan wajib bukti manual dan persetujuan.
  - **UI-RET** · Kepala toko menjalankan alur Ajukan → Periksa fisik → Otorisasi → Kembalikan dana. Hitung sisa dari unit dan nilai neto asli dikurangi retur selesai serta tertunda. Tautkan penukaran ke penjualan pengganti. Pisahkan status fisik dan dana.
  - Kriteria · Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.
  - Uji · Ajukan dua retur untuk unit terakhir. Tampilkan satu izin saja dan tahan refund ambigu pada referensi semula.
  - Uji acuan · UAT-29, UAT-30, UAT-31, UAT-32, UAT-33
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-REC · Rekonsiliasi pencairan** (P0)
  - Branch `feat/rec-pencairan` → `main` · API-REC, UI-REC
  - Prasyarat · API-QRP, API-RET, INI-08, INI-09
  - **API-REC** · Cocokkan pembayaran, refund, biaya, payout dan mutasi bank per batch. Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut.
  - Kriteria · Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.
  - Uji · PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan. Referensi asing, duplikat atau selisih nominal masuk daftar pengecualian. Koreksi perlu alasan.
  - **UI-REC** · Keuangan menjalankan alur Impor → Cocokkan referensi → Bandingkan neto → Sahkan. Cocokkan baris ke pembayaran lalu batch ke bank. Pisahkan biaya, koreksi, refund dan keterlambatan. Simpan versi berkas dan pencocok.
  - Kriteria · Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.
  - Uji · Impor ulang batch yang berselisih Rp1.000. Tampilkan satu kasus yang bisa ditelusuri sampai penerimaan.
  - Uji acuan · UAT-27, UAT-28, UAT-36
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-PAY · Pembayaran campuran dan EDC** (P1)
  - Branch `feat/pay-pembayaran-campuran` → `main` · API-PAY, UI-PAY
  - Prasyarat · API-QRP, API-CSH, INI-08, INI-09
  - **API-PAY** · Perluas payOrder untuk tender campuran, bukti EDC dan sisa tagihan. Hitung saldo per bagian di bawah lock. Kunci referensi EDC per merchant dan terminal sesuai bukti. Pertahankan pembayaran sah jika kanal kedua gagal. Rekap semua bagian pada order.
  - Kriteria · Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.
  - Uji · PART_ALREADY_PAID atau EDC_REF_USED. Periksa penyesuaian kredit bila nilai melebihi saldo. Jika bagian kedua gagal, pertahankan bagian pertama, lanjutkan sisa atau kembalikan dana lewat prosedur resmi.
  - **UI-PAY** · Kasir menjalankan alur Tentukan bagian → Terima → Cek saldo → Selesaikan. Catat referensi EDC dan bukti persetujuan tanpa data kartu rahasia. Pisahkan alokasi per kanal. Blokir selisih di atas saldo kecuali kembalian tunai.
  - Kriteria · Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.
  - Uji · Setelah tunai Rp40.000, gagalkan QR Rp60.000. Tampilkan hanya saldo terutang dan tahan pengulangan tunai.
  - Uji acuan · UAT-14, UAT-23, UAT-26
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-CRM · Pelanggan dan program loyalitas** (P1)
  - Branch `feat/crm-loyalitas` → `main` · API-CRM, UI-CRM
  - Prasyarat · API-IAM, API-RET, INI-08, INI-09
  - **API-CRM** · Pisahkan izin kontak, profil dan jurnal poin dengan pembatalan yang merujuk transaksi asal. Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil.
  - Kriteria · Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.
  - Uji · POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre. Jika dua terminal menukar saldo sama, kunci saldo dan minta konfirmasi nilai terbaru pada terminal kedua.
  - **UI-CRM** · Kasir menjalankan alur Cari anggota → Terapkan manfaat → Catat poin → Tinjau saldo. Belanja tamu tetap tersedia. Jurnal poin memiliki sumber, masa berlaku dan pembalikan saat retur. Penukaran hanya online.
  - Kriteria · Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.
  - Uji · Tukar 80 poin dari saldo 100 secara serentak. Tunjukkan saldo 20 dan izin yang telah dicabut.
  - Ditunda di RC2 · createMember, changeConsent
  - Uji acuan · UAT-01, UAT-31
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-05 · Hubungkan sandbox Midtrans ke pembukuan** (Wajib)
  - Branch `test/int-05-midtrans` → `main` · INT-05
  - Prasyarat · UI-QRP, INT-03, INI-10A
  - **INT-05** · Gunakan akun sandbox merchant terpisah. Hubungkan charge, webhook terverifikasi, status server dan worker pemulihan pada database sama.
  - Kriteria · Satu settlement sah menyelesaikan order. Referensi kedua yang sah tercatat sebagai dana belum dialokasikan dengan kasus selisih.
  - Uji · Uji merchant atau nominal salah, pending terlambat, kedaluwarsa sah, timeout dan dua pembayaran berbeda. Cocokkan dashboard dengan jurnal.
  - Uji acuan · UAT-19, UAT-20, UAT-21, UAT-22, UAT-23, UAT-24, UAT-25, UAT-26
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-06 · Uji refund dan pencairan** (Wajib)
  - Branch `test/int-06-refund` → `main` · INT-06
  - Prasyarat · INT-05, UI-RET, UI-REC
  - **INT-06** · Gunakan skenario tunai dan digital terpisah. Rekonsiliasi sumber, status refund, nilai bersih dan bank tanpa menimpa shift final.
  - Kriteria · Retur satu eceran layak menghasilkan stok 47, kas Rp239.000 dan HPP Rp29.900. Kasus rusak masuk karantina. Impor ulang tidak menggandakan biaya.
  - Uji · Putuskan respons refund lalu ulangi pemeriksaan referensi. Uji perubahan hari dan selisih Rp1.000 pada payout contoh.
  - Uji acuan · UAT-27, UAT-28, UAT-29, UAT-30, UAT-31, UAT-32, UAT-33
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M07 · Offline dan tutup hari

Pertahankan bukti di terminal, selesaikan konflik dan kunci laporan.

**Kriteria selesai** · Dua kali putus tidak menggandakan 20 struk. Nomor hilang menahan penutupan. Kas fisik Rp1.365.000 memicu selisih minus Rp5.000.

- [ ] **FR-OFF · Penjualan offline terbatas** (P0)
  - Branch `feat/off-offline` → `main` · API-OFF, INT-07, UI-OFF
  - Prasyarat · API-DEV, API-CSH, API-STK, API-BIL, INT-03, UI-CSH, UI-DEV, INI-08, INI-09
  - Kerjakan API-OFF → INT-07 → UI-OFF di branch yang sama. Tes migrasi penyimpanan mendahului penyelesaian UI.
  - **API-OFF** · Simpan grant, sequence, bukti, mutasi dan antrean lokal atomik. Terapkan ACK berurutan per epoch. Proses urut, satu transaksi per operasi. Cek identitas, versi, kuota dan saldo jatah. ACK untuk urutan berkesinambungan saja. Kirim hasil dan referensi bukti per ID.
  - Kriteria · Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.
  - Uji · SEQ_GAP menghentikan operasi berikut. OP_CONFLICT mengarantina identitas ganda dengan isi berbeda. Jika penyimpanan penuh atau batas terlampaui, hentikan transaksi digital. Catat nota darurat unik untuk rekonsiliasi.
  - **INT-07** · Versikan Dexie dan Serwist, tahan aktivasi saat bayar, gunakan satu penulis dan isolasi basis lokal per konteks.
  - Kriteria · Tulis atomik bukti, kas, stok, urutan, jatah dan antrean. Migrasi gagal tetap bisa dibaca. Tidak ada respons privat di cache umum.
  - Uji · Paksa kuota penuh pada mutasi akhir, mundurkan jam, buka dua tab, matikan proses dan coba muat versi sebelumnya.
  - **UI-OFF** · Kasir menjalankan alur Periksa izin → Simpan lokal → Cetak → Kirim ulang. Offline hanya untuk tunai dan SKU berjatah. Satu transaksi IndexedDB mencakup baris, kas, stok, ID operasi dan antrean. Tampilkan status lokal.
  - Kriteria · Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.
  - Uji · Putus dua kali, buat celah urutan dan buka ulang. Blokir QR serta refund saat offline dan tahan bukti konflik.
  - Uji acuan · UAT-37, UAT-38, UAT-39, UAT-40, UAT-41, UAT-42, UAT-43, UAT-50, UAT-51, UAT-57, UAT-58
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-CLS · Tutup shift dan tanggal usaha** (P0)
  - Branch `feat/cls-tutup-hari` → `main` · API-CLS, UI-CLS
  - Prasyarat · API-MOV, API-OFF, API-RET, API-REC, INT-06, INI-08, INI-09, UI-OFF, UI-MOV
  - **API-CLS** · Bekukan transaksi, simpan hitung buta, selesaikan penghalang dan kunci rekap per tanggal usaha. Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register.
  - Kriteria · Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.
  - Uji · SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal. Selisih wajib diberi alasan, bukti dan tindak lanjut. Offline hanya menyimpan hitung sementara. Kasus pembayaran ambigu perlu resolusi atau eskalasi yang disahkan.
  - **UI-CLS** · Kepala toko menjalankan alur Hitung buta → Bandingkan → Tinjau → Kunci. Satu laporan final per shift. Tutup hari setelah seluruh register selesai sinkron. Pencairan bank boleh terbuka dengan penanggung jawab.
  - Kriteria · Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.
  - Uji · Tutup shift dengan satu struk tertahan. Simpan hitungan, tampilkan penghalang, lalu selesaikan setelah sinkron.
  - Uji acuan · UAT-35, UAT-36, UAT-42, UAT-53
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-REP · Dasbor dan laporan operasional** (P0)
  - Branch `feat/rep-laporan` → `main` · API-REP, UI-REP
  - Prasyarat · API-CLS, API-AUD, API-OPS, INI-08, INI-09
  - **API-REP** · Bangun proyeksi berpenanda waktu, ekspor privat dan verifikasi ulang hak saat unduh. Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data.
  - Kriteria · Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.
  - Uji · EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah. Jangan tampilkan margin definitif pada HPP kosong. Tandai register tertinggal dan nol transaksi secara berbeda.
  - **UI-REP** · Pemilik menjalankan alur Pilih filter → Lihat tren → Telusuri dokumen → Ekspor. Tampilkan omzet, neto, HPP, margin, jumlah struk, retur, selisih, stok dan kesegaran data. Arsipkan parameter ekspor serta waktu pembuatan.
  - Kriteria · Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.
  - Uji · Cabut hak di tengah ekspor. Tolak unduhan dan tandai ringkasan sementara jika ada register tertinggal.
  - Uji acuan · UAT-01, UAT-18, UAT-36, UAT-43, UAT-56
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-08 · Buktikan pemulihan lintas perangkat** (Wajib)
  - Branch `test/int-08-pemulihan` → `main` · INT-08
  - Prasyarat · INT-07, INT-04, UI-OFF
  - **INT-08** · Uji dua terminal, urutan terbalik, gap, perangkat hilang, perubahan harga, nota darurat dan restart OS.
  - Kriteria · 20 struk tetap identik setelah dua gangguan. Jatah empat dan tiga tidak saling terpakai. Pada 10 Mbps, 100 struk per terminal selesai ≤120 detik.
  - Uji · Kirim 17 dan 19 tanpa 18. Tahan ACK lalu isi celah. Impor nota dua kali dan kaitkan operasi perangkat lama tanpa penjualan kedua.
  - Uji acuan · UAT-37, UAT-38, UAT-39, UAT-40, UAT-41, UAT-42, UAT-44, UAT-50, UAT-51, UAT-57
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-09 · Kunci satu hari usaha dua outlet** (Wajib)
  - Branch `test/int-09-tutup-hari` → `main` · INT-09
  - Prasyarat · INT-06, INT-08, UI-CLS, UI-REP
  - **INT-09** · Uji hitung buta, saldo dua laci, laporan tertunda, blokir shift dan akses ketika paket dibatasi.
  - Kriteria · Kas harapan Rp1.370.000, fisik Rp1.365.000 dan neto Rp1.670.000 sesuai kasus terpisah. QRIS tidak masuk laci.
  - Uji · Tinggalkan satu antrean dan satu payout belum cair. Hanya antrean menghalangi finalisasi kas. Cabut hak ekspor saat job berjalan.
  - Uji acuan · UAT-35, UAT-36, UAT-42, UAT-53, UAT-56
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M08 · Makanan dan minuman

Jalankan pesanan dari resep ke dapur, meja dan penyerahan.

**Kriteria selesai** · Uji satu siklus ramai. Tiket tidak menggandakan bahan, pembatalan tercatat dan meja bebas setelah semua bagian lunas.

- [ ] **FR-MNU · Menu, resep dan pilihan** (P0)
  - Branch `feat/mnu-menu` → `main` · API-MNU, UI-MNU
  - Prasyarat · API-CAT, API-STK, API-PRC, INT-09, INI-08, INI-09
  - **API-MNU** · Versikan resep per ukuran, pengubah, biaya dan hasil jadi agar bahan yang dipakai dapat diaudit. Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim.
  - Kriteria · Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.
  - Uji · RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap. Tolak pilihan kurang dari minimum, stok bahan kurang atau resep melingkar.
  - **UI-MNU** · Manajer F&B menjalankan alur Susun menu → Pilih versi resep → Uji biaya → Terbitkan. Tambahan menu mengubah harga dan kebutuhan bahan. Pisahkan resep produksi awal dari perakitan saat pesan. Simpan versi tiket.
  - Kriteria · Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.
  - Uji · Dua gelas susu dengan satu tambahan shot. Tunjukkan jumlah dasar 400 ml dan hanya satu tambahan.
  - Ditunda di RC2 · createRecipe
  - Uji acuan · UAT-45
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-KIT · Tiket dapur, bar dan antrean** (P0)
  - Branch `feat/kit-dapur` → `main` · API-KIT, UI-KIT
  - Prasyarat · API-MNU, API-SAL, INI-08, INI-09
  - **API-KIT** · Kirim selisih baris tiket per stasiun dan konsumsi bahan satu kali saat produksi dimulai. Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua.
  - Kriteria · Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.
  - Uji · STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru. Tiket tanpa konfirmasi memicu peringatan. Kirim ulang sebagai salinan. Pembatalan setelah mulai memerlukan catatan waste.
  - **UI-KIT** · Petugas dapur menjalankan alur Kirim → Terima → Mulai → Siap → Serahkan. Kirim selisih item ke stasiun tujuan melalui layar atau printer. Potong bahan saat produksi dimulai. Gunakan ID baris dan revisi untuk deduplikasi.
  - Kriteria · Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.
  - Uji · Sambungkan ulang layar dapur. Tambahkan satu menu, cetak ulang lalu batalkan sesudah mulai dan periksa limbah.
  - Ditunda di RC2 · createTicket, readyTicket
  - Uji acuan · UAT-45, UAT-46, UAT-55
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-TBL · Meja, reservasi dan open bill** (P0)
  - Branch `feat/tbl-meja` → `main` · API-TBL, UI-TBL
  - Prasyarat · API-KIT, API-CSH, INI-08, INI-09
  - **API-TBL** · Kelola perpindahan meja, reservasi dan pemisahan tagihan tanpa mengulang produksi. Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai.
  - Kriteria · Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.
  - Uji · BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok. Pesanan sedang dibayar tidak dapat digabung. Konflik versi memuat ulang posisi meja tanpa menghapus tiket.
  - **UI-TBL** · Pramusaji menjalankan alur Reservasi → Dudukkan → Buka bill → Pindah → Tutup. Cegah benturan kapasitas. Pemindahan memeriksa versi kedua meja. Pemisahan tagihan mengalokasikan unit, pajak dan diskon tepat sekali.
  - Kriteria · Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.
  - Uji · Pindahkan meja, bagi Rp101.001, lunasi satu bagian dan pastikan meja masih terpakai sampai seluruh bagian selesai.
  - Ditunda di RC2 · openTable, moveTable
  - Uji acuan · UAT-46, UAT-55
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-FUL · Kanal dan pemenuhan pesanan** (P1)
  - Branch `feat/ful-pemenuhan` → `main` · API-FUL, UI-FUL
  - Prasyarat · API-KIT, API-QRP, INI-08, INI-09
  - **API-FUL** · Ikat pemenuhan pada kanal, syarat bayar dan bukti serah yang unik. Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan.
  - Kriteria · Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.
  - Uji · COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan. Penolakan kurir mengembalikan status ke siap diambil. Pembatalan setelah produksi perlu alasan dan penyelesaian dana.
  - **UI-FUL** · Pramusaji menjalankan alur Pilih kanal → Tetapkan tenggat → Siapkan → Serah terima. Kedai prabayar menunggu lunas sebelum produksi. Layanan meja dapat menagih setelah saji. Simpan bukti penyerahan dan identitas kurir secukupnya.
  - Kriteria · Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.
  - Uji · Pertahankan QR prabayar pada pending. Tiket belum boleh keluar. Ulangi serah setelah lunas.
  - Ditunda di RC2 · createFulfillment, updateFulfillment
  - Uji acuan · UAT-45, UAT-55
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-PRD · Produksi batch dan limbah** (P1)
  - Branch `feat/prd-batch` → `main` · API-PRD, UI-PRD
  - Prasyarat · API-MNU, API-STK, INI-08, INI-09
  - **API-PRD** · Pisahkan pengeluaran bahan untuk batch dari penjualan barang hasil produksi. Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu.
  - Kriteria · Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.
  - Uji · ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol. Hasil nol menahan alokasi biaya. Hasil di luar toleransi wajib disahkan oleh manajer.
  - **UI-PRD** · Petugas produksi menjalankan alur Cadangkan → Pakai bahan → Catat hasil → Tutup batch. Kurangi bahan dan tambah hasil jadi per lot. Penjualan hasil jadi hanya mengurangi hasil. Bedakan susut wajar dan limbah dengan alasan.
  - Kriteria · Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.
  - Uji · Masukkan hasil 9 layak dan 1 rusak. Jual dua lalu periksa sisa tujuh. Tolak pembagian biaya jika hasil nol.
  - Ditunda di RC2 · startProduction
  - Uji acuan · UAT-45
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-10 · Validasi satu siklus restoran** (Wajib)
  - Branch `test/int-10-restoran` → `main` · INT-10
  - Prasyarat · UI-MNU, UI-KIT, UI-TBL, INT-09
  - **INT-10** · Jalankan pesanan dari meja sampai pembayaran. Uji pindah meja, tambahan hidangan, cetak ulang dan pembatalan.
  - Kriteria · Dua minuman memakai 400 ml sekali. Tiket hanya membawa tambahan dan alasan limbah dapat ditelusuri.
  - Uji · Simulasikan koneksi KDS terputus, bayar bagian terakhir dan periksa meja bebas. Ulangi modul P1 bila aktif.
  - Uji acuan · UAT-45, UAT-46, UAT-55
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M09 · Jasa dan pesanan khusus

Kelola jadwal, pekerjaan lintas shift, uang muka, garansi dan komisi.

**Kriteria selesai** · Satu slot hanya terpesan sekali. DP Rp30.000 dari tagihan Rp80.000 menyisakan Rp50.000 dan paket berkurang sekali.

- [ ] **FR-BKG · Jadwal, reservasi dan antrean** (P0)
  - Branch `feat/bkg-reservasi` → `main` · API-BKG, UI-BKG
  - Prasyarat · API-OUT, API-CAT, INT-09, INI-08, INI-09
  - **API-BKG** · Tahan jadwal petugas dan fasilitas sesuai interval dan masa berlaku. Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi.
  - Kriteria · Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.
  - Uji · SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis. Slot berlomba diberikan kepada satu pemesan. Kedaluwarsa penahanan melepaskan slot, tanpa otomatis menyita uang muka.
  - **UI-BKG** · Resepsionis menjalankan alur Cari slot → Tahan → Konfirmasi → Check-in → Panggil. Cek benturan untuk petugas dan fasilitas termasuk jeda. Walk-in masuk antrean. Tampilkan jadwal lokal dan batas no-show.
  - Kriteria · Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.
  - Uji · Dua perangkat memilih kursi dan jam sama. Tampilkan alternatif kepada satu pengguna tanpa mengubah urutan antrean.
  - Ditunda di RC2 · confirmBooking
  - Uji acuan · UAT-54
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-JOB · Penerimaan dan perintah kerja** (P0)
  - Branch `feat/job-pekerjaan` → `main` · API-JOB, UI-JOB
  - Prasyarat · API-BKG, API-SAL, INI-08, INI-09
  - **API-JOB** · Simpan bukti terima, revisi pekerjaan, pemeriksaan dan pemakaian tanda pengambilan. Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui.
  - Kriteria · Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.
  - Uji · QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain. Gagal pemeriksaan mengembalikan tugas ke petugas. Saldo belum lunas menahan penyerahan kecuali kebijakan kredit aktif.
  - **UI-JOB** · Petugas jasa menjalankan alur Terima → Tugaskan → Kerjakan → Periksa → Serahkan. Simpan riwayat pergantian staf, catatan kondisi sebelum dan sesudah serta persetujuan perubahan biaya. Validasi bukti pengambilan.
  - Kriteria · Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.
  - Uji · Serahkan pekerjaan lintas shift. Pindai kembali bukti yang sama dan pastikan pengambilan kedua ditolak.
  - Ditunda di RC2 · createJob, updateJob
  - Uji acuan · UAT-47, UAT-54
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-DEP · Uang muka dan paket layanan** (P0)
  - Branch `feat/dep-uang-muka` → `main` · API-DEP, UI-DEP
  - Prasyarat · API-JOB, API-CSH, API-RET, INI-08, INI-09
  - **API-DEP** · Pisahkan penerimaan DP, pemakaian saldo dan konsumsi sesi dengan batas per sumber. Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai.
  - Kriteria · Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.
  - Uji · DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda. DP melebihi tagihan ditolak. Sisa DP setelah revisi perlu penyelesaian yang diotorisasi.
  - **UI-DEP** · Kasir menjalankan alur Terima DP → Tautkan → Catat penggunaan → Lunasi. Pisahkan kas yang masuk dari penghasilan layanan selesai. Pemakaian paket berdasarkan sesi terlaksana. Pembatalan mengikuti syarat yang diterima saat pesan.
  - Kriteria · Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.
  - Uji · Gunakan DP Rp30.000 satu kali dan ulangi penyelesaian sesi. Tagihan tersisa Rp50.000 dan empat sesi.
  - Ditunda di RC2 · redeemSession
  - Uji acuan · UAT-47
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-COM · Komisi dan kinerja staf** (P1)
  - Branch `feat/com-komisi` → `main` · API-COM, UI-COM
  - Prasyarat · API-JOB, API-DEP, INI-08, INI-09
  - **API-COM** · Hitung komisi dari kontribusi neto terverifikasi dan buat pembalikan saat pembatalan. Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut.
  - Kriteria · Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.
  - Uji · WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah. Aturan tidak lengkap menahan komisi, tanpa menahan pembayaran pelanggan.
  - **UI-COM** · Kepala toko menjalankan alur Tetapkan kebijakan → Selesaikan jasa → Hitung → Setujui. Tarif versi saat layanan berlaku pada basis yang ditentukan. Alokasi petugas harus 100%. Retur setelah tutup menghasilkan koreksi berikutnya.
  - Kriteria · Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.
  - Uji · Alihkan petugas, bagi kontribusi 60 dan 40 persen lalu batalkan. Cegah pembayaran ganda.
  - Ditunda di RC2 · createRun
  - Uji acuan · UAT-47, UAT-54
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **FR-RTL · Label, garansi dan pesanan khusus** (P1)
  - Branch `feat/rtl-label-garansi` → `main` · API-RTL, UI-RTL
  - Prasyarat · API-LOT, API-DEP, API-RET, INI-08, INI-09
  - **API-RTL** · Tautkan serial, garansi, label, tukar tambah dan pembatalan pesanan dengan uang muka. Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian.
  - Kriteria · Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.
  - Uji · SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP. Unit belum ada memblokir serah. Serial klaim yang berbeda memerlukan pemeriksaan.
  - **UI-RTL** · Staf ritel menjalankan alur Cetak label → Catat pesanan → Serahkan → Aktifkan garansi. Garansi terkait unit dan tanggal serah. Pesanan khusus dapat menerima DP dengan tanggal janji dan saldo tersisa. Trade-in dicatat sebagai penerimaan terpisah dengan penilaian berizin.
  - Kriteria · Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.
  - Uji · Batalkan pesanan ber-DP, periksa keputusan dana dan pelepasan reservasi. Cari garansi berdasarkan serial.
  - Ditunda di RC2 · createPreorder
  - Uji acuan · UAT-16, UAT-18, UAT-47
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-11 · Validasi pekerjaan lintas shift** (Wajib)
  - Branch `test/int-11-jasa` → `main` · INT-11
  - Prasyarat · UI-BKG, UI-JOB, UI-DEP, INT-09
  - **INT-11** · Hubungkan kalender, pemeriksaan, uang muka, saldo dan serah terima memakai dua pengguna.
  - Kriteria · Dua permintaan bersamaan untuk satu slot hanya menghasilkan satu konfirmasi. Sisa tagihan Rp50.000 dari harga Rp80.000.
  - Uji · Pindah staf lalu ulangi pemakaian paket dan tanda terima. Periksa pembalikan komisi jika fitur aktif.
  - Uji acuan · UAT-47, UAT-54
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.

- [ ] **INT-12 · Tuntaskan fitur P1 lintas profil** (P1)
  - Branch `test/int-12-regresi-p1` → `main` · INT-12
  - Prasyarat · UI-LOT, UI-PAY, UI-CRM, UI-FUL, UI-PRD, UI-COM, UI-RTL, INT-10, INT-11
  - **INT-12** · Jalankan seluruh tujuh AC P1 termasuk pengujian yang tidak mempunyai UAT khusus. Aktifkan satu per satu sesuai profil.
  - Kriteria · Setiap P1 mempunyai bukti mandiri. Kombinasi modul tidak menggandakan penerimaan, bahan, komisi atau hak pelanggan.
  - Uji · Uji serial, pembayaran campuran, poin, serah prabayar, hasil batch nol, garansi dan komisi yang dibalik.
  - Uji acuan · UAT-07, UAT-14, UAT-16, UAT-31, UAT-45, UAT-47, UAT-54, UAT-55
  - Bukti · Catat hasil aktual, build, lingkungan uji dan bukti pemeriksaan. Tautkan PR dan CI terakhir.


## M10 · Penutupan development V1

Periksa hasil gabungan di main dari checkout baru.

**Kriteria selesai** · Seluruh 38 fitur dan 12 integrasi punya bukti, tidak ada pemblokir terbuka, semua PR sudah digabung dan CI pada main lulus.

- [ ] **FIN-01 · Audit hasil seluruh fitur dan integrasi**
  - [ ] Periksa 38 pasangan API/UI, 12 integrasi dan 7 fitur P1 terhadap kriteria penerimaan. Tidak boleh ada PR terbuka untuk pekerjaan yang dinyatakan selesai.
  - [ ] Cocokkan 84 operasi aktif dan daftar 16 operasi tertunda. Bila kriteria wajib masih bergantung pada operasi tertunda, catat hambatan dan jangan tutup fitur.
  - Bukti · Tautkan matriks tiket, AC, bukti uji, keputusan Produk dan nomor PR.

- [ ] **FIN-02 · Regresi dari checkout bersih**
  - [ ] Ulangi instalasi terkunci, pemeriksaan kontrak, generator, tipe, lint, tes unit, integrasi, browser dan build.
  - [ ] Periksa kembali 58 skenario UAT sebagai referensi. Bedakan lulus, gagal, belum diuji dan tertahan. Pastikan bukti perangkat serta sandbox yang diwajibkan tersedia.
  - Bukti · Catat SHA commit main dan bukti CI hijau. Jangan menyimpulkan lulus dari jumlah skenario yang terpetakan.

- [ ] **FIN-03 · Tutup temuan dan perbarui dokumentasi**
  - [ ] Tangani setiap temuan penghambat di branch fix terpisah melalui PR dan CI. Uji ulang regresi pada main.
  - [ ] Perbarui README, kontrak, migrasi dan cara menjalankan tes melalui PR dokumentasi. Periksa rahasia serta data sintetis.
  - Bukti · Tidak ada bug penghambat atau perbedaan kontrak terbuka. Simpan semua tautan PR koreksi.

- [ ] **FIN-04 · Konfirmasi development selesai**
  - [ ] Cocokkan issue dan milestone dengan main serta bukti aktual. Periksa ulang pekerjaan yang menggunakan pengecualian lokal.
  - [ ] Catat commit akhir, CI sukses dan hasil tinjauan. Tutup milestone development setelah semua kriteria di atas terpenuhi.
  - Bukti · Satu SHA main yang ditinjau, hasil CI sukses dan rekap cakupan pengembangan.

