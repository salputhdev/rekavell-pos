# Rekavell POS · Spesifikasi basis data V1

**Database Design Specification · Revisi 1.0 · 28 Desember 2026**

Rancangan untuk implementasi dan pengujian. Acuan produk berupa PRD Rekavell POS revisi 1.0.

## Daftar isi

- [D01 · Cakupan dan hasil verifikasi](#d01)
- [D02 · Konvensi skema fisik](#d02)
- [D03 · Isolasi usaha dan otorisasi](#d03)
- [D04 · Identitas dokumen dan pengulangan](#d04)
- [D05 · Membaca kamus dan relasi](#d05)
- [D06 · A · Organisasi dan otorisasi](#d06)
- [D07 · B · Perangkat dan shift](#d07)
- [D08 · C · Dokumen dan integrasi](#d08)
- [D09 · D · Katalog dan penetapan harga](#d09)
- [D10 · E · Pengadaan dan penerimaan](#d10)
- [D11 · F · Persediaan dan biaya](#d11)
- [D12 · G · Transfer dan sinkronisasi](#d12)
- [D13 · H · Penjualan dan penagihan](#d13)
- [D14 · I · Penerimaan pembayaran](#d14)
- [D15 · J · Retur dan pencairan](#d15)
- [D16 · K · Pelanggan dan ritel](#d16)
- [D17 · L · Dapur dan produksi](#d17)
- [D18 · M · Meja dan pemenuhan](#d18)
- [D19 · N · Reservasi dan pekerjaan](#d19)
- [D20 · O · Uang muka, paket dan komisi](#d20)
- [D21 · P · Langganan dan dukungan](#d21)
- [D22 · Checkout, alokasi dan pembatalan](#d22)
- [D23 · Stok, jatah dan harga pokok](#d23)
- [D24 · Rekonsiliasi dan konflik](#d24)
- [D25 · Indeks dan beban kerja](#d25)
- [D26 · Strategi migrasi dan rilis](#d26)
- [D27 · Keputusan sebelum implementasi](#d27)
- [D28 · Pemetaan fitur · 1 dari 3](#d28)
- [D29 · Pemetaan fitur · 2 dari 3](#d29)
- [D30 · Pemetaan fitur · 3 dari 3](#d30)
- [D31 · Verifikasi SQL · 1 dari 2](#d31)
- [D32 · Verifikasi SQL · 2 dari 2](#d32)
- [D33 · Rujukan dan isi paket](#d33)

<a id="d01"></a>

## D01 · Cakupan dan hasil verifikasi

Rancangan fisik Rekavell POS untuk Retail, F&B dan Services. Acuan berupa PRD V1 bab 25–28 serta 36, SDD Master M05–M11 dan SDD V1 V03–V43.

| Komponen | Hasil | Cara memeriksa |
| --- | --- | --- |
| Model operasional | 142 tabel di 16 modul | Buka bagian A–P dan lampiran kamus. |
| Kolom fisik | 1.314 kolom | Bandingkan tipe dan nullability di columns.csv. |
| Keterkaitan | 444 foreign key | 141 FK langsung ke usaha dan 303 relasi bisnis. |
| Kendali | 530 CHECK dan 6 EXCLUDE | Lihat kondisi dalam DDL serta uji negatif. |
| Indeks | 541 termasuk indeks implisit | Periksa indexes.csv sebelum menambah indeks baru. |
| Pengujian | 38 pemeriksaan lulus | Baca results.txt dan ulangi di basis data uji kosong. |

### Urutan penggunaan

Mulai dari D02–D05 untuk konvensi dan batas kepercayaan. Baca D06–D21 sesuai modul yang sedang dikembangkan. Lanjutkan ke kontrak transaksi, strategi migrasi dan hasil uji. Kamus di bagian akhir memuat seluruh tabel dan tautan balik ke modul.

> **Status revisi 1.0.** Migrasi dasar berhasil dijalankan di PostgreSQL 17.5 pada klaster sementara berisi data sintetis. Validasi ini mencakup skema dan sejumlah perilaku database. Sebanyak 58 UAT aplikasi, pengujian beban dan uji perangkat masih menunggu aplikasi.

### Keputusan lingkup

Tabel internal Better Auth dikelola migrasi paket autentikasi tersendiri. subject_id mengacu pada identitas eksternal. Penyimpanan terminal di IndexedDB mengikuti V28, sementara database ini menyimpan jatah, hasil sinkronisasi dan bukti server.

<a id="d02"></a>

## D02 · Konvensi skema fisik

Semua objek bisnis berada di skema pos. Di PostgreSQL, nama tabel dan kolom menggunakan snake_case. API menyajikan nilai uang dan desimal dalam string.

| Konsep | Tipe | Aturan penulisan |
| --- | --- | --- |
| Identitas | uuid | tenant.id menjadi akar. PK tabel anak adalah pasangan tenant_id dan id. operation.id dan document.id diberikan pemanggil. |
| Rupiah | bigint | Akhir transaksi bulat. Arah pada kas terpisah dari nilai positif. Jurnal stok menyimpan delta bertanda. |
| Jumlah dan biaya | numeric(24,6) | Satuan dasar, faktor dan biaya unit memakai enam desimal. API menolak skala berlebih, NaN dan overflow sebelum konversi. |
| Tarif dan bobot | numeric(24,6) | 0,11 berarti 11%. Jumlah bobot per layanan harus 1 sebelum komisi dikunci. |
| Waktu | timestamptz dan date | Waktu absolut, zona IANA dan tanggal usaha disimpan terpisah. created_at adalah waktu pencatatan server. |
| Versi | bigint | Mulai 1. Trigger menaikkan versi pada UPDATE. Tambahkan kondisi versi lama pada WHERE dan periksa jumlah baris. |
| Status | text dan CHECK | Nilai wajib dikenal. Transisi yang sah tetap diperiksa modul pemilik sesuai V37. |
| Snapshot | jsonb | Validasi skema berversi di API. Gunakan untuk fakta cetak dan konfigurasi. Atribut saldo, FK dan filter inti tetap berupa kolom. |

> **Histori.** Sebanyak 41 tabel menerima tambahan baris saja. Koreksi memakai entri lawan atau revisi baru. Untuk tabel lain, penghapusan baris diblokir dan perubahan kunci ditolak. Larang TRUNCATE dan DDL untuk seluruh akun aplikasi.

<a id="d03"></a>

## D03 · Isolasi usaha dan otorisasi

Konteks berasal dari sesi terverifikasi. Resolusi tenant, keanggotaan dan hak outlet dijalankan oleh backend. Jangan memberikan koneksi basis data langsung kepada peramban.

```sql
BEGIN;
-- Contoh pada transaksi yang memakai koneksi yang sama.
SELECT set_config('app.tenant_id', $1, true);
SELECT id, authz_version
FROM pos.membership
WHERE subject_id=$2 AND state='active';
-- Validasi peran dan outlet sebelum membaca data toko.
COMMIT;
```

| Lapisan | Pengaman | Batas yang perlu diperhatikan |
| --- | --- | --- |
| RLS | USING dan WITH CHECK dipaksa pada semua tabel. | Variabel sesi dapat diatur oleh pemegang SQL. Hanya backend tepercaya yang boleh mengatur tenant. |
| Referensi | Tiap FK internal menyertakan tenant_id. | Konteks outlet, aktor dan status tetap diperiksa aplikasi. Sebagian FK menambah register, order atau outlet. |
| Aplikasi | Peran koneksi tanpa hak pemilik, BYPASSRLS dan superuser. | Berikan hak terpilih per layanan. Migrasi awal tidak membuat login atau memberikan akses runtime. |
| Operasi SaaS | Masuk melalui izin pemilik dan tiket dengan batas waktu. | Dashboard lintas usaha menggunakan proyeksi agregat tersaring dari worker per tenant. |
| Koneksi ulang | Konteks lokal berakhir saat commit atau rollback. | Larang SET permanen dalam pool. Satu handler memakai satu objek transaksi. |

> **Perlindungan data.** Jangan isi payload log dengan token, PIN, kunci provider atau data kartu. Simpan referensi objek privat dan proyeksikan hanya kolom yang disetujui. Tinjau VIEW dan fungsi baru dengan role pengguna sebenarnya.

<a id="d04"></a>

## D04 · Identitas dokumen dan pengulangan

Kunci operasi membedakan upaya pengiriman ulang dari transaksi baru. document mencatat sumber bisnis sehingga jurnal tidak hanya menyimpan jenis dan UUID bebas.

```mermaid
sequenceDiagram
    participant P0 as Terminal
    participant P1 as API
    participant P2 as PostgreSQL
    P0->>P1: Kirim ID dan isi
    P1->>P2: Klaim operasi
    P2-->>P1: Baru atau sudah ada
    P1->>P2: Cek hak dan revisi
    P1->>P2: Simpan dokumen dan efek
    P1->>P2: Audit, outbox dan hasil
    P2-->>P1: Konfirmasi commit
    P1-->>P0: ID struk permanen
```

| Keadaan | Tindakan |
| --- | --- |
| Kunci baru | INSERT operation dengan ID klien. Simpan sidik isi terkanonisasi, jenis aksi, aktor dan outlet. Tulis hasil beserta transaksi sumber. |
| Kunci terpakai | ON CONFLICT DO NOTHING lalu baca ulang. Verifikasi akses, sidik isi dan cakupan sebelum mengembalikan hasil lama. Konflik isi menghasilkan 409. |
| Jurnal sumber | Buat document dengan ID stabil dan doc_no bernomor per jenis. Kolom document_id pada header menunjuk registri. Periksa kecocokan jenis melalui use case. |
| Sebelum tenant ada | Klaim onboarding pada layanan identitas. Gunakan ID tenant yang stabil agar pemulihan tidak membuat usaha kedua. |
| Event | Pakai outbox.id sebagai event_id. Kunci kombinasi consumer dan outbox_id sebelum efek lokal. Untuk efek eksternal, periksa hasil lama sebelum mengulang. |

<a id="d05"></a>

## D05 · Membaca kamus dan relasi

Setiap modul memiliki kode A–P. Kamus di lampiran menguraikan kolom fisik setiap tabel, ketentuan wajib isi, referensi dan indeksnya. Diagram vektor tersedia di direktori erd.

| Penanda | Arti |
| --- | --- |
| PK dan FK | Semua PK dan relasi bisnis membawa tenant_id, kecuali PK tenant serta FK ke tenant.id. Kolom FK tambahan ditulis sesuai urutan kolom tujuan. |
| UQ | Kunci unik di dalam satu usaha. Identitas yang memuat nilai opsional menggunakan indeks parsial saat perlu deduplikasi. |
| IX dan UX | Indeks biasa dan unik tambahan. Untuk tabel anak, tenant_id selalu ada di depan. Angka setelah IX atau UX mengacu pada akhiran nama indeks. |
| Wajib dan opsional | Wajib berarti NOT NULL. Tanda tanya di ERD berarti nullable. Nilai bawaan tidak mengizinkan NULL secara otomatis. |
| Relasi diagram | Panah mengarah dari anak ke induk. Garis putus-putus berarti FK opsional. Tabel biru milik modul dan tabel abu-abu berasal dari modul lain. |
| Kardinalitas | Satu FK wajib menunjuk tepat satu induk. FK opsional menunjuk nol atau satu. Induk dapat memiliki banyak anak kecuali dibatasi UQ atau UX. |
| Pemetaan istilah | cash_movement menjadi cash_move. stock_movement menjadi stock_move. settlement_batch dan settlement_line menjadi payout_batch dan payout_line. menu_item diwakili variant. |

> **Berkas acuan.** DDL dalam 001_pos.sql menetapkan detail CHECK, EXCLUDE, trigger dan kebijakan. foreign_keys.csv mencantumkan seluruh 444 relasi, termasuk hubungan tenant yang disembunyikan dari diagram agar tetap terbaca.

<a id="d06"></a>

## D06 · A · Organisasi dan otorisasi

9 tabel   /   FR-ORG, FR-IAM. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [tenant](#tbl-tenant) | Profil usaha dan bahasa operasional | 8 |
| [onboarding_step](#tbl-onboarding_step) | Progres aktivasi pemilik | 7 |
| [membership](#tbl-membership) | Identitas terverifikasi dari Better Auth di usaha ini | 8 |
| [outlet](#tbl-outlet) | Cabang dan batas hari buku setempat | 9 |
| [outlet_policy](#tbl-outlet_policy) | Aturan operasional berversi | 8 |
| [role_assignment](#tbl-role_assignment) | Peran pada satu cabang atau semua cabang | 9 |
| [session_revocation](#tbl-session_revocation) | Pencabutan hak sesi yang terdokumentasi | 7 |
| [approval](#tbl-approval) | Persetujuan nilai dan revisi tertentu | 12 |
| [approval_use](#tbl-approval_use) | Bukti konsumsi persetujuan sekali | 6 |

### Aturan transaksi

Kunci tenant dan keanggotaan sebelum perubahan otoritas. Cegah penghapusan pemilik aktif terakhir. Ikat approval ke versi dokumen dan jumlah yang ditinjau.

> **Skenario pemeriksaan.** Dua permintaan penurunan peran pemilik datang bersamaan. Tepat satu boleh lolos jika tersisa dua pemilik.

<a id="d07"></a>

## D07 · B · Perangkat dan shift

12 tabel   /   FR-DEV, FR-SHF, FR-CLS. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [register](#tbl-register) | Terminal logis milik outlet | 7 |
| [drawer](#tbl-drawer) | Laci fisik milik outlet | 7 |
| [device](#tbl-device) | Perangkat terdaftar dan identitas kunci | 7 |
| [pair_token](#tbl-pair_token) | Token aktivasi tersamar sekali pakai | 8 |
| [device_binding](#tbl-device_binding) | Penempatan perangkat pada terminal | 12 |
| [device_epoch](#tbl-device_epoch) | Generasi urutan lokal setelah pairing | 11 |
| [shift](#tbl-shift) | Periode pertanggungjawaban kasir | 14 |
| [opening_count](#tbl-opening_count) | Pecahan modal awal | 6 |
| [closing_count](#tbl-closing_count) | Pecahan fisik per hitungan buta | 8 |
| [shift_close](#tbl-shift_close) | Hasil kunci shift dan batas sinkronisasi | 9 |
| [day_close](#tbl-day_close) | Ringkasan hari usaha terkunci | 7 |
| [discrepancy](#tbl-discrepancy) | Investigasi selisih dan bukti penyelesaian | 10 |

### Aturan transaksi

Pairing memakai token tunggal. Epoch naik setiap pemindahan terminal. Register dan laci harus berada di outlet yang sama. Hitung ulang memakai round_no baru.

> **Skenario pemeriksaan.** Tutup shift lama sampai status closed. Coba buka shift pada salah satu kunci yang masih berstatus review.

<a id="d08"></a>

## D08 · C · Dokumen dan integrasi

8 tabel   /   FR-AUD, FR-OPS. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [operation](#tbl-operation) | Kunci pengulangan per perintah dengan ID dari klien | 11 |
| [document](#tbl-document) | Registri sumber mutasi dengan ID dokumen bisnis | 11 |
| [attachment_link](#tbl-attachment_link) | Bukti privat dan sidik berkas | 8 |
| [audit_event](#tbl-audit_event) | Jejak tindakan tanpa rahasia | 11 |
| [outbox](#tbl-outbox) | Niat pengiriman setelah commit | 18 |
| [consumer_inbox](#tbl-consumer_inbox) | Dedup efek konsumen internal | 5 |
| [notification_job](#tbl-notification_job) | Antrean pesan dengan tujuan tersamar | 9 |
| [delivery_attempt](#tbl-delivery_attempt) | Hasil pengiriman per percobaan | 8 |

### Aturan transaksi

Hubungkan audit, operation dan outbox dalam transaksi sumber. Gunakan payload minimum dan masa sewa worker. Saat sewa habis, periksa consumer_inbox sebelum mengirim ulang.

> **Skenario pemeriksaan.** Matikan worker setelah commit efek, sebelum ACK. Periksa efek bisnis tetap tunggal dan audit masih tersedia.

<a id="d09"></a>

## D09 · D · Katalog dan penetapan harga

14 tabel   /   FR-CAT, FR-PRC, FR-TAX, FR-DSC. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [catalog_version](#tbl-catalog_version) | Versi katalog yang dapat diterbitkan | 7 |
| [import_batch](#tbl-import_batch) | Berkas dan versi pratinjau impor | 9 |
| [import_row](#tbl-import_row) | Baris mentah beserta masalah validasi | 8 |
| [product](#tbl-product) | Barang, menu, paket atau layanan | 9 |
| [variant](#tbl-variant) | SKU dasar dan kebijakan pelacakan | 11 |
| [catalog_item](#tbl-catalog_item) | Snapshot varian per penerbitan | 6 |
| [unit_conversion](#tbl-unit_conversion) | Faktor satuan jual ke unit stok dasar | 7 |
| [barcode](#tbl-barcode) | Kode pindai dengan nol di depan | 6 |
| [price_version](#tbl-price_version) | Paket harga dengan masa berlaku | 7 |
| [price_rule](#tbl-price_rule) | Harga per tingkat, interval jumlah dan waktu | 14 |
| [promotion](#tbl-promotion) | Promo berdasarkan syarat dan kuota | 10 |
| [tax_rule](#tbl-tax_rule) | Aturan tarif dan basis berversi | 13 |
| [service_charge_rule](#tbl-service_charge_rule) | Biaya layanan berdasarkan outlet | 10 |
| [receipt_template](#tbl-receipt_template) | Tata letak struk versi tertentu | 7 |

### Aturan transaksi

Publikasikan versi baru setelah semua baris lolos validasi. Salin faktor dan aturan asli ke sale_line. Pilih harga outlet, lalu harga umum. Rentang menggunakan batas atas eksklusif.

> **Skenario pemeriksaan.** Uji jumlah 11 dan 12 unit, harga outlet dan tenant pada jam yang sama, serta kode yang diawali nol.

<a id="d10"></a>

## D10 · E · Pengadaan dan penerimaan

6 tabel   /   FR-SUP, FR-RCV. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [supplier](#tbl-supplier) | Mitra pemasok dan kontak terlindungi | 8 |
| [purchase_order](#tbl-purchase_order) | Pesanan pembelian pada pemasok | 9 |
| [po_line](#tbl-po_line) | Unit pemesanan dan kuantitas dasar | 11 |
| [goods_receipt](#tbl-goods_receipt) | Dokumen penerimaan parsial | 9 |
| [receipt_line](#tbl-receipt_line) | Penerimaan baik dan rusak per baris | 11 |
| [supplier_claim](#tbl-supplier_claim) | Klaim penggantian atau kredit | 9 |

### Aturan transaksi

Kunci pesanan dan baris PO. Kalikan qty dengan factor, kurangi unit baik dan bagian yang ditutup. Pisahkan barang rusak serta klaim. Catat biaya perolehan dalam rupiah.

> **Skenario pemeriksaan.** Kirim ulang delivery_ref yang sama lalu lakukan penerimaan kedua dengan referensi berbeda. Hanya pengiriman baru yang menambah saldo.

<a id="d11"></a>

## D11 · F · Persediaan dan biaya

9 tabel   /   FR-STK, FR-LOT. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [stock_location](#tbl-stock_location) | Posisi fisik dan transit terpisah | 8 |
| [lot](#tbl-lot) | Batch barang dan tanggal kedaluwarsa | 8 |
| [serial_unit](#tbl-serial_unit) | Posisi tunggal tiap unit berseri | 9 |
| [stock_balance](#tbl-stock_balance) | Saldo cepat dengan jumlah terikat | 12 |
| [stock_move](#tbl-stock_move) | Jurnal jumlah dan nilai bertanda per saldo | 16 |
| [stock_hold](#tbl-stock_hold) | Penahanan jual karena inspeksi atau recall | 9 |
| [stock_reservation](#tbl-stock_reservation) | Hak stok online untuk order aktif | 10 |
| [stock_count](#tbl-stock_count) | Sesi opname berdasarkan lokasi | 9 |
| [count_line](#tbl-count_line) | Hasil fisik, null berarti belum dihitung | 9 |

### Aturan transaksi

Kunci saldo sesuai urutan lokasi, varian dan lot. Jurnal mencatat urutan per saldo. Rekonstruksi biaya dari value_delta. Masukkan kuantitas stock_hold aktif ke reserved tepat sekali.

> **Skenario pemeriksaan.** Bandingkan saldo dengan jurnal, termasuk baris koreksi. Null pada hitung fisik menahan persetujuan sedangkan nol berarti sudah dihitung.

<a id="d12"></a>

## D12 · G · Transfer dan sinkronisasi

8 tabel   /   FR-TRF, FR-OFF. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [transfer](#tbl-transfer) | Perpindahan antar lokasi melalui transit | 9 |
| [transfer_line](#tbl-transfer_line) | Unit dan biaya yang dikirim | 10 |
| [transfer_receipt](#tbl-transfer_receipt) | Bukti penerimaan parsial per baris | 8 |
| [transit_balance](#tbl-transit_balance) | Sisa jumlah dan nilai di perjalanan | 7 |
| [offline_grant](#tbl-offline_grant) | Izin terbatas untuk satu perangkat dan shift | 15 |
| [grant_line](#tbl-grant_line) | Jatah per saldo yang belum digunakan | 9 |
| [device_cursor](#tbl-device_cursor) | Nomor urut terakhir yang diakui tanpa celah | 6 |
| [sync_operation](#tbl-sync_operation) | Perintah lokal yang diterima server | 14 |

### Aturan transaksi

Perpindahan melalui transit mempertahankan biaya asal. Jatah offline ditautkan ke epoch dan shift. Akui urutan lokal berkesinambungan saja. Izin kedaluwarsa tetap menahan sisa jatah sampai rekonsiliasi.

> **Skenario pemeriksaan.** Transfer 12 unit dan terima 11. Satu unit harus tetap di transit. Ulangi batch sinkron setelah respons hilang.

<a id="d13"></a>

## D13 · H · Penjualan dan penagihan

9 tabel   /   FR-SAL, FR-DSC, FR-TBL. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [sales_order](#tbl-sales_order) | Pesanan dan total final per outlet | 17 |
| [sale_line](#tbl-sale_line) | Snapshot harga dan biaya per baris | 18 |
| [order_snapshot](#tbl-order_snapshot) | Revisi pesanan untuk cetak dan audit | 6 |
| [sale_line_lot](#tbl-sale_line_lot) | Alokasi asal lot atau seri per penjualan | 7 |
| [redemption](#tbl-redemption) | Penggunaan voucher pada pesanan | 8 |
| [discount_allocation](#tbl-discount_allocation) | Nilai diskon tiap sumber per baris | 8 |
| [bill_part](#tbl-bill_part) | Bagian tagihan dan nilai yang sudah tertutup | 9 |
| [item_allocation](#tbl-item_allocation) | Rincian pembagian item dan pembulatan | 12 |
| [receipt](#tbl-receipt) | Struk permanen yang dapat dicetak ulang | 12 |

### Aturan transaksi

Bekukan harga, pajak dan diskon per baris. Pastikan total seluruh bagian sama dengan order sebelum bayar. Cetak ulang memakai receipt.snapshot dan nomor semula.

> **Skenario pemeriksaan.** Bagi nilai Rp101.001 menjadi Rp50.501 dan Rp50.500. Ulangi cetak dan pastikan bukti yang sama dipakai.

<a id="d14"></a>

## D14 · I · Penerimaan pembayaran

7 tabel   /   FR-CSH, FR-QRP, FR-PAY, FR-MOV. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [merchant_account](#tbl-merchant_account) | Identitas merchant per kanal | 8 |
| [payment_attempt](#tbl-payment_attempt) | Niat QR yang menunggu verifikasi | 12 |
| [provider_inbox](#tbl-provider_inbox) | Notifikasi terverifikasi sebelum efek bisnis | 13 |
| [payment](#tbl-payment) | Dana aktual termasuk penerimaan tanpa alokasi | 18 |
| [payment_allocation](#tbl-payment_allocation) | Bagian penerimaan untuk satu tagihan | 6 |
| [tender_evidence](#tbl-tender_evidence) | Nomor bukti terminal eksternal | 8 |
| [cash_move](#tbl-cash_move) | Arus laci bertanda arah dan sumber | 16 |

### Aturan transaksi

Buat payment dalam kondisi unapplied dengan allocated nol. Penempatan dana ke tagihan atau DP mengubah penghitung melalui trigger. Catat cash_move hanya ketika uang fisik berpindah.

> **Skenario pemeriksaan.** Simulasikan callback sukses dua kali, callback refund terpisah dan kegagalan alokasi. Pertahankan dana yang belum terpakai.

<a id="d15"></a>

## D15 · J · Retur dan pencairan

9 tabel   /   FR-RET, FR-REC. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [return_case](#tbl-return_case) | Permintaan dan hasil inspeksi | 9 |
| [return_line](#tbl-return_line) | Unit dan nilai yang diminta kembali | 12 |
| [refund](#tbl-refund) | Pengembalian dana dan keputusan kanal | 13 |
| [refund_allocation](#tbl-refund_allocation) | Alokasi dana tertahan atau dikembalikan | 8 |
| [payout_batch](#tbl-payout_batch) | Berkas pencairan dan rentang waktu | 10 |
| [payout_line](#tbl-payout_line) | Baris pencairan per referensi | 9 |
| [fee_component](#tbl-fee_component) | Potongan aktual dan dasar perhitungan | 7 |
| [bank_line](#tbl-bank_line) | Baris rekening tujuan | 7 |
| [bank_match](#tbl-bank_match) | Pencocokan parsial dan selisih | 9 |

### Aturan transaksi

Reservasikan nilai refund melalui held_refund sebelum permintaan keluar. Pindahkan ke refunded setelah sukses final. Pisahkan penerimaan barang dari uang dan pencairan bank.

> **Skenario pemeriksaan.** Coba dua permohonan pada baris yang sama. Nilai dan kuantitas kumulatif tidak boleh melampaui transaksi asal.

<a id="d16"></a>

## D16 · K · Pelanggan dan ritel

8 tabel   /   FR-CRM, FR-RTL. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [customer](#tbl-customer) | Profil pelanggan opsional | 8 |
| [consent](#tbl-consent) | Catatan izin dan penarikan per tujuan | 8 |
| [points_ledger](#tbl-points_ledger) | Poin diterima, dipakai atau dibalik | 10 |
| [points_balance](#tbl-points_balance) | Proyeksi poin tersedia | 6 |
| [preorder](#tbl-preorder) | Pesanan inden dengan rencana serah | 9 |
| [serial_assignment](#tbl-serial_assignment) | Riwayat seri di tangan pelanggan | 8 |
| [warranty](#tbl-warranty) | Masa garansi setelah serah | 8 |
| [trade_in_receipt](#tbl-trade_in_receipt) | Penerimaan tukar tambah yang dinilai | 9 |

### Aturan transaksi

Tamu boleh bertransaksi tanpa profil. Simpan izin per tujuan. Seri hanya punya satu penempatan pelanggan aktif. Saat retur, tutup penempatan dan catat posisi fisik yang baru.

> **Skenario pemeriksaan.** Kembalikan barang bergaransi. Telusuri unit, pemilik, waktu serah dan pembalikan poin dari dokumen semula.

<a id="d17"></a>

## D17 · L · Dapur dan produksi

11 tabel   /   FR-MNU, FR-KIT, FR-PRD. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [recipe_version](#tbl-recipe_version) | Resep per hasil standar | 8 |
| [ingredient_line](#tbl-ingredient_line) | Kebutuhan bahan atau subresep | 8 |
| [modifier_rule](#tbl-modifier_rule) | Opsi tambahan dan batas pilihan | 9 |
| [station](#tbl-station) | Stasiun dapur atau bar | 7 |
| [kitchen_ticket](#tbl-kitchen_ticket) | Revisi per stasiun dan pesanan | 8 |
| [kitchen_ticket_line](#tbl-kitchen_ticket_line) | Baris produksi dan snapshot pilihan | 12 |
| [ingredient_issue](#tbl-ingredient_issue) | Debit bahan saat mulai produksi | 9 |
| [production_batch](#tbl-production_batch) | Batch produksi dengan catatan hasil | 9 |
| [material_issue](#tbl-material_issue) | Bahan dikeluarkan ke batch | 6 |
| [output_lot](#tbl-output_lot) | Hasil layak per lot | 7 |
| [waste_line](#tbl-waste_line) | Sisa produksi atau reklasifikasi bahan | 8 |

### Aturan transaksi

Validasi graf resep sebelum rilis. Bekukan opsi pada baris tiket. Debit bahan saat mulai dengan consumption_id stabil per eksekusi. Reklasifikasi waste setelah mulai tidak mendebit bahan lagi.

> **Skenario pemeriksaan.** Mulai tiket dari dua layar. Periksa satu transaksi konsumsi per komponen dan saldo. Penjualan produk batch mengambil barang jadi.

<a id="d18"></a>

## D18 · M · Meja dan pemenuhan

5 tabel   /   FR-TBL, FR-FUL. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [dining_table](#tbl-dining_table) | Meja fisik | 8 |
| [table_session](#tbl-table_session) | Pemakaian meja selama layanan | 8 |
| [fulfillment](#tbl-fulfillment) | Status penyerahan terpisah dari pembayaran | 9 |
| [dispatch_attempt](#tbl-dispatch_attempt) | Percobaan penugasan kurir | 8 |
| [handover_evidence](#tbl-handover_evidence) | Bukti serah pesanan | 8 |

### Aturan transaksi

Perpindahan meja menutup sesi lama dan membuka sesi baru di bawah lock. Status penyerahan berdiri sendiri. Handover memerlukan bukti, kanal sah dan status pembayaran yang sesuai.

> **Skenario pemeriksaan.** Kurir pertama menolak dan kurir kedua menerima. Simpan dua percobaan dan satu bukti serah tanpa tiket dapur baru.

<a id="d19"></a>

## D19 · N · Reservasi dan pekerjaan

8 tabel   /   FR-BKG, FR-JOB. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [resource](#tbl-resource) | Petugas atau fasilitas yang dapat dipesan | 9 |
| [booking](#tbl-booking) | Janji layanan dan batas penahanan | 12 |
| [resource_slot](#tbl-resource_slot) | Satu interval per sumber termasuk jeda | 10 |
| [waitlist_entry](#tbl-waitlist_entry) | Antrean pelanggan atau nomor tamu | 10 |
| [work_order](#tbl-work_order) | Pekerjaan jasa dan saldo saat serah | 10 |
| [work_event](#tbl-work_event) | Perubahan proses, petugas dan revisi harga | 10 |
| [inspection](#tbl-inspection) | Hasil pemeriksaan kualitas | 8 |
| [claim_redemption](#tbl-claim_redemption) | Pengambilan yang telah diverifikasi | 7 |

### Aturan transaksi

Pesan seluruh sumber dalam satu transaksi. Status aktif slot adalah held, confirmed dan in_service. Ubah slot menjadi released ketika selesai. Pemeriksaan akhir dan saldo nol mendahului penyerahan.

> **Skenario pemeriksaan.** Pesan petugas dan kursi sekaligus saat salah satunya sibuk. Pastikan tidak ada alokasi parsial yang tertinggal.

<a id="d20"></a>

## D20 · O · Uang muka, paket dan komisi

9 tabel   /   FR-DEP, FR-COM. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [deposit_ledger](#tbl-deposit_ledger) | Dana diterima atau koreksi DP | 11 |
| [deposit_balance](#tbl-deposit_balance) | Saldo DP yang masih dapat dialokasikan atau dikoreksi | 7 |
| [deposit_allocation](#tbl-deposit_allocation) | Pemakaian DP terhadap tagihan | 8 |
| [package_entitlement](#tbl-package_entitlement) | Hak sesi pelanggan | 9 |
| [package_usage](#tbl-package_usage) | Pemakaian hak sesi per pekerjaan | 7 |
| [commission_rule](#tbl-commission_rule) | Aturan komisi dan masa berlaku | 10 |
| [contribution](#tbl-contribution) | Bobot kerja tiap staf per baris | 8 |
| [commission_run](#tbl-commission_run) | Periode persetujuan komisi | 8 |
| [commission_entry](#tbl-commission_entry) | Hak komisi dan koreksi periode berikut | 10 |

### Aturan transaksi

Kredit DP menghasilkan deposit_balance. Alokasi dan koreksi menurunkan sisanya. Kunci hak paket sebelum konsumsi. Komisi dihitung dari nilai neto dan bobot staf per layanan.

> **Skenario pemeriksaan.** DP Rp30.000 dan pelunasan Rp70.000 menutup jasa Rp100.000. Pendapatan dan kas harus dapat direkonsiliasi tanpa menduakan DP.

<a id="d21"></a>

## D21 · P · Langganan dan dukungan

10 tabel   /   FR-BIL, FR-OPS, FR-REP. Pilih nama tabel untuk membuka definisi kolom, kunci dan indeks.

| Tabel | Peran dalam proses | Kolom |
| --- | --- | --- |
| [subscription](#tbl-subscription) | Paket aktif dan transisi terjadwal | 10 |
| [platform_invoice](#tbl-platform_invoice) | Tagihan SaaS terpisah dari uang toko | 11 |
| [entitlement](#tbl-entitlement) | Hak fitur dan batas per paket | 8 |
| [quota_usage](#tbl-quota_usage) | Pemakaian sumber daya pada periode | 7 |
| [support_ticket](#tbl-support_ticket) | Permintaan bantuan merchant | 8 |
| [access_grant](#tbl-access_grant) | Izin berbatas waktu bagi operator | 11 |
| [access_audit](#tbl-access_audit) | Akses operator pada data merchant | 7 |
| [report_job](#tbl-report_job) | Permintaan ekspor dengan cakupan izin | 12 |
| [projection_cursor](#tbl-projection_cursor) | Batas baca proyeksi per partisi | 8 |
| [file_grant](#tbl-file_grant) | Hak unduh sementara per staf | 8 |

### Aturan transaksi

Pisahkan langganan dari transaksi toko. Kunci kuota per periode. Saat akun dibatasi, tetap layani sinkronisasi bukti lama dan kewajiban dana. Cek ulang hak ketika mengunduh ekspor.

> **Skenario pemeriksaan.** Cabut izin staf setelah file dibuat. Tolak tautan lama. Habisnya lisensi tidak mengubah jurnal atau struk.

<a id="d22"></a>

## D22 · Checkout, alokasi dan pembatalan

Gunakan satu transaksi untuk tiap perintah atomik. Backend memeriksa sisa, mengunci baris dan mengirim respons setelah commit. Aktivitas penyedia berada di luar transaksi.

**Alur**  Periksa akses → Kunci sumber → Alokasikan → Jurnal → Commit

| Langkah | Invarian dan pemilik |
| --- | --- |
| Pesanan | API mengunci shift dan order. Periksa revisi, status, hak kasir, jumlah baris dan total semua bagian. Tahan keputusan baru selama upaya lama belum pasti. |
| Penerimaan | Bedakan intent, event dan uang masuk. Gunakan merchant_account_id dan transaction_id sebagai pasangan unik. Verifikasi tanda tangan, mata uang, jumlah dan status sebelum membuat payment. |
| Alokasi | Trigger AFTER INSERT pada payment_allocation menaikkan payment.allocated dan bill_part.paid dalam satu transaksi. Kelebihan salah satu sisi menggagalkan seluruh statement. |
| DP | Kredit deposit_ledger mengalokasikan uang ke DP sekaligus membuat deposit_balance. deposit_allocation mengurangi remaining dan menaikkan paid. Koreksi negatif menunjuk kredit asal. |
| Refund | Kunci payment dan sale_line. Periksa kuantitas dan nilai kumulatif. Gunakan held_refund dan refunded pada penerimaan. Refund tidak membuka ulang tagihan yang sudah lunas. |
| Kas | Modal + penerimaan tunai − pengembalian tunai + kas masuk lain − kas keluar lain. Gunakan nilai neto setelah kembalian. Tanggal usaha berasal dari shift. |

> **Contoh kegagalan.** Dana Rp10.000 tersedia dan bagian tagihan tersisa Rp5.000. INSERT Rp6.000 memicu 23514. Pembaruan sisi dana ikut batal. Di jalur callback, simpan penerimaan terverifikasi sebelum mencoba alokasi terpisah yang dapat gagal.

<a id="d23"></a>

## D23 · Stok, jatah dan harga pokok

Gunakan PK saldo yang tepat agar baris tanpa lot tidak tertukar dengan persediaan berlot. Urutkan ID saat memperbarui banyak saldo. Semua mutasi harus memiliki dokumen asal.

```sql
-- Bagian dari transaksi untuk penjualan dari stok bebas.
UPDATE pos.stock_balance
SET on_hand = on_hand - $3, carrying_value = carrying_value - $4,
    posting_seq = posting_seq + 1
WHERE tenant_id=$1 AND id=$2 AND version=$5
  AND $3 > 0 AND $4 >= 0 AND on_hand - reserved - granted >= $3
RETURNING posting_seq, version, on_hand, carrying_value;
```

API menghitung $4 dari nilai saldo terkunci dan qty. Ketika semua unit keluar, alokasikan seluruh nilai tersisa. Bila hasil kosong, rollback. Untuk hasil tunggal, tulis stock_move dengan posting_seq hasil, qty_delta dan value_delta bertanda negatif sebelum commit.

| Kejadian | Saldo dan biaya |
| --- | --- |
| Jatah | Sepuluh unit tersedia. A1 memegang empat dan A2 tiga. Bebas tiga. Jual dua dari A1 mengurangi on_hand dan granted sebesar dua. Sisa bebas tetap tiga. |
| Transfer | Keluarkan biaya asal dari lokasi pertama dan catat transit. Saat tiba, tambah biaya unit yang benar-benar diterima ke saldo tujuan. |
| Harga pokok | 10 unit bernilai Rp20.000 bertambah 10 unit bernilai Rp30.000. Rata-rata Rp2.500. Posting struk offline dua unit mencatat HPP Rp5.000 dan saldo Rp45.000. |
| Saldo nol | Selesaikan pembulatan pada unit terakhir. Tolak jumlah negatif, saldo tanpa nilai yang dapat ditelusuri dan transfer tanpa posisi transit. |

> **Menunggu persetujuan keuangan.** Untuk struk offline, biaya menggunakan rata-rata saat posting pusat. Harga pelanggan tetap dan margin sementara sampai sinkron. Simpan waktu jual serta waktu pencatatan agar selisih dapat dijelaskan.

<a id="d24"></a>

## D24 · Rekonsiliasi dan konflik

Pemeriksaan menggunakan role yang sudah diberi izin dan konteks tenant. Jalankan dari snapshot konsisten. Hasil seharusnya kosong ketika seluruh dokumen final sudah diposting.

```sql
WITH ledger AS (
  SELECT tenant_id, stock_balance_id, sum(qty_delta) qty,
         sum(value_delta) val, max(posting_seq) last_seq
  FROM pos.stock_move GROUP BY 1,2
)
SELECT b.id,b.on_hand,b.carrying_value,l.qty,l.val
FROM pos.stock_balance b LEFT JOIN ledger l
 ON (l.tenant_id,l.stock_balance_id)=(b.tenant_id,b.id)
WHERE b.on_hand<>coalesce(l.qty,0)
   OR b.carrying_value<>coalesce(l.val,0)
   OR b.posting_seq<>coalesce(l.last_seq,0);
```

| Sinyal | Arti | Respons aplikasi |
| --- | --- | --- |
| 23505 | Unik dilanggar | Periksa nama constraint. Replay hanya jika ID, isi dan hak cocok. Konflik bisnis lain mendapat respons spesifik. |
| 23503 | Induk tidak sesuai | Tolak referensi. Jangan ungkap keberadaan induk pada tenant lain. |
| 23514 | CHECK atau guard gagal | Batalkan perubahan. Tentukan masalah kuota, nominal atau histori dari konteks aksi. |
| 23P01 | Interval bentrok | Lepaskan seluruh alokasi percobaan. Ambil slot atau harga terbaru. |
| 40001 / 40P01 | Konflik transaksi | Ulangi transaksi utuh dengan jeda acak dan batas percobaan. Pertahankan ID operasi. |
| Koneksi putus | Commit belum diketahui | Baca operation pada primary sebelum retry. Untuk provider, periksa status eksternal. |

> **Pemulihan.** Buat discrepancy pada transaksi terpisah untuk selisih yang nyata. Periksa gangguan sinkron sebelum menambah koreksi. Jangan menulis ulang jurnal lama.

<a id="d25"></a>

## D25 · Indeks dan beban kerja

Gunakan daftar aktual indexes.csv yang diambil dari katalog PostgreSQL. Setiap indeks memiliki biaya pada penulisan dan penyimpanan. Ukur dampak saat data uji mendekati ukuran outlet.

| Akses | Kunci setelah tenant_id | Kondisi pemakaian |
| --- | --- | --- |
| Katalog | barcode.code dan variant.sku | Cari kode teks tanpa konversi numerik. Hindari fungsi pada kolom terindeks. |
| Persediaan | location_id, variant_id dan lot_id | Dua indeks parsial membedakan baris tanpa lot dan berlot. Cocokkan predikat IS NULL. |
| Kartu stok | stock_balance_id, posting_seq | Lanjutkan dari nomor terakhir. Gunakan rangkaian per saldo untuk rekonstruksi. |
| Waktu layanan | resource_id dan interval GiST | Batas awal inklusif dan akhir eksklusif. Worker harus merilis hold yang kedaluwarsa. |
| KDS | station_id, state, created_at | Baca antrean stasiun aktif secara berurutan. Status lama keluar dari tampilan. |
| Antrean | next_attempt_at, id | Gunakan predikat status siap. Klaim dengan SKIP LOCKED lalu commit sebelum akses luar. |
| Pelaporan | outlet_id, business_date pada shift | Gabungkan shift dan pesanan final. Pisahkan tanggal pencairan dari tanggal penjualan. |

### Rencana pengukuran

Isi data sintetik bertingkat dengan distribusi produk laris, sejarah satu tahun, refund dan dua terminal. Jalankan ANALYZE, ukur EXPLAIN (ANALYZE, BUFFERS) pada salinan uji. Catat p95, baris dibaca, waktu tunggu kunci, WAL dan ukuran indeks sebelum mengubah desain.

> **Target.** Gunakan ambang SDD M15. Hasil uji fungsi pada dataset kecil belum membuktikan target kinerja. Hindari partisi awal tanpa data pengukuran dan evaluasi ulang keunikan lintas partisi.

<a id="d26"></a>

## D26 · Strategi migrasi dan rilis

Baseline 001_pos.sql ditujukan untuk database baru. File ini membuat skema pos, mengaktifkan btree_gist, membuat struktur dan memasang guard dalam satu transaksi.

**Alur**  Siapkan → Tambah → Isi ulang → Alihkan → Rapikan

| Tahap | Langkah | Bukti sebelum lanjut |
| --- | --- | --- |
| Pra-migrasi | Verifikasi skema kosong, hak migrator, ekstensi dan backup. Pisahkan pemilik objek dari runtime. | Catat hash migrasi dan versi server. Uji pada klaster kosong. |
| Baseline | Jalankan dengan ON_ERROR_STOP. Bila runner mengelola transaksi sendiri, hindari BEGIN bertingkat. | Periksa jumlah objek dan skema. Siapkan grant runtime terpisah menurut layanan. |
| Perubahan | Tambah kolom opsional, indeks dan tabel baru. Buat indeks besar secara concurrent di luar transaksi jika diperlukan. | Klien lama dan klien baru dapat bekerja bersamaan. |
| Backfill | Isi ulang per tenant dalam batch terukur, simpan posisi dan rekonsiliasi. | Periksa total kas, stok, order dan baris yatim. Validasi FK tambahan sebelum mewajibkan kolom. |
| Cutover | Alihkan baca lebih dulu pada sebagian outlet. Pantau error, lock, sinkron dan antrean. | Canary stabil. Seluruh terminal lama mengirim antreannya. |
| Kontrak | Hapus jalur baca lama setelah jendela kompatibilitas berakhir. | Pastikan tidak ada klien lama, kueri atau pekerjaan yang bergantung pada bentuk lama. |

> **Rollback.** Jika migrasi awal gagal, batalkan transaksi. Setelah ada data nyata, kembalikan aplikasi yang kompatibel atau buat migrasi korektif. Uji pemulihan ke lingkungan terpisah dan cocokkan callback, kas dan struk offline sebelum mengaktifkan worker.

<a id="d27"></a>

## D27 · Keputusan sebelum implementasi

DDL memberi batas struktural. Backend masih perlu mengelola otorisasi, urutan posting, aturan antarbaris dan integrasi eksternal. Gunakan daftar ini saat meninjau setiap pull request.

| Pemilik | Keputusan dan bukti yang dibutuhkan |
| --- | --- |
| Backend | Tambahkan transaksi untuk stok dan jurnal, penutupan shift, status QRIS, batas retur, bobot komisi, ketepatan outlet dan total tiap bagian. Cek semua operasi ulang serta rollback. |
| Data dan Drizzle | Petakan tipe dan schema pos. Pertahankan SQL khusus RLS, trigger, indeks bersyarat dan EXCLUDE. Bandingkan hasil migrasi dengan katalog. Pilih satu sumber migrasi. |
| Identitas | Pasang migrasi Better Auth terpisah. Cocokkan subject_id, akses operator, MFA, pemulihan akun dan pencabutan perangkat. Gunakan koneksi tepercaya dengan izin minimum. |
| Keuangan | Tinjau HPP saat posting pusat, pembulatan, penggunaan DP, nilai barang rusak, pengembalian sebagian dan rekonsiliasi biaya aktual. |
| Pemilik outlet | Batas awal offline per terminal dan shift mengikuti usulan 2 jam, 100 struk atau Rp5 juta. Hentikan ketika salah satu tercapai. Tetapkan ulang per risiko outlet. |
| Operasi | Tetapkan retensi per jenis data, prosedur pemulihan, kunci enkripsi dan aturan pengarsipan. Rotasi identitas kontak melalui referensi. Pembatasan DELETE memerlukan prosedur retensi berizin. |
| QA | Lakukan 58 UAT PRD bab 36, uji data realistis, kegagalan perangkat, dua register serta restore. Hasil 38 pemeriksaan SQL berada di bagian verifikasi. |

> **Catatan pengembangan.** Migrasi membentuk semua struktur V1. Fitur dapat diaktifkan bertahap. Skema tidak mencakup kode aplikasi, konfigurasi produksi, data pelanggan, konektor bank atau modul tambahan V2.

<a id="d28"></a>

## D28 · Pemetaan fitur · 1 dari 3

Tabel utama SDD V1. Kode kiri memakai awalan FR. Nomor UAT menggabungkan kontrak fitur V03–V21 dan matriks regresi V38–V41 sesuai PRD bab 36.

| FR | Tabel utama | Kasus UAT |
| --- | --- | --- |
| ORG | tenant, membership, outlet, onboarding_step | 01 |
| IAM | membership, role_assignment, session_revocation | 01, 02, 56 |
| OUT | outlet, stock_location, outlet_policy | 01, 36, 48 |
| DEV | register, device_binding, drawer, device_epoch | 09, 44, 51, 52 |
| CAT | import_row, product, variant, barcode, catalog_version | 03, 04, 10 |
| PRC | unit_conversion, price_rule, price_version | 10, 12, 18, 57 |
| SUP | supplier, purchase_order, po_line, approval | 05 |
| RCV | goods_receipt, receipt_line, supplier_claim, stock_move | 06, 07, 08 |
| LOT | lot, serial_unit, stock_hold, sale_line_lot | 07, 10 |
| STK | stock_count, count_line, stock_balance, stock_move | 34, 40 |
| TRF | transfer_line, transfer_receipt, stock_move, transit_balance | 48 |
| SHF | shift, drawer, opening_count, cash_move | 09, 35 |
| SAL | sales_order, sale_line, order_snapshot | 10, 12, 44, 49 |

> **Relasi tambahan.** Lihat foreign_keys.csv untuk FK komposit. Pemetaan pendukung termasuk tabel baru seperti deposit_balance dalam modul O. Cocokkan juga audit, operation dan outbox saat meninjau transaksi.

<a id="d29"></a>

## D29 · Pemetaan fitur · 2 dari 3

Tabel utama SDD V1. Kode kiri memakai awalan FR. Nomor UAT menggabungkan kontrak fitur V03–V21 dan matriks regresi V38–V41 sesuai PRD bab 36.

| FR | Tabel utama | Kasus UAT |
| --- | --- | --- |
| DSC | discount_allocation, redemption, approval | 11, 17 |
| TAX | tax_rule, service_charge_rule, receipt_template | 17, 18 |
| CSH | payment, payment_allocation, cash_move, receipt, stock_move | 13, 14, 15, 16 |
| QRP | payment_attempt, stock_reservation, provider_inbox | 19, 20, 21, 22, 23, 24, 25, 26 |
| PAY | bill_part, payment, payment_allocation, tender_evidence | 14, 23, 26 |
| RET | return_line, refund, refund_allocation, stock_move | 29, 30, 31, 32, 33 |
| MOV | cash_move, approval_use, attachment_link | 35 |
| CLS | closing_count, shift_close, day_close, discrepancy | 35, 36, 42, 53 |
| REC | payout_batch, payout_line, bank_match, fee_component | 27, 28, 36 |
| OFF | offline_grant, grant_line, sync_operation, device_cursor | 37, 38, 39, 40, 41, 42, 43, 50, 51, 57, 58 |
| CRM | customer, consent, points_ledger, points_balance | 01, 31 |
| REP | report_job, projection_cursor, file_grant | 01, 18, 36, 43, 56 |
| AUD | audit_event, notification_job, delivery_attempt | 02, 11, 56 |

> **Relasi tambahan.** Lihat foreign_keys.csv untuk FK komposit. Pemetaan pendukung termasuk tabel baru seperti deposit_balance dalam modul O. Cocokkan juga audit, operation dan outbox saat meninjau transaksi.

<a id="d30"></a>

## D30 · Pemetaan fitur · 3 dari 3

Tabel utama SDD V1. Kode kiri memakai awalan FR. Nomor UAT menggabungkan kontrak fitur V03–V21 dan matriks regresi V38–V41 sesuai PRD bab 36.

| FR | Tabel utama | Kasus UAT |
| --- | --- | --- |
| BIL | subscription, platform_invoice, entitlement, quota_usage | 52, 53 |
| OPS | support_ticket, access_grant, access_audit | 01, 02, 56, 58 |
| RTL | preorder, serial_assignment, warranty, trade_in_receipt | 16, 18, 47 |
| MNU | recipe_version, ingredient_line, modifier_rule | 45 |
| KIT | kitchen_ticket, kitchen_ticket_line, ingredient_issue | 45, 46, 55 |
| TBL | dining_table, table_session, bill_part, item_allocation | 46, 55 |
| FUL | fulfillment, dispatch_attempt, handover_evidence | 45, 55 |
| PRD | production_batch, material_issue, output_lot, waste_line | 45 |
| BKG | booking, resource_slot, waitlist_entry | 54 |
| JOB | work_order, work_event, inspection, claim_redemption | 47, 54 |
| DEP | deposit_ledger, deposit_allocation, package_usage | 47 |
| COM | commission_rule, contribution, commission_entry | 47, 54 |

> **Relasi tambahan.** Lihat foreign_keys.csv untuk FK komposit. Pemetaan pendukung termasuk tabel baru seperti deposit_balance dalam modul O. Cocokkan juga audit, operation dan outbox saat meninjau transaksi.

<a id="d31"></a>

## D31 · Verifikasi SQL · 1 dari 2

Rekaman eksekusi pada PostgreSQL 17.5 di klaster sementara. SQLSTATE dalam kurung siku adalah kegagalan yang memang diharapkan. Semua baris berikut lulus.

| Uji | Pemeriksaan | Hasil |
| --- | --- | --- |
| 01 | RLS dipaksa untuk seluruh tabel | Lulus |
| 02 | Koneksi tanpa konteks sesudah commit melihat nol baris | Lulus |
| 03 | Pemakaian ulang koneksi oleh usaha B | Lulus |
| 04 | Rollback membersihkan konteks | Lulus |
| 05 | A dan B boleh memakai kode outlet yang sama | Lulus |
| 06 | RLS menolak tulis milik B [42501] | Lulus |
| 07 | FK menolak outlet asing walau tenant_id sendiri [23503] | Lulus |
| 08 | Shift kedua saat laci aktif [23505] | Lulus |
| 09 | Faktor konversi nol [23514] | Lulus |
| 10 | Nol awal barcode tetap utuh | Lulus |
| 11 | Rentang jumlah dan waktu harga bertumpuk [23P01] | Lulus |
| 12 | Batas harga tepat pada 12 unit | Lulus |
| 13 | Saldo kedua untuk SKU tanpa lot [23505] | Lulus |
| 14 | Reservasi melebihi saldo setelah jatah [23514] | Lulus |
| 15 | Penjualan offline 2 unit menyisakan 3 unit bebas dan versi naik | Lulus |
| 16 | Klaim operasi ganda [23505] | Lulus |
| 17 | Total order berbeda dari komponen [23514] | Lulus |
| 18 | Pembayaran lebih dari nilai bagian [23514] | Lulus |
| 19 | Refund tertahan dan final melampaui uang diterima [23514] | Lulus |

> **Batas uji.** Fixture disusun khusus per aturan. Pengujian konkurensi hanya menguji UPDATE saldo bersyarat dengan dua koneksi. Jalankan kembali sebelum mengubah DDL atau driver.

<a id="d32"></a>

## D32 · Verifikasi SQL · 2 dari 2

Rekaman eksekusi pada PostgreSQL 17.5 di klaster sementara. SQLSTATE dalam kurung siku adalah kegagalan yang memang diharapkan. Semua baris berikut lulus.

| Uji | Pemeriksaan | Hasil |
| --- | --- | --- |
| 20 | Penerimaan provider ganda dengan ID operasi baru [23505] | Lulus |
| 21 | Kembalian tunai salah [23514] | Lulus |
| 22 | Pembayaran dan refund dapat memakai transaksi penyedia yang sama | Lulus |
| 23 | Trigger mengalokasikan dua sisi dalam satu transaksi | Lulus |
| 24 | Penerimaan yang sudah habis tidak dapat dipakai lagi [23514] | Lulus |
| 25 | Porsi melebihi sisa tagihan ditolak [23514] | Lulus |
| 26 | Penolakan sisi tagihan mengembalikan saldo pembayaran | Lulus |
| 27 | Pemakaian uang muka tidak menggandakan penerimaan | Lulus |
| 28 | DP tersisa 5.000 tidak dapat dipakai 6.000 [23514] | Lulus |
| 29 | Saldo DP bertahan setelah penolakan | Lulus |
| 30 | Batas nilai transaksi offline per izin [23514] | Lulus |
| 31 | Dua operasi berbeda memakai nomor urut perangkat yang sama [23505] | Lulus |
| 32 | Generasi terminal tidak sesuai izin [23503] | Lulus |
| 33 | Alokasi historis tidak bisa diubah [23514] | Lulus |
| 34 | Alokasi historis tidak bisa dihapus [23514] | Lulus |
| 35 | Konflik kursi satu menit [23P01] | Lulus |
| 36 | Sesi bersebelahan diizinkan | Lulus |
| 37 | Dua koneksi berebut satu unit, tepat satu UPDATE berhasil | Lulus |
| 38 | Saldo dan nilai akhir sama dengan nol | Lulus |

> **Batas uji.** Fixture disusun khusus per aturan. Pengujian konkurensi hanya menguji UPDATE saldo bersyarat dengan dua koneksi. Jalankan kembali sebelum mengubah DDL atau driver.

<a id="d33"></a>

## D33 · Rujukan dan isi paket

Rujukan resmi PostgreSQL 17 untuk keputusan teknis. Nama berkas di bawah relatif terhadap direktori utama paket database.

| Berkas | Kegunaan |
| --- | --- |
| 001_pos.sql | Migrasi awal dalam satu transaksi. Pasang sekali pada database kosong. |
| verify.py dan results.txt | Pengujian mandiri dan hasil lulus pada revisi ini. |
| inspect.sql dan indexes.csv | Kueri katalog dan seluruh definisi indeks aktual. |
| columns.csv | Kolom, tipe, nilai awal, nullability dan peran PK. |
| foreign_keys.csv | Susunan FK gabungan, induk dan kolom yang dirujuk. |
| features.csv | Pemetaan 38 fitur dengan nomor UAT dan tabel. |
| erd/ | Peta semua tabel, sumber DOT dan 16 ERD modul dalam SVG. |
| README.md | Perintah instalasi, batas hak dan prosedur pengujian. |

### Dokumentasi resmi

- [01] · [Row Security Policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)

- [02] · [Constraints](https://www.postgresql.org/docs/17/ddl-constraints.html)

- [03] · [btree_gist](https://www.postgresql.org/docs/17/btree-gist.html)

- [04] · [Range Types](https://www.postgresql.org/docs/17/rangetypes.html)

- [05] · [Transaction Isolation](https://www.postgresql.org/docs/17/transaction-iso.html)

- [06] · [CREATE INDEX](https://www.postgresql.org/docs/17/sql-createindex.html)

- [07] · [ALTER TABLE](https://www.postgresql.org/docs/17/sql-altertable.html)

> **Lampiran berikutnya.** Buka bookmark Kamus A–P untuk mencari tabel. Angka IX dan UX adalah nomor indeks tambahan di setiap tabel. Ketentuan EXCLUDE dan trigger bersama tetap berlaku sesuai DDL.

## Lampiran · Kamus fisik

Semua kunci bisnis menyertakan tenant_id secara implisit. PK akar tenant memakai id. Pada seluruh tabel anak tenant_id juga merupakan FK ke tenant.id.

### A · Organisasi dan otorisasi

<a id="tbl-tenant"></a>

#### tenant

Profil usaha dan bahasa operasional. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `name` | text | Ya | — |  |
| `locale` | text | Ya | — |  |
| `timezone` | text | Ya | — |  |
| `profiles` | jsonb | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**CHECK**  `btrim(name)<>''   •   btrim(locale)<>''   •   btrim(timezone)<>''   •   state IN ('trial', 'active', 'suspended', 'archived')   •   version>0`

<a id="tbl-onboarding_step"></a>

#### onboarding_step

Progres aktivasi pemilik. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `step_key` | text | Ya | — |  |
| `completed_at` | timestamptz | Tidak | — |  |
| `details` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(step_key)`

**CHECK**  `btrim(step_key)<>''   •   version>0`

<a id="tbl-membership"></a>

#### membership

Identitas terverifikasi dari Better Auth di usaha ini. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `subject_id` | text | Ya | — |  |
| `display_name` | text | Ya | — |  |
| `authz_version` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(subject_id)`

**CHECK**  `btrim(subject_id)<>''   •   btrim(display_name)<>''   •   authz_version>=0   •   state IN ('invited', 'active', 'blocked', 'archived')   •   version>0`

<a id="tbl-outlet"></a>

#### outlet

Cabang dan batas hari buku setempat. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `code` | text | Ya | — |  |
| `name` | text | Ya | — |  |
| `timezone` | text | Ya | — |  |
| `cutoff` | time | Ya | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(code)`

**CHECK**  `btrim(code)<>''   •   btrim(name)<>''   •   btrim(timezone)<>''   •   version>0`

<a id="tbl-outlet_policy"></a>

#### outlet_policy

Aturan operasional berversi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `revision` | bigint | Ya | — |  |
| `effective_at` | timestamptz | Ya | — |  |
| `rules` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, revision)`

**CHECK**  `revision>0   •   version>0`

<a id="tbl-role_assignment"></a>

#### role_assignment

Peran pada satu cabang atau semua cabang. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `membership_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Tidak | — | FK |
| `role_code` | text | Ya | — |  |
| `permissions` | jsonb | Ya | — |  |
| `revoked_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `membership_id → membership (id)   •   outlet_id → outlet (id)`

**UX**  `1 (membership_id, role_code, outlet_id) WHERE revoked_at IS NULL AND outlet_id IS NOT NULL   •   2 (membership_id, role_code) WHERE revoked_at IS NULL AND outlet_id IS NULL`

**IX**  `3 (membership_id)   •   4 (outlet_id)`

**CHECK**  `btrim(role_code)<>''   •   version>0`

<a id="tbl-session_revocation"></a>

#### session_revocation

Pencabutan hak sesi yang terdokumentasi. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `membership_id` | uuid | Ya | — | FK |
| `session_ref` | text | Ya | — |  |
| `authz_version` | bigint | Ya | — |  |
| `reason` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `membership_id → membership (id)`

**UQ**  `(session_ref)`

**IX**  `1 (membership_id)`

**CHECK**  `btrim(session_ref)<>''   •   authz_version>=0   •   btrim(reason)<>''`

<a id="tbl-approval"></a>

#### approval

Persetujuan nilai dan revisi tertentu. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `requester_id` | uuid | Ya | — | FK |
| `approver_id` | uuid | Tidak | — | FK |
| `revision` | bigint | Ya | — |  |
| `amount` | bigint | Tidak | — |  |
| `reason` | text | Ya | — |  |
| `expires_at` | timestamptz | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   requester_id → membership (id)   •   approver_id → membership (id)`

**IX**  `1 (document_id)   •   2 (requester_id)   •   3 (approver_id)`

**CHECK**  `requester_id<>approver_id   •   revision>0   •   amount>=0   •   btrim(reason)<>''   •   state IN ('pending', 'approved', 'rejected', 'expired')   •   version>0`

<a id="tbl-approval_use"></a>

#### approval_use

Bukti konsumsi persetujuan sekali. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `approval_id` | uuid | Ya | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `used_by_id` | uuid | Ya | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `approval_id → approval (id)   •   operation_id → operation (id)   •   used_by_id → membership (id)`

**UQ**  `(approval_id)`

**IX**  `1 (operation_id)   •   2 (used_by_id)`

### B · Perangkat dan shift

<a id="tbl-register"></a>

#### register

Terminal logis milik outlet. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, code)   •   (outlet_id, id)   •   (id, outlet_id)`

**CHECK**  `btrim(code)<>''   •   version>0`

<a id="tbl-drawer"></a>

#### drawer

Laci fisik milik outlet. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, code)   •   (outlet_id, id)   •   (id, outlet_id)`

**CHECK**  `btrim(code)<>''   •   version>0`

<a id="tbl-device"></a>

#### device

Perangkat terdaftar dan identitas kunci. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `key_ref` | text | Ya | — |  |
| `label` | text | Ya | — |  |
| `revoked_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(key_ref)`

**CHECK**  `btrim(key_ref)<>''   •   btrim(label)<>''   •   version>0`

<a id="tbl-pair_token"></a>

#### pair_token

Token aktivasi tersamar sekali pakai. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `register_id` | uuid | Ya | — | FK |
| `token_digest` | text | Ya | — |  |
| `expires_at` | timestamptz | Ya | — |  |
| `used_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `register_id → register (id)`

**UQ**  `(token_digest)   •   (id, register_id)`

**IX**  `1 (register_id)`

**CHECK**  `btrim(token_digest)<>''   •   version>0`

<a id="tbl-device_binding"></a>

#### device_binding

Penempatan perangkat pada terminal. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `device_id` | uuid | Ya | — | FK |
| `register_id` | uuid | Ya | — | FK |
| `drawer_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Ya | — | FK |
| `pair_token_id` | uuid | Ya | — | FK |
| `paired_at` | timestamptz | Ya | — |  |
| `unpaired_at` | timestamptz | Tidak | — |  |
| `printer_test_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `device_id → device (id)   •   register_id, outlet_id → register (id, outlet_id)   •   drawer_id, outlet_id → drawer (id, outlet_id)   •   outlet_id → outlet (id)   •   pair_token_id, register_id → pair_token (id, register_id)`

**UQ**  `(pair_token_id)   •   (id, device_id, register_id, drawer_id, outlet_id)`

**UX**  `1 (device_id) WHERE unpaired_at IS NULL   •   2 (register_id) WHERE unpaired_at IS NULL   •   3 (drawer_id) WHERE unpaired_at IS NULL`

**IX**  `4 (device_id)   •   5 (register_id)   •   6 (drawer_id)   •   7 (outlet_id)`

**CHECK**  `version>0`

<a id="tbl-device_epoch"></a>

#### device_epoch

Generasi urutan lokal setelah pairing. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `binding_id` | uuid | Ya | — | FK |
| `device_id` | uuid | Ya | — | FK |
| `register_id` | uuid | Ya | — | FK |
| `drawer_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Ya | — | FK |
| `epoch` | bigint | Ya | — |  |
| `closed_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `binding_id, device_id, register_id, drawer_id, outlet_id → device_binding (id, device_id, register_id, drawer_id, outlet_id)   •   device_id → device (id)   •   register_id → register (id)   •   drawer_id → drawer (id)   •   outlet_id → outlet (id)`

**UQ**  `(device_id, epoch)   •   (register_id, epoch)   •   (id, device_id, epoch)   •   (id, register_id, drawer_id, outlet_id)`

**UX**  `1 (binding_id) WHERE closed_at IS NULL`

**IX**  `2 (binding_id)   •   3 (drawer_id)   •   4 (outlet_id)`

**CHECK**  `epoch>0   •   version>0`

<a id="tbl-shift"></a>

#### shift

Periode pertanggungjawaban kasir. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `register_id` | uuid | Ya | — | FK |
| `drawer_id` | uuid | Ya | — | FK |
| `device_epoch_id` | uuid | Ya | — | FK |
| `cashier_id` | uuid | Ya | — | FK |
| `business_date` | date | Ya | — |  |
| `timezone` | text | Ya | — |  |
| `opened_at` | timestamptz | Ya | — |  |
| `closed_at` | timestamptz | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)   •   register_id → register (id)   •   drawer_id → drawer (id)   •   device_epoch_id, register_id, drawer_id, outlet_id → device_epoch (id, register_id, drawer_id, outlet_id)   •   cashier_id → membership (id)`

**UQ**  `(id, outlet_id)   •   (id, device_epoch_id)`

**UX**  `1 (register_id) WHERE state IN ('open','counting','review')   •   2 (drawer_id) WHERE state IN ('open','counting','review')`

**IX**  `3 (outlet_id, business_date)   •   4 (register_id)   •   5 (drawer_id)   •   6 (device_epoch_id)   •   7 (cashier_id)`

**CHECK**  `((state='closed')=(closed_at IS NOT NULL)) AND (closed_at IS NULL OR closed_at>=opened_at)   •   btrim(timezone)<>''   •   state IN ('open', 'counting', 'review', 'closed')   •   version>0`

<a id="tbl-opening_count"></a>

#### opening_count

Pecahan modal awal. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `shift_id` | uuid | Ya | — | FK |
| `denomination` | bigint | Ya | — |  |
| `pieces` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `shift_id → shift (id)`

**UQ**  `(shift_id, denomination)`

**CHECK**  `denomination>0   •   pieces>=0`

<a id="tbl-closing_count"></a>

#### closing_count

Pecahan fisik per hitungan buta. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `shift_id` | uuid | Ya | — | FK |
| `counted_by_id` | uuid | Ya | — | FK |
| `round_no` | bigint | Ya | — |  |
| `denomination` | bigint | Ya | — |  |
| `pieces` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `shift_id → shift (id)   •   counted_by_id → membership (id)`

**UQ**  `(shift_id, round_no, denomination)`

**IX**  `1 (counted_by_id)`

**CHECK**  `round_no>0   •   denomination>0   •   pieces>=0`

<a id="tbl-shift_close"></a>

#### shift_close

Hasil kunci shift dan batas sinkronisasi. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `shift_id` | uuid | Ya | — | FK |
| `expected` | bigint | Ya | — |  |
| `physical` | bigint | Ya | — |  |
| `last_seq` | bigint | Ya | — |  |
| `reviewer_id` | uuid | Ya | — | FK |
| `reason` | text | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `shift_id → shift (id)   •   reviewer_id → membership (id)`

**UQ**  `(shift_id)`

**IX**  `1 (reviewer_id)`

**CHECK**  `physical>=0   •   last_seq>=0   •   btrim(reason)<>''`

<a id="tbl-day_close"></a>

#### day_close

Ringkasan hari usaha terkunci. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `business_date` | date | Ya | — |  |
| `totals` | jsonb | Ya | — |  |
| `closed_by_id` | uuid | Ya | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `outlet_id → outlet (id)   •   closed_by_id → membership (id)`

**UQ**  `(outlet_id, business_date)`

**IX**  `1 (closed_by_id)`

<a id="tbl-discrepancy"></a>

#### discrepancy

Investigasi selisih dan bukti penyelesaian. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `owner_id` | uuid | Tidak | — | FK |
| `amount` | bigint | Tidak | — |  |
| `reason` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `resolution` | jsonb | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   owner_id → membership (id)`

**IX**  `1 (document_id)   •   2 (owner_id)`

**CHECK**  `btrim(reason)<>''   •   state IN ('open', 'review', 'resolved')   •   version>0`

### C · Dokumen dan integrasi

<a id="tbl-operation"></a>

#### operation

Kunci pengulangan per perintah dengan ID dari klien. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | — | PK |
| `actor_ref` | text | Ya | — |  |
| `outlet_id` | uuid | Tidak | — | FK |
| `action` | text | Ya | — |  |
| `input_digest` | text | Ya | — |  |
| `status` | text | Ya | — |  |
| `result` | jsonb | Tidak | — |  |
| `completed_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**IX**  `1 (outlet_id)`

**CHECK**  `btrim(actor_ref)<>''   •   btrim(action)<>''   •   btrim(input_digest)<>''   •   status IN ('running', 'committed', 'conflict')   •   version>0`

<a id="tbl-document"></a>

#### document

Registri sumber mutasi dengan ID dokumen bisnis. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | — | PK |
| `operation_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Tidak | — | FK |
| `kind` | text | Ya | — |  |
| `doc_no` | text | Ya | — |  |
| `occurred_at` | timestamptz | Ya | — |  |
| `business_date` | date | Ya | — |  |
| `timezone` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `operation_id → operation (id)   •   outlet_id → outlet (id)`

**UQ**  `(kind, doc_no)`

**IX**  `1 (operation_id)   •   2 (outlet_id)`

**CHECK**  `btrim(kind)<>''   •   btrim(doc_no)<>''   •   btrim(timezone)<>''   •   version>0`

<a id="tbl-attachment_link"></a>

#### attachment_link

Bukti privat dan sidik berkas. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `object_key` | text | Ya | — |  |
| `digest` | text | Ya | — |  |
| `mime_type` | text | Ya | — |  |
| `uploaded_by_id` | uuid | Ya | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `document_id → document (id)   •   uploaded_by_id → membership (id)`

**UQ**  `(document_id, object_key)`

**IX**  `1 (uploaded_by_id)`

**CHECK**  `btrim(object_key)<>''   •   btrim(digest)<>''   •   btrim(mime_type)<>''`

<a id="tbl-audit_event"></a>

#### audit_event

Jejak tindakan tanpa rahasia. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `operation_id` | uuid | Tidak | — | FK |
| `document_id` | uuid | Tidak | — | FK |
| `actor_ref` | text | Ya | — |  |
| `outlet_id` | uuid | Tidak | — | FK |
| `action` | text | Ya | — |  |
| `occurred_at` | timestamptz | Ya | — |  |
| `redacted` | jsonb | Ya | — |  |
| `correlation_id` | uuid | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `operation_id → operation (id)   •   document_id → document (id)   •   outlet_id → outlet (id)`

**IX**  `1 (outlet_id, occurred_at, id)   •   2 (operation_id)   •   3 (document_id)`

**CHECK**  `btrim(actor_ref)<>''   •   btrim(action)<>''`

<a id="tbl-outbox"></a>

#### outbox

Niat pengiriman setelah commit. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `operation_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Tidak | — | FK |
| `occurred_at` | timestamptz | Ya | — |  |
| `correlation_id` | uuid | Ya | — |  |
| `aggregate_id` | uuid | Ya | — |  |
| `aggregate_type` | text | Ya | — |  |
| `aggregate_version` | bigint | Ya | — |  |
| `event_type` | text | Ya | — |  |
| `schema_version` | bigint | Ya | — |  |
| `payload` | jsonb | Ya | — |  |
| `state` | text | Ya | — |  |
| `next_attempt_at` | timestamptz | Ya | — |  |
| `lease_until` | timestamptz | Tidak | — |  |
| `attempts` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `operation_id → operation (id)   •   outlet_id → outlet (id)`

**UQ**  `(aggregate_type, aggregate_id, aggregate_version, event_type)`

**IX**  `1 (next_attempt_at, id) WHERE state IN ('ready','leased')   •   2 (operation_id)   •   3 (outlet_id)`

**CHECK**  `btrim(aggregate_type)<>''   •   aggregate_version>0   •   btrim(event_type)<>''   •   schema_version>0   •   state IN ('ready', 'leased', 'sent', 'dead')   •   attempts>=0   •   version>0`

<a id="tbl-consumer_inbox"></a>

#### consumer_inbox

Dedup efek konsumen internal. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outbox_id` | uuid | Ya | — | FK |
| `consumer` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `outbox_id → outbox (id)`

**UQ**  `(outbox_id, consumer)`

**CHECK**  `btrim(consumer)<>''`

<a id="tbl-notification_job"></a>

#### notification_job

Antrean pesan dengan tujuan tersamar. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `audit_event_id` | uuid | Ya | — | FK |
| `channel` | text | Ya | — |  |
| `recipient_ref` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `next_attempt_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `audit_event_id → audit_event (id)`

**UQ**  `(audit_event_id, channel, recipient_ref)`

**IX**  `1 (next_attempt_at, id) WHERE state='queued'`

**CHECK**  `btrim(channel)<>''   •   btrim(recipient_ref)<>''   •   state IN ('queued', 'sending', 'sent', 'failed')   •   version>0`

<a id="tbl-delivery_attempt"></a>

#### delivery_attempt

Hasil pengiriman per percobaan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `notification_job_id` | uuid | Ya | — | FK |
| `attempt_no` | bigint | Ya | — |  |
| `status` | text | Ya | — |  |
| `provider_ref` | text | Tidak | — |  |
| `error_code` | text | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `notification_job_id → notification_job (id)`

**UQ**  `(notification_job_id, attempt_no)`

**CHECK**  `attempt_no>0   •   btrim(status)<>''   •   btrim(provider_ref)<>''   •   btrim(error_code)<>''`

### D · Katalog dan penetapan harga

<a id="tbl-catalog_version"></a>

#### catalog_version

Versi katalog yang dapat diterbitkan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `revision` | bigint | Ya | — |  |
| `published_at` | timestamptz | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(revision)`

**UX**  `1 (tenant_id) WHERE state='live'`

**CHECK**  `revision>0   •   state IN ('staged', 'live', 'retired')   •   version>0`

<a id="tbl-import_batch"></a>

#### import_batch

Berkas dan versi pratinjau impor. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `file_key` | text | Ya | — |  |
| `digest` | text | Ya | — |  |
| `catalog_version_id` | uuid | Ya | — | FK |
| `preview_version` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `catalog_version_id → catalog_version (id)`

**UQ**  `(catalog_version_id)`

**CHECK**  `btrim(file_key)<>''   •   btrim(digest)<>''   •   preview_version>0   •   state IN ('draft', 'validated', 'published', 'failed')   •   version>0`

<a id="tbl-import_row"></a>

#### import_row

Baris mentah beserta masalah validasi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `import_batch_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `raw_data` | jsonb | Ya | — |  |
| `errors` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `import_batch_id → import_batch (id)`

**UQ**  `(import_batch_id, line_no)`

**CHECK**  `line_no>0   •   version>0`

<a id="tbl-product"></a>

#### product

Barang, menu, paket atau layanan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `code` | text | Ya | — |  |
| `name` | text | Ya | — |  |
| `kind` | text | Ya | — |  |
| `category` | text | Tidak | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(code)`

**CHECK**  `btrim(code)<>''   •   btrim(name)<>''   •   kind IN ('retail', 'menu', 'ingredient', 'service', 'package')   •   btrim(category)<>''   •   version>0`

<a id="tbl-variant"></a>

#### variant

SKU dasar dan kebijakan pelacakan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `product_id` | uuid | Ya | — | FK |
| `sku` | text | Ya | — |  |
| `name` | text | Ya | — |  |
| `base_unit` | text | Ya | — |  |
| `tracking` | text | Ya | — |  |
| `offline_allowed` | boolean | Ya | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `product_id → product (id)`

**UQ**  `(sku)`

**IX**  `1 (product_id)`

**CHECK**  `btrim(sku)<>''   •   btrim(name)<>''   •   btrim(base_unit)<>''   •   tracking IN ('none', 'lot', 'serial')   •   version>0`

<a id="tbl-catalog_item"></a>

#### catalog_item

Snapshot varian per penerbitan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `catalog_version_id` | uuid | Ya | — | FK |
| `variant_id` | uuid | Ya | — | FK |
| `snapshot` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `catalog_version_id → catalog_version (id)   •   variant_id → variant (id)`

**UQ**  `(catalog_version_id, variant_id)`

**IX**  `1 (variant_id)`

<a id="tbl-unit_conversion"></a>

#### unit_conversion

Faktor satuan jual ke unit stok dasar. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `variant_id` | uuid | Ya | — | FK |
| `unit_code` | text | Ya | — |  |
| `factor` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `variant_id → variant (id)`

**UQ**  `(variant_id, unit_code)   •   (id, variant_id)`

**CHECK**  `btrim(unit_code)<>''   •   factor>0   •   factor<>'NaN'::numeric   •   version>0`

<a id="tbl-barcode"></a>

#### barcode

Kode pindai dengan nol di depan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `unit_conversion_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `unit_conversion_id → unit_conversion (id)`

**UQ**  `(code)`

**IX**  `1 (unit_conversion_id)`

**CHECK**  `btrim(code)<>''   •   version>0`

<a id="tbl-price_version"></a>

#### price_version

Paket harga dengan masa berlaku. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `revision` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `published_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(revision)`

**UX**  `1 (tenant_id) WHERE state='live'`

**CHECK**  `revision>0   •   state IN ('staged', 'live', 'retired')   •   version>0`

<a id="tbl-price_rule"></a>

#### price_rule

Harga per tingkat, interval jumlah dan waktu. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `price_version_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Tidak | — | FK |
| `unit_conversion_id` | uuid | Ya | — | FK |
| `tier` | text | Ya | — |  |
| `min_qty` | numeric(24,6) | Ya | — |  |
| `max_qty` | numeric(24,6) | Tidak | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Tidak | — |  |
| `amount` | bigint | Ya | — |  |
| `enabled` | boolean | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `price_version_id → price_version (id)   •   outlet_id → outlet (id)   •   unit_conversion_id → unit_conversion (id)`

**IX**  `1 (price_version_id)   •   2 (outlet_id)   •   3 (unit_conversion_id)`

**CHECK**  `max_qty>min_qty   •   ends_at>starts_at   •   btrim(tier)<>''   •   min_qty>=0   •   min_qty<>'NaN'::numeric   •   max_qty>0   •   max_qty<>'NaN'::numeric   •   amount>=0   •   version>0`

**GiST**  `EXCLUDE USING gist (tenant_id WITH =, price_version_id WITH =, unit_conversion_id WITH =, tier WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&, numrange(min_qty, max_qty, '[)') WITH &&) WHERE (enabled AND outlet_id IS NULL)`

**GiST**  `EXCLUDE USING gist (tenant_id WITH =, price_version_id WITH =, outlet_id WITH =, unit_conversion_id WITH =, tier WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&, numrange(min_qty, max_qty, '[)') WITH &&) WHERE (enabled AND outlet_id IS NOT NULL)`

<a id="tbl-promotion"></a>

#### promotion

Promo berdasarkan syarat dan kuota. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `code` | text | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Ya | — |  |
| `rules` | jsonb | Ya | — |  |
| `quota` | bigint | Tidak | — |  |
| `used` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(code)`

**CHECK**  `ends_at>starts_at   •   used<=quota   •   btrim(code)<>''   •   quota>0   •   used>=0   •   version>0`

<a id="tbl-tax_rule"></a>

#### tax_rule

Aturan tarif dan basis berversi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `revision` | bigint | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Tidak | — |  |
| `rate` | numeric(24,6) | Ya | — |  |
| `basis` | text | Ya | — |  |
| `rounding` | text | Ya | — |  |
| `enabled` | boolean | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, code, revision)`

**CHECK**  `ends_at>starts_at   •   btrim(code)<>''   •   revision>0   •   rate>=0   •   rate<>'NaN'::numeric   •   btrim(basis)<>''   •   btrim(rounding)<>''   •   version>0`

**GiST**  `EXCLUDE USING gist (tenant_id WITH =, outlet_id WITH =, code WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&) WHERE (enabled)`

<a id="tbl-service_charge_rule"></a>

#### service_charge_rule

Biaya layanan berdasarkan outlet. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `revision` | bigint | Ya | — |  |
| `rate` | numeric(24,6) | Ya | — |  |
| `basis` | text | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, revision)`

**CHECK**  `ends_at>starts_at   •   revision>0   •   rate>=0   •   rate<>'NaN'::numeric   •   btrim(basis)<>''   •   version>0`

**GiST**  `EXCLUDE USING gist (tenant_id WITH =, outlet_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&)`

<a id="tbl-receipt_template"></a>

#### receipt_template

Tata letak struk versi tertentu. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `revision` | bigint | Ya | — |  |
| `template` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, revision)`

**CHECK**  `revision>0   •   version>0`

### E · Pengadaan dan penerimaan

<a id="tbl-supplier"></a>

#### supplier

Mitra pemasok dan kontak terlindungi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `code` | text | Ya | — |  |
| `name` | text | Ya | — |  |
| `contact_ref` | text | Tidak | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(code)`

**CHECK**  `btrim(code)<>''   •   btrim(name)<>''   •   btrim(contact_ref)<>''   •   version>0`

<a id="tbl-purchase_order"></a>

#### purchase_order

Pesanan pembelian pada pemasok. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `supplier_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Ya | — | FK |
| `approval_id` | uuid | Tidak | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   supplier_id → supplier (id)   •   outlet_id → outlet (id)   •   approval_id → approval (id)`

**UQ**  `(document_id)`

**IX**  `1 (supplier_id)   •   2 (outlet_id)   •   3 (approval_id)`

**CHECK**  `state IN ('draft', 'submitted', 'approved', 'partial', 'received', 'closed', 'cancelled')   •   version>0`

<a id="tbl-po_line"></a>

#### po_line

Unit pemesanan dan kuantitas dasar. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `purchase_order_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `unit_conversion_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `factor` | numeric(24,6) | Ya | — |  |
| `unit_cost` | numeric(24,6) | Ya | — |  |
| `closed_qty` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `purchase_order_id → purchase_order (id)   •   unit_conversion_id → unit_conversion (id)`

**UQ**  `(purchase_order_id, line_no)   •   (id, purchase_order_id)`

**IX**  `1 (unit_conversion_id)`

**CHECK**  `closed_qty<=qty*factor   •   line_no>0   •   qty>0   •   qty<>'NaN'::numeric   •   factor>0   •   factor<>'NaN'::numeric   •   unit_cost>=0   •   unit_cost<>'NaN'::numeric   •   closed_qty>=0   •   closed_qty<>'NaN'::numeric   •   version>0`

<a id="tbl-goods_receipt"></a>

#### goods_receipt

Dokumen penerimaan parsial. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `purchase_order_id` | uuid | Ya | — | FK |
| `delivery_ref` | text | Ya | — |  |
| `stock_location_id` | uuid | Ya | — | FK |
| `received_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   purchase_order_id → purchase_order (id)   •   stock_location_id → stock_location (id)`

**UQ**  `(document_id)   •   (purchase_order_id, delivery_ref)   •   (id, purchase_order_id)`

**IX**  `1 (stock_location_id)`

**CHECK**  `btrim(delivery_ref)<>''   •   version>0`

<a id="tbl-receipt_line"></a>

#### receipt_line

Penerimaan baik dan rusak per baris. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `purchase_order_id` | uuid | Ya | — | FK |
| `goods_receipt_id` | uuid | Ya | — | FK |
| `po_line_id` | uuid | Ya | — | FK |
| `lot_id` | uuid | Tidak | — | FK |
| `line_no` | bigint | Ya | — |  |
| `good` | numeric(24,6) | Ya | — |  |
| `damaged` | numeric(24,6) | Ya | — |  |
| `landed_cost` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `purchase_order_id → purchase_order (id)   •   goods_receipt_id, purchase_order_id → goods_receipt (id, purchase_order_id)   •   po_line_id, purchase_order_id → po_line (id, purchase_order_id)   •   lot_id → lot (id)`

**UQ**  `(goods_receipt_id, line_no)`

**IX**  `1 (purchase_order_id)   •   2 (po_line_id)   •   3 (lot_id)`

**CHECK**  `good+damaged>0   •   line_no>0   •   good>=0   •   good<>'NaN'::numeric   •   damaged>=0   •   damaged<>'NaN'::numeric   •   landed_cost>=0`

<a id="tbl-supplier_claim"></a>

#### supplier_claim

Klaim penggantian atau kredit. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `receipt_line_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `resolution` | text | Tidak | — |  |
| `state` | text | Ya | — |  |
| `replacement_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `receipt_line_id → receipt_line (id)   •   replacement_id → receipt_line (id)`

**IX**  `1 (receipt_line_id)   •   2 (replacement_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric   •   btrim(resolution)<>''   •   state IN ('open', 'credited', 'replaced', 'rejected')   •   version>0`

### F · Persediaan dan biaya

<a id="tbl-stock_location"></a>

#### stock_location

Posisi fisik dan transit terpisah. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `kind` | text | Ya | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, code)`

**CHECK**  `btrim(code)<>''   •   kind IN ('sale', 'quarantine', 'transit', 'production')   •   version>0`

<a id="tbl-lot"></a>

#### lot

Batch barang dan tanggal kedaluwarsa. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `variant_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `expires_on` | date | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `variant_id → variant (id)`

**UQ**  `(variant_id, code)   •   (id, variant_id)`

**IX**  `1 (variant_id, expires_on, id) WHERE state='released'`

**CHECK**  `btrim(code)<>''   •   state IN ('released', 'held', 'recalled', 'expired')   •   version>0`

<a id="tbl-serial_unit"></a>

#### serial_unit

Posisi tunggal tiap unit berseri. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `variant_id` | uuid | Ya | — | FK |
| `serial_no` | text | Ya | — |  |
| `lot_id` | uuid | Tidak | — | FK |
| `stock_location_id` | uuid | Tidak | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `variant_id → variant (id)   •   lot_id, variant_id → lot (id, variant_id)   •   stock_location_id → stock_location (id)`

**UQ**  `(variant_id, serial_no)`

**IX**  `1 (lot_id)   •   2 (stock_location_id)`

**CHECK**  `btrim(serial_no)<>''   •   state IN ('available', 'held', 'transit', 'sold', 'quarantine', 'retired')   •   version>0`

<a id="tbl-stock_balance"></a>

#### stock_balance

Saldo cepat dengan jumlah terikat. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `location_id` | uuid | Ya | — | FK |
| `variant_id` | uuid | Ya | — | FK |
| `lot_id` | uuid | Tidak | — | FK |
| `on_hand` | numeric(24,6) | Ya | — |  |
| `reserved` | numeric(24,6) | Ya | — |  |
| `granted` | numeric(24,6) | Ya | — |  |
| `carrying_value` | bigint | Ya | — |  |
| `posting_seq` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `location_id → stock_location (id)   •   variant_id → variant (id)   •   lot_id, variant_id → lot (id, variant_id)`

**UQ**  `(id, variant_id, location_id)`

**UX**  `1 (location_id, variant_id) WHERE lot_id IS NULL   •   2 (location_id, variant_id, lot_id) WHERE lot_id IS NOT NULL`

**IX**  `3 (location_id)   •   4 (variant_id)   •   5 (lot_id)`

**CHECK**  `on_hand>=reserved+granted   •   on_hand>0 OR carrying_value=0   •   on_hand>=0   •   on_hand<>'NaN'::numeric   •   reserved>=0   •   reserved<>'NaN'::numeric   •   granted>=0   •   granted<>'NaN'::numeric   •   carrying_value>=0   •   posting_seq>=0   •   version>0`

<a id="tbl-stock_move"></a>

#### stock_move

Jurnal jumlah dan nilai bertanda per saldo. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `stock_balance_id` | uuid | Ya | — | FK |
| `variant_id` | uuid | Ya | — | FK |
| `location_id` | uuid | Ya | — | FK |
| `document_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `kind` | text | Ya | — |  |
| `posting_seq` | bigint | Ya | — |  |
| `qty_delta` | numeric(24,6) | Ya | — |  |
| `value_delta` | bigint | Ya | — |  |
| `unit_cost` | numeric(24,6) | Ya | — |  |
| `occurred_at` | timestamptz | Ya | — |  |
| `reason` | text | Ya | — |  |
| `reversal_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `stock_balance_id, variant_id, location_id → stock_balance (id, variant_id, location_id)   •   variant_id → variant (id)   •   location_id → stock_location (id)   •   document_id → document (id)   •   reversal_id → stock_move (id)`

**UQ**  `(id, stock_balance_id)   •   (stock_balance_id, posting_seq)   •   (document_id, line_no, kind, stock_balance_id)`

**UX**  `1 (reversal_id) WHERE reversal_id IS NOT NULL`

**IX**  `2 (variant_id, location_id, occurred_at)   •   3 (location_id)   •   4 (reversal_id)`

**CHECK**  `qty_delta<>0 OR value_delta<>0   •   line_no>0   •   btrim(kind)<>''   •   posting_seq>0   •   qty_delta<>'NaN'::numeric   •   unit_cost>=0   •   unit_cost<>'NaN'::numeric   •   btrim(reason)<>''`

<a id="tbl-stock_hold"></a>

#### stock_hold

Penahanan jual karena inspeksi atau recall. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `stock_balance_id` | uuid | Ya | — | FK |
| `document_id` | uuid | Ya | — | FK |
| `reason` | text | Ya | — |  |
| `qty` | numeric(24,6) | Ya | — |  |
| `released_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `stock_balance_id → stock_balance (id)   •   document_id → document (id)`

**IX**  `1 (stock_balance_id)   •   2 (document_id)`

**CHECK**  `btrim(reason)<>''   •   qty>0   •   qty<>'NaN'::numeric   •   version>0`

<a id="tbl-stock_reservation"></a>

#### stock_reservation

Hak stok online untuk order aktif. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `stock_balance_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `payment_attempt_id` | uuid | Tidak | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `expires_at` | timestamptz | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `stock_balance_id → stock_balance (id)   •   sale_line_id → sale_line (id)   •   payment_attempt_id → payment_attempt (id)`

**IX**  `1 (stock_balance_id)   •   2 (sale_line_id)   •   3 (payment_attempt_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric   •   state IN ('active', 'consumed', 'released')   •   version>0`

<a id="tbl-stock_count"></a>

#### stock_count

Sesi opname berdasarkan lokasi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `stock_location_id` | uuid | Ya | — | FK |
| `document_id` | uuid | Ya | — | FK |
| `approval_id` | uuid | Tidak | — | FK |
| `cutoff_seq` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `stock_location_id → stock_location (id)   •   document_id → document (id)   •   approval_id → approval (id)`

**UQ**  `(document_id)`

**IX**  `1 (stock_location_id)   •   2 (approval_id)`

**CHECK**  `cutoff_seq>=0   •   state IN ('draft', 'frozen', 'approved', 'void')   •   version>0`

<a id="tbl-count_line"></a>

#### count_line

Hasil fisik, null berarti belum dihitung. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `stock_count_id` | uuid | Ya | — | FK |
| `stock_balance_id` | uuid | Ya | — | FK |
| `expected` | numeric(24,6) | Ya | — |  |
| `counted` | numeric(24,6) | Tidak | — |  |
| `watermark` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `stock_count_id → stock_count (id)   •   stock_balance_id → stock_balance (id)`

**UQ**  `(stock_count_id, stock_balance_id)`

**IX**  `1 (stock_balance_id)`

**CHECK**  `expected>=0   •   expected<>'NaN'::numeric   •   counted>=0   •   counted<>'NaN'::numeric   •   watermark>=0   •   version>0`

### G · Transfer dan sinkronisasi

<a id="tbl-transfer"></a>

#### transfer

Perpindahan antar lokasi melalui transit. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `origin_id` | uuid | Ya | — | FK |
| `destination_id` | uuid | Ya | — | FK |
| `transit_id` | uuid | Ya | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   origin_id → stock_location (id)   •   destination_id → stock_location (id)   •   transit_id → stock_location (id)`

**UQ**  `(document_id)`

**IX**  `1 (origin_id)   •   2 (destination_id)   •   3 (transit_id)`

**CHECK**  `origin_id<>destination_id AND transit_id NOT IN (origin_id,destination_id)   •   state IN ('draft', 'approved', 'in_transit', 'partial', 'received', 'disputed', 'cancelled')   •   version>0`

<a id="tbl-transfer_line"></a>

#### transfer_line

Unit dan biaya yang dikirim. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `transfer_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `variant_id` | uuid | Ya | — | FK |
| `lot_id` | uuid | Tidak | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `unit_cost` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `transfer_id → transfer (id)   •   variant_id → variant (id)   •   lot_id, variant_id → lot (id, variant_id)`

**UQ**  `(transfer_id, line_no)`

**IX**  `1 (variant_id)   •   2 (lot_id)`

**CHECK**  `line_no>0   •   qty>0   •   qty<>'NaN'::numeric   •   unit_cost>=0   •   unit_cost<>'NaN'::numeric   •   version>0`

<a id="tbl-transfer_receipt"></a>

#### transfer_receipt

Bukti penerimaan parsial per baris. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `transfer_line_id` | uuid | Ya | — | FK |
| `receipt_ref` | text | Ya | — |  |
| `received` | numeric(24,6) | Ya | — |  |
| `received_by_id` | uuid | Ya | — | FK |
| `occurred_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `transfer_line_id → transfer_line (id)   •   received_by_id → membership (id)`

**UQ**  `(transfer_line_id, receipt_ref)`

**IX**  `1 (received_by_id)`

**CHECK**  `btrim(receipt_ref)<>''   •   received>0   •   received<>'NaN'::numeric`

<a id="tbl-transit_balance"></a>

#### transit_balance

Sisa jumlah dan nilai di perjalanan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `transfer_line_id` | uuid | Ya | — | FK |
| `remaining` | numeric(24,6) | Ya | — |  |
| `carrying_value` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `transfer_line_id → transfer_line (id)`

**UQ**  `(transfer_line_id)`

**CHECK**  `remaining>=0   •   remaining<>'NaN'::numeric   •   carrying_value>=0   •   version>0`

<a id="tbl-offline_grant"></a>

#### offline_grant

Izin terbatas untuk satu perangkat dan shift. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `device_epoch_id` | uuid | Ya | — | FK |
| `shift_id` | uuid | Ya | — | FK |
| `catalog_version_id` | uuid | Ya | — | FK |
| `price_version_id` | uuid | Ya | — | FK |
| `issued_at` | timestamptz | Ya | — |  |
| `expires_at` | timestamptz | Ya | — |  |
| `receipt_limit` | bigint | Ya | — |  |
| `amount_limit` | bigint | Ya | — |  |
| `used_count` | bigint | Ya | — |  |
| `used_amount` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `device_epoch_id → device_epoch (id)   •   shift_id, device_epoch_id → shift (id, device_epoch_id)   •   catalog_version_id → catalog_version (id)   •   price_version_id → price_version (id)`

**UQ**  `(id, device_epoch_id)`

**UX**  `1 (device_epoch_id) WHERE state IN ('active','draining')`

**IX**  `2 (device_epoch_id)   •   3 (shift_id)   •   4 (catalog_version_id)   •   5 (price_version_id)`

**CHECK**  `expires_at>issued_at   •   used_count<=receipt_limit AND used_amount<=amount_limit   •   receipt_limit>0   •   amount_limit>0   •   used_count>=0   •   used_amount>=0   •   state IN ('active', 'draining', 'revoked', 'closed')   •   version>0`

<a id="tbl-grant_line"></a>

#### grant_line

Jatah per saldo yang belum digunakan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `offline_grant_id` | uuid | Ya | — | FK |
| `stock_balance_id` | uuid | Ya | — | FK |
| `issued` | numeric(24,6) | Ya | — |  |
| `consumed` | numeric(24,6) | Ya | — |  |
| `released` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `offline_grant_id → offline_grant (id)   •   stock_balance_id → stock_balance (id)`

**UQ**  `(offline_grant_id, stock_balance_id)`

**IX**  `1 (stock_balance_id)`

**CHECK**  `consumed+released<=issued   •   issued>0   •   issued<>'NaN'::numeric   •   consumed>=0   •   consumed<>'NaN'::numeric   •   released>=0   •   released<>'NaN'::numeric   •   version>0`

<a id="tbl-device_cursor"></a>

#### device_cursor

Nomor urut terakhir yang diakui tanpa celah. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `device_epoch_id` | uuid | Ya | — | FK |
| `last_ack` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `device_epoch_id → device_epoch (id)`

**UQ**  `(device_epoch_id)`

**CHECK**  `last_ack>=0   •   version>0`

<a id="tbl-sync_operation"></a>

#### sync_operation

Perintah lokal yang diterima server. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `device_id` | uuid | Ya | — | FK |
| `device_epoch_id` | uuid | Ya | — | FK |
| `epoch` | bigint | Ya | — | FK |
| `seq` | bigint | Ya | — |  |
| `operation_id` | uuid | Ya | — | FK |
| `offline_grant_id` | uuid | Ya | — | FK |
| `occurred_at` | timestamptz | Ya | — |  |
| `payload_digest` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `decision` | jsonb | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `device_id → device (id)   •   device_epoch_id, device_id, epoch → device_epoch (id, device_id, epoch)   •   operation_id → operation (id)   •   offline_grant_id, device_epoch_id → offline_grant (id, device_epoch_id)`

**UQ**  `(device_id, epoch, seq)   •   (operation_id)`

**IX**  `1 (device_epoch_id, state, seq)   •   2 (offline_grant_id)`

**CHECK**  `epoch>0   •   seq>0   •   btrim(payload_digest)<>''   •   state IN ('received', 'gap', 'applied', 'conflict', 'resolved')   •   version>0`

### H · Penjualan dan penagihan

<a id="tbl-sales_order"></a>

#### sales_order

Pesanan dan total final per outlet. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Ya | — | FK |
| `shift_id` | uuid | Ya | — | FK |
| `customer_id` | uuid | Tidak | — | FK |
| `price_version_id` | uuid | Ya | — | FK |
| `channel` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `subtotal` | bigint | Ya | — |  |
| `discount` | bigint | Ya | — |  |
| `tax` | bigint | Ya | — |  |
| `service_fee` | bigint | Ya | — |  |
| `rounding` | bigint | Ya | — |  |
| `total` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   outlet_id → outlet (id)   •   shift_id, outlet_id → shift (id, outlet_id)   •   customer_id → customer (id)   •   price_version_id → price_version (id)`

**UQ**  `(document_id)   •   (id, outlet_id)   •   (id, shift_id)`

**IX**  `1 (outlet_id, state, created_at)   •   2 (shift_id)   •   3 (customer_id)   •   4 (price_version_id)`

**CHECK**  `subtotal>=discount AND total=subtotal-discount+tax+service_fee+rounding   •   btrim(channel)<>''   •   state IN ('draft', 'held', 'open', 'confirmed', 'completed', 'cancelled')   •   subtotal>=0   •   discount>=0   •   tax>=0   •   service_fee>=0   •   total>=0   •   version>0`

<a id="tbl-sale_line"></a>

#### sale_line

Snapshot harga dan biaya per baris. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `variant_id` | uuid | Ya | — | FK |
| `unit_conversion_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `factor` | numeric(24,6) | Ya | — |  |
| `unit_price` | bigint | Ya | — |  |
| `gross` | bigint | Ya | — |  |
| `discount` | bigint | Ya | — |  |
| `tax` | bigint | Ya | — |  |
| `service_fee` | bigint | Ya | — |  |
| `net` | bigint | Ya | — |  |
| `unit_cost` | numeric(24,6) | Tidak | — |  |
| `rules` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)   •   variant_id → variant (id)   •   unit_conversion_id, variant_id → unit_conversion (id, variant_id)`

**UQ**  `(order_id, line_no)   •   (id, order_id)`

**IX**  `1 (variant_id)   •   2 (unit_conversion_id)`

**CHECK**  `discount<=gross AND net=gross-discount+tax+service_fee   •   line_no>0   •   qty>0   •   qty<>'NaN'::numeric   •   factor>0   •   factor<>'NaN'::numeric   •   unit_price>=0   •   gross>=0   •   discount>=0   •   tax>=0   •   service_fee>=0   •   net>=0   •   unit_cost>=0   •   unit_cost<>'NaN'::numeric   •   version>0`

<a id="tbl-order_snapshot"></a>

#### order_snapshot

Revisi pesanan untuk cetak dan audit. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `revision` | bigint | Ya | — |  |
| `snapshot` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `order_id → sales_order (id)`

**UQ**  `(order_id, revision)`

**CHECK**  `revision>0`

<a id="tbl-sale_line_lot"></a>

#### sale_line_lot

Alokasi asal lot atau seri per penjualan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `sale_line_id` | uuid | Ya | — | FK |
| `lot_id` | uuid | Tidak | — | FK |
| `serial_unit_id` | uuid | Tidak | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `sale_line_id → sale_line (id)   •   lot_id → lot (id)   •   serial_unit_id → serial_unit (id)`

**IX**  `1 (sale_line_id)   •   2 (lot_id)   •   3 (serial_unit_id)`

**CHECK**  `lot_id IS NOT NULL OR serial_unit_id IS NOT NULL   •   serial_unit_id IS NULL OR qty=1   •   qty>0   •   qty<>'NaN'::numeric`

<a id="tbl-redemption"></a>

#### redemption

Penggunaan voucher pada pesanan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `promotion_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Ya | — | FK |
| `voucher_digest` | text | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `promotion_id → promotion (id)   •   order_id → sales_order (id)`

**UX**  `1 (promotion_id, voucher_digest) WHERE voucher_digest IS NOT NULL AND state<>'released'`

**IX**  `2 (promotion_id)   •   3 (order_id)`

**CHECK**  `btrim(voucher_digest)<>''   •   state IN ('held', 'applied', 'released')   •   version>0`

<a id="tbl-discount_allocation"></a>

#### discount_allocation

Nilai diskon tiap sumber per baris. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `sale_line_id` | uuid | Ya | — | FK |
| `redemption_id` | uuid | Tidak | — | FK |
| `approval_id` | uuid | Tidak | — | FK |
| `amount` | bigint | Ya | — |  |
| `rule_snapshot` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `sale_line_id → sale_line (id)   •   redemption_id → redemption (id)   •   approval_id → approval (id)`

**IX**  `1 (sale_line_id)   •   2 (redemption_id)   •   3 (approval_id)`

**CHECK**  `amount>0`

<a id="tbl-bill_part"></a>

#### bill_part

Bagian tagihan dan nilai yang sudah tertutup. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `part_no` | bigint | Ya | — |  |
| `due` | bigint | Ya | — |  |
| `paid` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)`

**UQ**  `(order_id, part_no)   •   (id, order_id)`

**CHECK**  `paid<=due   •   state<>'paid' OR paid=due   •   part_no>0   •   due>=0   •   paid>=0   •   state IN ('open', 'paid', 'void')   •   version>0`

<a id="tbl-item_allocation"></a>

#### item_allocation

Rincian pembagian item dan pembulatan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `bill_part_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `net` | bigint | Ya | — |  |
| `discount` | bigint | Ya | — |  |
| `tax` | bigint | Ya | — |  |
| `service_fee` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)   •   bill_part_id, order_id → bill_part (id, order_id)   •   sale_line_id, order_id → sale_line (id, order_id)`

**UQ**  `(bill_part_id, sale_line_id)`

**IX**  `1 (order_id)   •   2 (sale_line_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric   •   net>=0   •   discount>=0   •   tax>=0   •   service_fee>=0   •   version>0`

<a id="tbl-receipt"></a>

#### receipt

Struk permanen yang dapat dicetak ulang. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `shift_id` | uuid | Ya | — | FK |
| `device_epoch_id` | uuid | Ya | — | FK |
| `seq` | bigint | Ya | — |  |
| `receipt_no` | text | Ya | — |  |
| `receipt_template_id` | uuid | Ya | — | FK |
| `snapshot` | jsonb | Ya | — |  |
| `issued_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `order_id, shift_id → sales_order (id, shift_id)   •   operation_id → operation (id)   •   shift_id, device_epoch_id → shift (id, device_epoch_id)   •   device_epoch_id → device_epoch (id)   •   receipt_template_id → receipt_template (id)`

**UQ**  `(operation_id)   •   (receipt_no)   •   (device_epoch_id, seq)   •   (order_id)`

**IX**  `1 (shift_id)   •   2 (receipt_template_id)`

**CHECK**  `seq>0   •   btrim(receipt_no)<>''`

### I · Penerimaan pembayaran

<a id="tbl-merchant_account"></a>

#### merchant_account

Identitas merchant per kanal. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `provider` | text | Ya | — |  |
| `merchant_ref` | text | Ya | — |  |
| `environment` | text | Ya | — |  |
| `active` | boolean | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(provider, merchant_ref, environment)`

**CHECK**  `btrim(provider)<>''   •   btrim(merchant_ref)<>''   •   environment IN ('live', 'sandbox')   •   version>0`

<a id="tbl-payment_attempt"></a>

#### payment_attempt

Niat QR yang menunggu verifikasi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `bill_part_id` | uuid | Ya | — | FK |
| `merchant_account_id` | uuid | Ya | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `provider_ref` | text | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `expires_at` | timestamptz | Tidak | — |  |
| `verified_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `bill_part_id → bill_part (id)   •   merchant_account_id → merchant_account (id)   •   operation_id → operation (id)`

**UQ**  `(operation_id)   •   (merchant_account_id, provider_ref)   •   (id, merchant_account_id)`

**UX**  `1 (bill_part_id) WHERE state IN ('created','pending','unknown')`

**IX**  `2 (expires_at) WHERE state IN ('pending','unknown')   •   3 (bill_part_id)`

**CHECK**  `btrim(provider_ref)<>''   •   amount>0   •   state IN ('created', 'pending', 'unknown', 'succeeded', 'failed', 'expired', 'cancelled')   •   version>0`

<a id="tbl-provider_inbox"></a>

#### provider_inbox

Notifikasi terverifikasi sebelum efek bisnis. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `merchant_account_id` | uuid | Ya | — | FK |
| `payment_attempt_id` | uuid | Tidak | — | FK |
| `event_key` | text | Ya | — |  |
| `event_type` | text | Ya | — |  |
| `transaction_id` | text | Ya | — |  |
| `verified_at` | timestamptz | Ya | — |  |
| `payload_digest` | text | Ya | — |  |
| `redacted` | jsonb | Ya | — |  |
| `processed_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `merchant_account_id → merchant_account (id)   •   payment_attempt_id, merchant_account_id → payment_attempt (id, merchant_account_id)`

**UQ**  `(merchant_account_id, event_key)`

**IX**  `1 (created_at) WHERE processed_at IS NULL   •   2 (payment_attempt_id)`

**CHECK**  `btrim(event_key)<>''   •   btrim(event_type)<>''   •   btrim(transaction_id)<>''   •   btrim(payload_digest)<>''   •   version>0`

<a id="tbl-payment"></a>

#### payment

Dana aktual termasuk penerimaan tanpa alokasi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `operation_id` | uuid | Ya | — | FK |
| `shift_id` | uuid | Tidak | — | FK |
| `payment_attempt_id` | uuid | Tidak | — | FK |
| `merchant_account_id` | uuid | Tidak | — | FK |
| `transaction_id` | text | Tidak | — |  |
| `channel` | text | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `allocated` | bigint | Ya | — |  |
| `tendered` | bigint | Tidak | — |  |
| `change_due` | bigint | Tidak | — |  |
| `received_at` | timestamptz | Ya | — |  |
| `state` | text | Ya | — |  |
| `refunded` | bigint | Ya | — |  |
| `held_refund` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `operation_id → operation (id)   •   shift_id → shift (id)   •   payment_attempt_id, merchant_account_id → payment_attempt (id, merchant_account_id)   •   merchant_account_id → merchant_account (id)`

**UQ**  `(operation_id)   •   (id, merchant_account_id)`

**UX**  `1 (merchant_account_id, transaction_id) WHERE merchant_account_id IS NOT NULL   •   2 (payment_attempt_id) WHERE payment_attempt_id IS NOT NULL`

**IX**  `3 (received_at, id)   •   4 (shift_id)   •   5 (payment_attempt_id)   •   6 (merchant_account_id)`

**CHECK**  `allocated<=amount   •   refunded+held_refund<=amount   •   (merchant_account_id IS NULL)=(transaction_id IS NULL)   •   channel<>'qris' OR (merchant_account_id IS NOT NULL AND payment_attempt_id IS NOT NULL)   •   (channel='cash' AND shift_id IS NOT NULL AND tendered IS NOT NULL AND change_due IS NOT NULL AND tendered=amount+change_due) OR (channel<>'cash' AND tendered IS NULL AND change_due IS NULL)   •   btrim(transaction_id)<>''   •   channel IN ('cash', 'qris', 'edc', 'transfer')   •   amount>0   •   allocated>=0   •   tendered>=0   •   change_due>=0   •   state IN ('unapplied', 'partial', 'applied')   •   refunded>=0   •   held_refund>=0   •   version>0   •   payment_attempt_id IS NULL OR merchant_account_id IS NOT NULL`

<a id="tbl-payment_allocation"></a>

#### payment_allocation

Bagian penerimaan untuk satu tagihan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `payment_id` | uuid | Ya | — | FK |
| `bill_part_id` | uuid | Ya | — | FK |
| `amount` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `payment_id → payment (id)   •   bill_part_id → bill_part (id)`

**UQ**  `(payment_id, bill_part_id)`

**IX**  `1 (bill_part_id)`

**CHECK**  `amount>0`

<a id="tbl-tender_evidence"></a>

#### tender_evidence

Nomor bukti terminal eksternal. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `payment_id` | uuid | Ya | — | FK |
| `merchant_account_id` | uuid | Ya | — | FK |
| `terminal_ref` | text | Ya | — |  |
| `trace_ref` | text | Ya | — |  |
| `attachment_link_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `payment_id, merchant_account_id → payment (id, merchant_account_id)   •   merchant_account_id → merchant_account (id)   •   attachment_link_id → attachment_link (id)`

**UQ**  `(merchant_account_id, terminal_ref, trace_ref)`

**IX**  `1 (payment_id)   •   2 (attachment_link_id)`

**CHECK**  `btrim(terminal_ref)<>''   •   btrim(trace_ref)<>''`

<a id="tbl-cash_move"></a>

#### cash_move

Arus laci bertanda arah dan sumber. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `shift_id` | uuid | Ya | — | FK |
| `document_id` | uuid | Ya | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `direction` | text | Ya | — |  |
| `category` | text | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `payment_id` | uuid | Tidak | — | FK |
| `refund_id` | uuid | Tidak | — | FK |
| `approval_use_id` | uuid | Tidak | — | FK |
| `attachment_link_id` | uuid | Tidak | — | FK |
| `reversal_id` | uuid | Tidak | — | FK |
| `occurred_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `shift_id → shift (id)   •   document_id → document (id)   •   operation_id → operation (id)   •   payment_id → payment (id)   •   refund_id → refund (id)   •   approval_use_id → approval_use (id)   •   attachment_link_id → attachment_link (id)   •   reversal_id → cash_move (id)`

**UQ**  `(operation_id, line_no)`

**UX**  `1 (payment_id) WHERE payment_id IS NOT NULL AND reversal_id IS NULL   •   2 (refund_id) WHERE refund_id IS NOT NULL AND reversal_id IS NULL   •   3 (shift_id) WHERE category='opening' AND reversal_id IS NULL   •   4 (reversal_id) WHERE reversal_id IS NOT NULL`

**IX**  `5 (shift_id)   •   6 (document_id)   •   7 (payment_id)   •   8 (refund_id)   •   9 (approval_use_id)   •   10 (attachment_link_id)   •   11 (reversal_id)`

**CHECK**  `num_nonnulls(payment_id,refund_id)<=1   •   line_no>0   •   direction IN ('in', 'out')   •   btrim(category)<>''   •   amount>0`

### J · Retur dan pencairan

<a id="tbl-return_case"></a>

#### return_case

Permintaan dan hasil inspeksi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Ya | — | FK |
| `approval_id` | uuid | Tidak | — | FK |
| `state` | text | Ya | — |  |
| `reason` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   order_id → sales_order (id)   •   approval_id → approval (id)`

**UQ**  `(document_id)   •   (id, order_id)`

**IX**  `1 (order_id)   •   2 (approval_id)`

**CHECK**  `state IN ('requested', 'inspected', 'approved', 'disposed', 'rejected')   •   btrim(reason)<>''   •   version>0`

<a id="tbl-return_line"></a>

#### return_line

Unit dan nilai yang diminta kembali. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `return_case_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `net` | bigint | Ya | — |  |
| `disposition` | text | Ya | — |  |
| `stock_location_id` | uuid | Tidak | — | FK |
| `inspected_by_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)   •   return_case_id, order_id → return_case (id, order_id)   •   sale_line_id, order_id → sale_line (id, order_id)   •   stock_location_id → stock_location (id)   •   inspected_by_id → membership (id)`

**UQ**  `(return_case_id, sale_line_id, disposition)`

**IX**  `1 (order_id)   •   2 (sale_line_id)   •   3 (stock_location_id)   •   4 (inspected_by_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric   •   net>=0   •   disposition IN ('pending', 'restock', 'quarantine', 'service', 'declined')   •   version>0`

<a id="tbl-refund"></a>

#### refund

Pengembalian dana dan keputusan kanal. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `return_case_id` | uuid | Tidak | — | FK |
| `approval_id` | uuid | Ya | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `amount` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `shift_id` | uuid | Tidak | — | FK |
| `provider_ref` | text | Tidak | — |  |
| `resolved_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   return_case_id → return_case (id)   •   approval_id → approval (id)   •   operation_id → operation (id)   •   shift_id → shift (id)`

**UQ**  `(document_id)   •   (operation_id)`

**IX**  `1 (state, created_at)   •   2 (return_case_id)   •   3 (approval_id)   •   4 (shift_id)`

**CHECK**  `amount>0   •   state IN ('requested', 'approved', 'submitted', 'pending', 'succeeded', 'failed', 'rejected')   •   btrim(provider_ref)<>''   •   version>0`

<a id="tbl-refund_allocation"></a>

#### refund_allocation

Alokasi dana tertahan atau dikembalikan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `refund_id` | uuid | Ya | — | FK |
| `payment_id` | uuid | Ya | — | FK |
| `amount` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `refund_id → refund (id)   •   payment_id → payment (id)`

**UQ**  `(refund_id, payment_id)`

**IX**  `1 (payment_id)`

**CHECK**  `amount>0   •   state IN ('held', 'released', 'refunded')   •   version>0`

<a id="tbl-payout_batch"></a>

#### payout_batch

Berkas pencairan dan rentang waktu. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `merchant_account_id` | uuid | Ya | — | FK |
| `batch_ref` | text | Ya | — |  |
| `digest` | text | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `merchant_account_id → merchant_account (id)`

**UQ**  `(merchant_account_id, batch_ref)   •   (merchant_account_id, digest)`

**CHECK**  `ends_at>starts_at   •   btrim(batch_ref)<>''   •   btrim(digest)<>''   •   state IN ('received', 'matched', 'disputed')   •   version>0`

<a id="tbl-payout_line"></a>

#### payout_line

Baris pencairan per referensi. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `payout_batch_id` | uuid | Ya | — | FK |
| `line_ref` | text | Ya | — |  |
| `payment_id` | uuid | Tidak | — | FK |
| `refund_id` | uuid | Tidak | — | FK |
| `gross` | bigint | Ya | — |  |
| `net` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `payout_batch_id → payout_batch (id)   •   payment_id → payment (id)   •   refund_id → refund (id)`

**UQ**  `(payout_batch_id, line_ref)`

**IX**  `1 (payment_id)   •   2 (refund_id)`

**CHECK**  `num_nonnulls(payment_id,refund_id)<=1   •   btrim(line_ref)<>''`

<a id="tbl-fee_component"></a>

#### fee_component

Potongan aktual dan dasar perhitungan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `payout_line_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `rate` | numeric(24,6) | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `payout_line_id → payout_line (id)`

**UQ**  `(payout_line_id, code)`

**CHECK**  `btrim(code)<>''   •   rate>=0   •   rate<>'NaN'::numeric`

<a id="tbl-bank_line"></a>

#### bank_line

Baris rekening tujuan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `bank_account_ref` | text | Ya | — |  |
| `external_ref` | text | Ya | — |  |
| `booked_on` | date | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**UQ**  `(bank_account_ref, external_ref)`

**CHECK**  `btrim(bank_account_ref)<>''   •   btrim(external_ref)<>''`

<a id="tbl-bank_match"></a>

#### bank_match

Pencocokan parsial dan selisih. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `bank_line_id` | uuid | Ya | — | FK |
| `payout_batch_id` | uuid | Ya | — | FK |
| `amount` | bigint | Ya | — |  |
| `matched_by_id` | uuid | Ya | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `bank_line_id → bank_line (id)   •   payout_batch_id → payout_batch (id)   •   matched_by_id → membership (id)`

**UQ**  `(bank_line_id, payout_batch_id)`

**IX**  `1 (payout_batch_id)   •   2 (matched_by_id)`

**CHECK**  `state IN ('matched', 'reversed')   •   version>0`

### K · Pelanggan dan ritel

<a id="tbl-customer"></a>

#### customer

Profil pelanggan opsional. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `member_no` | text | Ya | — |  |
| `display_name` | text | Ya | — |  |
| `contact_ref` | text | Tidak | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(member_no)`

**CHECK**  `btrim(member_no)<>''   •   btrim(display_name)<>''   •   btrim(contact_ref)<>''   •   version>0`

<a id="tbl-consent"></a>

#### consent

Catatan izin dan penarikan per tujuan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `customer_id` | uuid | Ya | — | FK |
| `purpose` | text | Ya | — |  |
| `revision` | bigint | Ya | — |  |
| `allowed` | boolean | Ya | — |  |
| `occurred_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `customer_id → customer (id)`

**UQ**  `(customer_id, purpose, revision)`

**CHECK**  `btrim(purpose)<>''   •   revision>0`

<a id="tbl-points_ledger"></a>

#### points_ledger

Poin diterima, dipakai atau dibalik. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `customer_id` | uuid | Ya | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Tidak | — | FK |
| `line_no` | bigint | Ya | — |  |
| `delta` | bigint | Ya | — |  |
| `expires_at` | timestamptz | Tidak | — |  |
| `source_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `customer_id → customer (id)   •   operation_id → operation (id)   •   order_id → sales_order (id)   •   source_id → points_ledger (id)`

**UQ**  `(operation_id, line_no)`

**IX**  `1 (customer_id, expires_at)   •   2 (order_id)   •   3 (source_id)`

**CHECK**  `delta<>0   •   line_no>0`

<a id="tbl-points_balance"></a>

#### points_balance

Proyeksi poin tersedia. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `customer_id` | uuid | Ya | — | FK |
| `available` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `customer_id → customer (id)`

**UQ**  `(customer_id)`

**CHECK**  `available>=0   •   version>0`

<a id="tbl-preorder"></a>

#### preorder

Pesanan inden dengan rencana serah. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `due_at` | timestamptz | Tidak | — |  |
| `deposit_ledger_id` | uuid | Tidak | — | FK |
| `attachment_link_id` | uuid | Tidak | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)   •   deposit_ledger_id → deposit_ledger (id)   •   attachment_link_id → attachment_link (id)`

**UQ**  `(order_id)`

**IX**  `1 (deposit_ledger_id)   •   2 (attachment_link_id)`

**CHECK**  `state IN ('open', 'ready', 'delivered', 'cancelled')   •   version>0`

<a id="tbl-serial_assignment"></a>

#### serial_assignment

Riwayat seri di tangan pelanggan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `serial_unit_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `assigned_at` | timestamptz | Ya | — |  |
| `returned_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `serial_unit_id → serial_unit (id)   •   sale_line_id → sale_line (id)`

**UX**  `1 (serial_unit_id) WHERE returned_at IS NULL`

**IX**  `2 (serial_unit_id)   •   3 (sale_line_id)`

**CHECK**  `returned_at>=assigned_at   •   version>0`

<a id="tbl-warranty"></a>

#### warranty

Masa garansi setelah serah. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `serial_assignment_id` | uuid | Ya | — | FK |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Ya | — |  |
| `terms` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `serial_assignment_id → serial_assignment (id)`

**UQ**  `(serial_assignment_id)`

**CHECK**  `ends_at>starts_at   •   version>0`

<a id="tbl-trade_in_receipt"></a>

#### trade_in_receipt

Penerimaan tukar tambah yang dinilai. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Ya | — | FK |
| `variant_id` | uuid | Ya | — | FK |
| `serial_unit_id` | uuid | Tidak | — | FK |
| `approval_id` | uuid | Ya | — | FK |
| `amount` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `document_id → document (id)   •   order_id → sales_order (id)   •   variant_id → variant (id)   •   serial_unit_id → serial_unit (id)   •   approval_id → approval (id)`

**UQ**  `(document_id)`

**IX**  `1 (order_id)   •   2 (variant_id)   •   3 (serial_unit_id)   •   4 (approval_id)`

**CHECK**  `amount>=0`

### L · Dapur dan produksi

<a id="tbl-recipe_version"></a>

#### recipe_version

Resep per hasil standar. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `variant_id` | uuid | Ya | — | FK |
| `revision` | bigint | Ya | — |  |
| `yield_qty` | numeric(24,6) | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `variant_id → variant (id)`

**UQ**  `(variant_id, revision)`

**UX**  `1 (variant_id) WHERE state='live'`

**CHECK**  `revision>0   •   yield_qty>0   •   yield_qty<>'NaN'::numeric   •   state IN ('draft', 'live', 'retired')   •   version>0`

<a id="tbl-ingredient_line"></a>

#### ingredient_line

Kebutuhan bahan atau subresep. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `recipe_version_id` | uuid | Ya | — | FK |
| `line_no` | bigint | Ya | — |  |
| `variant_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `child_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `recipe_version_id → recipe_version (id)   •   variant_id → variant (id)   •   child_id → recipe_version (id)`

**UQ**  `(recipe_version_id, line_no)`

**IX**  `1 (variant_id)   •   2 (child_id)`

**CHECK**  `child_id<>recipe_version_id   •   line_no>0   •   qty>0   •   qty<>'NaN'::numeric`

<a id="tbl-modifier_rule"></a>

#### modifier_rule

Opsi tambahan dan batas pilihan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `recipe_version_id` | uuid | Ya | — | FK |
| `group_code` | text | Ya | — |  |
| `min_count` | bigint | Ya | — |  |
| `max_count` | bigint | Ya | — |  |
| `options` | jsonb | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `recipe_version_id → recipe_version (id)`

**UQ**  `(recipe_version_id, group_code)`

**CHECK**  `min_count<=max_count   •   btrim(group_code)<>''   •   min_count>=0   •   max_count>0   •   version>0`

<a id="tbl-station"></a>

#### station

Stasiun dapur atau bar. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `name` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, code)`

**CHECK**  `btrim(code)<>''   •   btrim(name)<>''   •   version>0`

<a id="tbl-kitchen_ticket"></a>

#### kitchen_ticket

Revisi per stasiun dan pesanan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `station_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Ya | — | FK |
| `revision` | bigint | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `station_id → station (id)   •   order_id → sales_order (id)`

**UQ**  `(station_id, order_id, revision)   •   (id, order_id)`

**IX**  `1 (station_id, state, created_at)   •   2 (order_id)`

**CHECK**  `revision>0   •   state IN ('queued', 'preparing', 'ready', 'served', 'cancelled')   •   version>0`

<a id="tbl-kitchen_ticket_line"></a>

#### kitchen_ticket_line

Baris produksi dan snapshot pilihan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `kitchen_ticket_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `recipe_version_id` | uuid | Tidak | — | FK |
| `line_no` | bigint | Ya | — |  |
| `options` | jsonb | Ya | — |  |
| `qty` | numeric(24,6) | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)   •   kitchen_ticket_id, order_id → kitchen_ticket (id, order_id)   •   sale_line_id, order_id → sale_line (id, order_id)   •   recipe_version_id → recipe_version (id)`

**UQ**  `(kitchen_ticket_id, line_no)`

**IX**  `1 (order_id)   •   2 (sale_line_id)   •   3 (recipe_version_id)`

**CHECK**  `line_no>0   •   qty>0   •   qty<>'NaN'::numeric   •   state IN ('queued', 'started', 'ready', 'served', 'waste', 'cancelled')   •   version>0`

<a id="tbl-ingredient_issue"></a>

#### ingredient_issue

Debit bahan saat mulai produksi. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `kitchen_ticket_line_id` | uuid | Ya | — | FK |
| `variant_id` | uuid | Ya | — | FK |
| `consumption_id` | uuid | Ya | — |  |
| `stock_move_id` | uuid | Ya | — | FK |
| `stock_balance_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `kitchen_ticket_line_id → kitchen_ticket_line (id)   •   variant_id → variant (id)   •   stock_move_id, stock_balance_id → stock_move (id, stock_balance_id)   •   stock_balance_id → stock_balance (id)`

**UQ**  `(consumption_id, variant_id, stock_balance_id)   •   (stock_move_id)`

**IX**  `1 (kitchen_ticket_line_id)   •   2 (variant_id)   •   3 (stock_balance_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric`

<a id="tbl-production_batch"></a>

#### production_batch

Batch produksi dengan catatan hasil. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `recipe_version_id` | uuid | Ya | — | FK |
| `planned` | numeric(24,6) | Ya | — |  |
| `actual` | numeric(24,6) | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   recipe_version_id → recipe_version (id)`

**UQ**  `(document_id)`

**IX**  `1 (recipe_version_id)`

**CHECK**  `planned>0   •   planned<>'NaN'::numeric   •   actual>=0   •   actual<>'NaN'::numeric   •   state IN ('draft', 'started', 'completed', 'void')   •   version>0`

<a id="tbl-material_issue"></a>

#### material_issue

Bahan dikeluarkan ke batch. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `production_batch_id` | uuid | Ya | — | FK |
| `stock_move_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `production_batch_id → production_batch (id)   •   stock_move_id → stock_move (id)`

**UQ**  `(stock_move_id)`

**IX**  `1 (production_batch_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric`

<a id="tbl-output_lot"></a>

#### output_lot

Hasil layak per lot. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `production_batch_id` | uuid | Ya | — | FK |
| `lot_id` | uuid | Ya | — | FK |
| `stock_move_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `production_batch_id → production_batch (id)   •   lot_id → lot (id)   •   stock_move_id → stock_move (id)`

**UQ**  `(stock_move_id)`

**IX**  `1 (production_batch_id)   •   2 (lot_id)`

**CHECK**  `qty>0   •   qty<>'NaN'::numeric`

<a id="tbl-waste_line"></a>

#### waste_line

Sisa produksi atau reklasifikasi bahan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `production_batch_id` | uuid | Tidak | — | FK |
| `ingredient_issue_id` | uuid | Tidak | — | FK |
| `variant_id` | uuid | Ya | — | FK |
| `qty` | numeric(24,6) | Ya | — |  |
| `reason` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `production_batch_id → production_batch (id)   •   ingredient_issue_id → ingredient_issue (id)   •   variant_id → variant (id)`

**IX**  `1 (production_batch_id)   •   2 (ingredient_issue_id)   •   3 (variant_id)`

**CHECK**  `num_nonnulls(production_batch_id,ingredient_issue_id)=1   •   qty>0   •   qty<>'NaN'::numeric   •   btrim(reason)<>''`

### M · Meja dan pemenuhan

<a id="tbl-dining_table"></a>

#### dining_table

Meja fisik. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `capacity` | bigint | Ya | — |  |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)`

**UQ**  `(outlet_id, code)`

**CHECK**  `btrim(code)<>''   •   capacity>0   •   version>0`

<a id="tbl-table_session"></a>

#### table_session

Pemakaian meja selama layanan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `dining_table_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Ya | — | FK |
| `opened_at` | timestamptz | Ya | — |  |
| `closed_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `dining_table_id → dining_table (id)   •   order_id → sales_order (id)`

**UX**  `1 (dining_table_id) WHERE closed_at IS NULL`

**IX**  `2 (dining_table_id)   •   3 (order_id)`

**CHECK**  `closed_at>=opened_at   •   version>0`

<a id="tbl-fulfillment"></a>

#### fulfillment

Status penyerahan terpisah dari pembayaran. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `order_id` | uuid | Ya | — | FK |
| `method` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `due_at` | timestamptz | Tidak | — |  |
| `delivered_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `order_id → sales_order (id)`

**IX**  `1 (order_id)`

**CHECK**  `btrim(method)<>''   •   state IN ('waiting', 'preparing', 'ready', 'assigned', 'delivered', 'cancelled')   •   version>0`

<a id="tbl-dispatch_attempt"></a>

#### dispatch_attempt

Percobaan penugasan kurir. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `fulfillment_id` | uuid | Ya | — | FK |
| `attempt_no` | bigint | Ya | — |  |
| `courier_ref` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `fulfillment_id → fulfillment (id)`

**UQ**  `(fulfillment_id, attempt_no)`

**CHECK**  `attempt_no>0   •   btrim(courier_ref)<>''   •   state IN ('offered', 'accepted', 'rejected', 'cancelled', 'completed')   •   version>0`

<a id="tbl-handover_evidence"></a>

#### handover_evidence

Bukti serah pesanan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `fulfillment_id` | uuid | Ya | — | FK |
| `dispatch_attempt_id` | uuid | Tidak | — | FK |
| `attachment_link_id` | uuid | Tidak | — | FK |
| `received_ref` | text | Ya | — |  |
| `handed_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `fulfillment_id → fulfillment (id)   •   dispatch_attempt_id → dispatch_attempt (id)   •   attachment_link_id → attachment_link (id)`

**UQ**  `(fulfillment_id)`

**IX**  `1 (dispatch_attempt_id)   •   2 (attachment_link_id)`

**CHECK**  `btrim(received_ref)<>''`

### N · Reservasi dan pekerjaan

<a id="tbl-resource"></a>

#### resource

Petugas atau fasilitas yang dapat dipesan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `code` | text | Ya | — |  |
| `kind` | text | Ya | — |  |
| `staff_id` | uuid | Tidak | — | FK |
| `archived_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)   •   staff_id → membership (id)`

**UQ**  `(outlet_id, code)   •   (id, outlet_id)`

**IX**  `1 (staff_id)`

**CHECK**  `btrim(code)<>''   •   kind IN ('staff', 'chair', 'room', 'equipment')   •   version>0`

<a id="tbl-booking"></a>

#### booking

Janji layanan dan batas penahanan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `service_id` | uuid | Ya | — | FK |
| `customer_id` | uuid | Tidak | — | FK |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Ya | — |  |
| `timezone` | text | Ya | — |  |
| `hold_until` | timestamptz | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)   •   service_id → variant (id)   •   customer_id → customer (id)`

**UQ**  `(id, outlet_id)`

**IX**  `1 (outlet_id, starts_at)   •   2 (service_id)   •   3 (customer_id)`

**CHECK**  `ends_at>starts_at   •   state<>'held' OR hold_until IS NOT NULL   •   btrim(timezone)<>''   •   state IN ('held', 'confirmed', 'working', 'completed', 'cancelled', 'expired', 'no_show')   •   version>0`

<a id="tbl-resource_slot"></a>

#### resource_slot

Satu interval per sumber termasuk jeda. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `booking_id` | uuid | Ya | — | FK |
| `resource_id` | uuid | Ya | — | FK |
| `starts_at` | timestamptz | Ya | — |  |
| `blocked_until` | timestamptz | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)   •   booking_id, outlet_id → booking (id, outlet_id)   •   resource_id, outlet_id → resource (id, outlet_id)`

**UQ**  `(booking_id, resource_id)`

**IX**  `1 (resource_id, starts_at)   •   2 (outlet_id)`

**CHECK**  `blocked_until>starts_at   •   state IN ('held', 'confirmed', 'in_service', 'released')   •   version>0`

**GiST**  `EXCLUDE USING gist (tenant_id WITH =, resource_id WITH =, tstzrange(starts_at, blocked_until, '[)') WITH &&) WHERE (state IN ('held','confirmed','in_service'))`

<a id="tbl-waitlist_entry"></a>

#### waitlist_entry

Antrean pelanggan atau nomor tamu. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `outlet_id` | uuid | Ya | — | FK |
| `customer_id` | uuid | Tidak | — | FK |
| `ticket_no` | text | Ya | — |  |
| `business_date` | date | Ya | — |  |
| `booking_id` | uuid | Tidak | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `outlet_id → outlet (id)   •   customer_id → customer (id)   •   booking_id → booking (id)`

**UQ**  `(outlet_id, business_date, ticket_no)`

**IX**  `1 (customer_id)   •   2 (booking_id)`

**CHECK**  `btrim(ticket_no)<>''   •   state IN ('waiting', 'called', 'served', 'left')   •   version>0`

<a id="tbl-work_order"></a>

#### work_order

Pekerjaan jasa dan saldo saat serah. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `order_id` | uuid | Ya | — | FK |
| `booking_id` | uuid | Tidak | — | FK |
| `claim_digest` | text | Tidak | — |  |
| `due_at` | timestamptz | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `document_id → document (id)   •   order_id → sales_order (id)   •   booking_id → booking (id)`

**UQ**  `(document_id)`

**IX**  `1 (state, due_at)   •   2 (order_id)   •   3 (booking_id)`

**CHECK**  `btrim(claim_digest)<>''   •   state IN ('received', 'assigned', 'working', 'qc', 'ready', 'delivered', 'cancelled')   •   version>0`

<a id="tbl-work_event"></a>

#### work_event

Perubahan proses, petugas dan revisi harga. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `work_order_id` | uuid | Ya | — | FK |
| `seq` | bigint | Ya | — |  |
| `staff_id` | uuid | Ya | — | FK |
| `event_type` | text | Ya | — |  |
| `data` | jsonb | Ya | — |  |
| `approval_id` | uuid | Tidak | — | FK |
| `occurred_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `work_order_id → work_order (id)   •   staff_id → membership (id)   •   approval_id → approval (id)`

**UQ**  `(work_order_id, seq)`

**IX**  `1 (staff_id)   •   2 (approval_id)`

**CHECK**  `seq>0   •   btrim(event_type)<>''`

<a id="tbl-inspection"></a>

#### inspection

Hasil pemeriksaan kualitas. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `work_order_id` | uuid | Ya | — | FK |
| `round_no` | bigint | Ya | — |  |
| `checked_by_id` | uuid | Ya | — | FK |
| `passed` | boolean | Ya | — |  |
| `notes` | text | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `work_order_id → work_order (id)   •   checked_by_id → membership (id)`

**UQ**  `(work_order_id, round_no)`

**IX**  `1 (checked_by_id)`

**CHECK**  `round_no>0   •   btrim(notes)<>''`

<a id="tbl-claim_redemption"></a>

#### claim_redemption

Pengambilan yang telah diverifikasi. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `work_order_id` | uuid | Ya | — | FK |
| `handled_by_id` | uuid | Ya | — | FK |
| `attachment_link_id` | uuid | Tidak | — | FK |
| `claimed_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `work_order_id → work_order (id)   •   handled_by_id → membership (id)   •   attachment_link_id → attachment_link (id)`

**UQ**  `(work_order_id)`

**IX**  `1 (handled_by_id)   •   2 (attachment_link_id)`

### O · Uang muka, paket dan komisi

<a id="tbl-deposit_ledger"></a>

#### deposit_ledger

Dana diterima atau koreksi DP. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `document_id` | uuid | Ya | — | FK |
| `payment_id` | uuid | Tidak | — | FK |
| `refund_id` | uuid | Tidak | — | FK |
| `customer_id` | uuid | Tidak | — | FK |
| `work_order_id` | uuid | Tidak | — | FK |
| `delta` | bigint | Ya | — |  |
| `source_id` | uuid | Tidak | — | FK |
| `operation_id` | uuid | Ya | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `document_id → document (id)   •   payment_id → payment (id)   •   refund_id → refund (id)   •   customer_id → customer (id)   •   work_order_id → work_order (id)   •   source_id → deposit_ledger (id)   •   operation_id → operation (id)`

**UQ**  `(operation_id)`

**UX**  `1 (payment_id) WHERE payment_id IS NOT NULL AND delta>0`

**IX**  `2 (document_id)   •   3 (payment_id)   •   4 (refund_id)   •   5 (customer_id)   •   6 (work_order_id)   •   7 (source_id)`

**CHECK**  `(delta>0 AND payment_id IS NOT NULL AND refund_id IS NULL AND source_id IS NULL) OR (delta<0 AND source_id IS NOT NULL)   •   num_nonnulls(payment_id,refund_id,source_id)>=1`

<a id="tbl-deposit_balance"></a>

#### deposit_balance

Saldo DP yang masih dapat dialokasikan atau dikoreksi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `deposit_ledger_id` | uuid | Ya | — | FK |
| `original` | bigint | Ya | — |  |
| `remaining` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `deposit_ledger_id → deposit_ledger (id)`

**UQ**  `(deposit_ledger_id)`

**CHECK**  `remaining<=original   •   original>0   •   remaining>=0   •   version>0`

<a id="tbl-deposit_allocation"></a>

#### deposit_allocation

Pemakaian DP terhadap tagihan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `deposit_ledger_id` | uuid | Ya | — | FK |
| `work_order_id` | uuid | Tidak | — | FK |
| `bill_part_id` | uuid | Ya | — | FK |
| `amount` | bigint | Ya | — |  |
| `operation_id` | uuid | Ya | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `deposit_ledger_id → deposit_ledger (id)   •   work_order_id → work_order (id)   •   bill_part_id → bill_part (id)   •   operation_id → operation (id)`

**UQ**  `(operation_id, deposit_ledger_id, bill_part_id)`

**IX**  `1 (deposit_ledger_id)   •   2 (work_order_id)   •   3 (bill_part_id)`

**CHECK**  `amount>0`

<a id="tbl-package_entitlement"></a>

#### package_entitlement

Hak sesi pelanggan. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `customer_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `total_units` | bigint | Ya | — |  |
| `used_units` | bigint | Ya | — |  |
| `expires_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `customer_id → customer (id)   •   sale_line_id → sale_line (id)`

**UQ**  `(sale_line_id)`

**IX**  `1 (customer_id)`

**CHECK**  `used_units<=total_units   •   total_units>0   •   used_units>=0   •   version>0`

<a id="tbl-package_usage"></a>

#### package_usage

Pemakaian hak sesi per pekerjaan. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `package_entitlement_id` | uuid | Ya | — | FK |
| `work_order_id` | uuid | Ya | — | FK |
| `units` | bigint | Ya | — |  |
| `operation_id` | uuid | Ya | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `package_entitlement_id → package_entitlement (id)   •   work_order_id → work_order (id)   •   operation_id → operation (id)`

**UQ**  `(package_entitlement_id, work_order_id)   •   (operation_id)`

**IX**  `1 (work_order_id)`

**CHECK**  `units>0`

<a id="tbl-commission_rule"></a>

#### commission_rule

Aturan komisi dan masa berlaku. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `code` | text | Ya | — |  |
| `revision` | bigint | Ya | — |  |
| `rate` | numeric(24,6) | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Tidak | — |  |
| `basis` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(code, revision)`

**CHECK**  `ends_at>starts_at   •   rate<=1   •   btrim(code)<>''   •   revision>0   •   rate>=0   •   rate<>'NaN'::numeric   •   btrim(basis)<>''   •   version>0`

**GiST**  `EXCLUDE USING gist (tenant_id WITH =, code WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&)`

<a id="tbl-contribution"></a>

#### contribution

Bobot kerja tiap staf per baris. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `work_order_id` | uuid | Ya | — | FK |
| `sale_line_id` | uuid | Ya | — | FK |
| `staff_id` | uuid | Ya | — | FK |
| `weight` | numeric(24,6) | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `work_order_id → work_order (id)   •   sale_line_id → sale_line (id)   •   staff_id → membership (id)`

**UQ**  `(sale_line_id, staff_id)`

**IX**  `1 (work_order_id)   •   2 (staff_id)`

**CHECK**  `weight<=1   •   weight>0   •   weight<>'NaN'::numeric   •   version>0`

<a id="tbl-commission_run"></a>

#### commission_run

Periode persetujuan komisi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `period_start` | date | Ya | — |  |
| `period_end` | date | Ya | — |  |
| `approval_id` | uuid | Tidak | — | FK |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `approval_id → approval (id)`

**IX**  `1 (approval_id)`

**CHECK**  `period_end>=period_start   •   state IN ('draft', 'approved', 'paid')   •   version>0`

<a id="tbl-commission_entry"></a>

#### commission_entry

Hak komisi dan koreksi periode berikut. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `commission_run_id` | uuid | Ya | — | FK |
| `work_order_id` | uuid | Ya | — | FK |
| `contribution_id` | uuid | Ya | — | FK |
| `commission_rule_id` | uuid | Ya | — | FK |
| `kind` | text | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `reversal_id` | uuid | Tidak | — | FK |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `commission_run_id → commission_run (id)   •   work_order_id → work_order (id)   •   contribution_id → contribution (id)   •   commission_rule_id → commission_rule (id)   •   reversal_id → commission_entry (id)`

**UQ**  `(contribution_id, commission_rule_id, kind, commission_run_id)`

**UX**  `1 (contribution_id, commission_rule_id, kind) WHERE reversal_id IS NULL`

**IX**  `2 (commission_run_id)   •   3 (work_order_id)   •   4 (commission_rule_id)   •   5 (reversal_id)`

**CHECK**  `btrim(kind)<>''`

### P · Langganan dan dukungan

<a id="tbl-subscription"></a>

#### subscription

Paket aktif dan transisi terjadwal. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `plan_code` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `ends_at` | timestamptz | Tidak | — |  |
| `next_plan` | text | Tidak | — |  |
| `change_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UX**  `1 (tenant_id) WHERE state<>'archived'`

**CHECK**  `ends_at>starts_at   •   btrim(plan_code)<>''   •   state IN ('trial', 'active', 'grace', 'readonly', 'archived')   •   btrim(next_plan)<>''   •   version>0`

<a id="tbl-platform_invoice"></a>

#### platform_invoice

Tagihan SaaS terpisah dari uang toko. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `subscription_id` | uuid | Ya | — | FK |
| `invoice_no` | text | Ya | — |  |
| `amount` | bigint | Ya | — |  |
| `due_at` | timestamptz | Ya | — |  |
| `paid_at` | timestamptz | Tidak | — |  |
| `provider_ref` | text | Tidak | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `subscription_id → subscription (id)`

**UQ**  `(invoice_no)`

**UX**  `1 (provider_ref) WHERE provider_ref IS NOT NULL`

**IX**  `2 (subscription_id)`

**CHECK**  `btrim(invoice_no)<>''   •   amount>=0   •   btrim(provider_ref)<>''   •   state IN ('open', 'paid', 'void', 'overdue')   •   version>0`

<a id="tbl-entitlement"></a>

#### entitlement

Hak fitur dan batas per paket. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `subscription_id` | uuid | Ya | — | FK |
| `feature_code` | text | Ya | — |  |
| `quota` | bigint | Tidak | — |  |
| `enabled` | boolean | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `subscription_id → subscription (id)`

**UQ**  `(subscription_id, feature_code)`

**CHECK**  `btrim(feature_code)<>''   •   quota>=0   •   version>0`

<a id="tbl-quota_usage"></a>

#### quota_usage

Pemakaian sumber daya pada periode. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `entitlement_id` | uuid | Ya | — | FK |
| `period_key` | text | Ya | — |  |
| `used` | bigint | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `entitlement_id → entitlement (id)`

**UQ**  `(entitlement_id, period_key)`

**CHECK**  `btrim(period_key)<>''   •   used>=0   •   version>0`

<a id="tbl-support_ticket"></a>

#### support_ticket

Permintaan bantuan merchant. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `ticket_no` | text | Ya | — |  |
| `opened_by_id` | uuid | Ya | — | FK |
| `reason` | text | Ya | — |  |
| `state` | text | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `opened_by_id → membership (id)`

**UQ**  `(ticket_no)`

**IX**  `1 (opened_by_id)`

**CHECK**  `btrim(ticket_no)<>''   •   btrim(reason)<>''   •   state IN ('open', 'working', 'closed')   •   version>0`

<a id="tbl-access_grant"></a>

#### access_grant

Izin berbatas waktu bagi operator. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `support_ticket_id` | uuid | Ya | — | FK |
| `operator_ref` | text | Ya | — |  |
| `approved_by_id` | uuid | Ya | — | FK |
| `scope` | jsonb | Ya | — |  |
| `starts_at` | timestamptz | Ya | — |  |
| `expires_at` | timestamptz | Ya | — |  |
| `revoked_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `support_ticket_id → support_ticket (id)   •   approved_by_id → membership (id)`

**IX**  `1 (support_ticket_id)   •   2 (approved_by_id)`

**CHECK**  `expires_at>starts_at   •   btrim(operator_ref)<>''   •   version>0`

<a id="tbl-access_audit"></a>

#### access_audit

Akses operator pada data merchant. Hanya tambah.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `access_grant_id` | uuid | Ya | — | FK |
| `action` | text | Ya | — |  |
| `target_ref` | text | Ya | — |  |
| `occurred_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |

**FK**  `access_grant_id → access_grant (id)`

**IX**  `1 (access_grant_id)`

**CHECK**  `btrim(action)<>''   •   btrim(target_ref)<>''`

<a id="tbl-report_job"></a>

#### report_job

Permintaan ekspor dengan cakupan izin. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `requested_by_id` | uuid | Ya | — | FK |
| `outlet_id` | uuid | Tidak | — | FK |
| `report_key` | text | Ya | — |  |
| `filters` | jsonb | Ya | — |  |
| `as_of` | timestamptz | Ya | — |  |
| `watermark` | jsonb | Ya | — |  |
| `state` | text | Ya | — |  |
| `file_key` | text | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `requested_by_id → membership (id)   •   outlet_id → outlet (id)`

**IX**  `1 (requested_by_id)   •   2 (outlet_id)`

**CHECK**  `btrim(report_key)<>''   •   state IN ('queued', 'running', 'ready', 'failed', 'expired')   •   btrim(file_key)<>''   •   version>0`

<a id="tbl-projection_cursor"></a>

#### projection_cursor

Batas baca proyeksi per partisi. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `projection` | text | Ya | — |  |
| `partition_key` | text | Ya | — |  |
| `watermark` | bigint | Ya | — |  |
| `processed_at` | timestamptz | Ya | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**UQ**  `(projection, partition_key)`

**CHECK**  `btrim(projection)<>''   •   btrim(partition_key)<>''   •   watermark>=0   •   version>0`

<a id="tbl-file_grant"></a>

#### file_grant

Hak unduh sementara per staf. Perubahan memakai versi.

| Kolom | Tipe | Wajib | Default | Kunci |
| --- | --- | --- | --- | --- |
| `tenant_id` | uuid | Ya | — | PK |
| `id` | uuid | Ya | gen_random_uuid() | PK |
| `report_job_id` | uuid | Ya | — | FK |
| `membership_id` | uuid | Ya | — | FK |
| `expires_at` | timestamptz | Ya | — |  |
| `revoked_at` | timestamptz | Tidak | — |  |
| `created_at` | timestamptz | Ya | clock_timestamp() |  |
| `version` | bigint | Ya | 1 |  |

**FK**  `report_job_id → report_job (id)   •   membership_id → membership (id)`

**IX**  `1 (report_job_id)   •   2 (membership_id)`

**CHECK**  `version>0`
