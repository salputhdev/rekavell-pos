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
- PIN ditolak `DEVICE_REQUIRED` sampai otorisasi perangkat tersedia di FR-DEV.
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
| Kuota | Mengikuti entitlement `outlets`. Selama FR-BIL belum ada, batasnya 10 outlet yang belum diarsipkan, ditetapkan pemilik produk 2 Januari 2027. Contoh layar masih menampilkan batas awal 5 |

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
