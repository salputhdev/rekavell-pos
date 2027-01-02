# Standar perangkat Rekavell POS V1

30 Desember 2026. Pemilik meminta daftar alat disusun dari dokumen penelitian untuk seluruh merchant, bukan dari alat satu merchant. Dokumen ini mencakup 40 profil di PRD V1 bab 08. Rincian per profil ada di [Perangkat-Profil.csv](Perangkat-Profil.csv).

**Belum ada alat fisik yang diuji.** Standar ini menetapkan jenis alat yang disasar, bukan merek yang sudah terbukti cocok.

## Paket dasar, semua profil

| Alat | Standar | Sumber |
|---|---|---|
| Terminal utama | Komputer Windows dengan Chrome atau Edge, profil browser tetap | PRD bab 29 |
| Terminal ringkas | Tablet Android dengan Chrome dan PWA terpasang. Online saja sampai uji offline lulus | PRD bab 29, Riset POS |
| Pemantauan pemilik | Ponsel, iPhone atau iPad. Bukan terminal kasir utama | PRD bab 29 |
| Printer struk | Termal 80 mm untuk kasir tetap, 58 mm untuk terminal ringkas. Keduanya didukung | Ukuran dari PRD bab 29. Pembagiannya pilihan penyusun |
| Laci | Satu per kasir, terhubung ke printer yang kompatibel | PRD bab 29, FR-DEV |
| Cadangan | Cari barang manual, cetak ulang bertanda SALINAN, nota darurat | PRD bab 29, SDD V34 |

## Alat tambahan menurut kebutuhan

Wajib berarti proses pembeda profil itu membutuhkannya. Penentuan ini kesimpulan penyusun dari kolom proses dan kode fitur PRD bab 08, karena PRD tidak merinci alat per profil.

| Alat | Standar | Wajib | Opsional |
|---|---|---|---|
| Pemindai | USB atau Bluetooth HID. Kamera sebagai cadangan | Minimarket, Supermarket, Toko kelontong, Alat tulis, Pakaian, Sepatu, Kosmetik, Elektronik, Ponsel, Aksesori, Buku, Mainan, Frozen food | Parfum, Bahan bangunan, Furnitur, Bakery |
| Timbangan | Model yang adaptornya sudah disetujui. Sebelum ada, berat diketik petugas berizin beserta alasannya | Supermarket, Buah, Laundry | Minimarket |
| Printer label | Untuk FR-RTL. Ukuran label belum ditetapkan di dokumen | Aksesori | Toko kelontong, Alat tulis, Pakaian, Sepatu, Kosmetik, Elektronik, Ponsel, Bakery, Frozen food |
| Dapur | Satu layar KDS atau printer tiket per stasiun | Restoran, Coffee shop, Kedai minuman, Fast food, Cloud kitchen, Steakhouse | Warung makan, Rumah makan Padang, Bakery, Catering, Franchise minuman, Kantin |
| Tablet pramusaji | Tablet Android, online | Restoran | Steakhouse |
| Layar pelanggan | Layar hanya-baca, tanpa harga pokok atau data pelanggan | Fast food | Coffee shop, Kedai minuman |
| Kamera | Kamera ponsel atau tablet. Foto disimpan hanya bila perlu | Laundry sepatu | Ponsel, Salon, Laundry, Percetakan, Penjahit, Pet grooming |

EDC bank dipakai terpisah untuk FR-PAY (P1). Kasir mencatat referensinya, tanpa nomor kartu atau PIN. V1 tidak terhubung langsung ke mesin EDC.

## Set uji minimum

Satu set ini mewakili semua jenis alat di atas, dua outlet, dan dua kasir bersamaan. Jumlahnya pilihan penyusun dari syarat PRD dan INT-04.

| Lokasi | Alat |
|---|---|
| Outlet 1, Kasir 1 | Komputer Windows, printer 80 mm dengan pemotong, pemindai USB, laci |
| Outlet 1, Kasir 2 | Komputer Windows, printer 80 mm dengan pemotong, pemindai USB, laci |
| Outlet 2, Kasir 1 | Tablet Android, printer 58 mm, pemindai Bluetooth, laci |
| Bergantian antar-profil | Satu tablet untuk KDS dan pramusaji, satu printer tiket dapur, satu timbangan, satu printer label, satu layar pelanggan |

Untuk pilot ritel pertama, tiga baris kasir saja sudah cukup. Alat bergantian baru diperlukan saat profil F&B, jasa, atau produk timbang diuji.

## Model yang pernah disebut penelitian

VAL-005 mencatat Sunmi T2, Epson TM-T82, dan pemindai Symbol pada studi Apotek Berkat, yang memakai Olsera. Kajian lain memakai tablet Android dengan printer Bluetooth. Semuanya **kandidat uji**, bukan rekomendasi beli. VAL menegaskan bahwa alat yang berhasil di aplikasi lain belum tentu cocok dengan Rekavell.

## Yang harus diputuskan sebelum membeli

1. **Jalur cetak dan laci.** Dialog cetak browser adalah jalur dasar, tetapi tidak memberi aplikasi kendali atas perintah laci. Bila driver printer membuka laci pada setiap cetakan, struk QRIS dan salinan ikut membukanya, dan itu dilarang SDD V34. Laci otomatis perlu bridge lokal atau SDK vendor. Sebelum itu lulus uji, matikan pembukaan laci di driver dan pakai kunci manual. Putuskan sebelum FR-CSH.
2. **Printer pada tablet.** Pastikan model 58 mm dapat dicetak dari Chrome Android, bukan hanya dari aplikasi vendor.
3. **Timbangan.** Pilih model setelah protokol dan dokumentasinya tersedia. Adaptornya belum dibuat.

## Penerimaan

Alat hanya boleh disebut didukung setelah kombinasi model, OS, browser, driver, firmware, dan sambungannya lulus dan dicatat di [Device.csv](Device.csv).

- Pemindai: 100 kali pindai, nol di depan tetap utuh, tidak ada yang hilang, p95 paling lama 300 ms (UAT-44).
- Printer: kertas habis, sambungan putus, nama panjang, cetak ulang dengan nomor yang sama (UAT-16).
- Laci: hanya terbuka untuk tunai. QRIS, salinan, dan pembatalan tidak membukanya (UAT-16).
- Dua kasir: berebut stok terakhir dari dua terminal (UAT-49).
- Terminal: dua tab, layar terkunci, dan mulai ulang.

Pengujian ini dikerjakan di INT-04 dan INT-08, sesudah fiturnya tersedia. PRD mewajibkan minimal satu konfigurasi lulus untuk setiap profil yang dijual.

## Uji fisik yang ditunda

Keputusan pemilik produk, 2 Januari 2027: uji alat fisik ditunda sampai alatnya tersedia. Pengembangan V1 tetap berjalan. Pilot tetap menunggu uji ini.

| Yang belum terbukti | Asal | Diuji saat alat ada |
|---|---|---|
| Halaman uji cetak keluar utuh di kertas 80 mm dan 58 mm | FR-DEV | Cetak dari Terminal kasir di Windows dan Android. Periksa lebar baris, pemotongan kertas dan sisa kertas kosong |
| Laci yang terdaftar cocok dengan laci di meja dan bisa dibuka | FR-DEV | Cocokkan nama laci, lalu buka dengan kunci atau lewat printer |
| Pemasangan, sinkron awal dan satu tab penulis di perangkat kasir asli | FR-DEV | Dua tab, layar terkunci dan mulai ulang |
| 100 pemindaian dengan p95 paling lama 300 ms | UAT-44, FR-SAL | Pemindai USB dan Bluetooth dengan katalog setara toko |

Catat hasilnya di [Device.csv](Device.csv). Sampai lulus, jangan menyebut model alat apa pun didukung.

Aturan satu tab pada transaksi sungguhan tidak termasuk penundaan ini, karena tidak membutuhkan alat. Ujinya dikerjakan di FR-SHF, FR-SAL dan FR-CSH.
