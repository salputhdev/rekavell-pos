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
