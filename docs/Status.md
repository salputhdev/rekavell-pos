# Rekavell POS · Tim dan akses

**M03 · Build 0.5.1-local.1 · diperbarui 2 Januari 2027**

API-IAM dan UI-IAM masuk tinjauan setelah pengujian lokal. Pemilik dapat mengundang staf ke outlet yang dipilih, mengubah peran, dan mengakhiri akses sesi tertentu. Hak diperiksa ulang oleh layanan. Akun yang sama dapat memiliki peran berbeda di usaha atau outlet lain.

Build ini memakai data sintetis dan Rekavell Studio 1.9. G01 masih terbuka. Pilot, pembayaran nyata dan pemakaian data merchant tetap ditahan.

## Kontrak API per 30 Desember 2026

30 Desember 2026 • Produk menyetujui 21 penerimaan, 24 revisi dan 16 penundaan. RC2 memuat 39 acuan SDD dan 45 operasi tambahan. Seluruh kontrak lulus validasi lokal. Bukti HTTP terbatas pada enam operasi ORG dan IAM. Lihat [daftar keputusan](Review-RC2.csv) dan [dokumen RC2](sources/01-api/Rekavell_POS_API_V1_RC2.pdf).

## Cara mencoba dengan dua akun

Gunakan Node 24, pnpm 11.25.0, Bash, OpenSSL, Docker Compose v2 dengan dukungan `--wait` dan aplikasi autentikator TOTP. Kosongkan port 3100, 3101, 8025, 25251 dan 55432. Hentikan stack lama bila sedang berjalan. Versi ini memakai proyek Compose `rekavell-org-051`, berkas `.env.org051` dan volume PostgreSQL baru. Simpan volume lama. Migrasi menolak basis yang sudah berisi tabel.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm run org init
pnpm run org start
```

Jalankan init sekali. Untuk berhenti tekan Ctrl+C lalu jalankan `pnpm run org stop`. Pada pemakaian berikutnya cukup jalankan start. Petunjuk Compose disediakan untuk pengembang. Pengujian yang dilakukan menggunakan layanan native dan penerima SMTP sementara.

1. **Pemilik** membuka [pendaftaran](http://127.0.0.1:3100/start), mengisi nama tampilan dan membuat akun dengan email uji. Buka tautan verifikasi dari [kotak masuk lokal](http://127.0.0.1:8025). Masuk, selesaikan profil dan latihan, lalu pilih outlet pada [halaman akses](http://127.0.0.1:3100/).
2. Buka [Tim dan akses](http://127.0.0.1:3100/settings). Masukkan kembali kata sandi. Salin kunci ke aplikasi autentikator sebagai kode berbasis waktu. Masukkan enam digit yang dihasilkan. Simpan kode pemulihan di tempat terpisah dan tutup tampilannya.
3. Masukkan alamat uji kedua, misalnya `staf@example.test`. Pilih Kasir atau Manajer. Kirim undangan. Gunakan kotak masuk lokal untuk mengambil kode undangan.
4. **Staf** memakai profil browser terpisah atau jendela privat. Buka [pendaftaran staf](http://127.0.0.1:3100/start?staff=1). Verifikasi email akun yang dituju dan masuk. Pada layar Profil usaha, pilih Terima undangan staf. Tempel kode dan pilih Gabung ke usaha. Staf tidak perlu membuat usaha baru. Buka Akses usaha lalu pilih outlet.
5. **Pemilik** membuka Kelola akses pada baris staf. Isi alasan, misalnya “Selesai shift”, lalu pilih Cabut sesi. Periksa layar staf dan muat ulang. Usaha yang dicabut tidak dapat dipilih lagi dari sesi tersebut. Masuk baru masih dimungkinkan jika peran tetap aktif. Untuk mencabut izin di outlet, ubah peran menjadi Tanpa akses dan simpan.

Kotak masuk lokal dapat dibaca oleh pengguna mesin yang dapat membuka Mailpit. Gunakan identitas fiktif dan kata sandi khusus pengujian. Jangan mengunggah kunci autentikator, kode pemulihan, undangan atau berkas lingkungan.

## Outlet dan lokasi stok

Pemilik yang sudah memverifikasi faktor kedua membuka [Outlet dan stok](http://127.0.0.1:3100/outlets). Buat outlet, tugaskan atau undang staf, tentukan jam mulai hari usaha, lalu aktifkan. Outlet baru bisa dipilih di Akses usaha setelah aktif. Arsip ditolak selama masih ada shift, pesanan, jatah offline, stok atau transfer yang terbuka, dan saat outlet itu satu-satunya yang aktif. Catatan lama tetap tersimpan.

Database lokal yang dibuat sebelum 2 Januari 2027 perlu dinaikkan sekali. Data di dalamnya tidak dihapus.

```bash
pnpm run org upgrade
```

## Riwayat dan pemberitahuan

Pemilik terverifikasi membuka [Riwayat](http://127.0.0.1:3100/audit) untuk melihat siapa mengubah apa, lengkap dengan nilai lama dan baru. Perubahan peran, pencabutan sesi dan arsip outlet juga muncul sebagai pemberitahuan dan dikirim ke [kotak masuk lokal](http://127.0.0.1:8025). Manajer hanya melihat pemberitahuan outletnya. `pnpm run org start` ikut menjalankan pengirimnya.

## Terminal kasir

Manajer outlet atau pemilik terverifikasi membuka [Terminal kasir](http://127.0.0.1:3100/settings/terminal) dan menambah terminal beserta lacinya. Di perangkat kasir, masuk sebagai manajer, pilih laci, masukkan kode pemasangan, lalu uji printer, jalankan sinkron awal dan aktifkan. Sesudah itu kasir masuk dengan akunnya sendiri di perangkat yang sama. Kode berlaku sekali selama lima menit.

Hanya satu tab yang boleh bekerja di satu terminal. Perangkat yang hilang dicabut dari halaman ini. Petugas yang masuk di perangkat itu ikut dikeluarkan, sedangkan terminalnya ditahan selama masih ada shift, jatah atau transaksi yang belum selesai.

Jalankan `pnpm run org upgrade` sekali untuk database lokal yang dibuat sebelum fitur ini.

## Bantuan dan pengelolaan Rekavell

Pemilik atau manajer membuat tiket di [Bantuan](http://127.0.0.1:3100/support). Petugas Rekavell meminta izin dari [halaman platform](http://127.0.0.1:3100/platform), pemilik menyetujuinya, lalu petugas membuka akses. Pemilik bisa mencabutnya kapan saja dan melihat semua yang dibuka petugas.

Untuk mencoba sebagai petugas, buat akun lain di [pendaftaran staf](http://127.0.0.1:3100/start?staff=1), verifikasi emailnya, lalu jalankan:

```bash
pnpm run org operator add petugas@example.test
```

Ganti `add` dengan `remove` untuk memberhentikan. Jalankan `pnpm run org upgrade` sekali untuk database lokal yang dibuat sebelum fitur ini.

## Hak yang berlaku di build ini

| Peran | Izin di lingkungan lokal |
|---|---|
| Pemilik | Pengaturan awal. Pengelolaan tim dan terminal, baca dokumen dan unduhan uji memerlukan verifikasi kedua yang aktif. |
| Manajer | Izin kasir, baca dokumen dan unduh berkas yang diberikan khusus kepadanya di outlet aktif, serta mengelola terminal outlet itu. |
| Kasir | Izin kasir di outlet yang dipilih. Tidak dapat mengelola tim atau mengunduh ekspor. |
| Tanpa akses | Tidak memiliki peran di outlet tersebut. Izin di outlet lain dipertahankan. |

Izin kasir adalah penanda otorisasi. Layanan transaksi komersial belum dibuka. Antarmuka hanya mengubah peran staf nonpemilik. Perpindahan kepemilikan diuji lewat API dengan cakupan semua outlet aktif. Penghapusan pemilik aktif terakhir ditolak dengan `LAST_OWNER`. Nama pelaku, nama anggota dan alasan pencabutan tercatat di audit.

## Kebijakan build lokal

- Undangan berlaku 24 jam, hanya untuk email terverifikasi yang dituju. Pengiriman ulang menggantikan kode aktif sebelumnya. Penerimaan ganda dengan kunci operasi sama mengembalikan hasil awal. Kunci baru setelah undangan dipakai ditolak.
- Pengaturan faktor kedua memerlukan login dalam 10 menit terakhir dan pemeriksaan ulang kata sandi. Kunci awal berlaku lima menit. Kode TOTP satu kali per interval 30 detik. Bukti verifikasi khusus sesi berlaku 10 menit. Lima kegagalan beruntun menahan percobaan selama lima menit.
- Satu kode pemulihan memberi akses sementara sekali pakai setelah login baru. Penggantian perangkat autentikator, penerbitan ulang kode pemulihan dan pemulihan akun melalui dukungan belum tersedia. Akun keuangan dan platform belum diaktifkan.
- PIN kasir enam angka dibuat oleh petugas sendiri di terminal aktif dengan kata sandinya, dan hanya berlaku di perangkat itu. Sesi PIN hanya memiliki izin kasir di outlet perangkat, paling lama 24 jam. Lima kali salah menahan PIN lima menit, sepuluh kali mematikannya. Perubahan peran dan pencabutan perangkat membatalkannya. Aturan lengkap ada di [evidence/m03](evidence/m03/README.md).
- Perubahan peran menaikkan versi keanggotaan dan otorisasi, membatalkan undangan yang diterbitkan anggota itu serta mencabut sesi lama di usaha terkait. Pencabutan satu sesi hanya memengaruhi sesi tersebut di usaha itu. Hak diperiksa pada permintaan berikut. Halaman pengaturan memeriksa sesi setiap 3,2 detik saat terlihat dan saat mendapat fokus. Bila pemeriksaan gagal, layar dikunci tanpa menghapus isian atau kode pemulihan.
- File uji tersimpan di basis lokal dengan hak unduh lima menit per sesi, anggota, outlet dan versi otorisasi. Pengujian memakai pekerjaan ekspor katalog sintetis. Belum ada ekspor produksi, pengiriman notifikasi hasil ekspor, URL R2 atau sinkronisasi pencabutan untuk perangkat offline.

## Pelacakan API dan pengujian

| Jalur di bawah /api/v1 | Fungsi dan batas |
|---|---|
| GET /session dan POST /session/scope | Sesi Better Auth dan pilihan outlet. Atribut mfa_enabled internal. Profil pendaftaran usaha lain tidak ikut dikirim saat memilih usaha staf. |
| POST /invitations | inviteStaff, status 201. SMTP lokal mengirim kode. Respons hanya memuat ID dan batas waktu. |
| POST /memberships/{id}/roles | changeRoles, status 200. Versi lama ditolak. Pemilik harus menyertakan semua outlet aktif saat mengubah kepemilikan. |
| POST /sessions/{id}/revoke | revokeSession, status 200. ID publik berbentuk UUID, terpisah dari token autentikasi. |
| POST /invitations/accept dan GET /iam/team | Perluasan lokal untuk menerima kode dan melihat daftar tim serta sesi. |
| POST /iam/mfa/enroll dan POST /iam/mfa/verify | Perluasan lokal untuk pendaftaran dan pembuktian faktor kedua. |
| GET dan POST /outlets, POST /outlets/{id}/archive | listOutlets, createOutlet status 201, archiveOutlet status 200. Daftar hanya memuat outlet aktif milik anggota itu. |
| GET /iam/outlets dan POST /iam/outlets/{id}/activate | Perluasan lokal untuk mengelola draf dan arsip serta mengaktifkan outlet. |
| GET /audit-events | readAudit. Riwayat usaha aktif untuk pemilik terverifikasi. |
| GET /iam/alerts, POST /iam/alerts/{id}/follow dan POST /iam/deliveries/{id}/resend | Perluasan lokal untuk pemberitahuan, tindak lanjut dan kirim ulang email. |
| POST /registers, /registers/{id}/pair-tokens, /registers/{id}/pair dan /devices/{id}/block | createRegister, issuePairToken dan pairRegister status 201, blockDevice status 200. |
| GET /iam/registers, POST /iam/registers/{id}/archive dan POST /iam/terminal/{printer, sync, activate, writer} | Perluasan lokal untuk daftar terminal, arsip, langkah penyiapan dan tab yang memegang terminal. |
| GET /iam/files/{id} | Pemeriksaan unduhan lokal. |
| POST /support-grants dan /support-grants/{id}/revoke | grantSupport status 201, revokeGrant status 200. |
| GET /iam/support, POST /iam/support/tickets dan rute di bawahnya | Perluasan lokal untuk tiket, keputusan izin dan tinjauan oleh usaha. |
| GET /iam/platform dan rute di bawahnya | Perluasan lokal untuk dasbor, permintaan izin, tampilan dan berkas. Khusus petugas terdaftar. |
| POST /iam/pin | Perluasan lokal untuk membuat PIN kasir dengan kata sandi. Ditolak tanpa otorisasi perangkat. |
| GET /iam/pin dan POST /iam/pin/open | Perluasan lokal tanpa login. Cookie perangkat yang sah wajib ada. Daftar nama petugas dan masuk dengan PIN. |

Tiga perubahan utama RC2 dan penerimaan undangan memakai sesi terverifikasi, pemeriksaan Origin, CSRF dan Idempotency-Key. Pemeriksaan skema menggunakan masukan dan respons nyata dari pengujian lokal. Kontrak RC1 asli dan matriks 0.4.2 tetap disimpan sebagai acuan. Keputusan RC2 sudah mencakup 61 usulan. Perluasan lokal di luar daftar itu tidak otomatis masuk RC2.

| Bukti | Hasil dan cakupan |
|---|---|
| UAT-01 | Dua usaha dengan SKU 001 menghasilkan isi berkas berbeda. Unduhan lintas usaha, sesi dan izin ditolak. Hak satu anggota sebagai kasir di outlet pertama dan manajer di outlet kedua diuji terpisah. |
| UAT-02 | Dua akun browser menjalankan undangan, penerimaan, pencabutan, muat ulang dan perubahan peran. Tampilan diuji pada 360, 768, 1024 dan 1440 piksel. Terminal dan modul biaya belum masuk cakupan. |
| UAT-56 | Pekerjaan tertunda dibatalkan saat hak berubah. Unduhan lama ditolak dan koneksi Socket.IO aktif terputus. Notifikasi hasil dari layanan laporan lengkap belum diuji. |
| Konsistensi | Dua pembaruan dengan versi yang sama memberikan satu keberhasilan dan satu konflik. Dua pemilik yang serentak menurunkan peran sendiri menyisakan satu pemilik. Pencatatan event membership.changed diperiksa di outbox. Konsumen lanjutan belum diaktifkan. |

Regresi dari salinan bersih meluluskan lint, pemeriksaan tipe, tiga build, 38 uji DDS dan pengujian pendaftaran. Setelah pemulihan ke basis terpisah, isi 23 tabel yang dibandingkan identik.

Bukti terdapat di `docs/evidence/051/clean.log`. Tes utama ada di `tests/iam.ts` dan `tests/iam-browser.ts`. Baca README untuk pengujian native. Pemeriksaan arsip menggunakan `python3 scripts/gate.py --local-iam`. Perintah `python3 scripts/gate.py` tetap mengembalikan 1 selama pilot tertahan. TS2322 yang disengaja dan peringatan kata sandi salah dalam log berasal dari pengujian jalur gagal.

## Status proyek

Per 2 Januari 2027. Status per tugas mengikuti [issue GitHub](https://github.com/salputhdev/rekavell-pos/issues).

- M00 dan M01 selesai. INI-03 lulus di GitHub CI, termasuk jalur Docker Compose.
- M02: INI-02 memakai [profil sintetis dari literatur](INI-02-Simulasi.md) untuk pengembangan, atas keputusan pemilik produk. Belum ada wawancara. Merchant ritel nyata dengan dua outlet dan uji [alat](Perangkat.md) fisik tetap wajib sebelum pilot.
- M03 berjalan atas keputusan pemilik produk. FR-ORG, FR-IAM, FR-OUT, FR-AUD, FR-BIL, FR-DEV dan FR-OPS selesai. Pembayaran langganan masih simulasi lokal. Terminal baru diuji di browser, belum dengan printer atau laci fisik. Bukti ada di [evidence/m03](evidence/m03/README.md).
- INI-10A lulus lokal. INI-10B ditunda hingga sebelum pilot. VPS, domain staging, email eksternal, R2 privat, alarm serta uji pemulihan staging belum tersedia.

Kode dan migrasi masih perlu ditinjau. UAT lintas modul tetap terbuka. Pekerjaan berikutnya adalah INT-01. Belum ada perubahan pada server eksternal.

Riwayat pendaftaran ada di `docs/sources/05-history`. Indeks lengkap ada di `docs/Sources.md`. Sumber awal build ini adalah 0.5.0-local.1 dengan SHA-256 `f24e6ef3fcde1e369135c4b2ef076ba47550914fe19268341d68ac4a6fe52f40`.
