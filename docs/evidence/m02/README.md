# Bukti M02 · Fondasi proyek

## INI-04 · 30 Desember 2026

Kontrak aktif: `packages/contract`, versi 1.0.0-rc.2, dikunci pada checksum `docs/evidence/rc2/files.sha256`.

### Register keputusan
- `Review-RC2.csv` memuat 100 operationId unik: 39 acuan SDD, 21 terima, 24 revisi, 16 tunda. Kategorinya sama dengan rekomendasi `Review-RC1.csv`.
- Semua baris memiliki pemilik, alasan dan alternatif. Seluruh 61 usulan tercatat disetujui Produk 30-12-2026.
- Metode dan rute 39 acuan ditemukan di `Rekavell_POS_SDD_V1.md`.
- Tidak ada metode dan rute ganda. Enam belas operasi tertunda tidak ada di kontrak aktif.

### Kontrak
- `verify_contract.py` lulus: JSON = YAML, 84 operasi, 217 skema, 192 contoh, 91 permintaan Postman, 86 relasi, 16 + 83 kasus negatif ditolak dan 153 bentuk permintaan/respons diuji positif serta negatif.
- Hanya satu `payOrder`, terkait FR-CSH, FR-QRP dan FR-PAY.
- `ApplyDiscountInput` menolak campuran promo dan diskon manual.
- `schema.d.ts` memuat tepat 84 operasi yang sama. Generator tidak mengubah berkas.

### Uji kunci
Setiap baris mengubah salinan kontrak, lalu menjalankan tiga pemeriksaan.

| Perubahan | verify_contract.py | BASELINE.sha256 | rc2/files.sha256 |
|---|---|---|---|
| tanpa perubahan | lulus | lulus | lulus |
| YAML beda dari JSON | DITOLAK | DITOLAK | DITOLAK |
| operasi bayar kedua payQris (JSON+YAML) | DITOLAK | DITOLAK | DITOLAK |
| CreateTenantInput menerima field asing (JSON+YAML) | lulus | DITOLAK | DITOLAK |
| keputusan Tunda diubah jadi Terima | DITOLAK | lulus | DITOLAK |
| persetujuan Produk dihapus | lulus | lulus | DITOLAK |
| assert dihapus dari verifikator | lulus | lulus | DITOLAK |

Sebelumnya CI hanya menjalankan dua pemeriksaan pertama, sehingga penghapusan persetujuan atau pelemahan verifikator tidak tertangkap. Workflow sekarang juga memeriksa `docs/evidence/rc2/files.sha256`. Perubahan kontrak yang sah harus memperbarui checksum dalam PR yang sama. Checksum menandai perubahan, bukan mencegah orang memperbarui keduanya, sehingga tinjauan PR tetap diperlukan.

### Batas
Validasi ini statis. Bukti HTTP masih terbatas pada enam operasi ORG dan IAM. UAT-11, UAT-15 dan UAT-23 menunggu pembuktian lintas modul.

## INI-05 · 30 Desember 2026

`001_pos.sql` tidak berubah (cocok dengan `BASELINE.sha256`). Tidak ada migrasi baru dan kode aplikasi tidak berubah.

### Pemisahan role

| Role | Hak | Bukti |
|---|---|---|
| Migrator | Pemilik skema. Bisa berupa akun biasa tanpa superuser dan BYPASSRLS, dan tetap tunduk pada RLS | `tests/migrator.ts` |
| `pos_runtime` | Bukan pemilik, superuser atau BYPASSRLS. Haknya dikunci di `tests/grants-base.txt` dan `tests/grants-org.txt` | `tests/roles.ts` |
| `postgres` | Admin klaster dan fixture. Masih dipakai skrip lokal sebagai migrator | `scripts/*.sh` |

Penambahan hak runtime yang sah harus mengubah berkas daftar hak dalam PR yang sama.

### Hasil
- 38 pemeriksaan DDS lulus: 142 tabel, 1314 kolom, 541 indeks, 444 FK, 530 CHECK, 6 EXCLUDE.
- Migrasi ulang ditolak `EMPTY_DATABASE_REQUIRED`. Runtime ditolak menjalankan migrasi.
- 142 tabel (145 pada database ORG): RLS dipaksa, tepat satu kebijakan tenant, dan setiap FK antartabel membawa tenant.
- `pos_runtime` melihat nol baris tanpa konteks. Dengan konteks, jumlah baris tiap tabel sama dengan data tenant itu saja.
- Penulisan ke tenant asing ditolak kebijakan RLS di setiap tabel. Tenant sendiri tidak ditolak RLS.
- Koneksi yang sama dipakai ulang lewat `scoped()` sesudah commit dan rollback tanpa sisa konteks.
- Runtime tidak dapat naik role, mengubah skema, mengubah jurnal audit atau menulis penghitung dana.
- `scripts/native-qa.sh` lulus: `ini-05-native.log`.

### Uji atas pengujian
`tests/roles.ts` menolak tujuh kerusakan sengaja: FORCE RLS mati, kebijakan `USING(true)`, hak DELETE bocor, hak UPDATE `payment.allocated`, BYPASSRLS, FK tanpa tenant dan view yang menembus RLS. Sesudah dipulihkan, tes lulus lagi.

### Celah yang ditutup
38 pemeriksaan DDS sebelumnya tidak dijalankan CI. Sekarang CI menjalankannya bersama uji role dan migrator.

CI pertama di PR #75 gagal karena urutan daftar hak bergantung pada collation server (run 52728963859). Haknya sama. Kueri uji kini memakai collation `C` dan lulus pada `C` serta `en_US.UTF-8`.

### Terbuka
- **Hak alokasi dana, perlu diputuskan sebelum FR-CSH (M05).** DDS melarang pemanggil menulis langsung ke penghitung, tetapi `allocate_funds()` berjalan dengan hak pemanggil. Dengan hak INSERT saja, alokasi gagal `permission denied for table payment`. Memberi UPDATE pada penghitung membuat trigger tidak lagi satu-satunya penulis. Usulan: fungsi `SECURITY DEFINER` milik role khusus tanpa login dan tanpa BYPASSRLS, lewat migrasi baru.
- `pos_scope` dan tabel Better Auth di skema `public` tidak memakai RLS. Ini metadata autentikasi lintas usaha dan diperiksa di INI-06.
- Akun migrator terpisah untuk staging belum dibuat karena staging belum ada.
- UAT-01, UAT-15 dan UAT-58 penuh menunggu modul terkait.

## INI-06 · 30 Desember 2026

Better Auth, NestJS, REST `/api/v1`, CSRF, Origin, korelasi, Zod, Swagger UI dan tipe klien sudah ada dari impor RC2. Pekerjaan ini menguji batasnya lewat HTTP dan menutup dua celah.

### Celah yang ditutup
| Celah | Bukti sebelum | Perbaikan |
|---|---|---|
| Pembatas percobaan login hanya aktif bila `NODE_ENV=production`, sedangkan repo tidak pernah menyetelnya | Enam sandi salah berturut-turut dijawab 401 semua | Aktif secara bawaan, kecuali `FIXTURE_MODE=isolated`. Percobaan keempat dalam 10 detik dijawab 429 |
| Galat 503 ditelan tanpa jejak, sehingga `request_id` tidak dapat ditelusuri | Nol baris log | Satu baris `REQUEST_FAILED` berisi request_id, metode, nama dan kode galat. Pesan galat, email, ID pengguna dan token tidak ditulis |

### Matriks penolakan (`tests/transport.ts`)
Setiap galat `/api/v1`, Origin dan CSRF dicocokkan dengan skema `Error` RC2, dan `request_id` di isi sama dengan header.

| Kasus | Hasil |
|---|---|
| Cookie kosong, palsu, tanpa tanda tangan, tanda tangan salah, token sebagai Bearer | 401 UNAUTHENTICATED |
| Delapan Origin tidak sah, termasuk kosong, `null` dan domain mirip | 403 ORIGIN_INVALID |
| Enam token CSRF salah, termasuk milik sesi lain | 403 CSRF_INVALID |
| Tipe konten salah, JSON rusak, isi lebih dari 4096 karakter | 400 INVALID_REQUEST |
| Field asing `tenant_id`, `subject_id`, `role`, `permissions`, `authz_version`, `session_id`, `__proto__`, serta kunci bukan UUID | 422 INVALID_SCOPE |
| Outlet milik keanggotaan lain, keanggotaan orang lain, peran dicabut | 403 SCOPE_DENIED |
| Kunci lama dengan pilihan berbeda | 409 OP_CONFLICT |
| Email dibatalkan verifikasinya saat sesi berjalan | 403 EMAIL_UNVERIFIED |
| Sesi kedaluwarsa atau sesudah keluar | 401 UNAUTHENTICATED |
| Rute lab, docs, admin dan rute Better Auth yang tidak dipakai | 404 NOT_FOUND |
| Dependensi gagal | 503 TEMPORARY_UNAVAILABLE, retryable |

Sesi terverifikasi tersedia tanpa keanggotaan. Tenant atau identitas pada query dan header diabaikan. Cookie memakai HttpOnly dan SameSite=Lax, ditambah Secure pada HTTPS. Swagger hanya muncul dengan `SHOW_SPEC=1` dan tidak dapat mengirim permintaan.

`scripts/native-qa.sh` lulus pada salinan dengan port 55433 dan 56380, karena port asli dipakai database ORG lokal. Jalur port asli dijalankan CI.

### Terbuka
- Penghitung login ada di memori tiap proses dan per alamat. Bila API dijalankan lebih dari satu proses, pindahkan ke Redis.
- `pos_scope` dan tabel Better Auth tetap tanpa RLS. Aksesnya dibatasi server dan hak dibaca ulang dari `pos` pada tiap permintaan.
- `openapi-fetch` bertipe baru dipakai halaman utama. Layar pendaftaran dan pengaturan masih memakai `fetch` biasa. Tinjau di UI-ORG dan UI-IAM.
- Pengiriman email eksternal belum diuji. UAT-01, UAT-02 dan UAT-56 penuh dibuktikan di FR-IAM.

### Nama kode galat
Pemilik memutuskan API mengikuti nama di contoh kontrak RC2. Kode khusus yang tidak punya padanan, seperti `ORIGIN_INVALID`, `CSRF_INVALID` dan `INVALID_SCOPE`, tidak berubah.

| Lama | Sekarang |
|---|---|
| INVALID_BODY | INVALID_REQUEST |
| OPERATION_CONFLICT | OP_CONFLICT |
| VERSION_CONFLICT | VERSION_STALE |
| UNAVAILABLE | TEMPORARY_UNAVAILABLE |

## INI-07 · 30 Desember 2026

Klaim operasi, dokumen, audit dan outbox dalam satu transaksi sudah ada dari impor RC2. `tests/outbox.ts` menguji bebannya di database sendiri.

### Celah yang ditutup
Worker tidak pernah memakai `attempts`, `next_attempt_at` atau status `dead` saat konsumen gagal. Event gagal dicoba tanpa henti, dan karena worker mengambil 100 event tertua, 100 event gagal menahan semua event sesudahnya. Tes membuktikannya sebelum perbaikan: event sehat tidak terkirim dalam 20 detik.

Sekarang satu siklus gagal (empat percobaan) menunda event mulai 5 detik dan berlipat dua. Sesudah 10 siklus, sekitar 43 menit, event menjadi `dead`. `ops/monitor.sql` menampilkan `deferred` dan `dead`, dan `ops/requeue.sql` mengembalikan event `dead` ke antrean. Gangguan database tidak menghabiskan jatah siklus. Tidak ada migrasi.

### Hasil
| Skenario | Hasil |
|---|---|
| 20 permintaan paralel dengan kunci sama | Satu dokumen, audit dan event, dengan 20 jawaban identik |
| Dua kunci berbeda | Dua dokumen |
| Kunci sama dengan dua isi berebut | Satu isi menang, isi lain ditolak OP_CONFLICT |
| Kunci sama dengan aktor atau aksi lain | OP_CONFLICT |
| Kunci sama di usaha lain | Tidak terkait |
| Kegagalan saat dokumen, audit, outbox atau penyelesaian | Tidak ada sisa, dan kunci yang sama berhasil sesudahnya |
| 10 pengiriman paralel untuk satu event | Satu efek |
| 100 event gagal lalu pulih | Event sehat tetap terkirim, dan tiap event berefek satu kali |
| Event `dead` dikembalikan ke antrean | Terkirim satu kali |
| Rekonsiliasi | Tiap operasi memiliki tepat satu dokumen, audit dan event berkorelasi sama |

Respons hilang, worker dan Redis dimatikan paksa, antrean kosong dan sinyal Socket.IO tetap diuji `tests/resilience.ts`. `scripts/native-qa.sh` lulus pada salinan dengan port 55433 dan 56380: `ini-07-native.log`.

### Terbuka
- Hanya `document.created` yang memiliki konsumen. Event lain, seperti `tenant.created`, tersimpan sebagai `ready` sampai konsumennya dibangun di FR-AUD.
- Pencarian transaksi dengan ID asal terbukti di database. Rute `getOperation` menjadi bagian FR-CSH.
- UAT-08, UAT-15 dan UAT-23 penuh menunggu modul penerimaan, kasir dan QRIS.

## INI-08 · 30 Desember 2026

`rv.css` dan `icons.css` identik dengan ekspor Rekavell Studio 1.9. Checksum ketiga aset diperiksa CI lewat `docs/Design.sha256`. Peta komponen ada di `docs/Design.md`.

### Celah yang ditutup
| Celah | Perbaikan |
|---|---|
| Satu pemeriksaan sesi gagal (tiap 4 detik) membongkar layar dan menghapus catatan yang sedang diketik | Layar menampilkan Akses terkunci dan isian kembali sesudah koneksi pulih, sesuai alternatif `getSession` di Review-RC2. Sesi berakhir, peran dicabut dan pergantian usaha tetap menghapus isian |
| `--text-danger` tidak ada di Studio, sehingga galat halaman tim tampil dengan warna teks biasa | Memakai `--danger-foreground` |
| Penanda langkah memakai warna primitif dan putih tetap | Memakai `--action-primary-background` dan `--action-primary-foreground` |
| Galat server saat masuk ditampilkan sebagai sandi salah | Pesan terpisah untuk status 500 ke atas |

### Hasil
- `tests/design.test.ts`: tidak ada token, kelas atau ikon tanpa definisi. Tidak ada warna mentah atau primitif di CSS lokal.
- `tests/axe.ts`: nol pelanggaran WCAG 2.1 A dan AA yang dapat dideteksi axe, serta semua kontrol minimal 44 px. Diuji pada 360, 768, 1024 dan 1440 px. Layar akses, masuk dan tim diuji terang dan gelap. Pendaftaran diuji terang di semua langkah dan gelap di profil usaha.
- Audit diuji dengan cacat sengaja: kontras rendah, isian tanpa label, tombol kecil dan tombol ikon tanpa nama ditolak.
- Pergantian usaha A ke B dengan draf, muat ulang, pencabutan peran dan sesi tetap lulus.
- `scripts/native-qa.sh` lulus pada salinan dengan port 55433 dan 56380.

`axe-core` 4.14 (MPL-2.0) hanya dependensi pengembangan dan tidak ikut ke aplikasi.

### Terbuka
- Tema: pemilik memutuskan tetap memakai tema dasar Rekavell (navy) tanpa `data-brand`.
- Halaman pendaftaran dan tim masih mengosongkan layar saat koneksi putus sesaat. Tinjau di UI-ORG dan UI-IAM.
- CSS kedua halaman itu masih memakai ukuran `px` langsung, bukan token jarak dan huruf Studio. Tautan "Terima undangan staf" terlalu rapat dengan label Nama usaha.
- Uji pembaca layar dan perangkat fisik belum dilakukan. UAT-10 dan UAT-44 menunggu modul kasir dan alat merchant.

## INI-09 · 30 Desember 2026

### Celah yang ditutup
- ID produk, terminal, satuan dan barcode dibuat acak, dan waktu pembuatannya mengikuti jam nyata. Dua reset hanya dibandingkan lewat tujuh angka total. Sekarang semua ID dan waktu tetap, dan setiap baris dibandingkan.
- Data dasar tertanam di satu tes. Sekarang `tests/scenario.ts` memberi setiap kasus database sendiri yang disalin dari template, sehingga urutan kasus tidak berpengaruh dan modul berikutnya dapat memakainya.

### Data contoh
| Data | Nilai |
|---|---|
| Jam uji | 28 Desember 2026, 09.00 WIB |
| Usaha A | Outlet A (A1, A2) dan outlet T (T1). A3 pada lab dipetakan ke T1 lewat `labRegisters`, tidak ada di database |
| Usaha B | Outlet B (B1) |
| Barang | Pulpen biru, SKU 001, barcode 0000123 di kedua usaha. Usaha A juga memakai PB1 dan PB12 |
| Harga | A: Rp3.500 per buah dan Rp36.000 per kotak. B: Rp9.000 per buah |
| Orang | Pemilik, kepala toko dan kasir di tiap usaha, satu pelanggan per usaha dan satu pemasok di A |
| Tahap `opening` | Stok 24 bernilai Rp48.000, pesanan 60, modal laci Rp200.000 |
| Tahap `received` | Stok 60, biaya rata-rata Rp2.300, sisa pesanan 24. Tambahan 36 berasal dari penerimaan SJ-001 |

### Hasil (`tests/reset.ts`)
- Empat reset berselang-seling sesudah data dirusak, ditambah dua pembangunan ulang dari nol: 30 tabel berisi sama baris demi baris.
- Dua kasus yang terbuka bersamaan tidak saling memengaruhi.
- Nol di depan SKU dan barcode tetap utuh. Pencarian `123` tidak menemukan `0000123`.
- Keranjang UAT-10 menghasilkan 14 buah dan Rp43.000 dari harga di database.
- Seed berjalan di bawah RLS dengan role sementara yang dihapus. Runtime tidak mendapat hak tambahan.
- ID acak dan waktu nyata yang sengaja dikembalikan ditolak tes.
- `scripts/native-qa.sh` lulus pada salinan dengan port 55433 dan 56380.

### Terbuka
- Jam uji hanya berlaku untuk data. Kode aplikasi dan `now()` di database masih memakai waktu nyata. Modul yang bergantung pada waktu, seperti shift dan tutup hari, perlu menerima waktu sebagai masukan.
- Peran petugas stok dan keuangan pada dokumen UAT belum dibuat, karena hak keduanya belum ditetapkan di `packages/domain/iam.ts`.
- UAT-03, UAT-06 dan UAT-13 penuh menunggu modul impor, penerimaan dan kasir.

## INI-10A · 30 Desember 2026

Hanya pemulihan lokal dengan data sintetis. Staging, R2 dan pemantauan tetap di INI-10B.

### Celah yang ditutup
| Celah | Perbaikan |
|---|---|
| API dan worker dapat dijalankan pada salinan hasil pemulihan, sehingga dapat mengirim ulang email verifikasi atau event | Salinan ditandai hanya-baca sebelum data masuk, dan `guard()` menolak mulai dengan `DATABASE_READ_ONLY` |
| Database pendaftaran dan IAM hanya dipulihkan di klaster yang sama, dan 23 tabel yang dibandingkan | Kedua database dipulihkan ke klaster baru dan seluruh isinya dibandingkan |
| Pemilik, hak, kebijakan RLS dan trigger tidak ikut dibandingkan | Dump lengkap sebelum dan sesudah harus sama persis |

### Hasil (`scripts/recovery-drill.sh`)
| Pemeriksaan | Fondasi | Pendaftaran dan IAM |
|---|---|---|
| Skema, pemilik, hak dan isi tabel | Identik, 147 tabel, 93 baris | Identik, 154 tabel, 279 baris |
| Isolasi usaha dan hak runtime pada salinan (`tests/roles.ts`) | Lulus, 142 tabel | Lulus, 145 tabel |
| Penulisan ke salinan | Ditolak | Ditolak |
| API dan worker dengan konfigurasi lengkap | Menolak mulai | Menolak mulai |
| Koneksi ke SMTP dan Redis | 0 | 0 |
| Sandi lama sesudah rotasi | Ditolak | Ditolak |
| Arsip terpotong | Ditolak | Ditolak |
| Isi salinan sesudah semua pemeriksaan | Tidak berubah | Tidak berubah |

- Saldo contoh pada salinan cocok: 6 operasi, kas Rp200.000, stok 60 bernilai Rp138.000.
- `scripts/object-drill.sh` lulus dengan penyimpanan S3 tiruan: pembacaan berizin cocok dan akses anonim ditolak.
- `scripts/native-qa.sh` lulus pada salinan dengan port 55433 dan 56380: `ini-10a-native.log`. Jalur Docker dengan port asli dijalankan CI untuk kedua database.
- Dua tes sesi kini memundurkan waktu kedaluwarsa satu detik. Nilai `now()` tepat di batas dapat membuat hasilnya bergantung pada selisih jam.

### Uji atas pengujian
Latihan menolak enam kerusakan sengaja: penolakan salinan di `guard()` dihapus, salinan tidak ditandai hanya-baca, satu baris berubah, hak DELETE audit bocor, FORCE RLS mati dan sandi tidak dirotasi. Tanpa kerusakan, latihan lulus lagi.

CI pertama di PR #82 gagal karena `docker compose exec` membutuhkan `PG_PASSWORD` (run 52773941004). Uji ulang jalur Docker lalu menemukan bahwa image PostgreSQL menerima koneksi loopback tanpa sandi, sehingga rotasi sandi tidak benar-benar teruji. Klaster pemulihan kini mewajibkan SCRAM.

### Terbuka
- Pembayaran eksternal belum ada di kode, sehingga pemblokirannya belum dapat diuji. Ulangi latihan ini saat FR-QRP menambahkan penyedia.
- Penulisan dihentikan selama latihan. RPO belum terukur, dan waktu pemulihan data kecil ini bukan bukti RTO.
- UAT-43, UAT-56 dan UAT-58 penuh menunggu modul terkait dan INI-10B.
