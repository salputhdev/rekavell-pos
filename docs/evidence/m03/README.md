# Bukti M03 · Usaha, akses dan terminal

M03 dimulai atas keputusan pengguna 31 Desember 2026. INI-02 tetap terbuka: wawancara menyusul dan pilot tetap ditahan.

## FR-ORG · 31 Desember 2026

Kode aplikasi, kontrak dan migrasi tidak berubah. Implementasi 0.5.0 sudah memenuhi kriteria. PR ini menambah pembuktian yang belum ada.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Dua kali kirim formulir membuat satu tenant | Empat permintaan dari dua sesi, dengan kunci operasi sama dan berbeda, ditahan di database sampai semuanya bertumpuk. Hasilnya satu usaha dan empat jawaban identik. |
| Struk latihan tidak memengaruhi laporan aktif | Jumlah baris di semua tabel usaha dibandingkan sebelum dan sesudah latihan. Yang bertambah hanya catatan langkah selesai dan auditnya. |
| Pemilik dan outlet pertama satu transaksi | Kegagalan pada outbox membatalkan klaim dan 8 tabel bisnis. |
| `EMAIL_UNVERIFIED` menahan aktivasi | Ditolak sebelum masuk, juga saat status verifikasi dicabut di tengah sesi. Tidak ada usaha yang terbentuk. |

### Pemulihan di browser
| Lebar | Kasus | Hasil |
|---|---|---|
| 360 | Respons diputus setelah usaha dibuat, lalu halaman dimuat ulang | Lanjut ke Pilih modul, satu usaha |
| 768 | Respons diputus, nama usaha diubah, lalu dikirim lagi | `409`, usaha pertama dipertahankan dan pesan ditampilkan |
| 1024 | Percobaan pertama gagal sebelum mencapai layanan | Isian tetap ada, percobaan ulang memakai kunci yang sama |
| 1440 | Dua tab mengirim formulir yang sama | Kedua tab membuka usaha yang sama |

Setiap lebar juga menjalankan verifikasi email, keyboard, sentuhan emulasi, dua tema, pemeriksaan axe dan target sentuh 44 px.

### Uji atas pengujian
Empat kerusakan sengaja ditolak: pemeriksaan verifikasi email dihapus, kunci akun saat pendaftaran dihapus, latihan menulis event tambahan, dan percobaan ulang memakai kunci baru. Sebelum permintaan dibuat bertumpuk, penghapusan kunci akun lolos dari tes lama.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433 dan 56380: `fr-org-native.log`. Contoh layar ada di `shots`.

### Batas
- Latihan hanya menghitung barang contoh di browser dan tidak membuat struk. Pembayaran dan laporan belum ada di kode. Penolakan pembayaran nyata dalam mode latihan harus diuji lagi di FR-CSH, dan laporan aktif di FR-REP.
- Satu akun hanya dapat mendaftarkan satu usaha. Usaha kedua ditolak `FIRST_BUSINESS_EXISTS`.
- UAT-01 baru mencakup pemisahan data dua usaha pada pendaftaran. Ekspor diuji di FR-IAM, laporan dan pencarian struk menunggu modulnya.
- Email masih memakai penerima SMTP lokal.

## FR-IAM · 1 Januari 2027

Kontrak dan migrasi tidak berubah. Alur akses 0.5.1 dipertahankan. Dua cacat diperbaiki dan kriteria yang belum teruji ditambahkan ke tes.

### Perbaikan
| Cacat | Sesudah diperbaiki |
|---|---|
| Satu pemeriksaan sesi yang gagal menghapus layar Tim dan akses, termasuk kode pemulihan MFA yang hanya tampil sekali | Layar dikunci. Isian dan kode tampil lagi setelah koneksi pulih |
| Ekspor tertunda tetap antre setelah staf keluar | Ekspor ditutup sebagai `expired` |

Fokus keyboard sekarang pindah ke hasil tindakan, karena formulir yang dinonaktifkan melepas fokus. `MFA_REQUIRED` mendapat pesan sendiri.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Kasir B tidak dapat membaca ekspor A walau SKU identik | Dua usaha dengan SKU 001. Lewat API dan tautan langsung di browser, berkas usaha lain ditolak `SCOPE_DENIED`, juga untuk pemilik B yang berhak mengunduh di usahanya sendiri |
| Berkas hanya untuk satu penerima | Rekan dengan izin dan outlet sama, login kedua akun yang sama, outlet lain, dan berkas lewat masa berlaku ditolak |
| Pencabutan tidak menghapus nama pada audit | Nama pelaku dan target tetap sesudah sesi dicabut, semua peran dihapus dan akun berganti nama |

### Pengujian lain
- Satu sesi dicabut: unduhan, ekspor tertunda dan socketnya putus. Sesi lain milik orang yang sama tetap berjalan.
- Dua pemilik menurunkan peran bersamaan menyisakan satu pemilik. Undangan dari pemilik yang turun ditolak, undangan pemilik lain tetap berlaku.
- Tab kedua yang tidak disentuh kehilangan akses setelah pencabutan.
- Pindah usaha atau outlet dari tab lain membersihkan daftar tim dan isian undangan.

### Uji atas pengujian
Sebelas kerusakan sengaja di layanan ditolak: cek anggota, sesi, outlet dan masa berlaku berkas; pembatalan ekspor terlalu luas dan tidak ada; pemutusan socket; undangan dari pemilik lama; ekspor sesi keluar; nama pada audit; pemilik terakhir.

Tiga kerusakan di halaman juga ditolak: layar dihapus saat koneksi putus, fokus tidak dipindah, dan isian lama tidak dibersihkan. Yang terakhir baru tertangkap jika kedua lapis pembersihan dimatikan, karena satu lapis menutupi yang lain.

Uji ini juga menemukan tiga kelemahan tes, yang sudah diperbaiki: cek anggota berkas tertutup oleh cek sesi, perpindahan outlet belum diuji, dan kegagalan saat socket terbuka membuat tes menggantung.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433 dan 56380: `fr-iam-native.log`. Contoh layar: `shots/iam-locked.png`, `shots/iam-360-team.png`.

### Batas
- Ekspor memakai pekerjaan katalog sintetis dan isi berkas tersimpan di database lokal. URL R2 dan laporan nyata diuji lagi di FR-REP.
- PIN ditolak `DEVICE_REQUIRED` tanpa otorisasi perangkat. PIN kasir tersedia sejak 2 Januari 2027, lihat bagian terakhir.
- UAT-02 dan UAT-56 belum mencakup terminal, modul biaya dan notifikasi hasil ekspor.
- Penggantian perangkat autentikator dan penerbitan ulang kode pemulihan belum tersedia.

## FR-OUT · 2 Januari 2027

Kontrak RC2 dan DDS tidak berubah. `createOutlet`, `listOutlets` dan `archiveOutlet` sekarang aktif. Migrasi lokal `005_outlet_local.sql` menambah hak tulis dan membuat lokasi utama untuk outlet lama.

### Perilaku
| Hal | Aturan |
|---|---|
| Buat | Outlet, lokasi stok utama dan catatan status dibuat dalam satu transaksi. Kode dibuat otomatis, misalnya `OUT-002` |
| Draf | Outlet baru tidak bisa dipilih untuk bekerja sebelum diaktifkan. Staf boleh ditugaskan lebih dulu |
| Aktifkan | Pemilik menetapkan jam mulai hari usaha, sekali |
| Arsip | Ditolak `OUTLET_BUSY` dengan semua penghalang dan jumlahnya di `details.blockers` dan `details.counts` |
| Kuota | Mengikuti entitlement `outlets`. Batas tetap 10 outlet diganti hak paket sejak FR-BIL. Contoh layar masih menampilkan batas awal 5 |

Status draf disimpan sebagai revisi di `outlet_policy`, jadi tidak ada kolom baru. Rute `GET /iam/outlets` dan `POST /iam/outlets/{id}/activate` adalah perluasan lokal di luar RC2.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Arsip menghilangkan outlet dari pilihan jual | Hilang dari sesi, pemilihan akses dan daftar untuk pemilik dan staf. Socket staf diputus, undangan tertunda dibatalkan |
| Arsip mempertahankan laporan lama | Tutup hari, shift, pesanan, dokumen dan mutasi stok dibandingkan sebelum dan sesudah arsip: identik. Laporan harian tetap tampil di bagian Arsip |
| `OUTLET_BUSY` menyertakan jumlah per jenis | Shift, pesanan, jatah offline, stok dan transfer diuji bersamaan dan satu per satu |
| Usaha lain menerima 404 | Arsip dan aktivasi dari usaha lain, serta ID tidak sah |
| Arsip setelah rekonsiliasi | Di browser: ditolak saat shift aktif, berhasil setelah shift ditutup |

### Pengujian lain
- Arsip menunggu shift dan transfer yang sedang ditulis, lalu menolak. Transfer masuk mengunci lokasi, bukan outlet, jadi keduanya dikunci.
- Dua permintaan berebut slot terakhir: satu berhasil, satu `OUTLET_LIMIT`, tanpa lokasi tersisa.
- Outlet aktif terakhir tidak bisa diarsipkan. Outlet pendaftaran boleh diarsipkan tanpa mengunci pemiliknya.
- Jawaban yang hilang aman diulang, juga saat outlet yang diarsipkan sedang dipakai pemilik.
- Basis tanpa migrasi 005 dinaikkan dua kali berturut-turut: satu lokasi, hak sesuai, tes lulus.

### Uji atas pengujian
Dua puluh satu kerusakan sengaja di layanan dan empat di halaman ditolak. Uji ini menemukan dua kelemahan tes yang sudah diperbaiki: kunci lokasi tertutup oleh kunci outlet, dan socket terbuka membuat tes menggantung.

### Perbaikan ikutan
Teks galat di Tim dan akses kurang kontras (2,92:1) pada tema gelap sistem. Sekarang memakai latar dan teks danger dari Studio.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433 dan 56380: `fr-out-native.log`. Contoh layar: `shots/outlet-busy.png`, `shots/outlet-360-draft.png`, `shots/outlet-360-archived.png`.

Hapus `apps/web/.next` bila halaman lama masih tampil setelah build. Cache rute Next 16 dari build sebelumnya sempat ikut terpakai saat pengujian.

### Batas
- Shift, pesanan, jatah dan transfer masih data sintetis karena layanannya belum ada. FR-SHF, FR-SAL, FR-OFF dan FR-TRF wajib menolak outlet yang `archived_at`-nya terisi, sebab foreign key saja tidak mencegahnya.
- Pesanan beli dan jadwal pelanggan belum menjadi penghalang. Tambahkan di FR-SUP dan FR-BKG.
- Alamat outlet belum tersedia karena tidak ada di kontrak maupun DDS. Kode outlet tidak bisa dipilih sendiri. Jam hari usaha belum bisa diubah setelah aktif.
- Aturan pajak efektif per outlet dikerjakan di FR-TAX.
- UAT-36 dan UAT-48 baru diuji dari sisi arsip. Tutup hari dan penerimaan transfer menunggu FR-CLS dan FR-TRF. UAT-01 mencakup pemisahan outlet antarusaha.

## FR-AUD · 2 Januari 2027

Kontrak RC2 dan DDS tidak berubah. `readAudit` sekarang aktif. Migrasi lokal `006_audit_local.sql` menambah hak tulis antrean pemberitahuan.

### Perilaku
| Hal | Aturan |
|---|---|
| Rekam | Semua perubahan memakai satu penulis audit dalam transaksi yang sama. Nilai lama dan baru disimpan. Kontak disamarkan, rahasia diganti `[dirahasiakan]` |
| Beri tahu | Perubahan peran, pencabutan sesi dan arsip outlet. Pemilik menerima semuanya, manajer hanya untuk outletnya |
| Kirim | Satu pekerjaan per kejadian, kanal dan penerima. Email dicoba enam kali dengan jeda yang makin panjang, lalu bisa dikirim ulang |
| Kelompokkan | Pemberitahuan sejenis tentang objek yang sama tampil satu baris dengan jumlahnya |
| Tindak lanjuti | Catatan menutup pemberitahuan untuk semua penerima. Kejadian baru membukanya lagi |
| Baca | Hanya pemilik terverifikasi. Pembacaan ikut dicatat sekali per login, filter dan sepuluh menit |

Rute `GET /iam/alerts`, `POST /iam/alerts/{id}/follow` dan `POST /iam/deliveries/{id}/resend` adalah perluasan lokal di luar RC2.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Satu perubahan harga menyimpan dua versi | Satu baris riwayat memuat harga dan versi lama serta baru. Dipanggil langsung dari penulis audit, karena layanan harga belum ada. Perubahan peran dan outlet diuji lewat layanannya |
| Kirim ulang tidak menggandakan kejadian | Jumlah riwayat, event dan pekerjaan sama sebelum dan sesudah dua kali kirim ulang, di API dan browser |
| Gagal menyimpan audit membatalkan perubahan | Peran, operasi dan event tidak berubah |
| Gagal kirim email tidak membatalkan perubahan | Enam kegagalan berturut-turut, perubahan peran tetap tersimpan |
| UAT-56 untuk pemberitahuan | Hak dicabut setelah kejadian dan sebelum email: email tidak dikirim, penyebab `ACCESS_REVOKED` tersimpan |

### Uji atas pengujian
Dua puluh kerusakan sengaja di layanan. Sembilan belas ditolak. Satu tidak terlihat karena kunci unik di database menutupinya: penguncian event saat dibagikan. Dua kelemahan tes ditemukan dan diperbaiki: manajer yang keluar dari satu outlet, dan pencarian usaha setelah worker dinyalakan ulang.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433 dan 56380: `fr-aud-native.log`. Contoh layar: `shots/audit-history.png`, `shots/audit-360.png`.

### Batas
- Perubahan harga lewat layanan diuji lagi di FR-PRC, persetujuan diskon (UAT-11) di FR-DSC. Perangkat pada riwayat menunggu FR-DEV.
- UAT-02 mencakup perubahan peran dan akses. Harga pokok menunggu modul biaya.
- Email bersifat minimal sekali kirim. Bila worker mati tepat setelah mengirim, email yang sama dapat terkirim lagi dengan Message-ID yang sama.
- Pengiriman memakai penerima SMTP lokal. Email eksternal menunggu INI-10B.

## FR-BIL · 2 Januari 2027

Kontrak RC2 dan DDS tidak berubah. `changePlan` dan `getPlan` sekarang aktif. Migrasi lokal `007_billing_local.sql` menambah daftar harga, isi tagihan, kotak masuk pembayaran platform dan uji coba untuk usaha lama.

### Keputusan pemilik produk, 2 Januari 2027
| Paket | Harga per bulan | Outlet | Register |
|---|---|---|---|
| Uji coba 14 hari | Rp0 | 10 | 10 |
| Starter | Rp59.000 | 1 | 1 |
| Business | Rp129.000 | 1 | 3 |
| Professional | Rp249.000 | 2 | 6 |
| Enterprise | Penawaran | Kontrak | Kontrak |

Tenggang 7 hari. Semua angka ada di `public.pos_plan` dengan revisi. Tagihan yang sudah terbit tetap memakai harga dan batas lamanya. Batas 10 register selama uji coba dipilih saat pengerjaan, satu per outlet, karena dokumen tidak menyebut angkanya. Starter dibatasi satu jenis usaha sesuai PRD.

### Perilaku
| Hal | Aturan |
|---|---|
| Mulai | Uji coba dibuat bersama usaha. Paket berbayar mulai saat pembayaran diterima |
| Pilih outlet | Bila outlet melebihi batas, pemilik memilih yang dipertahankan sebelum tagihan dibuat. Sisanya diarsipkan saat paket berlaku |
| Perpanjang | Tagihan terbit 7 hari sebelum habis. Masa baru menyambung dari tanggal akhir, juga bila dibayar saat tenggang. Setelah hanya baca, masa baru mulai hari pembayaran |
| Naik | Bayar selisih untuk hari tersisa, aktif setelah dibayar |
| Turun | Berlaku pada periode berikutnya. Bisa dibatalkan sebelum dibayar. Ditahan bila outlet yang ditutup masih punya shift, pesanan, jatah, stok atau transfer |
| Berhenti | Berakhir di tanggal yang sudah dibayar, tanpa tenggang |
| Tunggakan | Tenggang 7 hari, lalu hanya baca. Membuat dan mengaktifkan outlet ditolak `PLAN_READONLY`. Arsip, riwayat, tim dan pembayaran tetap terbuka |
| Beri tahu | Uji coba hampir habis, tagihan terbit, tenggang, hanya baca dan pembayaran yang perlu diperiksa |

Perubahan karena waktu dijalankan worker setiap menit dan setiap kali data paket dipakai. Worker yang mati tidak membuat hak lama terus berlaku.

Pembayaran platform masuk lewat `POST /api/platform/payments` dengan rahasia sendiri (`PLATFORM_BILLING_SECRET`), tabel sendiri dan batas waktu tanda tangan lima menit. QRIS toko nanti memakai rute, rahasia dan tabel lain. Penyedia belum dipilih, jadi `apps/api/payment-sim.ts` mengirim pemberitahuan bertanda tangan lewat rute yang sama. Simulasi menolak berjalan di luar ruang lokal.

Rute `/iam/subscription`, `/iam/subscription/invoices`, `/iam/subscription/next` dan `/iam/subscription/pay` adalah perluasan lokal di luar RC2.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Dua webhook untuk invoice sama memperpanjang satu periode | Dua pemberitahuan dikirim bersamaan saat mulai dan saat perpanjangan: satu periode. Pembayaran kedua yang sungguhan dicatat untuk diperiksa |
| Cabang yang diarsipkan tetap bisa direkap | Shift, pesanan, dokumen, tutup hari dan mutasi stok identik sebelum dan sesudah penurunan paket. Laporannya tetap tampil di Arsip |
| UAT-52 | Dua permintaan berebut slot terakhir: satu berhasil, tanpa tagihan baru. Diuji dengan outlet, register diuji lagi di FR-DEV |
| UAT-53 | Setelah tenggang, outlet baru ditolak sedangkan arsip, riwayat dan pembayaran tetap jalan. Blokir shift baru serta sinkron struk lama menunggu FR-SHF, FR-OFF dan FR-CLS |

### Uji atas pengujian
Tiga puluh satu kerusakan sengaja di layanan. Tiga puluh ditolak. Satu tidak terlihat karena penguncian baris langganan menutupinya: kunci usaha saat pembayaran masuk. Putaran pertama meloloskan empat kerusakan lain, jadi tes ditambah: penurunan yang belum dibayar, arsip yang hanya sebagian bisa dilakukan, jumlah pemakaian, dan penambahan outlet saat perubahan tertunda.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433 dan 56380: `fr-bil-native.log`. Contoh layar: `shots/billing-trial.png`, `shots/billing-held.png`, `shots/billing-360.png`. Basis tanpa migrasi 007 dinaikkan dua kali berturut-turut: satu uji coba per usaha dan hak sesuai.

### Perbaikan ikutan
Latihan pemulihan sesekali gagal karena membandingkan urutan baris. PostgreSQL boleh menaruh baris pendek di sisa ruang halaman lama saat restore, sehingga isi sama tetapi urutannya berbeda. Hal ini terulang pada database kosong tanpa kode proyek. Sekarang baris diurutkan per tabel sebelum dibandingkan. Baris yang hilang, berubah atau pindah tabel tetap ditolak.

### Batas
- FR-SHF dan FR-DEV wajib memanggil `commercial()` dan `seat()` dari `apps/api/quota.ts` sebelum membuka shift dan membuat register. FR-CLS dan FR-OFF tidak boleh memanggilnya.
- Penyedia pembayaran platform, pengembalian dana ganda dan faktur pajak belum ada. Penyedia dipilih sebelum pilot.
- Enterprise diatur lewat penawaran dan belum bisa diaktifkan dari aplikasi.
- Batas modul per paket, misalnya komisi di Business, diterapkan bersama modulnya.
- Arsip langganan dan batas retensi dikerjakan bersama FR-OPS.

## FR-DEV · 2 Januari 2027

Kontrak RC2 dan DDS tidak berubah. `createRegister`, `issuePairToken`, `pairRegister` dan `blockDevice` sekarang aktif. Migrasi lokal `008_terminal_local.sql` menambah tabel `terminal` (waktu aktif dan tab penulis) serta `device_session` (sesi yang pernah dipakai di perangkat), lalu memberi izin `register.manage` kepada manajer dan pemilik yang sudah ada.

### Perilaku
| Hal | Aturan |
|---|---|
| Buat | Terminal dan laci dibuat dalam satu transaksi dan memakai satu slot paket. Nama unik per outlet |
| Kode | 32 huruf dan angka, sekali pakai, lima menit, hanya untuk terminal dan laci yang dipilih. Kode baru membatalkan kode lama. Database hanya menyimpan digest. Permintaan yang diulang mendapat kode yang sama |
| Pasangkan | Perangkat dikenali lewat cookie HttpOnly bertanda tangan, terpisah dari akun petugas. Epoch naik setiap pemasangan |
| Uji alat | Halaman uji 80 atau 58 mm. Browser tidak bisa melihat kertas dan laci, jadi kepala toko menyatakan keduanya benar. Pernyataan dan pelakunya tercatat |
| Sinkron awal | Data outlet, terminal dan laci ditulis ke IndexedDB, dibaca ulang, lalu dikonfirmasi ke layanan. Satu database per register |
| Aktifkan | Ditolak `TERMINAL_NOT_READY` sampai uji alat dan sinkron awal selesai |
| Satu penulis | Satu tab memegang terminal. Tab lain bisa mengambil alih secara sadar, lalu tab lama ditolak `WRITER_LOST` |
| Pindah | Ditolak `DEVICE_QUARANTINED` beserta jumlahnya bila masih ada shift, jatah atau transaksi yang belum selesai |
| Cabut | Perangkat berhenti saat itu juga dan sesi yang pernah memakainya berakhir, kecuali sesi pelaku. Jatah berstatus `revoked`, stoknya tetap tertahan. Terminal baru lepas setelah semuanya selesai |
| Arsip | Terminal tanpa perangkat bisa diarsipkan agar slotnya kembali. Diperlukan saat turun paket |

Manajer mengelola terminal di outletnya, pemilik perlu verifikasi kedua. Kasir hanya melihat perangkat yang sedang dipakai. Rute `GET /iam/registers`, `POST /iam/registers/{id}/archive` dan `POST /iam/terminal/{printer, sync, activate, writer}` adalah perluasan lokal di luar RC2.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Dua tab pada register sama tidak bisa menerima dua pembayaran | Dua transaksi bersamaan dari dua tab: satu tersimpan. Pengambilalihan menunggu transaksi yang berjalan. Di browser, tab kedua ditolak sampai mengambil alih, lalu tab pertama ditolak |
| Dua register dengan laci sendiri dapat menjual bersamaan | Kedua transaksi berada di dalam prosesnya pada saat yang sama tanpa saling menunggu |
| UAT-09 | Shift kedua di laci yang sama dari koneksi lain ditolak indeks database. Dua register membuka shift masing-masing |
| UAT-51 | Cabut perangkat dengan shift, jatah dan tiga kiriman tertunda. Stok dan jatah tidak berubah, perangkat baru ditolak sampai semuanya selesai |
| UAT-52 | Manajer dan pemilik berebut register terakhir: satu berhasil, tanpa laci tersisa dan tanpa tagihan baru |

### Uji atas pengujian
Empat puluh dua kerusakan sengaja di layanan dan lima di halaman, semuanya ditolak. Putaran pertama meloloskan satu: pencabutan yang juga mengakhiri sesi di perangkat lain. Tesnya ditambah.

### Perbaikan ikutan
Bila jawaban terputus setelah layanan menyimpan, formulirnya bisa sudah hilang dari layar sehingga tidak bisa dikirim ulang. Semua halaman pengaturan sekarang menampilkan tombol **Kirim ulang** dengan kunci operasi yang sama.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433 dan 56380: `fr-dev-native.log`. `CURL_HOME` berisi `ipv4` dipakai lagi karena port 8443 IPv6 milik proyek lain. Contoh layar: `shots/terminal-test.png`, `shots/terminal-held.png`, `shots/terminal-360.png`. Basis tanpa migrasi 008 dinaikkan dua kali berturut-turut: izin bertambah sekali dan hak sesuai.

### Batas
- Belum ada printer, laci atau pemindai fisik yang diuji. Tes browser mengganti dialog cetak. UAT-44 menunggu katalog di FR-SAL dan alat di INT-04.
- Pembayaran, shift, jatah dan sinkron belum punya layanan, jadi barisnya sintetis. FR-SHF, FR-SAL dan FR-CSH wajib memanggil `here()` lalu `writing()` dari `apps/api/terminal.ts` di awal setiap transaksi terminal. Tanpa itu dua tab bisa menulis.
- FR-OFF wajib menahan kiriman dari perangkat yang dicabut dan menyediakan berita acara. Nota pemulihan manual UAT-51 menunggu FR-OFF.
- Data sinkron awal baru berisi identitas terminal. FR-CAT, FR-PRC dan FR-OFF menambahkan isinya. Kunci penulis saat tanpa jaringan dikerjakan di FR-OFF.
- PIN kasir menyusul di bagian berikut.
- Laci yang tidak dipakai belum bisa diarsipkan atau diganti nama.

## PIN kasir (FR-IAM, FR-DEV) · 2 Januari 2027
Keputusan pemilik produk: PIN kasir masuk V1, enam angka. Dasarnya PRD V1 ("PIN cepat terikat perangkat") dan SDD ("PIN lokal hanya membuka sesi perangkat yang sudah diberi izin"). Batas percobaan, masa sesi dan cakupan izin di bawah adalah pilihan implementasi.

Kontrak RC2 dan DDS tidak berubah. Migrasi lokal `009_pin_local.sql` menambah `pos.device_pin` dan `public.pos_pin_session`. Tabel kedua sengaja tanpa RLS: isinya hanya mengurangi hak, jadi harus terbaca dari usaha mana pun.

### Perilaku
| Hal | Aturan |
|---|---|
| Buat | Petugas dengan izin kasir membuat PIN sendiri di terminal aktif, dengan kata sandinya. Angka berurutan dan angka sama semua ditolak. Lima kata sandi salah menahan lima menit |
| Simpan | Hanya HMAC dengan kunci server, usaha, perangkat dan anggota. PIN tidak masuk riwayat, operasi atau log |
| Masuk | Halaman masuk di perangkat terpasang menampilkan nama petugas yang punya PIN di sana, lalu enam angka. Outlet langsung terpilih. Masuk dengan email tetap ada |
| Hak | Hanya `checkout.use` di outlet perangkat, juga untuk manajer. Tim, terminal, usaha baru, undangan dan verifikasi kedua ditolak `PASSWORD_REQUIRED` |
| Salah PIN | Lima kali menahan lima menit. Sepuluh kali mematikan PIN dan tercatat di riwayat. PIN baru memerlukan kata sandi. Petugas lain tidak ikut tertahan |
| Berakhir | Saat browser ditutup, paling lama 24 jam. Ganti petugas mengakhiri sesi sebelumnya di browser itu. Perubahan peran dan pencabutan perangkat membatalkan sesi dan PIN |

### Pembuktian
`tests/pin.ts` menguji layanan, `tests/terminal-browser.ts` menguji layar sentuh 360 piksel sampai 1440 piksel, terang dan gelap. Dua puluh delapan kerusakan sengaja di layanan: putaran pertama meloloskan enam, lalu tes ditambah. Dua tersisa tidak mengubah hasil karena diperiksa lagi di lapisan berikutnya: keanggotaan oleh RLS, tanda tangan perangkat oleh `here()`.

`scripts/native-qa.sh` lulus di salinan dengan port 55433, 56380 dan 25253: `pin-native.log`. Contoh layar: `shots/pin-names.png`, `shots/pin-wrong.png`.

### Perbaikan ikutan
- Pesan gagal masuk di mode gelap memakai teks putih di atas latar terang. axe melaporkan kontras tepat 1:1 sebagai belum pasti, jadi tidak menggagalkan tes. Warnanya diperbaiki dan `tests/axe.ts` sekarang menolaknya.
- Tautan di halaman Sesi aktif setinggi 36 piksel, di bawah target sentuh 44 piksel. Sudah diperbesar.

### Batas
- Masuk dengan PIN memerlukan koneksi. Membuka terminal dengan PIN saat tanpa jaringan dikerjakan di FR-OFF.
- PIN bukan persetujuan atasan. Modul yang memerlukan persetujuan tidak boleh menganggap sesi PIN manajer sebagai persetujuan.
- Petugas membuat PIN di setiap perangkat yang dipakainya.

## FR-OPS · 2 Januari 2027

Kontrak RC2 dan DDS tidak berubah. `grantSupport` dan `revokeGrant` sekarang aktif. Migrasi lokal `010_support_local.sql` menambah daftar petugas, permintaan izin, berkas diagnosa, indeks ID dan hitungan permintaan gagal.

### Keputusan pemilik produk, 2 Januari 2027
| Hal | Keputusan |
|---|---|
| Akses darurat | Disetujui manajer yang membuka tiket dan petugas Rekavell kedua. Hanya kesehatan terminal dan antrean, paling lama 1 jam. Pemilik langsung diberi tahu dan wajib meninjau |
| Izin biasa | Disetujui pemilik, paling lama 4 jam |
| Arsip | 90 hari setelah usaha menjadi hanya baca. Akses staf ditutup, pemilik tetap bisa membaca dan membayar. Tidak ada penghapusan otomatis |

### Perilaku
| Hal | Aturan |
|---|---|
| Petugas | Didaftarkan lewat `pnpm run org operator add EMAIL` oleh pemegang database. Aplikasi tidak punya jalan untuk menambahnya. Wajib kata sandi dan verifikasi kedua. Sesi PIN ditolak |
| Tiket | Dibuat pemilik atau manajer di `/support`. Manajer hanya melihat tiketnya sendiri |
| Izin | Petugas meminta cakupan, lama dan alasan. Keputusan pemilik tersimpan. `grantSupport` menolak penyetuju yang tidak pernah memutuskan, cakupan yang lebih luas dan waktu yang lebih panjang. Persetujuan hangus bila tidak dipakai sehari |
| Lihat | Tiga tampilan baca dari RC2: kesehatan, catatan kejadian dengan nama disamarkan, pengaturan. Tidak ada struk, pelanggan, harga barang atau kontak |
| Terikat | Satu izin hanya berlaku di satu login petugas |
| Berakhir | Saat waktu habis, dicabut, tiket ditutup, petugas keluar atau diberhentikan, atau penyetuju kehilangan perannya. Diperiksa di setiap permintaan, tidak menunggu worker |
| Berkas | Disiapkan worker. Isinya dihapus saat izin berakhir |
| Jejak | Setiap tampilan, berkas dan penolakan tampil untuk pemilik. Penolakan berulang dalam satu menit dicatat sekali |
| Cabut | Pemilik, manajer yang menyetujui keadaan darurat, atau petugas. Pihak lain ditolak `FORBIDDEN` |
| Konflik kepentingan | Petugas yang menjadi anggota usaha itu ditolak `OPERATOR_IS_MEMBER` |
| Dasbor | Usaha berjalan dan berbayar, MRR, tagihan, antrean, masalah 30 hari dan permintaan gagal 24 jam. MRR memakai harga revisi paket yang dibayar dan hanya menghitung langganan aktif |

Rute di bawah `/iam/support` dan `/iam/platform` adalah perluasan lokal di luar RC2.

### Kriteria penerimaan
| Kriteria | Pembuktian |
|---|---|
| Petugas kehilangan akses ke dokumen dan file lama | Sesudah dicabut: tampilan, tautan berkas lama, berkas yang masih antre dan permintaan berkas baru ditolak `GRANT_EXPIRED`. Di browser, akses dicabut saat berkas terbuka: layar dikosongkan dan tautan lama menjawab 403. Lima cara lain berakhirnya izin diuji terpisah |
| Pemilik melihat jejak sesi | Urutan lengkap dibandingkan, termasuk percobaan membuka setelah izin dicabut |
| Tanpa refund dan rekening | Cakupan di luar tiga pilihan RC2 ditolak. Petugas tidak punya keanggotaan, jadi rute usaha menjawab `SCOPE_DENIED` |
| Kuota jual offline | Baris jatah offline identik sebelum dan sesudah pencabutan |
| UAT-01 | Tampilan, catatan dan berkas hanya memuat usaha yang memberi izin. Cache dan pencarian struk menunggu modulnya |
| UAT-02, UAT-56 | Hak dicabut saat berkas menunggu worker: berkas ditutup, penyebab tercatat |
| UAT-58 | Basis uji termasuk tabel baru dipulihkan ke klaster kedua, isinya identik, salinan menolak tulisan dan tidak mengirim apa pun. RPO dan RTO nyata menunggu INI-10B |

### Uji atas pengujian
Tiga puluh enam kerusakan sengaja di layanan. Putaran pertama meloloskan dua. Satu kelemahan tes diperbaiki: tanggal langganan yang dibuka kembali sesudah arsip. Satu tidak mengubah hasil, karena persetujuan petugas kedua diperiksa lagi di baris berikutnya dan oleh database.

### Hasil
`scripts/native-qa.sh` lulus di salinan dengan port 55433, 56380 dan 25253: `fr-ops-native.log`. Contoh layar: `shots/support-open.png`, `shots/support-trail.png`, `shots/support-emergency-360.png`. Basis tanpa migrasi 010 dinaikkan dua kali berturut-turut: hak sesuai. Perintah `operator` diuji pada basis itu, termasuk email yang belum terverifikasi.

### Batas
- Dasbor membaca usaha satu per satu di bawah RLS dan diperbarui setiap 3,2 detik. Cukup untuk pilot, perlu proyeksi bila usaha mencapai ratusan.
- Permintaan gagal dihitung saat database masih bisa ditulis. Gangguan database harus dipantau dari luar, menyusul di INI-10B.
- Nama petugas diambil dari akunnya. Semua petugas punya hak yang sama.
- Email permintaan izin dikirim ke pemilik. Manajer melihat permintaan darurat di halaman Bantuan.
- Ekspor arsip terstruktur menunggu FR-REP. Masa simpan per jenis data dan prosedur penghapusan belum disahkan, jadi tidak ada data yang dihapus. Arsip tidak menutup shift yang masih terbuka, FR-CLS dan FR-OFF perlu mengujinya.
