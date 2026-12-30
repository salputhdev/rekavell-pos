# Rekavell POS · Product Requirements Document V1

Retail, F&B dan Services

**28 Desember 2026 · Revisi 1.0 · Spesifikasi untuk pengembangan**

## Daftar isi

- [01 · Kendali dokumen](#bab-01)
- [02 · Ringkasan eksekutif](#bab-02)
- [03 · Visi dan misi](#bab-03)
- [04 · Masalah yang diselesaikan](#bab-04)
- [05 · Pasar dan kompetitor](#bab-05)
- [06 · Posisi produk](#bab-06)
- [07 · Model bisnis dan monetisasi](#bab-07)
- [08 · Cakupan industri](#bab-08)
- [09 · Persona pengguna](#bab-09)
- [10 · Pemangku kepentingan dan peran](#bab-10)
- [11 · Batas produk](#bab-11)
- [12 · Arsitektur produk](#bab-12)
- [13 · Arsitektur modul](#bab-13)
- [14 · Inventaris fitur](#bab-14)
- [15 · Persyaratan fungsional](#bab-15)
- [16 · Persyaratan nonfungsional](#bab-16)
- [17 · Proses bisnis menyeluruh](#bab-17)
- [18 · Aturan dan rumus bisnis](#bab-18)
- [19 · Cerita pengguna dan kriteria terima](#bab-19)
- [20 · Perjalanan pengguna](#bab-20)
- [21 · Arsitektur informasi](#bab-21)
- [22 · Peta navigasi](#bab-22)
- [23 · Inventaris layar](#bab-23)
- [24 · Matriks hak akses](#bab-24)
- [25 · Model data dan ERD konseptual](#bab-25)
- [26 · Siklus transaksi dan status](#bab-26)
- [27 · Persediaan dan keuangan](#bab-27)
- [28 · Offline dan sinkronisasi](#bab-28)
- [29 · Kompatibilitas perangkat](#bab-29)
- [30 · API dan integrasi](#bab-30)
- [31 · Keamanan dan pelindungan data](#bab-31)
- [32 · Multi-tenancy dan SaaS](#bab-32)
- [33 · Kegagalan dan pemulihan proses](#bab-33)
- [34 · Performa dan skalabilitas](#bab-34)
- [35 · Cadangan dan pemulihan bencana](#bab-35)
- [36 · Strategi pengujian dan UAT](#bab-36)
- [37 · Indikator keberhasilan](#bab-37)
- [38 · Tahapan pengembangan](#bab-38)
- [39 · Risiko dan mitigasi](#bab-39)
- [40 · Kriteria rilis](#bab-40)
- [41 · Migrasi V1 ke V2](#bab-41)
- [42 · Glosarium dan referensi](#bab-42)

<a id="bab-01"></a>

## 01 · Kendali dokumen

### Keputusan produk dan batas persetujuan

Dokumen ini mendefinisikan hasil yang harus dibuktikan oleh tim produk, teknik, desain, QA dan calon pengguna sebelum peluncuran.

| Atribut | Keputusan |
| --- | --- |
| Identitas | REK-POS-V1 · Revisi 1.0 · 28 Desember 2026 · Indonesia · Bahasa Indonesia |
| Status | Cakupan disepakati untuk penyusunan PRD. Persetujuan teknis, kebijakan komersial, UAT dan rilis produksi masih terbuka. |
| Pemilik keputusan | Pemilik produk Rekavell menentukan cakupan. Pimpinan teknik mencatat keputusan desain. QA, operasional dan wakil merchant menandatangani hasil uji. |
| Riwayat | Revisi pertama memperluas riset satu terminal menjadi tiga kategori, banyak outlet dan banyak kasir. Stack web TypeScript menggantikan usulan teknis awal. |
| Pengendalian | Markdown menjadi sumber untuk perubahan. Catat ID terdampak, alasan, migrasi dan uji regresi. Terbitkan PDF dengan nomor revisi yang sama. |

<a id="bab-02"></a>

## 02 · Ringkasan eksekutif

### Hasil yang diharapkan

Pemilik dapat mencocokkan penjualan, stok, uang kas dan pencairan tiap cabang. Kasir dapat menjual barang saat jaringan terganggu. Restoran mengendalikan tiket produksi dan usaha jasa dapat menelusuri barang pelanggan hingga diserahkan.

> **Cara memakai spesifikasi.** Bab 08 memilih profil usaha. Bab 14–15 menghubungkan kode fitur, pemilik proses dan kriteria terima. Bab 23 menjadi daftar layar untuk desain. Bab 36 dan 40 menentukan bukti rilis.

Angka performa, harga simulasi dan batas operasional di dokumen ini adalah usulan validasi. Belum ada hasil uji aplikasi atau persetujuan produksi. Nama Rekavell POS bersifat sementara.

<a id="bab-03"></a>

## 03 · Visi dan misi

### Visi dan masalah di lapangan

Visi produk adalah membuat satu kejadian bisnis dapat ditelusuri dari pekerjaan petugas hingga laporan yang dipakai pemilik untuk mengambil keputusan.

### Misi produk

Kurangi input ulang dengan menghubungkan penjualan, pembayaran, perubahan fisik dan laporan memakai identitas dokumen yang konsisten. Izinkan tiap usaha memilih proses operasionalnya, sambil mempertahankan aturan bukti yang sama.

<a id="bab-04"></a>

## 04 · Masalah yang diselesaikan

| Masalah yang diuji | Perilaku wajib | Bukti perbaikan |
| --- | --- | --- |
| Uang di laci berbeda dari omzet | Pisahkan tunai, refund, setoran dan pembayaran digital. | Petugas dapat menjelaskan selisih sampai ke bukti dan shift. |
| Stok habis meski layar menunjukkan tersedia | Pisahkan barang layak, alokasi pesanan, jatah terminal, transit dan karantina. | Dua kasir tidak menjual hak yang sama atas unit terakhir. |
| Dapur memasak dua kali | Hanya kirim perubahan tiket dan simpan konfirmasi stasiun. | Kirim ulang tidak menambah jumlah produksi. |
| Pelanggan jasa ditagih penuh meski sudah DP | Tautkan DP dan pemakaian paket ke nomor kerja. | Sisa tagihan sesuai riwayat dan barang hanya diserahkan sekali. |
| Perangkat putus saat bayar | Pisahkan status penyimpanan, pembayaran, cetak dan sinkronisasi. | Kasir dapat menentukan tindakan aman setelah restart. |

### Validasi di tempat usaha

Amati satu periode ramai, satu pembatalan dan satu penutupan per kategori. Minta izin memakai data contoh yang disamarkan. Catat langkah, waktu, kesalahan dan biaya koreksi. Ulangi tugas pada prototipe dengan petugas baru dan berpengalaman.

> **Keputusan.** Jika suatu profil memerlukan proses wajib yang belum lulus, tunda aktivasi profil itu. Simpan kebutuhan baru sebagai perubahan terukur dengan pemilik dan tes.

<a id="bab-05"></a>

## 05 · Pasar dan kompetitor

### Pasar Indonesia dan alasan memilih produk

BI mencatat 53,47 juta merchant QRIS pada November 2026 [01]. Angka tersebut menunjukkan jangkauan pembayaran digital. Besarnya permintaan POS berbayar masih perlu diuji.

| Pembanding | Penawaran yang diamati | Implikasi bagi Rekavell |
| --- | --- | --- |
| Kasir Pintar [02] | Pro mulai Rp55.500 per bulan. Mendukung variasi satuan [03]. | Uji impor stok dan konversi per kemasan sejak awal. |
| Olsera [04] | Basic Rp1.288.000 per tahun pada halaman harga, sebelum PPN. Vendor juga menawarkan alur dapur [05]. | Berikan simulasi biaya total beserta perangkat dan modul. |
| majoo [06] | Starter Rp249.000 per outlet per bulan pada riset awal. Paket membedakan terminal dan kemampuan inventori. | Nyatakan kuota terminal dan perbedaan fitur sejak pemilihan paket. |
| Moka [07] | Basic Rp299.000 dan Pro Rp499.000 per outlet per bulan. | Bandingkan waktu onboarding, penggunaan dan bantuan setelah pembelian. |

Cuplikan harga publik 28 Desember 2026. Masa tagihan, pajak, promosi, perangkat dan akses fitur berbeda. Konfirmasi ulang saat penawaran. Dokumentasi vendor belum membuktikan kepuasan, pangsa pasar atau keunggulan relatif.

<a id="bab-06"></a>

## 06 · Posisi produk

### Posisi produk yang akan diuji

Untuk usaha yang tumbuh dari satu ke beberapa laci, tawarkan penelusuran selisih kas dan stok. Demo wajib memuat internet terputus, pengiriman ulang, retur rusak serta tutup kas. Ukur waktu menyelesaikan masalah berdasarkan catatan nyata.

> **Uji permintaan.** Rekrut sedikitnya dua kandidat per kategori prioritas. Minta mereka memilih paket setelah melihat total biaya tahun pertama. Catat alasan menolak, komitmen uji berbayar dan kebutuhan yang belum terpenuhi.

<a id="bab-07"></a>

## 07 · Model bisnis dan monetisasi

### Paket, pendapatan dan biaya layanan

Usulan harga berikut adalah bahan eksperimen dalam rupiah. Seluruh batas disimpan sebagai hak paket berversi dan dapat disesuaikan tanpa mengubah kode kasir.

| Paket uji | Harga per bulan | Batas awal dan manfaat |
| --- | --- | --- |
| Latihan | Rp0 | Satu toko data contoh. Ekspor contoh dan reset latihan. Tanpa pembayaran nyata. |
| Starter | Rp59.000 | Satu outlet, satu register dan satu profil. Transaksi, kas, stok, ekspor dan offline terbatas. |
| Business | Rp129.000 | Satu outlet, tiga register, seluruh modul V1 yang sesuai profil, komisi, transfer lokasi dan laporan. |
| Professional | Rp249.000 | Dua outlet, enam register total, lintas profil, rekap cabang dan prioritas bantuan. |
| Enterprise | Penawaran | Kontrak berbasis entitas, outlet, integrasi dan dukungan. Aktivasi sesuai modul yang telah lolos pengujian. |

### Siklus pelanggan

**Alur**  Uji coba → Berlangganan → Perpanjang → Tenggang → Baca saja

Usulan trial 14 hari dan tenggang 7 hari. Tampilkan tanggal serta zona waktu berakhir saat pemilihan. Perubahan harga tidak berlaku surut. Tunjukkan selisih tagihan sebelum upgrade. Berhenti memperpanjang berlaku akhir periode yang sudah dibayar.

### Perhitungan kelayakan

MRR adalah jumlah biaya berulang aktif yang dinormalisasi bulanan setelah diskon berulang, di luar pajak dan biaya sekali bayar. Contoh 50 pelanggan Business tanpa diskon memberi Rp6.450.000 per bulan. Pisahkan transaksi merchant, pendapatan Rekavell dan kas yang diterima.

> **Syarat penetapan harga.** Ukur biaya hosting, dukungan, pesan, penyimpanan, pembayaran langganan dan onboarding per tenant. Uji margin kontribusi tiap paket. Persetujuan harga final berada pada pemilik produk.

<a id="bab-08"></a>

## 08 · Cakupan industri

### 01  /  Retail

Profil mengatur rekomendasi menu, data dan alur saat onboarding. Kode di kolom terakhir merujuk spesifikasi utama pada bab 15.

| Profil usaha | Proses pembeda yang wajib diuji | Fitur |
| --- | --- | --- |
| 01  Minimarket | Penjualan cepat per barcode dan promo | SAL DSC |
| 02  Supermarket | Banyak laci dan produk timbang | DEV SHF PRC |
| 03  Toko kelontong | Pecah dus menjadi unit eceran | PRC RCV |
| 04  Alat tulis | Harga per kotak dan satuan | CAT PRC |
| 05  Pakaian | Stok per warna dan ukuran | CAT RET |
| 06  Sepatu | Penukaran ukuran dan merek | CAT RET |
| 07  Kosmetik | Lot kedaluwarsa dan penarikan | LOT STK |
| 08  Parfum | Isi ulang per ml dan resep campuran | PRC PRD |
| 09  Elektronik | Serial dan garansi per unit | LOT RTL |
| 10  Ponsel | IMEI, trade-in dan penilaian unit | LOT RTL |
| 11  Aksesori | Paket hadiah dan label | DSC RTL |
| 12  Buku | Pencarian ISBN dan kategori | CAT SAL |
| 13  Bahan bangunan | Satuan panjang dan harga proyek | PRC DSC |
| 14  Furnitur | Pesanan khusus dengan uang muka | RTL DEP |
| 15  Mainan | Varian dan paket komponen | CAT DSC |

> Produk timbang menggunakan kuantitas desimal. Integrasi timbangan bergantung model yang diuji. Trade-in perlu dokumen penerimaan dan persetujuan nilai.

### 02  /  Food & Beverage

Profil mengatur rekomendasi menu, data dan alur saat onboarding. Kode di kolom terakhir merujuk spesifikasi utama pada bab 15.

| Profil usaha | Proses pembeda yang wajib diuji | Fitur |
| --- | --- | --- |
| 16  Restoran | Pesan per meja dan pisah tagihan | TBL KIT |
| 17  Coffee shop | Resep per ukuran dan tambahan shot | MNU KIT |
| 18  Warung makan | Mode cepat dan bayar di depan | FUL CSH |
| 19  Rumah makan Padang | Porsi dan kombinasi lauk | MNU DSC |
| 20  Bakery | Hasil produksi dan sisa per lot | PRD LOT |
| 21  Kedai minuman | Batas topping dan gula | MNU KIT |
| 22  Fast food | Tiket dan nomor panggil | KIT FUL |
| 23  Food court | Pisah kios dan rekap bagian penjualan | OUT REP |
| 24  Catering | Jumlah, tanggal kirim dan DP | FUL DEP |
| 25  Cloud kitchen | Sumber order manual dan stasiun | FUL KIT |
| 26  Frozen food | Kemasan dan lot tertua yang layak | LOT PRC |
| 27  Buah | Berat desimal dan harga per kg | PRC SAL |
| 28  Steakhouse | Pilihan kematangan ke dapur | MNU KIT |
| 29  Franchise minuman | Resep baku outlet satu bisnis | MNU OUT |
| 30  Kantin | Paket makan prabayar tertutup | CRM DEP |

> Food court V1 memakai satu pemilik usaha dan rekap per kios. Perjanjian antarentitas masuk V2. Sumber kanal boleh dicatat manual sampai konektor disetujui.

### 03  /  Services

Profil mengatur rekomendasi menu, data dan alur saat onboarding. Kode di kolom terakhir merujuk spesifikasi utama pada bab 15.

| Profil usaha | Proses pembeda yang wajib diuji | Fitur |
| --- | --- | --- |
| 31  Barbershop | Antrean dan komisi barber | BKG COM |
| 32  Salon | Kursi, terapis dan durasi | BKG JOB |
| 33  Laundry | Berat, status dan pengambilan | JOB PRC |
| 34  Laundry sepatu | Foto kondisi awal dan akhir | JOB RET |
| 35  Spa dan pijat | Ruang, waktu dan terapis | BKG COM |
| 36  Studio fotografi | Slot studio, paket dan DP | BKG DEP |
| 37  Percetakan | Spesifikasi dan persetujuan biaya | JOB DEP |
| 38  Fotokopi | Tarif bertingkat per lembar | PRC JOB |
| 39  Penjahit | Ukuran, fitting dan revisi | JOB BKG |
| 40  Pet grooming | Profil hewan dan riwayat layanan | JOB CRM |

> Satuan jasa dapat berupa waktu, lembar, berat atau sesi. Foto hanya disimpan bila diperlukan. Ketersediaan staf dan sumber daya diperiksa bersamaan.

### Syarat aktivasi profil

Pemilik memeriksa konfigurasi dengan contoh order, pembatalan dan penutupan hari. QA memeriksa efek stok, pembayaran dan hak akses. Perubahan profil tidak boleh menghapus bukti lama atau menyembunyikan dokumen aktif.

<a id="bab-09"></a>

## 09 · Persona pengguna

### Pengguna dan pemilik keputusan

Persona merupakan hipotesis desain untuk divalidasi. Peran teknis ditetapkan per organisasi dan outlet. Satu orang dapat menjalankan beberapa fungsi sesuai aturan pemisahan tugas.

| Pengguna | Situasi kerja | Ukuran keberhasilan |
| --- | --- | --- |
| Pemilik usaha | Mengawasi tiga lokasi dari ponsel saat tidak berada di toko. | Menemukan selisih dan bukti sumber tanpa meminta rekap ulang. |
| Kasir | Antrean memanjang dan internet tidak stabil. | Menyelesaikan transaksi yang aman dan tahu kapan harus menunggu. |
| Kepala toko | Mengawasi penutupan beberapa laci. | Menyetujui pengecualian dengan alasan dan petugas yang jelas. |
| Petugas stok | Kiriman pemasok datang sebagian. | Mengetahui jumlah diterima, rusak dan masih ditunggu. |
| Pramusaji dan dapur | Pesanan satu meja berubah beberapa kali. | Mengirim tambahan sekali tanpa duplikasi produksi. |
| Resepsionis dan teknisi | Pekerjaan melewati pergantian staf. | Membuktikan kondisi, status dan sisa pembayaran. |
| Keuangan | QRIS sukses hari ini, dana masuk kemudian. | Mencocokkan rekening dan batch tanpa mengubah laci. |
| Admin Rekavell | Tenant melaporkan sinkronisasi gagal. | Mendiagnosis masalah dengan akses data minimum. |

<a id="bab-10"></a>

## 10 · Pemangku kepentingan dan peran

> **Tanggung jawab.** Pemilik merchant mengesahkan konfigurasi, pajak, migrasi dan kebijakan retur. Rekavell memelihara isolasi data, ketersediaan dan pemulihan. Pelanggan akhir berhak menerima bukti dan jalur pengaduan.

<a id="bab-11"></a>

## 11 · Batas produk

### Batas produk dan urutan prioritas

Target rilis mencakup semua fitur yang tercantum untuk versi ini. Prioritas menentukan urutan pengerjaan dan syarat membuka profil usaha.

| Prioritas | Arti operasional |
| --- | --- |
| P0 | Wajib lulus sebelum membuka pilot terkait. Fitur lintas sistem seperti isolasi, uang dan pemulihan selalu wajib. Modul khusus hanya menjadi syarat bagi profil yang menggunakannya. |
| P1 | Dapat menyusul pilot awal, wajib selesai sebelum versi dinyatakan lengkap. Bila dipakai profil pilot, fitur tersebut menjadi syarat pilot itu. |
| Di luar versi | Tidak dijual sebagai kemampuan tersedia. Perubahan cakupan perlu keputusan produk, implikasi migrasi dan bukti pengujian. |

### Komitmen versi ini

Tiga kategori, 40 profil, banyak tenant, outlet dan register, administrasi SaaS, gudang dasar, laci terpisah serta laporan operasional. Sejak pilot, uji minimal dua outlet dan dua register bersamaan di salah satu outlet. Modul sektor bisa aktif bersamaan pada satu bisnis.

### Batas yang harus terlihat di penawaran

Website responsif dan PWA untuk komputer, tablet serta ponsel. Offline terbatas pada transaksi tunai terotorisasi dan cetak lokal yang didukung. Tidak ada jaminan untuk semua printer atau sinkronisasi saat browser ditutup. QRIS baru, refund dan perubahan data pusat memerlukan koneksi.

Buku besar, konsolidasi badan hukum, kredit grosir, penggajian penuh, portal API publik, otomasi marketplace, rental aset, resep apotek dan aplikasi native berada di luar V1. Laporan operasional tidak boleh diberi label laporan keuangan yang diaudit.

> **Keputusan yang masih perlu disahkan.** Pilih perangkat, penyedia pembayaran, mitra pilot, tarif paket, masa simpan, aturan wilayah dan toleransi gangguan sebelum aktivasi komersial.

<a id="bab-12"></a>

## 12 · Arsitektur produk

### Arsitektur aplikasi web

Satu backend modular menjadi otoritas data pusat. Terminal mempunyai penyimpanan lokal dan kemampuan terbatas yang disetujui sebelumnya. Gunakan TypeScript untuk kontrak lintas lapisan.

**Alur**  Next.js PWA → NestJS API → Modul domain → PostgreSQL

| Lapisan | Tanggung jawab dan batas |
| --- | --- |
| Next.js App Router | Halaman pemilik, staf dan platform. Client Components untuk terminal. Muat aset inti kasir lewat service worker Serwist. Pisahkan cache tiap versi dan identitas [11]. |
| Antarmuka | Tailwind CSS dan shadcn/ui sebagai dasar desain. TanStack Table untuk daftar, ECharts untuk laporan, React Hook Form dan Zod untuk input. |
| State | TanStack Query untuk salinan server, Zustand untuk interaksi sementara. Dexie di IndexedDB menyimpan keranjang yang perlu pulih, transaksi, jatah dan antrean [12–13]. |
| NestJS dan Node LTS | REST API, sesi Better Auth terverifikasi, kebijakan akses dan aturan bisnis. Validasi ulang di server. Uji kompatibilitas integrasi sebelum memilih versi stabil. |
| PostgreSQL dan Drizzle | Transaksi untuk perubahan internal terkait. Gunakan constraint, penguncian saldo, kebijakan baris dan migrasi terkontrol [14–16]. |
| Redis dan BullMQ | Cache sementara dan pekerjaan yang dapat diulang. Tabel outbox menyimpan niat pengiriman. Hilangnya Redis tidak boleh menghilangkan penjualan. |
| Socket.IO dan R2 | Notifikasi setelah commit. Muat ulang versi sah setelah reconnect. Dokumen tersimpan privat, unduhan berizin dan berumur pendek. |
| Pengiriman | Monorepo pnpm dan Turborepo, Docker, Nginx, GitHub Actions, Vitest, Playwright dan Sentry dengan penyamaran data. |

> **Rilis PWA.** Simpan versi schema lokal bersama antrean. Tunda aktivasi pembaruan yang memutus kompatibilitas sampai shift aman. Jangan memaksa muat ulang ketika transaksi sedang dibayar.

<a id="bab-13"></a>

## 13 · Arsitektur modul

### Batas modul dan kepemilikan data

Satu modul memiliki otoritas tulis atas tiap kelompok data. Modul lain menggunakan kontrak internal. Seluruh kejadian bisnis menyertakan ID perusahaan, outlet jika relevan dan korelasi.

| Modul | Pemilik catatan | Konsumen |
| --- | --- | --- |
| Identity dan Platform | Keanggotaan, paket dan kuota | Seluruh endpoint dan pekerjaan latar |
| Catalog dan Pricing | Versi SKU, satuan, aturan pajak, promosi | Kasir, dapur, kanal dan impor |
| Sales | Order, baris dan status pemenuhan | Pembayaran, retur dan pelaporan |
| Payments | Upaya, penerimaan, refund dan batch | Penjualan, kas, rekonsiliasi |
| Inventory | Mutasi, lokasi, reservasi dan lot | Pembelian, produksi, penjualan |
| Register | Shift, kas, jatah dan sinkronisasi | Tutup hari dan pemantauan |
| F&B dan Services | Tiket, resep, jadwal dan pekerjaan | Pemenuhan, komisi dan laporan |
| Audit dan Reporting | Bukti aksi dan proyeksi baca | Pemilik, operasional dan auditor |

### Kontrak transaksi

Sales meminta validasi Inventory dan Payments dalam transaksi basis data yang sama untuk finalisasi. Jika satu langkah internal gagal, batalkan seluruh efek internal. Hubungan eksternal berjalan di luar transaksi. Rekam status penyedia yang sah dan pulihkan finalisasi dengan kunci yang sama.

> **Repositori.** apps/web, apps/api dan apps/worker berbagi packages/contracts, domain, database, offline, printing, ui dan testing. Pisahkan paket browser dari akses database dan rahasia server.

<a id="bab-14"></a>

## 14 · Inventaris fitur

### Indeks kebutuhan · 01–13

FR adalah kebutuhan fungsional. Kode pendek yang sama dipakai pada UI, penerimaan, audit dan pengujian. Urutan mengikuti pengelompokan proses.

| ID | Fitur dan prioritas | Klasifikasi |
| --- | --- | --- |
| FR-ORG | P0  /  Pendaftaran usaha | V1 |
| FR-IAM | P0  /  Akses dan identitas | V1 |
| FR-OUT | P0  /  Outlet dan lokasi stok | V1 |
| FR-DEV | P0  /  Registrasi terminal | V1 |
| FR-CAT | P0  /  Katalog dan impor | V1 |
| FR-PRC | P0  /  Satuan dan harga bertingkat | V1 |
| FR-SUP | P0  /  Pemasok dan pesanan beli | V1 |
| FR-RCV | P0  /  Penerimaan dan klaim | V1 |
| FR-LOT | P1  /  Lot, masa simpan dan nomor seri | V1 |
| FR-STK | P0  /  Kartu stok dan opname | V1 |
| FR-TRF | P0  /  Transfer antarlokasi | V1 |
| FR-SHF | P0  /  Buka shift dan laci | V1 |
| FR-SAL | P0  /  Keranjang dan pemindaian | V1 |

> **Pelacakan.** Contoh FR-TRF berpasangan dengan UI-TRF dan AC-TRF. Catat perubahan pada kode yang sama selama makna bisnisnya tetap. Beri ID baru untuk perilaku yang tidak kompatibel.

### Indeks kebutuhan · 14–26

FR adalah kebutuhan fungsional. Kode pendek yang sama dipakai pada UI, penerimaan, audit dan pengujian. Urutan mengikuti pengelompokan proses.

| ID | Fitur dan prioritas | Klasifikasi |
| --- | --- | --- |
| FR-DSC | P0  /  Diskon, voucher dan paket | V1 |
| FR-TAX | P0  /  Pajak, biaya layanan dan struk | V1 |
| FR-CSH | P0  /  Pembayaran tunai dan bukti jual | V1 |
| FR-QRP | P0  /  Pembayaran QRIS dinamis | V1 |
| FR-PAY | P1  /  Pembayaran campuran dan EDC | V1 |
| FR-RET | P0  /  Retur, penukaran dan refund | V1 |
| FR-MOV | P0  /  Kas masuk dan keluar | V1 |
| FR-CLS | P0  /  Tutup shift dan tanggal usaha | V1 |
| FR-REC | P0  /  Rekonsiliasi pencairan | V1 |
| FR-OFF | P0  /  Penjualan offline terbatas | V1 |
| FR-CRM | P1  /  Pelanggan dan program loyalitas | V1 |
| FR-REP | P0  /  Dasbor dan laporan operasional | V1 |
| FR-AUD | P0  /  Audit dan pemberitahuan | V1 |

> **Pelacakan.** Contoh FR-TRF berpasangan dengan UI-TRF dan AC-TRF. Catat perubahan pada kode yang sama selama makna bisnisnya tetap. Beri ID baru untuk perilaku yang tidak kompatibel.

### Indeks kebutuhan · 27–38

FR adalah kebutuhan fungsional. Kode pendek yang sama dipakai pada UI, penerimaan, audit dan pengujian. Urutan mengikuti pengelompokan proses.

| ID | Fitur dan prioritas | Klasifikasi |
| --- | --- | --- |
| FR-BIL | P0  /  Langganan platform | V1 |
| FR-OPS | P0  /  Pengelolaan SaaS dan bantuan | V1 |
| FR-RTL | P1  /  Label, garansi dan pesanan khusus | V1 |
| FR-MNU | P0  /  Menu, resep dan pilihan | V1 |
| FR-KIT | P0  /  Tiket dapur, bar dan antrean | V1 |
| FR-TBL | P0  /  Meja, reservasi dan open bill | V1 |
| FR-FUL | P1  /  Kanal dan pemenuhan pesanan | V1 |
| FR-PRD | P1  /  Produksi batch dan limbah | V1 |
| FR-BKG | P0  /  Jadwal, reservasi dan antrean | V1 |
| FR-JOB | P0  /  Penerimaan dan perintah kerja | V1 |
| FR-DEP | P0  /  Uang muka dan paket layanan | V1 |
| FR-COM | P1  /  Komisi dan kinerja staf | V1 |

> **Pelacakan.** Contoh FR-TRF berpasangan dengan UI-TRF dan AC-TRF. Catat perubahan pada kode yang sama selama makna bisnisnya tetap. Beri ID baru untuk perilaku yang tidak kompatibel.

<a id="bab-15"></a>

## 15 · Persyaratan fungsional

### Spesifikasi · ORG  /  IAM  /  OUT

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-ORG   ·   Pendaftaran usaha   /   P0

**Pemilik** memulai proses dengan data berikut. Nama usaha, sektor, zona waktu, IDR.

**Alur**  Verifikasi email → Buat usaha → Pilih modul → Coba transaksi

**Aturan.** Pisahkan data latihan dan data aktif. Buat keanggotaan pemilik dan outlet pertama dalam satu transaksi. **Pengecualian.** Jika pembuatan gagal, lanjut dari langkah tersimpan dengan kunci yang sama.

> **AC-ORG**   Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

### FR-IAM   ·   Akses dan identitas   /   P0

**Pemilik** memulai proses dengan data berikut. Email staf, peran, outlet, masa undangan.

**Alur**  Undang → Terima → Buka sesi → Cabut akses

**Aturan.** Satu akun dapat memiliki peran berbeda per usaha. Periksa hak saat tindakan dan saat unduh. MFA wajib untuk akun istimewa. **Pengecualian.** Undangan kedaluwarsa perlu diterbitkan ulang. Sesi online yang dicabut kehilangan akses pada permintaan berikut.

> **AC-IAM**   Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

### FR-OUT   ·   Outlet dan lokasi stok   /   P0

**Pemilik** memulai proses dengan data berikut. Kode outlet, alamat, zona, jam tutup, gudang.

**Alur**  Buat outlet → Kaitkan gudang → Tetapkan staf → Aktifkan

**Aturan.** Satu lokasi fisik memiliki satu pemilik saldo. Setiap outlet memiliki tanggal usaha dan aturan pajak efektif. **Pengecualian.** Arsip ditolak jika ada shift, transfer atau pesanan terbuka. Tampilkan semua penghalang.

> **AC-OUT**   Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

### Spesifikasi · DEV  /  CAT  /  PRC

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-DEV   ·   Registrasi terminal   /   P0

**Kepala toko** memulai proses dengan data berikut. Outlet, kode aktivasi sekali pakai, laci, printer.

**Alur**  Pasangkan → Uji alat → Sinkron awal → Aktifkan

**Aturan.** Batasi satu sesi penulis per register dan satu shift aktif per laci. Bedakan ID perangkat dari ID staf. **Pengecualian.** Perangkat hilang masuk karantina. Jangan alihkan jatah stok offline sebelum rekonsiliasi.

> **AC-DEV**   Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

### FR-CAT   ·   Katalog dan impor   /   P0

**Admin katalog** memulai proses dengan data berikut. SKU, varian, jenis, barcode, kategori, satuan, harga.

**Alur**  Unggah → Validasi → Pratinjau → Terbitkan

**Aturan.** Bedakan produk fisik, bahan, jasa dan menu. Simpan barcode sebagai teks. Kombinasi kode dan satuan menunjuk satu varian aktif per usaha. **Pengecualian.** Laporkan nomor baris bermasalah. Jangan aktifkan impor parsial tanpa keputusan eksplisit.

> **AC-CAT**   Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

### FR-PRC   ·   Satuan dan harga bertingkat   /   P0

**Admin katalog** memulai proses dengan data berikut. Unit dasar, rasio, daftar harga, batas kuantitas, periode.

**Alur**  Pilih unit → Tentukan harga → Simulasikan → Terbitkan

**Aturan.** Rasio harus positif. Dahulukan harga outlet untuk unit dan tingkat yang cocok. Simpan versi harga, faktor serta aturan terpilih di baris jual. **Pengecualian.** Tolak rentang yang tumpang tindih. Keranjang lama perlu persetujuan ulang setelah perubahan total.

> **AC-PRC**   Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

### Spesifikasi · SUP  /  RCV  /  LOT

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-SUP   ·   Pemasok dan pesanan beli   /   P0

**Pembelian** memulai proses dengan data berikut. Pemasok, SKU, kuantitas, biaya, estimasi tiba.

**Alur**  Buat PO → Minta persetujuan → Kirim → Pantau sisa

**Aturan.** Pesanan beli yang disetujui mengikat harga versi tersebut. Stok bertambah setelah penerimaan. Catat referensi pembayaran pemasok terpisah. **Pengecualian.** Revisi jumlah mengikuti persetujuan baru. Tutup sisa dengan alasan yang terlihat pada riwayat.

> **AC-SUP**   Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

### FR-RCV   ·   Penerimaan dan klaim   /   P0

**Petugas stok** memulai proses dengan data berikut. PO, nomor kirim, jumlah baik dan rusak, biaya tambahan.

**Alur**  Cocokkan → Periksa → Terima sebagian → Buat klaim

**Aturan.** Terima per baris. Alokasikan biaya perolehan sesuai dasar terdokumentasi. Barang rusak masuk karantina, menunggu penggantian atau kredit pemasok. **Pengecualian.** Blokir penerimaan berlebih tanpa otorisasi. Koreksi melalui pembalikan terkait.

> **AC-RCV**   Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

### FR-LOT   ·   Lot, masa simpan dan nomor seri   /   P1

**Petugas stok** memulai proses dengan data berikut. Lot, tanggal kedaluwarsa, serial atau IMEI, lokasi.

**Alur**  Terima → Identifikasi → Alokasikan → Telusuri

**Aturan.** Untuk stok berlot pilih tanggal kedaluwarsa terdekat yang masih layak. Setiap unit berserial memiliki identitas dan riwayat lokasi sendiri. **Pengecualian.** Blokir serial ganda, barang kedaluwarsa atau lot ditarik. Pisahkan penjualan yang perlu ditindaklanjuti.

> **AC-LOT**   Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

### Spesifikasi · STK  /  TRF  /  SHF

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-STK   ·   Kartu stok dan opname   /   P0

**Petugas stok** memulai proses dengan data berikut. Lokasi, batas waktu hitung, SKU, fisik, alasan.

**Alur**  Bekukan SKU → Hitung buta → Bandingkan → Sahkan

**Aturan.** Tuntaskan sinkronisasi semua jatah yang terpengaruh. Bedakan jumlah nol dari belum dihitung. Koreksi menyimpan petugas dan penelaah. **Pengecualian.** Jika ada mutasi setelah batas hitung, tandai konflik dan minta hitung ulang. Jangan ganti saldo dengan angka mentah.

> **AC-STK**   Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

### FR-TRF   ·   Transfer antarlokasi   /   P0

**Petugas stok** memulai proses dengan data berikut. Lokasi asal dan tujuan berbeda, baris, jumlah, pengirim.

**Alur**  Ajukan → Setujui → Kirim → Terima → Selesaikan

**Aturan.** Saat kirim, kurangi asal dan tambah transit. Saat terima, kurangi transit hanya untuk jumlah yang diterima. Pertahankan biaya asal. **Pengecualian.** Selisih tetap di transit sampai diterima susulan, diretur atau dihapus dengan persetujuan. Kiriman tidak bisa dihapus.

> **AC-TRF**   Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

### FR-SHF   ·   Buka shift dan laci   /   P0

**Kasir** memulai proses dengan data berikut. Register, staf, uang per pecahan, tanggal usaha.

**Alur**  Masuk → Hitung modal → Periksa sinkron → Buka shift

**Aturan.** Wajib online saat buka. Modal masuk ke saldo laci tanpa menambah pendapatan. Tetapkan kasir penanggung jawab dan waktu server. **Pengecualian.** Jika laci dipakai, tampilkan pemegang shift. Pengambilalihan memerlukan serah terima tercatat.

> **AC-SHF**   Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

### Spesifikasi · SAL  /  DSC  /  TAX

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-SAL   ·   Keranjang dan pemindaian   /   P0

**Kasir** memulai proses dengan data berikut. Barcode, SKU, satuan, jumlah, pelanggan opsional.

**Alur**  Pindai → Ubah jumlah → Tahan atau lanjut → Hitung ulang

**Aturan.** Fokus kembali ke kolom pindai setelah tambah. Menahan keranjang ritel tidak mereservasi stok. Periksa versi, harga dan stok saat melanjutkan. **Pengecualian.** Barang asing membuka pencarian manual. Jika stok habis, minta perubahan baris dan hitung ulang.

> **AC-SAL**   Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.

### FR-DSC   ·   Diskon, voucher dan paket   /   P0

**Kepala toko** memulai proses dengan data berikut. Periode, syarat, prioritas, batas gabung, penerima.

**Alur**  Pilih promo → Simulasikan → Setujui → Alokasikan

**Aturan.** Urutkan promo menurut prioritas, lalu ID. Promo eksklusif menghentikan penggabungan. Paket mengurangi komponen. Diskon manual terikat versi. **Pengecualian.** Jika kuota habis, tampilkan selisih dan minta konfirmasi. Perubahan isi membatalkan persetujuan lama.

> **AC-DSC**   Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

### FR-TAX   ·   Pajak, biaya layanan dan struk   /   P0

**Keuangan** memulai proses dengan data berikut. Klasifikasi produk, outlet, tarif, basis, inklusif, periode.

**Alur**  Konfigurasi → Tinjau contoh → Setujui → Aktifkan

**Aturan.** Simpan dasar, tarif, urutan, pembulatan dan pemisahan biaya layanan. Gunakan versi saat jual untuk koreksi. Konfigurasi dikunci per periode. **Pengecualian.** Hentikan publikasi bila profil wajib belum diverifikasi atau aturan bertentangan.

> **AC-TAX**   Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

### Spesifikasi · CSH  /  QRP  /  PAY

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-CSH   ·   Pembayaran tunai dan bukti jual   /   P0

**Kasir** memulai proses dengan data berikut. Tagihan terkunci, uang diterima, laci.

**Alur**  Hitung kembali → Konfirmasi → Simpan → Cetak

**Aturan.** Simpan sale, payment, stock move, cash move, audit dan antrean terkait secara atomik pada penyimpan otoritatif. Cetak setelah berhasil. **Pengecualian.** Uang kurang tidak melunasi. Printer mati menghasilkan opsi cetak ulang dengan nomor sama dan tanda salinan.

> **AC-CSH**   Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

### FR-QRP   ·   Pembayaran QRIS dinamis   /   P0

**Kasir** memulai proses dengan data berikut. ID merchant, ID upaya, jumlah IDR, tenggat.

**Alur**  Reservasi → Buat QR → Verifikasi server → Alokasikan

**Aturan.** Satu upaya aktif per bagian tagihan. Verifikasi sumber, merchant, nominal, mata uang dan status penyedia. Serahkan barang setelah konfirmasi sesuai alur usaha. **Pengecualian.** Saat respons hilang, cek status dengan ID lama. Batasi pembayaran lain. Dana sukses kedua masuk kasus kelebihan bayar.

> **AC-QRP**   Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

### FR-PAY   ·   Pembayaran campuran dan EDC   /   P1

**Kasir** memulai proses dengan data berikut. Tagihan, bagian, metode, nomor referensi terminal.

**Alur**  Tentukan bagian → Terima → Cek saldo → Selesaikan

**Aturan.** Catat referensi EDC dan bukti persetujuan tanpa data kartu rahasia. Pisahkan alokasi per kanal. Blokir selisih di atas saldo kecuali kembalian tunai. **Pengecualian.** Jika bagian kedua gagal, pertahankan bagian pertama, lanjutkan sisa atau kembalikan dana lewat prosedur resmi.

> **AC-PAY**   Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

### Spesifikasi · RET  /  MOV  /  CLS

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-RET   ·   Retur, penukaran dan refund   /   P0

**Kepala toko** memulai proses dengan data berikut. Struk, baris, unit, alasan, kondisi, kanal.

**Alur**  Ajukan → Periksa fisik → Otorisasi → Kembalikan dana

**Aturan.** Hitung sisa dari unit dan nilai neto asli dikurangi retur selesai serta tertunda. Tautkan penukaran ke penjualan pengganti. Pisahkan status fisik dan dana. **Pengecualian.** Barang rusak masuk karantina. Timeout refund mempertahankan ID lama. Kanal tanpa dukungan wajib bukti manual dan persetujuan.

> **AC-RET**   Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

### FR-MOV   ·   Kas masuk dan keluar   /   P0

**Kasir** memulai proses dengan data berikut. Laci, kategori, nilai, lampiran, alasan.

**Alur**  Ajukan → Periksa batas → Catat → Konfirmasi fisik

**Aturan.** Setoran brankas, biaya kecil dan tambahan uang pecahan punya kategori terpisah. Nominal positif, arah ditentukan jenis gerakan. **Pengecualian.** Di atas ambang wajib persetujuan sebelum uang berpindah. Koreksi memakai gerakan lawan.

> **AC-MOV**   Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

### FR-CLS   ·   Tutup shift dan tanggal usaha   /   P0

**Kepala toko** memulai proses dengan data berikut. Pecahan aktual, struk, perangkat, kasus terbuka.

**Alur**  Hitung buta → Bandingkan → Tinjau → Kunci

**Aturan.** Satu laporan final per shift. Tutup hari setelah seluruh register selesai sinkron. Pencairan bank boleh terbuka dengan penanggung jawab. **Pengecualian.** Selisih wajib diberi alasan, bukti dan tindak lanjut. Offline hanya menyimpan hitung sementara. Kasus pembayaran ambigu perlu resolusi atau eskalasi yang disahkan.

> **AC-CLS**   Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

### Spesifikasi · REC  /  OFF  /  CRM

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-REC   ·   Rekonsiliasi pencairan   /   P0

**Keuangan** memulai proses dengan data berikut. Referensi pembayaran, batch, biaya aktual, mutasi bank.

**Alur**  Impor → Cocokkan referensi → Bandingkan neto → Sahkan

**Aturan.** Cocokkan baris ke pembayaran lalu batch ke bank. Pisahkan biaya, koreksi, refund dan keterlambatan. Simpan versi berkas dan pencocok. **Pengecualian.** Referensi asing, duplikat atau selisih nominal masuk daftar pengecualian. Koreksi perlu alasan.

> **AC-REC**   Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

### FR-OFF   ·   Penjualan offline terbatas   /   P0

**Kasir** memulai proses dengan data berikut. Shift aktif, jatah, paket harga, batas waktu dan nilai.

**Alur**  Periksa izin → Simpan lokal → Cetak → Kirim ulang

**Aturan.** Offline hanya untuk tunai dan SKU berjatah. Satu transaksi IndexedDB mencakup baris, kas, stok, ID operasi dan antrean. Tampilkan status lokal. **Pengecualian.** Jika penyimpanan penuh atau batas terlampaui, hentikan transaksi digital. Catat nota darurat unik untuk rekonsiliasi.

> **AC-OFF**   Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.

### FR-CRM   ·   Pelanggan dan program loyalitas   /   P1

**Kasir** memulai proses dengan data berikut. Identitas opsional, izin komunikasi, aturan poin.

**Alur**  Cari anggota → Terapkan manfaat → Catat poin → Tinjau saldo

**Aturan.** Belanja tamu tetap tersedia. Jurnal poin memiliki sumber, masa berlaku dan pembalikan saat retur. Penukaran hanya online. **Pengecualian.** Jika dua terminal menukar saldo sama, kunci saldo dan minta konfirmasi nilai terbaru pada terminal kedua.

> **AC-CRM**   Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

### Spesifikasi · REP  /  AUD  /  BIL

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-REP   ·   Dasbor dan laporan operasional   /   P0

**Pemilik** memulai proses dengan data berikut. Outlet, tanggal usaha, kasir, kanal dan SKU.

**Alur**  Pilih filter → Lihat tren → Telusuri dokumen → Ekspor

**Aturan.** Tampilkan omzet, neto, HPP, margin, jumlah struk, retur, selisih, stok dan kesegaran data. Arsipkan parameter ekspor serta waktu pembuatan. **Pengecualian.** Jangan tampilkan margin definitif pada HPP kosong. Tandai register tertinggal dan nol transaksi secara berbeda.

> **AC-REP**   Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

### FR-AUD   ·   Audit dan pemberitahuan   /   P0

**Pemilik** memulai proses dengan data berikut. Jenis tindakan, petugas, waktu, sasaran, tingkat risiko.

**Alur**  Rekam → Kelompokkan → Beri tahu → Tindak lanjuti

**Aturan.** Rekam pelaku, pemberi izin, nilai lama dan baru yang disamarkan, perangkat serta korelasi. Penerima dibatasi outlet. Catat gagal kirim. **Pengecualian.** Kegagalan kirim email tidak membatalkan penjualan. Gabungkan peringatan sama dan tampilkan di aplikasi.

> **AC-AUD**   Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

### FR-BIL   ·   Langganan platform   /   P0

**Pemilik** memulai proses dengan data berikut. Paket, jumlah outlet, kuota, tanggal tagih dan invoice.

**Alur**  Mulai trial → Pilih paket → Bayar → Aktifkan → Perpanjang

**Aturan.** Simpan hak akses per periode. Upgrade aktif setelah konfirmasi. Downgrade pada periode berikut setelah pemilik memilih cabang aktif. Tagihan platform terpisah dari kas merchant. **Pengecualian.** Tunggakan memasuki masa tenggang. Lindungi ekspor, sinkronisasi lama dan penutupan shift. Tidak ada penghapusan karena batas paket.

> **AC-BIL**   Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

### Spesifikasi · OPS  /  RTL  /  MNU

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-OPS   ·   Pengelolaan SaaS dan bantuan   /   P0

**Admin platform** memulai proses dengan data berikut. Tenant, paket, tiket bantuan, alasan akses, durasi.

**Alur**  Tinjau kesehatan → Buka tiket → Minta izin → Tutup akses

**Aturan.** Dasbor menampilkan tenant aktif, pendapatan langganan, error dan antrean. Dukungan hanya melihat data pelanggan dengan izin terbatas, tercatat dan dapat dicabut. **Pengecualian.** Akses darurat memakai persetujuan ganda serta tinjauan. Dilarang membuat refund atas nama merchant.

> **AC-OPS**   Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

### FR-RTL   ·   Label, garansi dan pesanan khusus   /   P1

**Staf ritel** memulai proses dengan data berikut. SKU, label, serial, durasi, pesanan awal, DP.

**Alur**  Cetak label → Catat pesanan → Serahkan → Aktifkan garansi

**Aturan.** Garansi terkait unit dan tanggal serah. Pesanan khusus dapat menerima DP dengan tanggal janji dan saldo tersisa. Trade-in dicatat sebagai penerimaan terpisah dengan penilaian berizin. **Pengecualian.** Unit belum ada memblokir serah. Serial klaim yang berbeda memerlukan pemeriksaan.

> **AC-RTL**   Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

### FR-MNU   ·   Menu, resep dan pilihan   /   P0

**Manajer F&B** memulai proses dengan data berikut. Ukuran, opsi wajib, batas pilihan, bahan, hasil jadi.

**Alur**  Susun menu → Pilih versi resep → Uji biaya → Terbitkan

**Aturan.** Tambahan menu mengubah harga dan kebutuhan bahan. Pisahkan resep produksi awal dari perakitan saat pesan. Simpan versi tiket. **Pengecualian.** Tolak pilihan kurang dari minimum, stok bahan kurang atau resep melingkar.

> **AC-MNU**   Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

### Spesifikasi · KIT  /  TBL  /  FUL

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-KIT   ·   Tiket dapur, bar dan antrean   /   P0

**Petugas dapur** memulai proses dengan data berikut. Nomor pesanan, revisi, stasiun, kanal, waktu.

**Alur**  Kirim → Terima → Mulai → Siap → Serahkan

**Aturan.** Kirim selisih item ke stasiun tujuan melalui layar atau printer. Potong bahan saat produksi dimulai. Gunakan ID baris dan revisi untuk deduplikasi. **Pengecualian.** Tiket tanpa konfirmasi memicu peringatan. Kirim ulang sebagai salinan. Pembatalan setelah mulai memerlukan catatan waste.

> **AC-KIT**   Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

### FR-TBL   ·   Meja, reservasi dan open bill   /   P0

**Pramusaji** memulai proses dengan data berikut. Area, meja, jam, kapasitas, jumlah tamu, pelayan.

**Alur**  Reservasi → Dudukkan → Buka bill → Pindah → Tutup

**Aturan.** Cegah benturan kapasitas. Pemindahan memeriksa versi kedua meja. Pemisahan tagihan mengalokasikan unit, pajak dan diskon tepat sekali. **Pengecualian.** Pesanan sedang dibayar tidak dapat digabung. Konflik versi memuat ulang posisi meja tanpa menghapus tiket.

> **AC-TBL**   Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

### FR-FUL   ·   Kanal dan pemenuhan pesanan   /   P1

**Pramusaji** memulai proses dengan data berikut. Makan di tempat, bawa pulang, kirim, jadwal, pemesan.

**Alur**  Pilih kanal → Tetapkan tenggat → Siapkan → Serah terima

**Aturan.** Kedai prabayar menunggu lunas sebelum produksi. Layanan meja dapat menagih setelah saji. Simpan bukti penyerahan dan identitas kurir secukupnya. **Pengecualian.** Penolakan kurir mengembalikan status ke siap diambil. Pembatalan setelah produksi perlu alasan dan penyelesaian dana.

> **AC-FUL**   Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

### Spesifikasi · PRD  /  BKG  /  JOB

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-PRD   ·   Produksi batch dan limbah   /   P1

**Petugas produksi** memulai proses dengan data berikut. Resep, lot bahan, hasil perkiraan, aktual, susut.

**Alur**  Cadangkan → Pakai bahan → Catat hasil → Tutup batch

**Aturan.** Kurangi bahan dan tambah hasil jadi per lot. Penjualan hasil jadi hanya mengurangi hasil. Bedakan susut wajar dan limbah dengan alasan. **Pengecualian.** Hasil nol menahan alokasi biaya. Hasil di luar toleransi wajib disahkan oleh manajer.

> **AC-PRD**   Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

### FR-BKG   ·   Jadwal, reservasi dan antrean   /   P0

**Resepsionis** memulai proses dengan data berikut. Layanan, lokasi, durasi, staf, kursi, jeda.

**Alur**  Cari slot → Tahan → Konfirmasi → Check-in → Panggil

**Aturan.** Cek benturan untuk petugas dan fasilitas termasuk jeda. Walk-in masuk antrean. Tampilkan jadwal lokal dan batas no-show. **Pengecualian.** Slot berlomba diberikan kepada satu pemesan. Kedaluwarsa penahanan melepaskan slot, tanpa otomatis menyita uang muka.

> **AC-BKG**   Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

### FR-JOB   ·   Penerimaan dan perintah kerja   /   P0

**Petugas jasa** memulai proses dengan data berikut. Nomor kerja, objek, kondisi, foto opsional, janji, petugas.

**Alur**  Terima → Tugaskan → Kerjakan → Periksa → Serahkan

**Aturan.** Simpan riwayat pergantian staf, catatan kondisi sebelum dan sesudah serta persetujuan perubahan biaya. Validasi bukti pengambilan. **Pengecualian.** Gagal pemeriksaan mengembalikan tugas ke petugas. Saldo belum lunas menahan penyerahan kecuali kebijakan kredit aktif.

> **AC-JOB**   Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

### Spesifikasi · DEP  /  COM

Prasyarat umum adalah modul aktif, pengguna berwenang dan konteks usaha benar. Setiap perubahan mencatat ID, waktu, pelaku, nilai berubah dan hasil pada audit.

### FR-DEP   ·   Uang muka dan paket layanan   /   P0

**Kasir** memulai proses dengan data berikut. Pesanan, nilai DP, hak paket, masa berlaku.

**Alur**  Terima DP → Tautkan → Catat penggunaan → Lunasi

**Aturan.** Pisahkan kas yang masuk dari penghasilan layanan selesai. Pemakaian paket berdasarkan sesi terlaksana. Pembatalan mengikuti syarat yang diterima saat pesan. **Pengecualian.** DP melebihi tagihan ditolak. Sisa DP setelah revisi perlu penyelesaian yang diotorisasi.

> **AC-DEP**   Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

### FR-COM   ·   Komisi dan kinerja staf   /   P1

**Kepala toko** memulai proses dengan data berikut. Petugas, bobot kontribusi, dasar neto, tarif, periode.

**Alur**  Tetapkan kebijakan → Selesaikan jasa → Hitung → Setujui

**Aturan.** Tarif versi saat layanan berlaku pada basis yang ditentukan. Alokasi petugas harus 100%. Retur setelah tutup menghasilkan koreksi berikutnya. **Pengecualian.** Aturan tidak lengkap menahan komisi, tanpa menahan pembayaran pelanggan.

> **AC-COM**   Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

<a id="bab-16"></a>

## 16 · Persyaratan nonfungsional

### Mutu yang harus dapat diukur

Angka di bawah adalah target awal. Ukur pada perangkat, katalog dan jaringan pilot yang dicatat bersama hasil uji. Bab 34–35 menjelaskan beban dan pemulihan.

| ID dan area | Kriteria terima | Bukti |
| --- | --- | --- |
| NF-01 Integritas | Nol penjualan hilang atau ganda pada uji kegagalan. Setiap mutasi punya dokumen sumber. | Rekap independen stok, uang dan struk. |
| NF-02 Respons | p95 pindai lokal ≤300 ms. Checkout internal online p95 ≤2 detik, di luar penyedia dan cetak. | Pengukuran dari aksi sampai hasil terlihat. |
| NF-03 Akses | Seluruh operasi sensitif diperiksa di server. Tidak ada data lintas usaha pada API, laporan, pekerjaan atau cache. | Tes izin positif dan negatif. |
| NF-04 Operabilitas | Semua transaksi punya korelasi. Antrean gagal, status penyedia dan selisih stok dapat diperiksa per kasus. | Simulasi insiden dan log tersamarkan. |
| NF-05 Aksesibilitas | Target WCAG 2.2 AA untuk tugas inti. Fokus terlihat, status dibaca, label jelas, aksi bisa dipakai dengan keyboard [23]. | Uji keyboard, pembaca layar dan sentuh. |
| NF-06 Adaptasi | Uji lebar 360, 768, 1024 dan 1440 piksel. Total dan tombol utama tetap dapat dicapai saat keyboard terbuka. | Tangkapan layar dan uji tugas. |
| NF-07 Portabilitas | Ekspor katalog, saldo dan transaksi dengan ID serta zona waktu stabil. Tangani Unicode dan nol awal kode. | Impor balik ke lingkungan terpisah. |
| NF-08 Pemeliharaan | Kontrak API dan migrasi diuji terhadap versi terminal sebelumnya. Dependensi terkunci dan bisa dikembalikan. | Pipeline dan simulasi rollback. |

> **Ketersediaan.** Target awal 99,9% per bulan untuk API transaksi pusat. Ukur per menit lewat pemeriksaan sintetis eksternal. Laporkan gangguan penyedia dan waktu pemeliharaan secara terpisah.

<a id="bab-17"></a>

## 17 · Proses bisnis menyeluruh

### Satu hari dari gudang ke tutup kas

Skenario uji memakai dua outlet A dan B. Di A ada kasir A1 dan A2. Kasir menggunakan laci sendiri. Seluruh jumlah uang dalam contoh adalah rupiah.

**Alur**  Pesan 60 → Terima 36 → Jual 14 → Retur 1 → Hitung fisik

| Peristiwa | Pelaku dan tindakan | Hasil yang harus terlihat |
| --- | --- | --- |
| Stok awal | Petugas mengesahkan 24 pulpen dengan biaya 2.000 per buah. | Kartu stok 24. Nilai 48.000. |
| Kiriman | Terima tiga kotak berisi 12 dari pesanan lima kotak. Biaya 2.500 per buah. | Saldo 60, nilai 138.000, biaya rata-rata 2.300. Sisa pesanan 24. |
| Buka toko | A1 dan A2 membuka laci masing-masing. Modal A1 200.000. | Modal tercatat terpisah per laci. |
| Jual | A1 menjual satu kotak 36.000 dan dua eceran @3.500. Potong 1.000 pada baris eceran. | Terima 50.000, kembali 8.000. Kas A1 242.000 dan stok fisik 46. |
| Retur | Terima kembali satu buah eceran layak jual. Refund tunai 3.000. | Kas 239.000, stok 47. Penjualan neto 39.000. HPP 29.900. |
| Opname | Selesaikan antrean, tutup jatah dan hitung 46. Kepala toko menyetujui kekurangan 1. | Saldo 46. Selisih persediaan dicatat terpisah dari HPP barang terjual. |
| Tutup | Kasir menyerahkan kas fisik. Kepala toko mencocokkan semua shift dan mencatat selisih. | Laporan outlet hanya final sesudah register sinkron dan seluruh pengecualian ditangani. |

> **Uji lanjutan.** Transfer 12 dari A ke B, terima 11. Hasil akhir A 34, B bertambah 11 dan transit 1. Total tetap 46 dengan asumsi saldo awal B nol serta tidak ada gerakan lain.

### Pesanan dapur dan layanan lintas shift

Waktu pemakaian stok harus mengikuti peristiwa fisik. Konfirmasi pembayaran, pemakaian bahan dan penyerahan layanan memiliki waktu serta penanggung jawab sendiri.

### Restoran meja · pelayanan lebih dahulu

**Alur**  Buka meja → Kirim tiket → Produksi → Sajikan → Bagi tagihan

Pramusaji menerima pesanan dua kopi susu masing-masing Rp25.000 dan satu roti Rp20.000. Tiket minuman masuk bar, roti masuk dapur. Saat mulai dibuat, dua kopi memakai total 400 ml susu. Satu roti jadi keluar dari stok saat disajikan sesuai aturan produk.

Satu kopi dibatalkan setelah dibuat dan manajer menyetujui. Rekam 200 ml sebagai bagian pemakaian yang menjadi limbah tanpa mengurangi stok lagi. Tagihan Rp45.000 dibagi Rp25.000 dan Rp20.000. Tutup meja sesudah seluruh bagian lunas.

### Kedai · bayar lebih dahulu

Kasir memilih ukuran, gula dan topping. Reservasi bahan untuk tenggat pembayaran. Kirim ke bar hanya setelah verifikasi. Bila pelanggan sudah membayar tetapi stasiun tidak merespons, tampilkan antrean belum diterima dan beri opsi kirim ulang tiket lama.

### Jasa · terima hari ini, serahkan besok

**Alur**  Pesan slot → Bayar DP → Kerjakan → Periksa → Lunasi

Resepsionis mencatat order Rp80.000 dan DP tunai Rp30.000 pada shift pagi. Pelaksana menerima tugas dengan bukti kondisi. Jika biaya baru diusulkan, pelanggan menyetujui revisi sebelum pekerjaan tambahan. Tanpa revisi, petugas esok hari menagih Rp50.000, memeriksa kode pengambilan lalu menyerahkan.

> **Pemeriksaan silang.** Total penerimaan dua hari Rp80.000. Rekap pekerjaan selesai hanya mengakui nilai jasa sekali. Duplikasi pengiriman bukti tidak menambah komisi. Jika pekerjaan batal, periksa syarat DP dan buat keputusan dana yang disetujui.

<a id="bab-18"></a>

## 18 · Aturan dan rumus bisnis

### Rumus yang dipakai lintas modul

Gunakan desimal eksak di server dan terminal. Simpan nilai akhir IDR dalam rupiah bulat. Biaya satuan dan kuantitas memakai hingga enam desimal. Jangan memakai float untuk uang.

| Aturan | Perhitungan dan kasus batas |
| --- | --- |
| Harga jual | Pilih satuan, tingkat kuantitas dan versi harga efektif. Bruto = jumlah × harga satuan. Terapkan promo baris dahulu, lalu diskon transaksi pada baris yang memenuhi syarat. |
| Alokasi | Bagikan diskon proporsional terhadap dasar. Ambil bagian bulat ke bawah lalu berikan sisa menurut pecahan terbesar, ikat seri dengan ID baris. Pertahankan alokasi saat retur. |
| Tagihan | Jumlah baris setelah diskon + komponen eksklusif + biaya layanan yang sah. Ekstrak pajak inklusif dari harga. Bulatkan half-up pada tahap yang disahkan profil. MDR tidak ditambahkan ke pelanggan [08]. |
| Neto | Bruto sebelum pajak − diskon − retur neto. HPP neto = biaya baris terjual − biaya unit yang kembali diakui ke stok. Pisahkan komponen limbah, koreksi dan kehilangan. |
| Margin | Laba kotor = neto − HPP neto. Margin = laba kotor ÷ neto × 100%. Jika neto ≤ 0 atau biaya belum lengkap, tampilkan alasan metrik tidak tersedia. |
| Laci | Kas harapan = modal + tunai diterima setelah kembalian − refund tunai + kas masuk lain − kas keluar lain. Selisih = fisik − harapan. DP tunai masuk pada hari diterima. |
| Dana digital | Dana bersih batch = penerimaan yang dialokasikan − refund yang dibebankan pada batch − biaya aktual ± koreksi. Selisih bank = dana diterima − dana bersih batch. |
| Komisi | Dasar jasa neto yang memenuhi syarat × tarif versi × bagian staf. Koreksi pembatalan dicatat pada periode terbuka berikutnya. |

> **Uji laci.** Modal 200.000 + tunai 1.250.000 − refund 30.000 + tambahan 50.000 − setoran 100.000 = 1.370.000. Fisik 1.365.000 berarti kurang 5.000. Tambahan QRIS 450.000 menghasilkan penjualan neto 1.670.000 bila tak ada pajak atau diskon lain.

<a id="bab-19"></a>

## 19 · Cerita pengguna dan kriteria terima

### Cerita pengguna yang menentukan kelulusan

Setiap AC pada bab 15 adalah tes penerimaan minimal fitur terkait. Cerita di sini menguji gabungan beberapa modul. Gunakan data sintetis yang dapat diulang.

| Cerita dan referensi | Kondisi dan tindakan | Hasil wajib |
| --- | --- | --- |
| US01 · SAL / CSH | Sebagai kasir saya ingin menuntaskan antrean. Tekan bayar dua kali dan matikan printer. | Satu struk sah. Kas dan stok berubah sekali. Salinan tersedia. |
| US02 · OFF / CLS | Sebagai kepala toko saya perlu menutup hari. A1 offline, A2 sudah tutup. | Rekap berstatus sementara, daftar perangkat menampilkan A1. Final hanya sesudah pemulihan. |
| US03 · QRP / REC | Sebagai keuangan saya perlu menelusuri pelanggan yang sudah bayar. Notifikasi tidak tiba. | Cek penyedia memulihkan hasil sah. Status serah diperiksa terpisah. |
| US04 · KIT / TBL | Sebagai pramusaji saya ingin memindah meja setelah bar mulai bekerja. | Tiket tetap di stasiun, tagihan berpindah sekali dan bahan tidak dipotong ulang. |
| US05 · JOB / DEP | Sebagai pelanggan saya ingin kuitansi DP diterima oleh petugas berbeda. | Saldo terhubung ke pekerjaan. Kode pengambilan tidak bisa dipakai dua kali. |
| US06 · IAM / BIL | Sebagai pemilik saya perlu mengambil arsip setelah berhenti berlangganan. | Ekspor berizin tetap bisa diambil pada masa akses yang disepakati. Cabang lain tetap terlindungi. |

> **Definisi gagal.** Tampilan benar tetapi mutasi, bukti, hak akses atau audit berbeda tetap dihitung gagal. Tautkan hasil ke FR, AC, nomor build dan data uji.

<a id="bab-20"></a>

## 20 · Perjalanan pengguna

### Perjalanan pengguna dan struktur informasi

Permukaan kerja dibagi menurut tugas. Pengguna dapat berganti peran dan outlet hanya setelah transaksi aktif aman. Konteks perusahaan dan outlet selalu terlihat.

| Tahap | Pengalaman yang dirancang | Jika pengguna terhenti |
| --- | --- | --- |
| Pertama masuk | Pilih profil, metode, waktu, satuan dan outlet. Tampilkan ringkasan modul sebelum aktivasi. | Simpan progres. Beri daftar data yang belum siap. |
| Migrasi awal | Impor staf, SKU, biaya, saldo dan daftar layanan. Uji perangkat dan satu order latihan. | Unduh kesalahan per baris. Pulihkan versi sebelum publikasi. |
| Mulai kerja | Kasir melihat register, akun, status koneksi dan kas awal. Dapur melihat stasiun dan antrean. | Petunjuk perbaikan perangkat dan pemulihan sesi. |
| Saat ramai | Pindai, cari, tahan, lanjut dan bayar dari satu ruang. Pelayan memakai alur meja. Petugas jasa melihat tugas. | Keranjang tersimpan. Status ambigu menampilkan tindakan periksa. |
| Penutupan | Hitung buta, tinjau selisih, cocokkan pencairan dan kunci hari. | Tampilkan daftar penghalang dengan tautan langsung. |
| Pemilik jarak jauh | Lihat cabang bermasalah, buka bukti dan tetapkan penanggung jawab. | Tampilkan waktu sinkron terakhir, termasuk perangkat yang belum terkirim. |

<a id="bab-21"></a>

## 21 · Arsitektur informasi

### Aturan interaksi

Desktop menampilkan katalog dan keranjang berdampingan. Tablet mengutamakan tombol sentuh dan total tetap terlihat. Ponsel membuka keranjang penuh melalui ringkasan melekat. Setiap hasil pencarian menunjukkan unit dan lokasi. Uang kembali harus dibedakan dari saldo terutang.

> **Status wajib.** Memuat, kosong pertama kali, filter tanpa hasil, gagal, akses ditolak, offline, data tertinggal, konflik versi dan berhasil. Selalu tampilkan langkah pemulihan yang dapat dilakukan pengguna.

<a id="bab-22"></a>

## 22 · Peta navigasi

### Peta navigasi dan ruang kerja

Menu diturunkan dari izin pengguna, modul yang diaktifkan dan konteks usaha. Menyembunyikan menu tetap harus disertai pemeriksaan hak pada API.

| Rute induk | Halaman turunan utama |
| --- | --- |
| /start | Masuk, verifikasi, buat atau pilih bisnis, profil, checklist kesiapan. |
|  /pos | Buka shift, jual, tahan, lanjut, pembayaran, struk, retur, kas, antrean sinkron, tutup. |
|  /food | Denah, meja, order terjadwal, KDS per stasiun, produksi, bahan, waste. |
|  /services | Kalender, check-in, pekerjaan, paket, riwayat, pengambilan, komisi. |
|  /office | Ringkasan, penjualan, pembelian, katalog, persediaan, pelanggan, analisis, laporan. |
|  /finance | Pencairan, bank, kas, koreksi, ekspor dan bukti. |
|  /settings | Outlet, staf, izin, terminal, printer, promo, tarif, tagihan, audit, bantuan. |
|  /platform | Khusus Rekavell. Tenant, paket, invoice SaaS, MRR, tiket dan kesehatan. |

### Perilaku tautan

Pilih tenant sebelum membuka dokumen. Jika tautan menunjuk outlet lain yang diizinkan, minta konfirmasi perpindahan tanpa menghapus pekerjaan berjalan. Tautan tak berizin tidak boleh mengungkap keberadaan objek.

> **Detail dokumen.** Sediakan nomor, status, waktu lokal, petugas, nilai, sumber terkait, linimasa dan tindakan sesuai hak. Tampilkan alasan jika suatu tindakan diblokir.

<a id="bab-23"></a>

## 23 · Inventaris layar

### Layar dan tindakan · bagian 1

ID layar mengacu pada FR dengan akhiran yang sama. Setiap judul dipisahkan koma dan mendapat nomor sesuai urutan. Contoh UI-ORG-01 adalah layar daftar.

| ID dan aktor utama | Layar atau dialog yang harus dirancang |
| --- | --- |
| UI-ORG · Pemilik | Daftar, verifikasi, profil usaha, panduan aktivasi |
| UI-IAM · Pemilik | Masuk, MFA, pemulihan, undangan, peran, sesi |
| UI-OUT · Pemilik | Outlet, gudang, lokasi stok, hari usaha |
| UI-DEV · Kepala toko | Perangkat, pasangan laci, tes printer, cabut terminal |
| UI-CAT · Admin katalog | Katalog, kategori, varian, editor, impor, hasil validasi |
| UI-PRC · Admin katalog | Satuan, daftar harga, grosir, simulasi |
| UI-SUP · Pembelian | Pemasok, pesanan beli, revisi, pemantauan |
| UI-RCV · Petugas stok | Penerimaan, inspeksi, klaim, retur pemasok |
| UI-LOT · Petugas stok | Lot, serial, kedaluwarsa, penarikan |
| UI-STK · Petugas stok | Kartu stok, stok minimum, opname, koreksi |
| UI-TRF · Petugas stok | Transfer, pengambilan, transit, penerimaan, sengketa |
| UI-SHF · Kasir | Buka shift, pecahan, serah terima |
| UI-SAL · Kasir | Jual, cari, detail baris, tahan, lanjutkan |

> Setiap daftar mendukung pencarian, keadaan kosong dan pemuatan ulang. Untuk aksi finansial, tampilkan target, nilai, efek dan referensi pada konfirmasi. Setelah timeout, buka status operasi sebelum mencoba ulang.

### Layar dan tindakan · bagian 2

ID layar mengacu pada FR dengan akhiran yang sama. Setiap judul dipisahkan koma dan mendapat nomor sesuai urutan. Contoh UI-ORG-01 adalah layar daftar.

| ID dan aktor utama | Layar atau dialog yang harus dirancang |
| --- | --- |
| UI-DSC · Kepala toko | Promosi, voucher, bundel, persetujuan |
| UI-TAX · Keuangan | Profil pajak, biaya layanan, simulasi, templat struk |
| UI-CSH · Kasir | Tunai, kembalian, selesai, riwayat, cetak ulang |
| UI-QRP · Kasir | QR, hitung mundur, cek status, pembayaran ambigu |
| UI-PAY · Kasir | Bagi pembayaran, EDC, pembayaran sebagian |
| UI-RET · Kepala toko | Cari struk, retur, inspeksi, refund, tukar |
| UI-MOV · Kasir | Kas masuk, kas keluar, setoran, bukti |
| UI-CLS · Kepala toko | Hitung kas, selisih, laporan shift, tutup hari |
| UI-REC · Keuangan | Impor pencairan, mutasi, pencocokan, kasus |
| UI-OFF · Kasir | Status jaringan, jatah, antrean, konflik, nota darurat |
| UI-CRM · Kasir | Pelanggan, izin, keanggotaan, poin, histori |
| UI-REP · Pemilik | Ringkasan, penjualan, margin, stok, kas, ekspor |
| UI-AUD · Pemilik | Audit, persetujuan, notifikasi, preferensi |

> Setiap daftar mendukung pencarian, keadaan kosong dan pemuatan ulang. Untuk aksi finansial, tampilkan target, nilai, efek dan referensi pada konfirmasi. Setelah timeout, buka status operasi sebelum mencoba ulang.

### Layar dan tindakan · bagian 3

ID layar mengacu pada FR dengan akhiran yang sama. Setiap judul dipisahkan koma dan mendapat nomor sesuai urutan. Contoh UI-ORG-01 adalah layar daftar.

| ID dan aktor utama | Layar atau dialog yang harus dirancang |
| --- | --- |
| UI-BIL · Pemilik | Paket, penggunaan, tagihan, pembayaran, perubahan, berhenti |
| UI-OPS · Admin platform | Tenant, paket, MRR, tiket, akses bantuan, kesehatan |
| UI-RTL · Staf ritel | Label, pre-order, trade-in, garansi, klaim |
| UI-MNU · Manajer F&B | Menu, kelompok pilihan, resep, hasil, biaya |
| UI-KIT · Petugas dapur | Antrean, KDS, dapur, bar, panggil nomor, cetak tiket |
| UI-TBL · Pramusaji | Denah, reservasi, meja, open bill, pindah, pisah, gabung |
| UI-FUL · Pramusaji | Kanal, pesanan terjadwal, pengantaran, bukti terima |
| UI-PRD · Petugas produksi | Rencana produksi, batch, hasil jadi, limbah |
| UI-BKG · Resepsionis | Kalender, layanan, slot, antrean, check-in, no-show |
| UI-JOB · Petugas jasa | Tanda terima, papan kerja, penugasan, pemeriksaan, pengambilan |
| UI-DEP · Kasir | Uang muka, saldo, paket, sesi, riwayat |
| UI-COM · Kepala toko | Karyawan, kebijakan komisi, kontribusi, rekap |

> Setiap daftar mendukung pencarian, keadaan kosong dan pemuatan ulang. Untuk aksi finansial, tampilkan target, nilai, efek dan referensi pada konfirmasi. Setelah timeout, buka status operasi sebelum mencoba ulang.

<a id="bab-24"></a>

## 24 · Matriks hak akses

### Matriks hak akses awal

L berarti lihat, B berarti buat atau jalankan, S berarti setujui, dan tanda pisah berarti ditolak. Hak berlaku hanya pada lokasi tugas. Persetujuan mandiri tindakan berisiko diblokir.

| Aktivitas | Kasir | Stok | Layanan | Kepala | Keuangan | Pemilik |
| --- | --- | --- | --- | --- | --- | --- |
| Jual dan cetak | B | — | L | B | L | B |
| Kelola shift sendiri | B | — | — | B | L | B |
| Diskon khusus | B | — | — | S | L | S |
| Retur dan kas keluar | B | — | — | S | L | S |
| Harga dan katalog | L | B | L | S | L | S |
| Terima dan transfer | — | B | — | S | L | S |
| Opname dan koreksi | — | B | — | S | L | S |
| Tiket dan pekerjaan | L | — | B | S | — | B |
| Margin dan biaya | — | L | — | L | L | L |
| Pencairan dan bank | — | — | — | L | B | S |
| Tutup hari | — | — | — | B | L | S |
| Ekspor finansial | — | — | — | — | B | B |
| Atur peran dan paket | — | — | — | — | — | B |
| Audit | — | — | — | L | L | L |

Pada baris B dan S, B mengajukan dan S memutuskan. Tanpa S, B menyelesaikan dalam batas kebijakan. Pembuat usulan tidak boleh menjadi penelaah. Jika hanya pemilik yang bertugas, nonaktifkan alur yang membutuhkan pemeriksa kedua sampai ada pihak lain yang sah.

> **Pembatasan.** Admin platform hanya mengelola langganan dan diagnostik. Dapur melihat tiket stasiun sendiri. Pelaksana jasa melihat pelanggan yang ditugaskan. Hak pemilik tidak memberikan kewenangan profesi khusus.

<a id="bab-25"></a>

## 25 · Model data dan ERD konseptual

### ERD konseptual · transaksi dan identitas

Setiap baris menunjukkan relasi dan kardinalitas. N berarti banyak. Semua referensi bisnis menyertakan tenant_id. FK gabungan harus memastikan objek berada di usaha yang sama.

- `tenant` 1 memiliki N `outlet`
- `user` 1 memiliki N `membership`
- `membership` 1 diberi N `role_assignment`
- `outlet` 1 memiliki N `register`
- `register` 1 memiliki N `shift`
- `shift` 1 mencatat N `cash_movement`
- `sales_order` 1 berisi N `sale_line`
- `sales_order` 1 mencoba 0..N `payment_attempt`
- `payment` 1 memiliki N `payment_allocation`
- `sales_order` 1 menerima 0..N `payment_allocation`
- `payment` 1 dikoreksi 0..N `refund`
- `sale_line` 1 dirujuk 0..N `return_line`
- `settlement_batch` 1 berisi N `settlement_line`

### Kunci dan batas konsistensi

Keanggotaan unik per pengguna dan tenant. Tetapkan satu shift aktif per laci dan register dengan indeks unik bersyarat. Identitas operasi unik per tenant, perangkat dan UUID. Nomor struk unik per tenant, memakai awalan outlet, terminal dan urutan yang tidak diulang saat offline.

Tabel payment mencatat penerimaan nyata meski belum teralokasi. Hubungkan ke upaya asal dan kunci unik penyedia, akun merchant, ID transaksi. Simpan kejadian per event yang berbeda agar refund tidak tertolak sebagai duplikat pembayaran.

> **Waktu.** Simpan waktu UTC, zona outlet, tanggal usaha, waktu kejadian perangkat dan waktu diterima server. Gunakan versi untuk konflik edit. Dokumen final tidak dihapus saat pegawai atau produk diarsipkan.

### ERD konseptual · stok dan pemenuhan

Simpan jejak persediaan sebagai deretan mutasi bertanda. Saldo cepat dapat dibangun kembali dari saldo awal dan mutasi. Periksa jumlah menurut lokasi, SKU dan lot.

- `product` 1 memiliki N `variant`
- `variant` 1 memiliki N `unit_price`
- `purchase_order` 1 menerima 0..N `goods_receipt`
- `stock_location` 1 menyimpan N `stock_movement`
- `variant` 1 dirujuk N `stock_movement`
- `stock_reservation` N menunjuk 1 `variant`
- `transfer` 1 memiliki N `transfer_line`
- `menu_item` 1 memiliki N `recipe_version`
- `recipe_version` 1 berisi N `ingredient_line`
- `sale_line` 1 memicu 0..N `kitchen_ticket_line`
- `booking` 1 memakai N `resource_slot`
- `work_order` 1 memiliki N `work_event`
- `device` 1 memiliki N `sync_operation`
- `subscription` 1 ditagih N `platform_invoice`

Simpan sumber sebagai jenis dokumen, ID, nomor baris dan jenis mutasi unik. Lokasi transit serta karantina terpisah dari stok layak jual. Untuk relasi yang polimorfik, sediakan registri dokumen atau FK spesifik agar asal dapat diperiksa.

> **Kendala.** Larang jumlah negatif pada kuantitas jual, faktor konversi nol, periode harga aktif yang bentrok dan slot layanan tumpang tindih. Satu nomor seri hanya memiliki satu posisi aktif pada waktu yang sama.

<a id="bab-26"></a>

## 26 · Siklus transaksi dan status

### Status usaha, pembayaran dan pemenuhan

Jangan satukan pelunasan, penyerahan barang, pengembalian uang dan pencairan bank dalam satu status. Validasi transisi pada server dengan versi dokumen.

| Objek | Jalur normal | Cabang dan penghalang |
| --- | --- | --- |
| Pesanan | Draf → Terbuka → Dikonfirmasi → Selesai | Tahan sebelum tagihan aktif. Batal setelah bayar membutuhkan proses koreksi. |
| Upaya QR | Dibuat → Menunggu → Sukses | Gagal, batal atau kedaluwarsa hanya berdasarkan hasil sah penyedia. Status ambigu wajib diperiksa. |
| Saldo tagihan | Belum dibayar → Sebagian → Lunas | Lebih bayar ke kasus terpisah. Refund memutakhirkan nilai dikembalikan tanpa menghapus penerimaan. |
| Penyerahan | Menunggu → Disiapkan → Siap → Diserahkan | Barang belum diserahkan tetap terlihat meski dibayar. Batal produksi membuat catatan limbah bila relevan. |
| Retur fisik | Diajukan → Diterima → Diperiksa → Disposisi | Pilih layak, karantina atau ditolak. Disposisi terpisah dari status refund. |
| Refund | Diminta → Disetujui → Dikirim → Selesai | Gagal final dapat diajukan ulang setelah cek. Menunggu memblokir alokasi ganda. |
| Pencairan | Diharapkan → Dialokasikan → Cocok | Tidak cocok membuka kasus. Petugas berbeda mengesahkan koreksi. |
| Shift | Aktif → Hitung → Tinjau → Terkunci | Draf saat offline. Sinkron seluruh struk mendahului kunci. |
| Transfer | Draf → Disetujui → Transit → Diterima | Terima sebagian tetap terbuka sampai sisa diputuskan. |

> **Aturan balapan.** Jika pembayaran berhasil saat pembatalan diproses, periksa status otoritatif dan buat kasus dibayar tetapi belum diserahkan. Jangan mengirim tagihan baru atau menyerahkan dua kali.

### Diagram keputusan · pembayaran QRIS

Baca dari atas ke bawah. Cabang kiri dan kanan menunjukkan jalur yang berbeda ketika respons pembayaran diterima atau belum pasti. Keduanya memerlukan jejak penyelesaian.

~~~mermaid
flowchart TD
    A["Kasir menerbitkan satu QR untuk tagihan yang telah dikunci."]
    B["Penyedia mengonfirmasi sukses. Cocokkan upaya, merchant dan nilai."]
    C["Hasil belum pasti. Tahan penyerahan dan cek ulang dari server."]
    D["Rekam hasil sah sekali. Pilih tindak lanjut dari status terakhir di bawah."]
    A --> B
    A --> C
    B --> D
    C --> D
~~~

| Hasil pemeriksaan | Tindakan yang boleh dilakukan |
| --- | --- |
| Sukses dan barang tersedia | Selesaikan pembayaran, ubah reservasi menjadi pengeluaran, tampilkan lunas dan catat penyerahan. |
| Sukses tetapi tidak bisa dipenuhi | Tahan status belum diserahkan. Tawarkan pemenuhan ulang atau refund sesuai kebijakan dan persetujuan. |
| Gagal atau kedaluwarsa terkonfirmasi | Tutup upaya, lepas reservasi lalu buat upaya baru bila pembeli masih menunggu. |
| Tetap ambigu | Pertahankan kasus terbuka. Tetapkan pemilik dan batas waktu pemeriksaan. Jangan tampilkan lunas atau membebaskan upaya secara sepihak. |

> **Contoh Midtrans.** Untuk integrasi QRIS POS yang dirujuk [24], evaluasi settlement dan fraud_status accept setelah verifikasi server. Hasil pembayaran sah perlu dicocokkan lagi dengan pencairan ke bank.

<a id="bab-27"></a>

## 27 · Persediaan dan keuangan

### Buku persediaan dan pemeriksaan nilai

Bedakan saldo fisik, saldo yang dapat dijanjikan, nilai aset dan uang yang sudah diterima. Empat ukuran itu dapat berubah pada waktu berbeda.

| Kejadian | Efek fisik | Efek nilai |
| --- | --- | --- |
| Penerimaan | Tambah hanya unit yang disahkan. | Rata-rata baru = (nilai lama + biaya perolehan masuk) ÷ unit baru total. |
| Penjualan | Kurangi unit dasar sekali saat titik keluar fisik yang ditetapkan. | Kunci biaya saat keluar. Perubahan harga beli berikut tidak mengubah margin lama. |
| Retur layak | Tambah unit ke lokasi penerima. | Gunakan biaya asal, hitung ulang rata-rata dengan nilai kembali. |
| Retur rusak | Masuk karantina. Stok jual tetap. | Putuskan nilai terpulihkan. Hindari mencatat rugi dan HPP yang sama dua kali. |
| Transfer | Asal ke transit lalu ke tujuan. | Bawa biaya asal. Hitung biaya tujuan saat diterima. Tanpa omzet internal satu entitas. |
| Produksi | Pakai bahan, tambah barang jadi atau catat waste. | Alokasikan biaya ke hasil layak sesuai kebijakan. Hasil nol memerlukan keputusan khusus. |
| Reservasi | Stok siap dijual pusat = saldo layak − reservasi aktif − jatah terminal belum dilepas. | Tidak menghasilkan HPP sampai terjadi pengeluaran fisik. |

### Pemeriksaan harian

Saldo akhir = awal + masuk − keluar ± koreksi. Cocokkan per lokasi, lot dan satuan dasar. Bila saldo nol, pertahankan histori biaya dan mulai biaya aktif baru saat penerimaan berikutnya. Blokir stok negatif normal. Konflik penjualan nyata yang sudah terjadi masuk penyelesaian terpisah.

> **Contoh biaya kanal.** Tiga QRIS Rp150.000 dengan asumsi MDR 0,7% dan tanpa biaya lain menghasilkan potongan Rp3.150 dan neto Rp446.850. Gunakan tarif efektif merchant per transaksi dan data biaya aktual [08, 10].

<a id="bab-28"></a>

## 28 · Offline dan sinkronisasi

### Dua kasir tanpa internet

Sebelum jaringan putus, pusat mengalokasikan kuota per terminal, versi harga, shift dan masa berlaku. Terminal tidak memperoleh hak menjual seluruh salinan stok toko.

**Alur**  Alokasi → Simpan lokal → Cetak → Kirim ulang → Konfirmasi

| Langkah | Kontrak kerja dan pemulihan |
| --- | --- |
| 1 · Sisihkan | Dari 10 unit layak pusat, berikan A1 empat dan A2 tiga. Pusat hanya boleh menjanjikan tiga lainnya. Persistenkan alokasi dan versi. Unit yang dijual dari jatah tidak mengurangi ketersediaan bebas dua kali. |
| 2 · Batasi | Usulan per terminal, maksimum 2 jam sejak verifikasi, 100 struk atau Rp5 juta, mana yang tercapai dahulu. Hanya shift aktif, data valid dan SKU berjatah. Tolak QR baru, refund, kupon global, transfer dan layanan yang perlu sinkron langsung. |
| 3 · Simpan | Kunci penulis per perangkat dan cek ulang kuota dalam transaksi lokal. Simpan UUID, urutan, versi, harga, gerakan, struk dan outbox bersamaan. Tampilkan “Lunas tunai · belum sinkron” setelah commit. |
| 4 · Pulihkan | Setelah restart, tampilkan jumlah dan usia antrean. Sinkron saat buka, reconnect, interval aktif dan aksi manual. Jangan bergantung pada Background Sync. Minta penyimpanan persisten dan cek kapasitas [12–13]. |
| 5 · Terapkan | Server memvalidasi jatah dan merekam UUID beserta sidik isi. Saat A1 menjual dua, saldo pusat setelah sinkron menjadi delapan, jatah A1 dua dan A2 tiga. Bebas tetap tiga. Akui per operasi, termasuk duplikat identik. |
| 6 · Selesaikan | Jangan mengembalikan kuota kedaluwarsa ke pusat hanya karena waktu habis. Tunggu konfirmasi urutan terakhir dan rekonsiliasi fisik. Perangkat hilang dibekukan dan sisa dialihkan hanya melalui berita acara. |

> **Risiko residual.** Data browser bisa terhapus sebelum sinkron. Batasi perangkat pada profil terkelola, sediakan nota darurat bernomor, dan larang pembersihan saat antrean terbuka. Target cadangan server tidak mencakup transaksi yang masih lokal.

### Diagram alokasi · dua terminal offline

Contoh ini memakai 10 unit stok siap jual, tanpa penerimaan, retur atau reservasi lain. Pusat menyimpan tiga unit untuk pelanggan online.

~~~mermaid
flowchart TD
    A["Pusat menahan tujuh unit jatah. Saldo bebas pusat tersisa tiga."]
    B["Register A1 menjual dua dari empat unit jatah. Sisa lokal dua."]
    C["Register A2 menjual tiga dari tiga unit jatah. Penjualan keempat ditolak."]
    D["Pusat menerima lima penjualan. Saldo fisik lima, sisa jatah dua, bebas tiga."]
    A --> B
    A --> C
    B --> D
    C --> D
~~~

| Titik pemeriksaan | Fisik pusat | Jatah tersisa | Bebas pusat |
| --- | --- | --- | --- |
| Sesudah alokasi | 10 | 7 | 3 |
| A2 sinkron dahulu | 7 | 4 | 3 |
| A1 menyusul | 5 | 2 | 3 |
| A1 mengirim ulang | 5 | 2 | 3 |
| A1 melepaskan jatah akhir | 5 | 0 | 5 |

Saldo fisik pusat pada tabel mengikuti kejadian yang telah diketahui server. Saat masih ada terminal offline, beri label sementara. Tampilkan waktu data terakhir dan jatah tertahan per perangkat.

> **Kasus perangkat hilang.** Bila A1 belum sinkron, jangan membebaskan empat unit berdasarkan jam semata. Cocokkan bukti penjualan dan fisik terlebih dahulu. Tinjau pengiriman terlambat yang berasal dari jatah yang sudah ditutup.

<a id="bab-29"></a>

## 29 · Kompatibilitas perangkat

### Perangkat, browser dan jalur cadangan

Sertifikasi per kombinasi model, OS, driver, browser dan jenis sambungan. Catat versi yang diuji. Jangan menjanjikan cetak otomatis pada semua perangkat web.

| Perangkat | Jalur utama | Uji dan alternatif |
| --- | --- | --- |
| Desktop kasir | Chrome atau Edge pada Windows dengan profil tetap. | Pindai cepat, dua tab, tutup paksa, pemulihan. Uji ulang setelah pembaruan utama. |
| Tablet Android | Chrome dan PWA terpasang dengan penyimpanan persisten bila disetujui. | Uji layar terkunci, restart, memori rendah dan izin. Hanya aktifkan offline setelah lulus. |
| iPad dan iPhone | Safari untuk akses pemilik dan tugas online. | Kompatibilitas PWA, cache dan cetak wajib diuji sebelum dipakai sebagai terminal utama. |
| Barcode | USB atau Bluetooth HID. Kamera dengan izin dan pustaka pemindai teruji. | Kode panjang, nol awal, input beruntun, fokus kolom. Sediakan cari manual. |
| Printer 58/80 mm | Dialog cetak browser sebagai dasar. Gunakan bridge lokal atau SDK vendor untuk cetak langsung [17]. | Uji kertas habis, putus sambungan, cetak offline, salinan, panjang nama dan pemotong kertas. |
| Laci | Perintah lewat printer yang kompatibel sesudah transaksi tunai tersimpan. | Cetak ulang, QR dan pembatalan tidak memicu laci. Pembukaan manual perlu alasan. |
| Dapur dan pelanggan | KDS per stasiun dan layar pelanggan hanya-baca. | Reconnect mengambil snapshot sah. Layar pelanggan tidak menampilkan harga pokok atau daftar pelanggan. |
| Timbangan | Adaptor vendor yang disetujui, satuan serta presisi eksplisit. | Periksa tara dan kestabilan. Input manual hanya bila diizinkan dengan identitas petugas. |

> **Register uji perangkat.** Catat tanggal, model, pemilik uji, status lulus, fitur terbatas, bukti dan alternatif. Wajib ada satu konfigurasi lulus per profil pilot yang dijual.

<a id="bab-30"></a>

## 30 · API dan integrasi

### Kontrak API dan integrasi pembayaran

Rute contoh di bawah memakai prefiks /api/v1. Endpoint berstatus rancangan hingga dibekukan dalam OpenAPI. Nomor versi produk tidak otomatis mengganti versi protokol.

| Metode dan rute | Input penting dan hasil |
| --- | --- |
| POST /shifts | register_id, opening_cash dan tanggal usaha. Kembalikan shift_id atau konflik laci. |
| POST /orders | client_id, shift_id, lines dan price_version. Kembalikan versi, total dan peringatan stok. |
| POST /orders/{id}/pay | expected_version, channel, amount dan operation_id. Kembalikan receipt_id atau attempt_id dengan status menunggu. |
| GET /payments/{id} | Scope merchant wajib. Kembalikan status terakhir tepercaya dan kapan diperiksa. |
| POST /hooks/midtrans | Verifikasi mengikuti penyedia. Simpan event sebelum mengakui penerimaan. Worker mencocokkan transaksi dan memulihkan status tertunda [09]. |
| POST /returns | sale_line_id, qty, disposition, reason dan approval_id. Hasil memisahkan status barang dan refund. |
| POST /sync/batches | device_id, grant_id, urutan dan daftar operasi. Balas hasil per ID, urutan terakhir berkesinambungan dan konflik. |
| POST /transfers/{id}/receive | Baris, lokasi, jumlah dan versi. Hasil dapat parsial dengan saldo transit. |
| POST /tickets/{id}/start | Stasiun dan revisi tiket. Mulai produksi atau balas hasil sebelumnya. |
| POST /jobs/{id}/handover | Bukti, saldo dan versi pekerjaan. Blokir penyerahan ganda. |
| POST /shifts/{id}/close | Pecahan fisik, catatan, versi dan urutan sinkron terakhir. Kembalikan selisih serta status penguncian. |

> **Standar penulisan.** Gunakan Idempotency-Key, request ID dan versi objek. Kunci sama dan isi sama mengembalikan hasil awal. Isi berbeda mendapat 409. Balas 403 untuk izin, 422 untuk aturan, 429 untuk batas laju. Samarkan objek lintas usaha.

<a id="bab-31"></a>

## 31 · Keamanan dan pelindungan data

### Keamanan dan keputusan kepatuhan

Gunakan OWASP ASVS sebagai acuan verifikasi [18]. Catat status, pemilik kontrol dan bukti pengujian. Syarat hukum perlu ditinjau kembali berdasarkan model usaha, lokasi dan tanggal peluncuran.

| Area | Persyaratan dan bukti |
| --- | --- |
| Akun | MFA bagi pemilik, keuangan dan platform. Batasi percobaan, rotasi sesi setelah perubahan hak, autentikasi ulang saat mengganti rekening atau mengekspor data sensitif. PIN cepat terikat perangkat. |
| Aplikasi | HTTPS, cookie aman dan HttpOnly, proteksi CSRF, pemeriksaan asal, validasi skema dan pembatasan unggahan. Hilangkan token, PIN, kode kartu, data identitas dan isi resep dari log. |
| Data | Minimalkan identitas pembeli. Tetapkan tujuan, dasar pemrosesan, pengendali, prosesor, penerima dan masa simpan per kelas. Permintaan akses, koreksi atau penghapusan memiliki tiket dan bukti keputusan [19]. |
| Penyimpanan | Enkripsi cadangan dan media terkelola. Pisahkan rahasia per lingkungan. Gunakan URL privat sementara, rotasi kunci dan akses dukungan berjangka. Jangan cache halaman admin bersama data kasir. |
| Insiden | Isolasi akses, jaga bukti, eskalasi ke penanggung jawab, nilai dampak dan jalankan kewajiban pemberitahuan termasuk Pasal 46 UU PDP bila relevan. Simulasikan respons dan pemulihan [19]. |
| Indonesia | Review kriteria PSE privat [20], kewenangan pembayaran dan kontrak merchant. Sahkan format bukti dan konfigurasi pajak per lokasi sebelum aktivasi. Cek PER-11/PJ/2025 Pasal 52–53 dan PBJT sesuai Perda [21–22]. |
| Pembayaran | Kredensial server berada di pengelola rahasia. Cocokkan QR dengan merchant, nilai dan status sah. Pisahkan rekening merchant dan invoice SaaS [09, 24–25]. |

> **Data terbatas.** Foto kondisi dan kontak pelanggan hanya untuk tujuan yang disepakati. Tenant menyetujui kebijakan retensi, mekanisme koreksi dan ekspor sebelum pemrosesan pelanggan nyata.

<a id="bab-32"></a>

## 32 · Multi-tenancy dan SaaS

### Pemisahan tenant dan siklus langganan

Satu tenant adalah batas keamanan pelanggan. Outlet membatasi lokasi kerja. Paket mengatur kemampuan yang tersedia. Semua syarat harus dipenuhi sebelum suatu tindakan diizinkan.

**Alur**  Sesi sah → Anggota aktif → Lokasi benar → Modul aktif → Izin aksi

| Lapisan | Ketentuan |
| --- | --- |
| Database | Isi tenant_id dari sesi yang sudah divalidasi. Gunakan FK gabungan dan kebijakan RLS sebagai lapisan tambahan. Akun aplikasi bukan pemilik tabel dan tidak memiliki BYPASSRLS. Atur konteks lokal per transaksi pada connection pool [14]. |
| Cache dan antrean | Awali kunci dengan tenant dan lokasi. Worker memvalidasi konteks lagi. Langganan Socket.IO dibatasi ruang yang sah. Berkas ekspor harus melalui pemeriksaan izin saat diambil. |
| Perangkat | Pisahkan IndexedDB per tenant dan register. Peralihan usaha harus menyelesaikan antrean atau menguncinya secara aman. Jangan memindahkan data lokal antarprofil. |
| Kuota paket | Kunci kuota saat membuat outlet atau register. Jika batas tercapai, tampilkan pilihan upgrade atau arsip tanpa menghapus histori. |
| Tunggakan | Tampilkan peringatan bertahap. Setelah tenggang, cegah shift baru dan perubahan komersial. Tetap terima operasi lokal lama, webhook, penutupan, pemulihan dan ekspor sesuai periode akses. |
| Berhenti | Tawarkan arsip terstruktur, arsipkan akses staf, catat akhir retensi dan daftar pengecualian. Hapus sesuai kebijakan yang disetujui setelah pemeriksaan kewajiban penyimpanan. |

> **Uji lintas tenant.** Buat A dan B dengan nomor struk, nama file dan SKU identik. Jalankan pencarian, cetak, ekspor, job tertunda, pemulihan sesi dan perubahan outlet. Tidak satu pun hasil A boleh muncul pada B.

<a id="bab-33"></a>

## 33 · Kegagalan dan pemulihan proses

### Panduan keputusan saat layanan gagal

Setiap kejadian mempunyai ID, waktu mulai, dampak, sumber bukti, pemilik, tindakan dan hasil verifikasi. Peringatan kritis harus dapat dilihat juga melalui kanal terpisah.

| Kondisi | Tindakan saat itu | Syarat pemulihan |
| --- | --- | --- |
| QR belum pasti | Kasir menahan penyerahan. Cek status penyedia, jangan tagih ulang. | Satu hasil sah atau kasus manual dengan bukti. |
| Webhook berulang | Backend memeriksa identitas event dan keadaan terakhir. | Jumlah pembayaran dan stok tetap benar. |
| Cetak gagal | Kasir melihat ID struk dan status lunas. | Satu salinan bertanda tanpa membuka laci. |
| Penyimpanan penuh | Hentikan penerimaan digital baru. Gunakan nota darurat bernomor. | Impor satu kali, periksa urutan dan cocokkan kas. |
| Register hilang | Bekukan perangkat, reservasi dan sesi. Hitung fisik dan cari bukti lokal yang tersedia. | Supervisor menyelesaikan laporan kehilangan dan memutuskan sisa jatah. |
| Konflik stok | Pertahankan bukti struk asli, tahan SKU bermasalah dan hentikan pembaruan saldo buta. | Hitung ulang dan sahkan koreksi beserta penyebab. |
| Dapur tak merespons | Tampilkan tiket belum diakui dan gunakan tiket cadangan bernomor. | Rekonsiliasi jumlah produksi tanpa potong ulang. |
| Sesi berakhir | Kunci layar dan pertahankan draf serta antrean lokal terisolasi. | Masuk ulang ke konteks sah dan tinjau transaksi terakhir. |
| Ekspor gagal | Simpan filter, jangan menampilkan file separuh. | Bangun ulang dengan izin terkini dan checksum. |

> **Eskalasi.** Untuk dugaan kehilangan uang, kebocoran data atau transaksi ganda, hentikan fitur yang terpengaruh, pertahankan bukti dan tunjuk penanggung jawab insiden. Lanjut setelah rekonsiliasi dan uji regresi.

<a id="bab-34"></a>

## 34 · Performa dan skalabilitas

### Performa, kapasitas dan observabilitas

Profil beban awal untuk uji teknik. Tingkatkan bertahap sampai titik penurunan layanan terukur. Ulangi setelah perubahan indeks, alur pembayaran dan pembaruan PWA.

| Pengujian | Beban yang diusulkan | Ambang penerimaan |
| --- | --- | --- |
| Pindai barang | 100 pemindaian per perangkat dengan 10.000 SKU lokal dan varian. | p95 ≤300 ms. Nol input hilang. Ulangi ketika koneksi terputus. |
| Kasir pusat | 20 register dan 5 checkout/detik selama 15 menit dengan pembayaran simulasi. | p95 ≤2 detik hingga commit. Galat server <0,5%. Nol duplikasi. |
| Sinkronisasi | 100 struk per terminal, koneksi stabil 10 Mbps setelah putus dua kali. | Satu terminal selesai ≤120 detik. Gangguan ditampilkan tanpa kehilangan struk. |
| Dasbor | 30 hari, 100.000 struk per tenant dan filter lintas outlet. | p95 ≤3 detik. Ekspor besar berjalan asinkron. |
| Isolasi beban | Satu tenant membuat ekspor saat tenant lain menjual. | Checkout tetap memenuhi ambang. Batasi konkurensi laporan per usaha. |
| Ketahanan | Matikan worker, putus Redis lalu hidupkan kembali. | Pulihkan pekerjaan dari outbox. Tidak ada tindakan ganda. |

### Pantau yang bisa ditindaklanjuti

Catat latensi p50, p95 dan p99 per operasi, rasio galat, antrean tertua, kapasitas lokal, transaksi pending, selisih, keterlambatan replika, antrean cetak serta umur cadangan. Samarkan data pelanggan dalam log. Hindari penggunaan ID per transaksi sebagai label metrik berjumlah besar.

> **Pemicu awal.** Eskalasi jika p95 melebihi batas selama 5 menit, kegagalan server di atas 1% selama 5 menit, pekerjaan keuangan tertua melebihi 10 menit, atau terjadi satu pelanggaran isolasi. Tinjau ambang setelah pilot.

<a id="bab-35"></a>

## 35 · Cadangan dan pemulihan bencana

### Cadangan dan pemulihan bencana

Usulan RPO pusat 5 menit dan RTO layanan transaksi 2 jam. Angka ini harus dibuktikan melalui latihan sebelum dijanjikan dalam kontrak. Data offline yang belum diterima pusat memiliki risiko berbeda.

| Tahap | Tindakan | Bukti |
| --- | --- | --- |
| Persiapan | Arsip log transaksi berkelanjutan, cadangan dasar harian, penyimpanan terpisah dan terenkripsi serta versi objek privat. | Timestamp terakhir, checksum, status arsip dan akses kunci darurat. |
| Deteksi | Tunjuk komandan insiden, catat waktu, hentikan penulis bermasalah, pertahankan antrean terminal. | Titik pemulihan aman dan daftar transaksi berisiko. |
| Pemulihan | Pulihkan ke lingkungan terisolasi. Nonaktifkan pengiriman eksternal dan penagihan otomatis. Uji identitas serta akses. | Seluruh tenant terpisah dan tidak ada notifikasi atau tagihan ulang. |
| Pencocokan | Bandingkan struk, mutasi, stok, shift, pembayaran penyedia dan objek. Masukkan ulang operasi hilang berdasarkan ID asli. | Daftar ketidakcocokan dengan persetujuan pemilik tiap kasus. |
| Pembukaan | Aktifkan satu cabang uji. Periksa transaksi baru, antrean dan pencairan sebelum cabang lain. | Waktu layanan pulih, selisih aktual dari RPO dan persetujuan tim. |
| Latihan | Uji pemulihan sampel setiap bulan dan simulasi penuh tiap kuartal atau sebelum migrasi besar. | Laporan latihan, durasi, dokumen hilang dan perbaikan. |

> **Batas pemulihan.** Jangan memulihkan satu tenant dengan menimpa seluruh produksi. Ambil salinan terisolasi, ekstrak ruang lingkup yang sah, cocokkan perubahan sesudah titik insiden dan lakukan koreksi terotorisasi.

<a id="bab-36"></a>

## 36 · Strategi pengujian dan UAT

### Strategi pengujian dan bukti penerimaan

Skenario berikut merupakan spesifikasi tes. Belum ada kasus yang dinyatakan lulus. Pertahankan ID UAT lama agar regresi satu terminal tetap dapat dibandingkan dengan pilot multi-register.

| Tingkat | Cakupan | Pemilik bukti |
| --- | --- | --- |
| Unit | Harga, diskon, konversi, HPP, pajak, kembalian, komisi dan pembulatan. Sertakan nilai batas dan nol. | Developer modul dengan Vitest. |
| Integrasi | Transaksi PostgreSQL nyata, konkurensi, hak, retry, simulasi penyedia dan pekerjaan latar. | Backend dan QA. Lampirkan jejak commit. |
| E2E | Masuk, buka shift, jual, terputus, restart, cetak, sinkron, retur dan tutup. | Playwright dan verifikasi perangkat nyata. |
| Operasional | Kasir baru, staf dapur, layanan, pemilik dan keuangan menjalankan tugas tanpa panduan langkah. | Wakil merchant dan QA. |
| Produksi terbatas | Setelah aktivasi resmi, lakukan transaksi sah bernilai kecil dan cocokkan pencairan aktual. Hindari simulasi gangguan pada pelanggan. | Pemilik dan keuangan mengesahkan hasil. |

### Data contoh bersama

Buat tenant A dan B dengan kode barang identik. A memiliki outlet Utama dan Timur. Daftarkan A1, A2 dan T1 dengan laci berbeda. Sediakan pelanggan tamu, anggota, pemasok, dua petugas, supervisor dan pemilik. Stok dan nominal contoh mengikuti bab 17. Pulihkan data awal sebelum kasus independen.

Setiap FR di bab 15 memiliki tes AC dengan akhiran sama. Jalankan juga seluruh kasus UAT yang relevan berikut. UAT-45, 46, 47 dan 48 kini termasuk cakupan inti V1. Pengujian 100 struk hanya dapat dilakukan jika nilai, waktu dan jatah masih mengizinkan.

> **Format catatan QA.** ID kasus, build, waktu, perangkat, data awal, hasil yang diharapkan, hasil aktual, bukti, status, penguji, penanggung jawab perbaikan dan tanggal uji ulang.

### UAT 01–08 · regresi operasional

Gunakan akun uji dan data fiktif untuk simulasi. Cocokkan hasil layar dengan efek stok, kas, pembayaran dan jejak audit. Status awal seluruh kasus adalah belum diuji.

| Kasus | Langkah dan hasil yang harus dibuktikan |
| --- | --- |
| UAT-01 · Batas data usaha | Masuk sebagai pemilik A. Buka laporan, ekspor dan pencarian struk. Seluruh hasil dan file unduhan hanya memuat data A. Ulangi sebagai B. |
| UAT-02 · Pergantian staf | Kunci terminal pemilik lalu masuk sebagai kasir. Layar biaya, ekspor pelanggan, perubahan harga dan persetujuan pengajuan sendiri tidak tersedia. Periksa pembatasan di layanan server memakai tes izin otomatis. |
| UAT-03 · Impor salah | Impor dua barcode identik, faktor kemasan nol dan baris tanpa SKU. Pratinjau menunjukkan nomor baris dan alasan. Katalog aktif belum berubah. |
| UAT-04 · Impor ulang | Konfirmasi berkas valid lalu kirim ulang operasi yang sama. Satu produk, dua barcode dan saldo awal 24 buah tetap tercatat tepat sekali. |
| UAT-05 · Pembelian terbuka | Pesan 5 kotak. Saldo siap jual tetap 24 buah, pesanan terbuka 60 buah. Laci tetap sama. |
| UAT-06 · Penerimaan parsial | Terima 3 kotak dari pesanan tersebut. Tersedia 60 buah, tersisa 24 buah yang belum dikirim, biaya rata-rata Rp2.300. |
| UAT-07 · Kiriman rusak | Dari 36 buah kiriman, pisahkan 2 rusak saat inspeksi. Terima 34 layak sehingga saldo jual 58. Dua rusak dapat ditelusuri ke klaim. Sisa pesanan mencerminkan keputusan penggantian yang dicatat. |
| UAT-08 · Penerimaan berulang | Putuskan koneksi sesudah server menyimpan penerimaan, lalu ulangi pengiriman dokumen yang sama. Hanya ada satu penambahan 36 buah. |

> **Bukti minimum.** Lampirkan referensi transaksi yang disamarkan, kondisi sebelum dan sesudah, serta hasil rekonsiliasi. Catat penyimpangan sebagai gagal sampai bukti perbaikan tersedia.

### UAT 09–16 · regresi operasional

Gunakan akun uji dan data fiktif untuk simulasi. Cocokkan hasil layar dengan efek stok, kas, pembayaran dan jejak audit. Status awal seluruh kasus adalah belum diuji.

| Kasus | Langkah dan hasil yang harus dibuktikan |
| --- | --- |
| UAT-09 · Shift bertumpuk | Buka laci dengan modal Rp200.000. Kasir kedua mencoba membuka shift pada laci yang sama. Sistem menolak dan menampilkan shift yang perlu diserahterimakan. |
| UAT-10 · Campuran unit | Pindai PB12 sekali dan PB1 dua kali. Keranjang berisi dua baris, total 14 buah dan Rp43.000 sebelum diskon. Saldo fisik belum dipotong. |
| UAT-11 · Persetujuan diskon | Kasir mengajukan diskon manual. Kepala toko menyetujui Rp1.000. Ubah jumlah setelah persetujuan. Persetujuan lama tidak dapat dipakai untuk versi baru. |
| UAT-12 · Tahan keranjang | Tahan keranjang, jual unit terakhir kepada pelanggan lain, lalu buka kembali keranjang. Sistem memeriksa ulang stok dan mencegah penjualan berlebih. |
| UAT-13 · Bayar tunai | Selesaikan struk standar dengan Rp50.000. Kembalian Rp8.000, kas Rp242.000, stok 46, satu struk dan HPP Rp32.200. |
| UAT-14 · Uang kurang | Terima input Rp40.000 untuk tagihan Rp42.000. Sistem menunjukkan kekurangan Rp2.000, tanpa status lunas atau pengurangan stok. |
| UAT-15 · Tekan dua kali | Tekan konfirmasi pembayaran dua kali dengan cepat. Satu ID penjualan, satu pembayaran, satu gerakan kas bersih dan total pengurangan 14 buah. |
| UAT-16 · Printer mati | Matikan printer sebelum penyelesaian tunai. Pembayaran tetap tersimpan. Cetak ulang setelah printer hidup menghasilkan nomor sama, label salinan dan tidak memicu laci kedua kali. |

> **Bukti minimum.** Lampirkan referensi transaksi yang disamarkan, kondisi sebelum dan sesudah, serta hasil rekonsiliasi. Catat penyimpangan sebagai gagal sampai bukti perbaikan tersedia.

### UAT 17–24 · regresi operasional

Gunakan akun uji dan data fiktif untuk simulasi. Cocokkan hasil layar dengan efek stok, kas, pembayaran dan jejak audit. Status awal seluruh kasus adalah belum diuji.

| Kasus | Langkah dan hasil yang harus dibuktikan |
| --- | --- |
| UAT-17 · Pembulatan | Bagi diskon Rp1.000 pada tiga barang dengan harga sama. Jumlah alokasi tepat Rp1.000, misalnya Rp334, Rp333 dan Rp333. Retur seluruh baris secara bertahap menghasilkan nilai bersih awal. |
| UAT-18 · Histori harga | Ubah harga dan biaya P01 setelah transaksi. Cetak ulang struk dan hitung margin lama. Nilai historis tidak berubah. |
| UAT-19 · QR dibuat | Buat QR dinamis Rp42.000. Nominal cocok dengan pesanan, stok direservasi sekali, saldo kas tetap, tombol bayar kedua terkunci dan struk lunas belum tersedia. |
| UAT-20 · Bukti pelanggan | Saat penyedia masih pending, simulasikan pelanggan menunjukkan tangkapan layar. Sistem tetap menunggu verifikasi merchant dan tidak mengizinkan penyerahan sebagai lunas. |
| UAT-21 · Sukses sah | Kirim hasil sukses terverifikasi dari simulator penyedia. Terjadi satu penjualan Rp42.000, stok 46 buah, reservasi terpakai, kas tetap Rp200.000. |
| UAT-22 · Notifikasi tidak cocok | Gunakan fixture pengujian dengan autentisitas tidak valid, merchant berbeda, jumlah berbeda atau mata uang salah. Tidak ada penjualan yang ditandai lunas. Kasus dicatat tanpa membocorkan rahasia. |
| UAT-23 · Notifikasi berulang | Terima dua notifikasi sukses dan satu pending lama. Hanya satu nilai dibukukan. Status akhir tetap mengikuti hasil sah penyedia. |
| UAT-24 · Respons hilang | Simulasikan pembayaran berhasil di penyedia saat backend belum menyimpan hasil. Pengecekan status berikutnya memulihkan satu transaksi, tanpa meminta pelanggan membayar ulang. |

> **Bukti minimum.** Lampirkan referensi transaksi yang disamarkan, kondisi sebelum dan sesudah, serta hasil rekonsiliasi. Catat penyimpangan sebagai gagal sampai bukti perbaikan tersedia.

### UAT 25–32 · regresi operasional

Gunakan akun uji dan data fiktif untuk simulasi. Cocokkan hasil layar dengan efek stok, kas, pembayaran dan jejak audit. Status awal seluruh kasus adalah belum diuji.

| Kasus | Langkah dan hasil yang harus dibuktikan |
| --- | --- |
| UAT-25 · Batas waktu | Matikan koneksi saat penghitung lokal habis. Status belum pasti tetap terkunci. Sesudah penyedia mengonfirmasi kedaluwarsa, reservasi dilepas sekali dan metode lain dapat dipilih. |
| UAT-26 · Dua penerimaan | Simulasikan dua referensi sukses berbeda untuk satu tagihan. Satu penjualan, satu pengurangan stok, dua penerimaan yang dapat diaudit dan satu kasus dana lebih. |
| UAT-27 · Pencairan | Untuk merchant reguler usaha kecil sesuai asumsi laporan, cocokkan tiga pembayaran Rp150.000 dengan fee total Rp3.150. Neto Rp446.850. Jika bank hanya mencatat Rp445.850, tandai kurang Rp1.000 tanpa mengubah laci. |
| UAT-28 · Batas MDR | Uji tarif usaha kecil pada Rp100.000 dan Rp100.001 serta mikro pada Rp500.000 dan Rp500.001 menurut panduan BI efektif 1 Oktober 2026. Pilihan tarif mengikuti kategori, nilai per transaksi dan tanggal. Pembeli tidak dikenai tambahan MDR. |
| UAT-29 · Retur layak | Dari struk standar tunai, kembalikan satu buah eceran layak jual. Refund Rp3.000, stok 47, kas Rp239.000, penjualan neto Rp39.000 dan laba kotor Rp9.100. |
| UAT-30 · Retur rusak | Ulangi kasus 29 dengan barang rusak. Saldo jual tetap 46, karantina bertambah satu. Penghapusan berikutnya tidak memotong stok jual lagi. |
| UAT-31 · Nilai melebihi sisa | Ajukan pengembalian tiga unit eceran dari baris berisi dua. Sistem menolak. Lakukan dua pengajuan bersamaan untuk unit terakhir. Hanya satu disetujui. |
| UAT-32 · Refund tertunda | Putus respons penyedia setelah permohonan diterima. Tampilkan status diproses. Cek ulang memakai referensi lama, tanpa refund kedua dan tanpa menambah stok lagi. |

> **Bukti minimum.** Lampirkan referensi transaksi yang disamarkan, kondisi sebelum dan sesudah, serta hasil rekonsiliasi. Catat penyimpangan sebagai gagal sampai bukti perbaikan tersedia.

### UAT 33–40 · regresi operasional

Gunakan akun uji dan data fiktif untuk simulasi. Cocokkan hasil layar dengan efek stok, kas, pembayaran dan jejak audit. Status awal seluruh kasus adalah belum diuji.

| Kasus | Langkah dan hasil yang harus dibuktikan |
| --- | --- |
| UAT-33 · Retur lintas hari | Tutup shift penjualan lalu kembalikan satu item tunai pada shift berikutnya. Kas keluar dicatat pada laci pembayar hari ini. Laporan final kemarin tetap sama. |
| UAT-34 · Opname parsial | Saldo 47, fisik 46. Setelah hitung ulang dan persetujuan, satu koreksi −1 tercatat. SKU yang belum dihitung tidak diubah menjadi nol. |
| UAT-35 · Tutup kas | Modal Rp200.000, tunai Rp1.250.000, refund tunai Rp30.000, kas masuk Rp50.000, setoran Rp100.000. Kas seharusnya Rp1.370.000. Fisik Rp1.365.000 memicu selisih −Rp5.000 dan tindak lanjut. |
| UAT-36 · Tutup hari | Tambahkan QRIS Rp450.000 pada kasus 35. Penjualan neto Rp1.670.000. Pencairan masih terbuka tetapi kas tetap sama. Koreksi sesudah penguncian harus merujuk dokumen asal. |
| UAT-37 · Jaringan putus | Dengan shift aktif dan harga tersinkron, matikan internet. Penjualan tunai lokal berhasil. QRIS baru, refund dan perubahan data pusat diblokir. |
| UAT-38 · Aplikasi tertutup | Tutup paksa aplikasi setelah transaksi lokal disimpan sebelum cetak. Buka lagi. Satu struk tetap ada, antrean belum hilang dan kasir bisa mencetak salinan. |
| UAT-39 · Sinkronisasi berulang | Buat 20 struk tunai saat offline dengan stok cukup. Putus koneksi di tengah sinkronisasi lalu sambungkan ulang dua kali. Pusat menyimpan tepat 20 struk dengan jumlah kas dan SKU yang identik. |
| UAT-40 · Konflik persediaan | Simulasikan perubahan stok pusat saat terminal terputus. Kasir tidak kehilangan bukti jual. Konflik tampil untuk petugas dan saldo pusat tidak ditimpa oleh salinan lokal. |

> **Bukti minimum.** Lampirkan referensi transaksi yang disamarkan, kondisi sebelum dan sesudah, serta hasil rekonsiliasi. Catat penyimpangan sebagai gagal sampai bukti perbaikan tersedia.

### UAT 41–48 · regresi operasional

Gunakan akun uji dan data fiktif untuk simulasi. Cocokkan hasil layar dengan efek stok, kas, pembayaran dan jejak audit. Status awal seluruh kasus adalah belum diuji.

| Kasus | Langkah dan hasil yang harus dibuktikan |
| --- | --- |
| UAT-41 · Perangkat penuh | Uji kegagalan penyimpanan pada perangkat uji. Aplikasi tidak menampilkan sukses. Catat nota darurat bernomor lalu impor dua kali. Hanya satu efek penjualan yang tercatat. |
| UAT-42 · Penutupan tertunda | Coba finalisasi shift dengan satu transaksi lokal belum terkirim. Draf fisik tersimpan, penutupan final dan pergantian perangkat menunggu rekonsiliasi. |
| UAT-43 · Pemulihan | Pulihkan cadangan ke lingkungan terisolasi. Bandingkan nomor struk, total pendapatan, kartu stok, saldo shift dan audit dengan titik cadangan. Catat lama pemulihan dan selisih dari transaksi terakhir. |
| UAT-44 · Kinerja alat | Dengan katalog setara toko, catat 100 jeda dari pemindaian sampai baris muncul. Urutkan dari tercepat. Usulan batas nilai ke-95 adalah 300 ms. Periksa juga hasil cetak panjang, sambungan ulang dan kecocokan laci. |
| UAT-45 · Kedai | Buat dua gelas masing-masing 200 ml susu. Kirim ulang tiket. Stok turun 400 ml sekali. Batal satu setelah selesai dibuat menghasilkan catatan pemborosan tanpa menambah susu. |
| UAT-46 · Restoran | Pindah meja, tambah satu hidangan dan bagi tagihan. Dapur hanya menerima tambahan. Total seluruh tagihan anak sama dengan induk. Meja bebas setelah saldo habis. |
| UAT-47 · Jasa | Pekerjaan Rp80.000 menerima uang muka Rp30.000. Sistem menagih Rp50.000 saat selesai. Dua pembayaran terkait satu pekerjaan. |
| UAT-48 · Cabang | Kirim 12 unit dari A1 ke A2 dalam satu usaha. Saat di perjalanan, stok asal turun 12 dan transit naik 12. Terima 11 di tujuan. Satu unit tersisa sebagai selisih transit sampai bukti penyelesaian tersedia. |

> **Bukti minimum.** Lampirkan referensi transaksi yang disamarkan, kondisi sebelum dan sesudah, serta hasil rekonsiliasi. Catat penyimpangan sebagai gagal sampai bukti perbaikan tersedia.

### UAT tambahan · 49–58

Kasus perluasan untuk banyak terminal, SaaS dan modul berisiko. Keberhasilan memerlukan pemeriksaan hasil oleh pemilik proses dan QA.

| Kasus | Simulasi dan persyaratan lulus |
| --- | --- |
| UAT-49 · Register paralel | A1 dan A2 meminta unit bebas terakhir secara bersamaan. Satu berhasil. Yang lain mendapat konflik dan harga keranjang tetap dapat diperiksa. |
| UAT-50 · Jatah putus | Jatah A1 empat, A2 tiga. Putus jaringan keduanya. Upaya kelima A1 ditolak tanpa mengambil jatah A2. Sinkron terbalik memberi stok akhir yang sama. |
| UAT-51 · Perangkat hilang | Blokir A1 sebelum mengirim dua struk. Pusat menahan sisa jatah sampai berita acara. Impor bukti manual lalu terima kiriman lama. Tidak ada penghitungan ganda setelah pencocokan. |
| UAT-52 · Batas paket | Dua admin mengaktifkan register terakhir bersamaan. Hanya satu berhasil. Downgrade tidak menghapus riwayat. |
| UAT-53 · Tenggang berakhir | Shift masih memiliki struk offline saat masa bayar berakhir. Sinkron dan tutup tetap tersedia. Shift baru diblokir. |
| UAT-54 · Jadwal layanan | Pesan kursi yang sama dari dua ponsel. Hanya satu slot berhasil. Pindah staf tidak menggandakan komisi. |
| UAT-55 · Asal tiket | Pindah meja ketika tiket mulai dibuat, cetak ulang lalu batalkan satu item. Tidak ada potong bahan kedua. Satu alasan limbah tersimpan. |
| UAT-56 · Hak akses | Cabut akses petugas saat ekspor sedang dibuat. Unduhan dan notifikasi hasil diblokir. Audit menyimpan penyebab. |
| UAT-57 · Konflik versi | Terminal lama memiliki harga sah sebelum offline. Harga berubah di pusat. Rekonsiliasi mempertahankan struk asal dan menandai penyimpangan yang harus ditinjau. |
| UAT-58 · Pencadangan | Pulihkan data produksi contoh, nonaktifkan semua efek eksternal, kirim ulang antrean. Uji selisih dan ukur waktu nyata. |

> **Pelacakan.** Uji seluruh AC fitur dan kasus lintas proses. Profil khusus tetap nonaktif sampai kasus khusus profil, perangkat dan persetujuan yang relevan selesai.

<a id="bab-37"></a>

## 37 · Indikator keberhasilan

### Ukuran keberhasilan pilot dan produk

Target pilot adalah usulan awal. Tetapkan nilai pembanding dari proses lama dan laporkan jumlah observasi. Pisahkan pengguna latihan, akun internal dan transaksi yang dibatalkan.

| Indikator | Definisi | Target awal dan pemilik |
| --- | --- | --- |
| Integritas uang | Struk hilang atau ganda yang dipastikan melalui audit per struk final. | Nol. QA dan keuangan memeriksa harian. |
| Keandalan sinkron | Struk lokal yang diakui sekali oleh pusat dibagi seluruh struk yang harus dikirim setelah jaringan stabil. | 100% pada akhir rekonsiliasi. Teknik memantau tiap shift. |
| Penutupan | Median menit dari mulai hitung hingga laporan terkunci. Pisahkan waktu tunggu perangkat. | Turun 20% dari cara lama tanpa menambah kesalahan. Operasional. |
| Aktivasi | Tenant uji dengan transaksi nyata pertama dan shift tertutup dalam 7 hari dibagi trial yang telah genap 7 hari. | Tetapkan baseline pada kohor pertama. Produk meninjau mingguan. |
| Ketepatan stok | SKU-lokasi cocok fisik dibagi jumlah SKU-lokasi yang dihitung. | Usulan ≥99% dan semua selisih memiliki keputusan. Kepala gudang. |
| Pemakaian | Outlet bertransaksi pada ≥5 hari usaha dari 7 hari terakhir dibagi outlet yang dijadwalkan buka ≥5 hari. | Evaluasi per sektor. Tinjau alasan tidak aktif setiap pekan. |
| Retensi dan MRR | Tenant berbayar hilang dibagi tenant berbayar awal bulan. Hitung MRR menurut bab 07. | Laporkan bulanan beserta ekspansi, downgrade dan alasan berhenti. |

Catat event tenant_activated, shift_opened, sale_committed, sync_acknowledged, discrepancy_resolved dan day_closed. Sertakan waktu, ID pseudonim dan versi aplikasi. Jangan mengirim rincian keranjang atau identitas pembeli ke analitik umum.

> **Aturan laporan.** Jika penyebut nol, tampilkan “belum ada data”. Pisahkan nilai sementara dan final. Pemilik indikator menetapkan tindakan koreksi serta tanggal evaluasi.

<a id="bab-38"></a>

## 38 · Tahapan pengembangan

### Milestone dan dependensi rilis

Tahap berikut dibuka setelah bukti keluar tahap sebelumnya tersedia. Pekerjaan yang independen dapat berjalan bersamaan. Estimasi kalender ditentukan setelah uji perangkat dan kapasitas tim.

| Tahap | Yang dibangun | Bukti keluar |
| --- | --- | --- |
| V1.0 · Penemuan | Wawancara tiap sektor, data contoh, ketentuan pembayaran, target alat. | Alur nyata ditandatangani merchant dan risiko terbesar dipilih. |
| V1.1 · Uji teknis | PWA, Dexie, printer, QR sandbox, tab ganda dan kuota offline. | Restart, dua laci dan retry tidak menggandakan efek. |
| V1.2 · Fondasi | Tenant, peran, outlet, katalog, shift, kas, audit serta profil. | Isolasi dua bisnis dan simulasi jual tunai berhasil. |
| V1.3 · Ritel | Pembelian, lot, transfer, pembayaran, pencairan, retur dan laporan. | Contoh bab 17 dan seluruh tes relevan lulus di dua outlet. |
| V1.4 · F&B | Resep, KDS, meja, prabayar, split dan waste. | Dapur dan kasir lulus satu siklus ramai serta pembatalan. |
| V1.5 · Jasa | Jadwal, antrean, pekerjaan, DP, paket dan komisi. | Satu layanan selesai lintas shift tanpa tagihan ganda. |
| V1.6 · Komersial | Langganan, dukungan, ekspor, pemulihan dan pelatihan. | Seluruh modul selesai, pengujian penerimaan dan keputusan rilis tersedia. |

> **Tim.** Produk menetapkan urutan dan hasil bisnis. UX menguji tugas. Teknik mengelola kontrak serta migrasi. QA mengelola regresi. Operasional bertanggung jawab atas pelatihan dan kesiapan dukungan.

<a id="bab-39"></a>

## 39 · Risiko dan mitigasi

### Risiko peluncuran dan mitigasi

Urutan berikut mendahulukan dampak finansial, akses data dan kelangsungan layanan. Nilai ulang probabilitas berdasarkan insiden dan bukti pilot.

| Risiko dan pemilik | Sinyal awal | Mitigasi dan keputusan |
| --- | --- | --- |
| Kritis · Keuangan | Dua pembayaran untuk satu tagihan. | Hentikan pengulangan, pisahkan dana lebih, cocokkan penyedia dan minta keputusan pemilik. |
| Kritis · Keamanan | Data tenant lain muncul pada hasil. | Isolasi layanan, cabut sesi terdampak, jaga bukti dan jalankan prosedur insiden. |
| Kritis · Teknik | Struk lokal hilang atau operasi sinkron macet. | Bekukan jatah, rekonsiliasi bukti, periksa kapasitas dan lakukan pemulihan. |
| Tinggi · Operasional | Stok pusat dan fisik berbeda setelah offline. | Batasi jatah, hitung ulang, periksa event terlambat dan setujui koreksi. |
| Tinggi · Dukungan | Printer, laci atau scanner tidak kompatibel. | Sertifikasi alat sebelum kontrak. Sediakan jalur manual bernomor. |
| Tinggi · Produk | Profil membutuhkan alur di luar janji paket. | Tunda aktivasi, uji kebutuhan dan catat biaya perubahan. |
| Tinggi · Keuangan | Tarif pajak atau biaya berubah. | Gunakan versi bertanggal, uji ambang dan audit selisih penyedia. |

> **Kepemilikan risiko.** Setiap insiden memiliki waktu mulai, klasifikasi, pihak yang memutuskan, tindakan pemulihan, bukti selesai dan tenggat pencegahan ulang. Risiko kritis terbuka memblokir rilis.

<a id="bab-40"></a>

## 40 · Kriteria rilis

### Kapan produk boleh diluncurkan?

Siap operasi merupakan target yang memerlukan bukti. Versi ini baru menetapkan spesifikasi. Semua gerbang di bawah berstatus terbuka sampai ada bukti yang disahkan.

| Gerbang | Syarat keputusan |
| --- | --- |
| Fitur selesai | Kode, migrasi, hak akses, UI, kondisi gagal, audit, dokumentasi dan tes terkait lolos review. Tidak ada mock di jalur produksi. |
| Pilot terkendali | P0 terkait lulus, perangkat tersertifikasi, data awal cocok dan ada SOP cadangan. Tetapkan siapa yang dapat menghentikan pilot. |
| Bukti lapangan | Uji ≥7 hari operasi per kategori yang dibuka. Minimal dua outlet, dua kasir paralel, 100 struk termasuk 20 tunai offline, satu retur, transfer parsial dan satu pencairan nyata. Lanjutkan bila siklus belum lengkap. |
| Keamanan | Tidak ada masalah kritis atau tinggi terbuka yang memengaruhi data, uang atau ketersediaan. Uji akses, cadangan dan pemulihan memenuhi batas disetujui. |
| Peluncuran bertahap | Buka satu kelompok kecil tenant, periksa indikator satu hari usaha penuh dan satu siklus pembayaran. Perluas setelah keuangan, operasional dan teknik mengizinkan. |
| Rilis versi lengkap | Seluruh AC dan UAT yang berlaku, termasuk P1, harus selesai. Profil yang belum tersertifikasi tidak boleh dipasarkan sebagai siap. Semua pengecualian nonkritis punya tenggat. |
| Penghentian | Jika integritas uang, akses atau sinkronisasi gagal, hentikan perluasan, matikan flag terkait, pertahankan bukti dan kembali ke proses terakhir yang tervalidasi. |

> **Catatan persetujuan.** Simpan versi, lingkungan, tanggal, daftar profil, bukti, keputusan lanjut atau tahan, serta nama pemilik produk, pimpinan teknik, QA, keuangan dan wakil merchant. Peran khusus ikut mengesahkan bila diperlukan.

<a id="bab-41"></a>

## 41 · Migrasi V1 ke V2

### Migrasi V1 ke V2 tanpa menggandakan omzet

Strategi perluas, migrasikan lalu pensiunkan struktur lama. Tujuannya menjaga identitas dokumen, sesi terminal dan rekam transaksi ketika fitur baru mulai digunakan.

| Langkah | Prosedur dan hasil wajib |
| --- | --- |
| 1 · Persiapkan V1 | Sediakan ID stabil, relasi tenant dan outlet, versi harga, referensi sumber, kontrak event dan waktu usaha. Jangan menanam kode jenis usaha di logika pembayaran. |
| 2 · Inventaris | Petakan setiap outlet ke satu entitas efektif. Rekam saldo kas, stok, HPP, tagihan, DP, refund, jatah, dokumen aktif dan nomor urut. Tentukan tanggal potong dan kebijakan histori. |
| 3 · Perluas | Tambahkan tabel entitas dan jurnal secara kompatibel. Pertahankan API lama. Isi data melalui batch yang dapat dilanjutkan dengan kunci unik dan catatan progres. |
| 4 · Simulasikan | Jalankan dua gladi pada salinan terisolasi. Cocokkan jumlah dokumen dan saldo per SKU, outlet dan kanal. Telusuri perbedaan sampai ke sumber. |
| 5 · Saldo awal | Pakai satu jurnal pembukaan per entitas dari saldo terverifikasi. Pertahankan transaksi sebelum cutover sebagai referensi baca. Jangan memasukkan ulang histori yang sudah membentuk saldo awal. |
| 6 · Alihkan | Selesaikan antrean dan batasi penulisan selama rekonsiliasi akhir. Aktifkan satu tenant dengan flag. Catat batas event. Jalankan buku bayangan dan cocokkan sebelum menjadikannya resmi. |
| 7 · Balik bila perlu | Sebelum transaksi baru, kembalikan flag bila pemeriksaan gagal. Sesudah transaksi V2 masuk, bekukan fitur terkait, simpan data baru dan lakukan kompensasi atau migrasi maju terverifikasi. |
| 8 · Pensiunkan | Lepas jalur lama setelah seluruh terminal didukung bermigrasi, waktu balik berakhir dan rekonsiliasi disetujui. Simpan arsip sesuai kebijakan. |

> **Hentikan cutover** jika ada struk belum sinkron, outlet tanpa mapping, saldo berbeda, duplikasi jurnal atau pemulihan gagal. Selisih nilai uang yang belum dijelaskan harus nol.

<a id="bab-42"></a>

## 42 · Glosarium dan referensi

### Glosarium dan asal kebutuhan

Nama fungsi dan status dipakai konsisten pada desain, tiket pengembangan, bukti pengujian dan bantuan pelanggan.

| Istilah | Makna dalam Rekavell POS |
| --- | --- |
| Tenant dan entitas | Tenant adalah ruang data pelanggan. Entitas merupakan badan usaha pemilik buku. Outlet adalah lokasi usaha. |
| Register dan shift | Register adalah terminal penjualan terdaftar. Shift adalah tanggung jawab satu petugas atas satu laci dalam satu interval. |
| SKU, lot dan serial | SKU mengenali varian, lot mengenali kelompok produksi atau penerimaan, serial mengenali satu unit unik. |
| PO, DP dan HPP | Pesanan pembelian, uang muka dan harga pokok penjualan. DP yang belum digunakan terpisah dari nilai penjualan selesai. |
| QRIS dan MDR | Standar QR pembayaran Indonesia dan biaya yang ditanggung merchant sesuai ketentuan. |
| KDS dan waste | Layar kerja dapur dan bahan atau produk yang telah dikonsumsi atau dibuang tanpa menjadi penjualan normal. |
| Idempotensi | Pengulangan operasi yang sama dengan identitas dan isi sama tidak menggandakan efek bisnis. |
| Outbox dan ACK | Antrean kejadian yang tersimpan bersama perubahan dan konfirmasi penerimaan dari tujuan. |
| MRR, RPO dan RTO | Pendapatan berulang bulanan, toleransi kehilangan data dalam waktu dan sasaran waktu pemulihan. |
| p95 dan UAT | Batas yang mencakup 95% observasi terurut dan pengujian penerimaan oleh pengguna. |

### Sumber internal dan batas riset

Riset awal Rekavell POS Indonesia dan 48 skenario UAT tertanggal 28 Desember 2026 menjadi dasar. Cakupan yang disetujui memperluas jumlah industri dan perangkat. Penilaian pasar berbasis sumber publik. Wawancara, pengukuran, persetujuan penyedia dan validasi hukum per merchant masih diperlukan.

### Direktori sumber publik

Klik judul untuk membuka sumber. Harga dan regulasi harus diperiksa kembali sebelum peluncuran. Rujukan teknologi mendukung keputusan desain, tanpa menjamin kompatibilitas perangkat.

- [01] · [Bank Indonesia · Tinjauan Kebijakan Moneter Desember 2026](https://www.bi.go.id/id/publikasi/laporan/Pages/TKM-Desember-2026.aspx)

- [02] · [Kasir Pintar · Penawaran Pro dan desktop](https://kasirpintar.co.id/solusi/detail/kasir-pintar-pc-cara-download-fitur-dan-keunggulannya-untuk-toko)

- [03] · [Kasir Pintar · Pengaturan barang multisatuan](https://help.kasirpintar.co.id/knowledge-base/cara-menambah-multi-satuan-android/)

- [04] · [Olsera · Harga dan paket](https://olsera.com/id/pricing)

- [05] · [Olsera · Pesanan restoran dan dapur](https://www.olsera.com/id/pos/restoran)

- [06] · [majoo · Paket dan fitur](https://majoo.id/harga)

- [07] · [Moka · Harga aplikasi per outlet](https://www.mokapos.com/harga)

- [08] · [Bank Indonesia · MDR QRIS menurut kategori dan nominal](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/mdr-qris.aspx)

- [09] · [Midtrans · Penanganan notifikasi](https://docs.midtrans.com/reference/handle-notifications)

- [10] · [Midtrans · Laporan pencairan](https://docs.midtrans.com/docs/cara-download-payout-report)

- [11] · [Next.js · PWA dan dukungan offline](https://nextjs.org/docs/app/guides/progressive-web-apps)

- [12] · [Dexie.js · Transaksi IndexedDB](https://dexie.org/docs/Dexie/Dexie.transaction%28%29)

- [13] · [MDN · Kuota dan penghapusan penyimpanan browser](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

- [14] · [PostgreSQL · Kebijakan keamanan baris](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

- [15] · [PostgreSQL · Kunci dan kontrol perubahan bersamaan](https://www.postgresql.org/docs/current/explicit-locking.html)

- [16] · [Drizzle · Transaksi basis data](https://orm.drizzle.team/docs/transactions)

- [17] · [MDN · Dialog cetak browser](https://developer.mozilla.org/en-US/docs/Web/API/Window/print)

- [18] · [OWASP · Application Security Verification Standard](https://asvs.owasp.org/downloads/)

- [19] · [Ditjen PP · UU 27 Tahun 2022 tentang Pelindungan Data Pribadi](https://peraturan.go.id/files/Salinan%2BUU%2BNomor%2B27%2BTahun%2B2022.pdf#page=19)

- [20] · [Komdigi · Kriteria PSE lingkup privat](https://pse.komdigi.go.id/panduan/kriteria-pendaftaran-pse-lingkup-privat)

- [21] · [DJP · PER-11/PJ/2025, Pasal 52–53](https://www.pajak.go.id/sites/default/files/lampiran/PER-11_PJ_2025_0.pdf#page=47)

- [22] · [JDIH Kemenkeu · UU 1 Tahun 2022, PBJT](https://jdih.kemenkeu.go.id/api/download/770ecf1d-664b-48a1-88f4-8849b8ca7258/1TAHUN2022UU.pdf#page=33)

- [23] · [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/)

- [24] · [Midtrans · Integrasi QRIS POS](https://docs.midtrans.com/docs/gopay-qris-pos-integration)

- [25] · [Midtrans · Refund dan identitas permohonan](https://docs.midtrans.com/reference/refund-transaction)

- [26] · [Kementerian Kesehatan · Standar pelayanan kefarmasian di apotek](https://jdih.kemkes.go.id/documents/peraturan-menteri-kesehatan-nomor-73-tahun-2016)
