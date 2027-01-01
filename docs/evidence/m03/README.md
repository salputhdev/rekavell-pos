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
