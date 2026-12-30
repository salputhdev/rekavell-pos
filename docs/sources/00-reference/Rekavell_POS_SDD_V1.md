# Rekavell POS · Desain teknis V1

**System Design Document · Revisi 1.0 · 28 Desember 2026**

Rancangan untuk implementasi dan pengujian. Acuan produk berupa PRD Rekavell POS revisi 1.0.

## Daftar isi

- [V01 · Batas implementasi V1](#v01)
- [V02 · Batas modul dan jalur pengembangan](#v02)
- [V03 · Kontrak ORG dan IAM](#v03)
- [V04 · Kontrak OUT dan DEV](#v04)
- [V05 · Kontrak CAT dan PRC](#v05)
- [V06 · Kontrak SUP dan RCV](#v06)
- [V07 · Kontrak LOT dan STK](#v07)
- [V08 · Kontrak TRF dan SHF](#v08)
- [V09 · Kontrak SAL dan DSC](#v09)
- [V10 · Kontrak TAX dan CSH](#v10)
- [V11 · Kontrak QRP dan PAY](#v11)
- [V12 · Kontrak RET dan MOV](#v12)
- [V13 · Kontrak CLS dan REC](#v13)
- [V14 · Kontrak OFF dan CRM](#v14)
- [V15 · Kontrak REP dan AUD](#v15)
- [V16 · Kontrak BIL dan OPS](#v16)
- [V17 · Kontrak RTL dan MNU](#v17)
- [V18 · Kontrak KIT dan TBL](#v18)
- [V19 · Kontrak FUL dan PRD](#v19)
- [V20 · Kontrak BKG dan JOB](#v20)
- [V21 · Kontrak DEP dan COM](#v21)
- [V22 · Checkout atomik dan stok terakhir](#v22)
- [V23 · Harga, diskon, pajak dan pembulatan](#v23)
- [V24 · Biaya, kartu stok dan jatah offline](#v24)
- [V25 · Contoh kontrak pembayaran tunai](#v25)
- [V26 · QRIS dan callback yang tidak berurutan](#v26)
- [V27 · Refund, kas dan pencairan bank](#v27)
- [V28 · Penyimpanan PWA dan transaksi Dexie](#v28)
- [V29 · Protokol sinkronisasi dan ACK](#v29)
- [V30 · Penguncian shift dan pemulihan kehilangan](#v30)
- [V31 · Restoran, resep dan tiket produksi](#v31)
- [V32 · Kalender, jasa dan pengakuan uang muka](#v32)
- [V33 · SaaS, paket dan pengawasan operator](#v33)
- [V34 · Kasir web dan periferal](#v34)
- [V35 · Model relasional dan kunci kritis](#v35)
- [V36 · Data persediaan, dapur dan jasa](#v36)
- [V37 · Mesin status dan kepemilikan keputusan](#v37)
- [V38 · Regresi UAT · 01–15](#v38)
- [V39 · Regresi UAT · 16–30](#v39)
- [V40 · Regresi UAT · 31–45](#v40)
- [V41 · Regresi UAT · 46–58](#v41)
- [V42 · Tahapan implementasi dan gerbang rilis](#v42)
- [V43 · Keputusan sebelum pengkodean dan pilot](#v43)

<a id="v01"></a>

## V01 · Batas implementasi V1

Rancangan ini menerjemahkan PRD V1 revisi 1.0 ke kontrak yang dapat diimplementasikan. Aturan lintas aplikasi mengikuti SDD Master M01–M19. Kode Vxx menunjukkan bagian dokumen ini.

| Keputusan | Ruang lingkup |
| --- | --- |
| Identitas | REK-POS-SDD-V1 · Revisi 1.0 · 28 Desember 2026. Status usulan teknis. Implementasi, pengujian dan perangkat produksi belum disertifikasi. |
| Target V1 | 40 profil dari Retail, Food & Beverage dan Services. Satu usaha dapat memakai beberapa modul. Uji minimum dua tenant, dua outlet pada tenant A serta dua register bersamaan di outlet utama. |
| Batas produk | Stok, harga, pembelian, kas, pembayaran, retur, pelanggan, operasional tiga sektor dan langganan SaaS. Kredit grosir, akuntansi penuh, API mitra dan transaksi antarentitas masuk V2. |
| Prioritas | P0 wajib sebelum pilot terkait. P1 dapat menyusul pilot awal. Fitur P1 yang diperlukan profil menjadi syarat aktivasi profil itu. Rilis V1 lengkap harus mencakup semua AC dan UAT relevan. |
| Lingkungan | Web responsif Next.js, NestJS sebagai API domain, PostgreSQL dan Drizzle, worker BullMQ, IndexedDB dan Dexie. Target offline terbatas pada penjualan tunai yang sudah memperoleh jatah. |
| Perubahan | Usulan tabel, nama use case, endpoint baru dan kode konflik di dokumen ini memerlukan review engineering sebelum pembekuan migrasi dan OpenAPI. |

### Petunjuk implementasi

V03–V21 berisi 38 kontrak. Setiap kartu menunjuk satu operasi utama dan struktur data terkait. Daftar input menunjukkan parameter domain penting. Session, identitas tenant, lokasi aktif, request ID dan operasi mengikuti M05–M08. Variasi API dan keadaan alternatif ada di bagian lanjutan.

> **Ketertelusuran.** FR-TRF, UI-TRF dan AC-TRF memakai akhiran yang sama. UAT terkait di kartu menguji lintas modul. Setiap fitur tetap memiliki uji AC sendiri walau hanya sebagian perilakunya muncul di UAT awal.

<a id="v02"></a>

## V02 · Batas modul dan jalur pengembangan

Domain yang melakukan perubahan memiliki akses tulis ke datanya sendiri. Use case lintas modul menggunakan port melalui transaksi bersama. Setiap domain menerbitkan event hanya setelah perubahan sah.

| Area | Kode PRD | Tanggung jawab utama |
| --- | --- | --- |
| Platform | ORG, IAM, OUT, DEV, BIL, OPS | Sesi, lokasi, binding perangkat, langganan dan bantuan. Bedakan otoritas platform dan merchant. |
| Katalog dan harga | CAT, PRC, DSC, TAX, RTL | Versi produk dan harga, konversi, promosi, pajak, label, serial dan garansi. |
| Persediaan | SUP, RCV, LOT, STK, TRF | Dokumen pasokan, lot, mutasi, biaya dan transfer. Tidak ada modul lain yang menulis saldo langsung. |
| Penjualan | SAL, CSH, QRP, PAY, RET | Order, tagihan, penerimaan, alokasi, retur dan kendali finalisasi. |
| Kas dan perangkat | SHF, MOV, CLS, OFF | Laci, shift, jatah, pengiriman, penutupan dan rekonsiliasi perangkat. |
| Pemantauan | CRM, REP, AUD, REC | Hak anggota, proyeksi, audit, persetujuan dan rekonsiliasi dana. |
| F&B | MNU, KIT, TBL, FUL, PRD | Menu, produksi, tiket, pemenuhan, meja dan pembagian tagihan. |
| Jasa | BKG, JOB, DEP, COM | Kalender, pekerjaan, DP, hak paket dan komisi. |

### Prinsip desain jalur baca dan tulis

**Alur**  Perintah UI → Policy → Transaksi → Outbox → Proyeksi

Baca laporan dari proyeksi dengan watermark yang jelas. Saat menerima uang, mengonsumsi poin atau mengeluarkan stok, baca dan periksa kembali sumber otoritatif dalam transaksi. Pastikan informasi transaksi tidak menunggu proyeksi agar kasir bisa mencetak segera.

> **Prioritas pertama.** Jalankan rangkaian ORG, IAM, OUT, DEV, CAT, PRC, RCV, SHF, SAL, CSH dan CLS dengan alat uji. Tambahkan batas jatah dan gangguan sebelum menguji pembayaran digital.

<a id="v03"></a>

## V03 · Kontrak ORG dan IAM

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-ORG   /   Pendaftaran usaha   ·   P0

```text
POST /tenants   [Pemilik]
CreateTenant(name, profiles[], timezone, locale)
```

**Data.** tenant, membership, outlet, onboarding_step. **Event.** tenant.created.

**Proses.** Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan. **Jika gagal.** EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan.

> **AC-ORG**   Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.  **UAT**  01.

### FR-IAM   /   Akses dan identitas   ·   P0

```text
POST /memberships/{id}/roles   [Pemilik]
ChangeRoles(roles[], outlets[], expected_version)
```

**Data.** membership, role_assignment, session_revocation. **Event.** membership.changed.

**Proses.** Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor. **Jika gagal.** LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat.

> **AC-IAM**   Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.  **UAT**  01, 02, 56.

<a id="v04"></a>

## V04 · Kontrak OUT dan DEV

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-OUT   /   Outlet dan lokasi stok   ·   P0

```text
POST /outlets/{id}/archive   [Pemilik]
ArchiveOutlet(expected_version, reason)
```

**Data.** outlet, stock_location, outlet_policy. **Event.** outlet.archived.

**Proses.** Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama. **Jika gagal.** OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404.

> **AC-OUT**   Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.  **UAT**  01, 36, 48.

### FR-DEV   /   Registrasi terminal   ·   P0

```text
POST /registers/{id}/pair   [Kepala toko]
PairRegister(token, drawer_id, device_key_id)
```

**Data.** register, device_binding, drawer, device_epoch. **Event.** register.paired.

**Proses.** Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline. **Jika gagal.** DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko.

> **AC-DEV**   Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.  **UAT**  09, 44, 51, 52.

<a id="v05"></a>

## V05 · Kontrak CAT dan PRC

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-CAT   /   Katalog dan impor   ·   P0

```text
POST /imports/{id}/publish   [Admin katalog]
PublishCatalog(preview_version, file_id, mode)
```

**Data.** import_row, product, variant, barcode, catalog_version. **Event.** catalog.published.

**Proses.** Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah. **Jika gagal.** IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang.

> **AC-CAT**   Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.  **UAT**  03, 04, 10.

### FR-PRC   /   Satuan dan harga bertingkat   ·   P0

```text
POST /prices/versions   [Admin katalog]
PublishPrice(variant, unit, tier, window, amount)
```

**Data.** unit_conversion, price_rule, price_version. **Event.** price.published.

**Proses.** Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual. **Jika gagal.** PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online.

> **AC-PRC**   Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.  **UAT**  10, 12, 18, 57.

<a id="v06"></a>

## V06 · Kontrak SUP dan RCV

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-SUP   /   Pemasok dan pesanan beli   ·   P0

```text
POST /purchase-orders/{id}/submit   [Pembelian]
SubmitPO(supplier_id, lines[], expected_version)
```

**Data.** supplier, purchase_order, po_line, approval. **Event.** po.submitted.

**Proses.** Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup. **Jika gagal.** PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan.

> **AC-SUP**   Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.  **UAT**  05.

### FR-RCV   /   Penerimaan dan klaim   ·   P0

```text
POST /purchase-orders/{id}/receipts   [Petugas stok]
ReceivePO(delivery_ref, good[], damaged[], costs)
```

**Data.** goods_receipt, receipt_line, supplier_claim, stock_move. **Event.** goods.received.

**Proses.** Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba. **Jika gagal.** OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit.

> **AC-RCV**   Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.  **UAT**  06, 07, 08.

<a id="v07"></a>

## V07 · Kontrak LOT dan STK

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-LOT   /   Lot, masa simpan dan nomor seri   ·   P1

```text
POST /lots/{id}/hold   [Petugas stok]
HoldLot(reason, expected_version, scope)
```

**Data.** lot, serial_unit, stock_hold, sale_line_lot. **Event.** lot.held.

**Proses.** Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline. **Jika gagal.** LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka.

> **AC-LOT**   Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.  **UAT**  07, 10.

### FR-STK   /   Kartu stok dan opname   ·   P0

```text
POST /counts/{id}/approve   [Petugas stok]
ApproveCount(cutoff_seq, counted[], approval_id)
```

**Data.** stock_count, count_line, stock_balance, stock_move. **Event.** count.posted.

**Proses.** Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali. **Jika gagal.** COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat.

> **AC-STK**   Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.  **UAT**  34, 40.

<a id="v08"></a>

## V08 · Kontrak TRF dan SHF

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-TRF   /   Transfer antarlokasi   ·   P0

```text
POST /transfers/{id}/receive   [Petugas stok]
ReceiveTransfer(lines[], receipt_ref, expected_version)
```

**Data.** transfer_line, transfer_receipt, stock_move, transit_balance. **Event.** transfer.received.

**Proses.** Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka. **Jika gagal.** TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama.

> **AC-TRF**   Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.  **UAT**  48.

### FR-SHF   /   Buka shift dan laci   ·   P0

```text
POST /shifts   [Kasir]
OpenShift(register_id, opening_cash, business_date)
```

**Data.** shift, drawer, opening_count, cash_move. **Event.** shift.opened.

**Proses.** Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan. **Jika gagal.** SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil.

> **AC-SHF**   Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.  **UAT**  09, 35.

<a id="v09"></a>

## V09 · Kontrak SAL dan DSC

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-SAL   /   Keranjang dan pemindaian   ·   P0

```text
POST /orders   [Kasir]
CreateOrder(client_id, shift_id, lines[], price_version)
```

**Data.** sales_order, sale_line, order_snapshot. **Event.** order.created.

**Proses.** Validasi unit, katalog dan scope. Simpan salinan harga serta faktor. Tahan ritel tanpa reservasi. Resume lewat versi terbaru dan beri selisih. Bekukan isi saat ada upaya aktif. **Jika gagal.** ORDER_LOCKED ketika pembayaran berlangsung. STOCK_CONFLICT bila jumlah bebas berubah sebelum finalisasi.

> **AC-SAL**   Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.  **UAT**  10, 12, 49.

### FR-DSC   /   Diskon, voucher dan paket   ·   P0

```text
POST /orders/{id}/discounts   [Kepala toko]
ApplyDiscount(promo_id, approval_id, expected_version)
```

**Data.** discount_allocation, redemption, approval. **Event.** discount.applied.

**Proses.** Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval. **Jika gagal.** APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline.

> **AC-DSC**   Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.  **UAT**  11, 17.

<a id="v10"></a>

## V10 · Kontrak TAX dan CSH

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-TAX   /   Pajak, biaya layanan dan struk   ·   P0

```text
POST /tax-profiles/{id}/publish   [Keuangan]
PublishTax(basis, rates[], rounding, valid_from)
```

**Data.** tax_rule, service_charge_rule, receipt_template. **Event.** tax.published.

**Proses.** Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber. **Jika gagal.** TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis.

> **AC-TAX**   Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.  **UAT**  17, 18.

### FR-CSH   /   Pembayaran tunai dan bukti jual   ·   P0

```text
POST /orders/{id}/pay   [Kasir]
PayCash(amount, tendered, expected_version, operation_id)
```

**Data.** payment, payment_allocation, cash_move, receipt, stock_move. **Event.** cash.accepted.

**Proses.** Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit. **Jika gagal.** TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru.

> **AC-CSH**   Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.  **UAT**  13, 14, 15, 16.

<a id="v11"></a>

## V11 · Kontrak QRP dan PAY

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-QRP   /   Pembayaran QRIS dinamis   ·   P0

```text
POST /orders/{id}/pay   [Kasir]
StartQris(amount, part_id, expected_version, operation_id)
```

**Data.** payment_attempt, stock_reservation, provider_inbox. **Event.** payment.updated.

**Proses.** Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans. **Jika gagal.** PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau.

> **AC-QRP**   Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.  **UAT**  19, 20, 21, 22, 23, 24, 25, 26.

### FR-PAY   /   Pembayaran campuran dan EDC   ·   P1

```text
POST /orders/{id}/pay   [Kasir]
AllocateTender(channel, part_id, amount, terminal_ref)
```

**Data.** bill_part, payment, payment_allocation, tender_evidence. **Event.** tender.allocated.

**Proses.** Hitung saldo per bagian di bawah lock. Kunci referensi EDC per merchant dan terminal sesuai bukti. Pertahankan pembayaran sah jika kanal kedua gagal. Rekap semua bagian pada order. **Jika gagal.** PART_ALREADY_PAID atau EDC_REF_USED. Periksa penyesuaian kredit bila nilai melebihi saldo.

> **AC-PAY**   Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.  **UAT**  14, 23, 26.

<a id="v12"></a>

## V12 · Kontrak RET dan MOV

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-RET   /   Retur, penukaran dan refund   ·   P0

```text
POST /returns   [Kepala toko]
RequestReturn(sale_line_id, qty, disposition, approval_id)
```

**Data.** return_line, refund, refund_allocation, stock_move. **Event.** return.accepted.

**Proses.** Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar. **Jika gagal.** RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang.

> **AC-RET**   Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.  **UAT**  29, 30, 31, 32, 33.

### FR-MOV   /   Kas masuk dan keluar   ·   P0

```text
POST /shifts/{id}/movements   [Kasir]
MoveCash(direction, category, amount, proof_id, approval_id)
```

**Data.** cash_move, approval_use, attachment_link. **Event.** cash.moved.

**Proses.** Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli. **Jika gagal.** DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih.

> **AC-MOV**   Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.  **UAT**  35.

<a id="v13"></a>

## V13 · Kontrak CLS dan REC

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-CLS   /   Tutup shift dan tanggal usaha   ·   P0

```text
POST /shifts/{id}/close   [Kepala toko]
CloseShift(counts[], reason, last_seq, expected_version)
```

**Data.** closing_count, shift_close, day_close, discrepancy. **Event.** shift.closed.

**Proses.** Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register. **Jika gagal.** SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal.

> **AC-CLS**   Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.  **UAT**  35, 36, 42, 53.

### FR-REC   /   Rekonsiliasi pencairan   ·   P0

```text
POST /settlements/{id}/match   [Keuangan]
MatchPayout(batch_ref, payment_refs[], bank_line_id)
```

**Data.** payout_batch, payout_line, bank_match, fee_component. **Event.** payout.matched.

**Proses.** Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut. **Jika gagal.** PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan.

> **AC-REC**   Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.  **UAT**  27, 28, 36.

<a id="v14"></a>

## V14 · Kontrak OFF dan CRM

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-OFF   /   Penjualan offline terbatas   ·   P0

```text
POST /sync/batches   [Kasir]
SyncBatch(device_id, grant_id, epoch, operations[])
```

**Data.** offline_grant, grant_line, sync_operation, device_cursor. **Event.** sync.applied.

**Proses.** Proses urut, satu transaksi per operasi. Cek identitas, versi, kuota dan saldo jatah. ACK untuk urutan berkesinambungan saja. Kirim hasil dan referensi bukti per ID. **Jika gagal.** SEQ_GAP menghentikan operasi berikut. OP_CONFLICT mengarantina identitas ganda dengan isi berbeda.

> **AC-OFF**   Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.  **UAT**  37, 38, 39, 40, 41, 42, 50, 51, 57.

### FR-CRM   /   Pelanggan dan program loyalitas   ·   P1

```text
POST /members/{id}/redemptions   [Kasir]
RedeemPoints(order_id, points, expected_version)
```

**Data.** customer, consent, points_ledger, points_balance. **Event.** points.redeemed.

**Proses.** Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil. **Jika gagal.** POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre.

> **AC-CRM**   Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.  **UAT**  01, 31.

<a id="v15"></a>

## V15 · Kontrak REP dan AUD

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-REP   /   Dasbor dan laporan operasional   ·   P0

```text
POST /reports/exports   [Pemilik]
BuildExport(report_key, filters, business_date, as_of)
```

**Data.** report_job, projection_cursor, file_grant. **Event.** export.ready.

**Proses.** Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data. **Jika gagal.** EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah.

> **AC-REP**   Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.  **UAT**  01, 18, 36, 56.

### FR-AUD   /   Audit dan pemberitahuan   ·   P0

```text
GET /audit-events   [Pemilik]
ReadAudit(outlet_id, aggregate_id, cursor)
```

**Data.** audit_event, notification_job, delivery_attempt. **Event.** audit.recorded.

**Proses.** Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif. **Jika gagal.** NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal.

> **AC-AUD**   Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.  **UAT**  02, 11, 56.

<a id="v16"></a>

## V16 · Kontrak BIL dan OPS

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-BIL   /   Langganan platform   ·   P0

```text
POST /subscriptions/{id}/change   [Pemilik]
ChangePlan(target_plan, effective_date, invoice_ref)
```

**Data.** subscription, platform_invoice, entitlement, quota_usage. **Event.** entitlement.changed.

**Proses.** Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko. **Jika gagal.** PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah.

> **AC-BIL**   Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.  **UAT**  52, 53.

### FR-OPS   /   Pengelolaan SaaS dan bantuan   ·   P0

```text
POST /support-grants   [Admin platform]
GrantSupport(ticket_id, scope, expires_at, approver)
```

**Data.** support_ticket, access_grant, access_audit. **Event.** support.granted.

**Proses.** Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan. **Jika gagal.** GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening.

> **AC-OPS**   Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.  **UAT**  01, 02, 56.

<a id="v17"></a>

## V17 · Kontrak RTL dan MNU

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-RTL   /   Label, garansi dan pesanan khusus   ·   P1

```text
POST /preorders/{id}/handover   [Staf ritel]
FulfillPreorder(serial_ids[], deposit_id, proof_id)
```

**Data.** preorder, serial_assignment, warranty, trade_in_receipt. **Event.** preorder.handed_over.

**Proses.** Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian. **Jika gagal.** SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP.

> **AC-RTL**   Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.  **UAT**  16, 18, 47.

### FR-MNU   /   Menu, resep dan pilihan   ·   P0

```text
POST /recipes/{id}/publish   [Manajer F&B]
PublishRecipe(yield_qty, components[], modifiers[])
```

**Data.** recipe_version, ingredient_line, modifier_rule. **Event.** recipe.published.

**Proses.** Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim. **Jika gagal.** RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap.

> **AC-MNU**   Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.  **UAT**  45.

<a id="v18"></a>

## V18 · Kontrak KIT dan TBL

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-KIT   /   Tiket dapur, bar dan antrean   ·   P0

```text
POST /tickets/{id}/start   [Petugas dapur]
StartTicket(station_id, revision, ticket_line_ids[])
```

**Data.** kitchen_ticket, kitchen_ticket_line, ingredient_issue. **Event.** ticket.started.

**Proses.** Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua. **Jika gagal.** STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru.

> **AC-KIT**   Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.  **UAT**  45, 46, 55.

### FR-TBL   /   Meja, reservasi dan open bill   ·   P0

```text
POST /bills/{id}/split   [Pramusaji]
SplitBill(parts[], allocation_mode, expected_version)
```

**Data.** dining_table, table_session, bill_part, item_allocation. **Event.** bill.split.

**Proses.** Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai. **Jika gagal.** BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok.

> **AC-TBL**   Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.  **UAT**  46, 55.

<a id="v19"></a>

## V19 · Kontrak FUL dan PRD

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-FUL   /   Kanal dan pemenuhan pesanan   ·   P1

```text
POST /fulfillments/{id}/handover   [Pramusaji]
Handover(channel, courier_ref, proof_id, expected_version)
```

**Data.** fulfillment, dispatch_attempt, handover_evidence. **Event.** fulfillment.delivered.

**Proses.** Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan. **Jika gagal.** COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan.

> **AC-FUL**   Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.  **UAT**  45, 55.

### FR-PRD   /   Produksi batch dan limbah   ·   P1

```text
POST /production-batches/{id}/complete   [Petugas produksi]
CompleteBatch(input_lots[], output_qty, waste_qty)
```

**Data.** production_batch, material_issue, output_lot, waste_line. **Event.** production.completed.

**Proses.** Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu. **Jika gagal.** ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol.

> **AC-PRD**   Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.  **UAT**  45.

<a id="v20"></a>

## V20 · Kontrak BKG dan JOB

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-BKG   /   Jadwal, reservasi dan antrean   ·   P0

```text
POST /bookings   [Resepsionis]
ReserveSlot(service_id, starts_at, resources[], hold_until)
```

**Data.** booking, resource_slot, waitlist_entry. **Event.** booking.held.

**Proses.** Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi. **Jika gagal.** SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis.

> **AC-BKG**   Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.  **UAT**  54.

### FR-JOB   /   Penerimaan dan perintah kerja   ·   P0

```text
POST /jobs/{id}/handover   [Petugas jasa]
HandoverJob(proof_id, claim_code, expected_version)
```

**Data.** work_order, work_event, inspection, claim_redemption. **Event.** job.handed_over.

**Proses.** Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui. **Jika gagal.** QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain.

> **AC-JOB**   Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.  **UAT**  47, 54.

<a id="v21"></a>

## V21 · Kontrak DEP dan COM

Semua rute memakai prefiks /api/v1. Nama tabel adalah nama logis. Event domain berasal dari outbox. Kode UAT menunjuk skenario regresi yang terkait.

### FR-DEP   /   Uang muka dan paket layanan   ·   P0

```text
POST /jobs/{id}/deposits   [Kasir]
ApplyDeposit(payment_id, amount, job_version)
```

**Data.** deposit_ledger, deposit_allocation, package_usage. **Event.** deposit.applied.

**Proses.** Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai. **Jika gagal.** DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda.

> **AC-DEP**   Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.  **UAT**  47.

### FR-COM   /   Komisi dan kinerja staf   ·   P1

```text
POST /commission-runs/{id}/approve   [Kepala toko]
ApproveCommission(period, rule_version, service_lines[])
```

**Data.** commission_rule, contribution, commission_entry. **Event.** commission.approved.

**Proses.** Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut. **Jika gagal.** WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah.

> **AC-COM**   Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.  **UAT**  47, 54.

<a id="v22"></a>

## V22 · Checkout atomik dan stok terakhir

Contoh ritel online membatasi satu efek final per order. Modul restoran dan jasa berbagi mesin pembayaran, tetapi pengeluaran fisik bahan atau penyerahan pekerjaan mengikuti kejadian khusus modul.

```mermaid
sequenceDiagram
    participant P0 as Kasir
    participant P1 as Sales API
    participant P2 as PostgreSQL
    participant P3 as Printer
    P0->>P1: Bayar ulang ID sama
    P1->>P2: Klaim dan kunci order
    P2-->>P1: Versi serta sisa
    P1->>P2: Ubah saldo bersyarat
    P1->>P2: Tulis efek dan commit
    P2-->>P1: ID struk tetap
    P1-->>P0: Status tersimpan
    P0->>P3: Cetak snapshot sesudah commit
```

```sql
UPDATE stock_balance
SET on_hand = on_hand - $4, version = version + 1
WHERE tenant_id = $1 AND location_id = $2 AND variant_id = $3
  AND $4 > 0 AND on_hand - reserved - granted >= $4
RETURNING on_hand, version;
```

Gunakan contoh ini untuk SKU tanpa lot yang dijual langsung dari saldo bebas. Wajib satu baris per kombinasi kunci tersebut. Untuk lot, sertakan kunci lot dan lokasi stok layak pada semua kondisi. Periksa seluruh baris menurut urutan M07. Jika satu pembaruan menghasilkan nol baris, rollback seluruh penjualan dan minta koreksi.

| Sumber alokasi | Perubahan saat keluar |
| --- | --- |
| Bebas | Turunkan on_hand. Tahan seluruh order bila satu SKU tidak tersedia. |
| Reservasi order | Kunci reservasi pemilik, kurangi on_hand dan reserved bersama. Pastikan reservasi sumber benar dan belum dipakai. |
| Jatah terminal | Kunci grant_line dan turunkan on_hand serta granted bersama. Tulis satu sumber mutasi per operasi dan baris. |

> **Pengaman tambahan.** Gunakan kunci unik per efek final order dan per sumber mutasi. Hindari membuat struk kedua saat respons commit hilang. Printer tidak boleh berada dalam transaksi database.

<a id="v23"></a>

## V23 · Harga, diskon, pajak dan pembulatan

Satu fungsi murni perhitungan dipakai terminal dan backend dengan fixture yang sama. Backend memvalidasi hasil menggunakan versi aturan terkait dan membandingkannya dengan snapshot yang diajukan.

**Alur**  Harga unit → Promo baris → Diskon struk → Pajak → Total

| Langkah | Algoritma |
| --- | --- |
| 1 · Basis | Simpan unit asli, faktor, unit dasar, versi daftar dan kuantitas. Harga kotak berlaku per kotak. Jangan mengalikan harga kotak dengan jumlah buah. |
| 2 · Promo | Urutkan menurut prioritas lalu ID. Terapkan batas eksklusif dan kuota. Simpan alasan aturan terpilih. Diskon tidak boleh melebihi dasar baris. |
| 3 · Alokasi | Bagi diskon struk proporsional ke baris layak. Ambil bagian bulat ke bawah. Bagikan sisa menurun menurut pecahan lalu ID baris tetap. Gunakan operasi integer atau pustaka desimal eksak. |
| 4 · Pajak | Bila hanya ada satu tarif inklusif, ekstrak komponen sebagai bruto × tarif ÷ (1 + tarif). Bila eksklusif, gunakan basis yang disahkan × tarif. Simpan basis biaya layanan dan urutan sesuai profil. Uji aturan per outlet. |
| 5 · Hasil | Jumlahkan komponen yang belum termasuk. Finalisasi half-up di tahap yang ditentukan profil. Simpan rincian pembulatan. Tolak nilai negatif tak sah serta pecahan yang melebihi presisi. |

### Retur berulang pada baris yang sama

Untuk jumlah awal Q, nilai neto N dan jumlah telah kembali q, simpan target refund kumulatif round(N × q ÷ Q). Refund berikut sebesar selisih target baru dengan target lama, dengan kunci pada baris asal. Komponen pajak dan alokasi kanal mengikuti pendekatan yang sama. Reservasikan pengajuan yang masih menunggu.

> **Kasus uji.** Tiga unit dengan neto Rp10.000 menghasilkan refund berturut-turut Rp3.333, Rp3.334 dan Rp3.333. Semua unit kembali tepat Rp10.000. Untuk diskon lintas tiga baris setara Rp1.000, alokasi menurut urutan ID adalah 334, 333 dan 333.

<a id="v24"></a>

## V24 · Biaya, kartu stok dan jatah offline

Keputusan teknis yang diusulkan untuk pilot adalah rata-rata bergerak per varian dan lokasi menurut urutan posting pusat. Simpan waktu jual dan waktu posting secara terpisah. Keuangan harus menyetujui kebijakan ini.

| Kasus | Aturan penilaian |
| --- | --- |
| Penerimaan | Gunakan nilai persediaan sebelum penerimaan ditambah harga barang yang diterima serta biaya perolehan teralokasi. Bagi dengan kuantitas setelah penerimaan. Simpan kuantitas, nilai dan rata-rata presisi tinggi. |
| Barang keluar | Ambil rata-rata tepat sebelum posting pengeluaran. Simpan biaya baris yang sudah disahkan. Jika sisa unit nol, keluarkan juga sisa nilai pembulatan agar tidak terbentuk saldo menggantung. |
| Perangkat offline | Jatah menyisihkan jumlah tanpa membekukan biaya. Harga pelanggan tetap sesuai paket sah. Biaya lokal saat jual bersifat indikatif. Saat sinkron, pusat menetapkan biaya secara deterministik menurut posting. Tandai margin sementara hingga lengkap. |
| Transfer | Gunakan biaya saat barang meninggalkan lokasi asal. Simpan nilai per kiriman transit. Tujuan memperbarui rata-rata berdasarkan jumlah yang benar-benar diterima. |
| Retur | Bawa biaya baris asal untuk unit layak. Barang rusak masuk lokasi terpisah sampai penetapan nilai. Jangan membukukan HPP dan kerugian yang sama dua kali. |
| Koreksi | Tambahkan mutasi korektif dengan persetujuan dan dokumen asal. Perubahan biaya katalog hari ini tidak menulis ulang HPP transaksi final. |

### Contoh jika pembelian datang saat terminal putus

Tersedia 10 unit bernilai Rp20.000. A1 menjual 2 unit offline. Sebelum sinkron, pusat menerima 10 unit lagi senilai Rp30.000. Biaya pusat menjadi Rp2.500 per unit. Saat struk A1 diposting, HPP Rp5.000 dan saldo 18 unit bernilai Rp45.000. Harga di struk pelanggan tetap sama.

> **Alternatif yang memerlukan keputusan.** Bila merchant mensyaratkan urutan kejadian asli, tunda finalisasi biaya sampai seluruh terminal melewati batas waktu yang sama dan lakukan rekalkulasi terkontrol. Jangan mencampur dua kebijakan pada satu periode.

<a id="v25"></a>

## V25 · Contoh kontrak pembayaran tunai

Satu pesanan yang sudah ada memiliki dua baris pulpen, bruto Rp43.000 dan potongan Rp1.000. Bentuk permintaan serta respons di bawah perlu diikat ke skema OpenAPI sebelum implementasi publik.

```text
POST /api/v1/orders/ord_812/pay
Idempotency-Key: 7a7e7bf3-53e1-4ae0-b6c9-09bd9d11ccde
Content-Type: application/json
```

```json
{
  "operation_id": "7a7e7bf3-53e1-4ae0-b6c9-09bd9d11ccde",
  "expected_version": "7", "part_id": "part_1",
  "currency": "IDR", "channel": "cash",
  "amount": "42000", "tendered": "50000"
}
```

### Hasil HTTP 201 untuk transaksi baru

```json
{
  "order_id": "ord_812", "version": "8",
  "receipt_id": "A-A1-03-00017", "status": "paid",
  "amount": "42000", "change": "8000", "balance_due": "0",
  "currency": "IDR", "print_state": "not_requested"
}
```

| Variasi | Respons wajib |
| --- | --- |
| Ulang identik | Berikan referensi hasil awal tanpa alokasi baru, termasuk ketika versi pesanan telah naik karena commit pertama. Pemeriksaan akses tetap dijalankan. |
| Kunci sama, isi beda | 409 OP_CONFLICT. Jangan lanjut otomatis menggunakan UUID baru. |
| Versi usang | 409 VERSION_STALE untuk operasi baru. Muat ulang total lalu minta konfirmasi kasir. |
| Uang kurang | 422 TENDER_TOO_LOW dengan selisih. Pertahankan keranjang. Untuk pembayaran campuran, ajukan nominal bagian yang jelas. |
| Timeout | GET /api/v1/operations/{operation_id} dari sesi sah. Tahan tombol bayar baru hingga diketahui apakah ada efek. |

> **Prasyarat cetak.** Respons sah atau bukti commit lokal diperlukan. Kegagalan print tidak pernah memicu pengulangan endpoint pembayaran.

<a id="v26"></a>

## V26 · QRIS dan callback yang tidak berurutan

Gunakan adaptor Midtrans sebagai rancangan awal. Sinkronisasi status memakai kredensial server merchant yang benar. Rujukan M19 nomor 19–22. Kelayakan produksi mengikuti pengujian akun merchant.

| Tahap | Perintah dan data | Kondisi keluar |
| --- | --- | --- |
| Niat | Kunci bagian dan reservasi. payment_attempt menyimpan provider_order_id unik dan nominal. Satu upaya aktif per bagian. | Commit sebelum akses jaringan. Jika crash, worker dapat membaca ulang niat. |
| Pembuatan | Kirim order_id yang sama untuk penelusuran. Simpan transaction_id, waktu berlaku dan QR dari respons terverifikasi. | Jika ambigu, cek status dengan ID lama. Jangan membentuk tagihan kedua. |
| Notifikasi | Verifikasi sumber sesuai panduan. Pilih kredensial dari referensi upaya internal. Simpan event tahan gagal lalu kembalikan 2xx. | Gagal menyimpan inbox berarti tidak boleh mengakui penerimaan. Payload invalid tidak memfinalisasi. |
| Pemeriksaan | Cocokkan merchant, IDR, jumlah eksak, order_id dan transaction_id. Untuk alur QRIS POS rujukan, periksa settlement dan fraud_status accept. | Status hilang atau tidak dikenali masuk review. Pending lama tidak membatalkan penerimaan sah. |
| Finalisasi | Kunci order dan bagian. Buat payment unik per akun dan transaksi penyedia. Alokasikan ke bagian sekali. Simpan status serah terpisah. | Jika sudah tertutup atau stok tidak tersedia, simpan dana sah dan buka kasus penanganan. |
| Rekonsiliasi | Periksa kembali upaya tertunda dari server, batasi polling bersama per attempt. Cocokkan laporan penyedia secara berkala. | Penghitungan mundur lokal tidak boleh melepas reservasi sebelum keputusan akhir sah. |

### Identitas event dan hasil eksternal

Gunakan ID event bila tersedia atau identitas stabil transaksi, jenis perubahan, status dan referensi refund. Jangan dedup semua event berdasarkan order_id saja. Penerimaan kedua yang sungguh berbeda tetap mempunyai bukti, walaupun jumlah teralokasi pada order tetap sama.

> **Uji UAT-24.** Simulasikan penyedia sukses sebelum API mencatat hasil. Jalankan pengecekan dua kali. Harus ada satu payment, satu alokasi, satu pengeluaran barang dan opsi cetak dari hasil sah.

<a id="v27"></a>

## V27 · Refund, kas dan pencairan bank

Pisahkan keputusan barang, nilai kredit, status pengiriman dana dan rekonsiliasi bank. Setiap proses dapat terjadi pada shift atau tanggal berbeda. Semua koreksi mengacu ke bukti asal.

**Alur**  Ajukan → Inspeksi → Setujui → Refund → Cocokkan

| Tahap | Implementasi |
| --- | --- |
| Permintaan | Transaksikan return_line dan reservasi jumlah. Kunci sale_line serta pembayaran sumber. Hitung sisa qty dan nilai yang belum dikembalikan atau ditahan. Persetujuan terikat versi. |
| Barang | Catat received, accepted, quarantined atau rejected per baris. Mutasi stok hanya untuk disposisi fisik yang benar-benar terjadi. Tidak ada barang kembali pada koreksi harga saja. |
| Kanal campuran | Alokasikan proporsional terhadap sisa pembayaran asli dengan batas tiap kanal dan sisa pembulatan deterministik. Konfirmasikan kebijakan ini dengan merchant. Jangan mengganti QR menjadi tunai otomatis. |
| Penyedia | Gunakan refund_key tetap saat mengulang permintaan sama, periksa syarat kanal dan rentang waktu. Bila status ambigu, tahan nilai dan lakukan pemeriksaan resmi. Simpan bukti bila proses manual disetujui. |
| Kas dan shift | Catat pengeluaran pada laci yang membayar hari ini. Bila kas tidak cukup, transaksi pengeluaran diblokir dan kasus tetap terlihat. Laporan shift asal tidak ditimpa. |
| Pencairan | Cocokkan referensi ke baris payout lalu jumlah batch ke mutasi bank. Simpan biaya aktual. Hitung batas MDR berdasarkan kategori dan tanggal tiap transaksi. Dilarang membebankan MDR ke pelanggan [M19, 23]. |

### Contoh rekonsiliasi

Tiga QRIS masing-masing Rp150.000, asumsi potongan 0,7% tanpa biaya lain. Neto Rp446.850. Jika bank mencatat Rp445.850, buka kasus terpisah Rp1.000. Jangan menutup kekurangan bank dengan mengubah modal awal laci.

> **Penutupan kasus.** Hasil pembayaran refund gagal tidak membatalkan penerimaan barang fisik. Pertahankan utang kepada pelanggan dan lanjutkan penanganan menggunakan referensi lama sampai ada keputusan pasti.

<a id="v28"></a>

## V28 · Penyimpanan PWA dan transaksi Dexie

Terminal harus dapat memuat shell kasir serta membaca bukti terakhir setelah restart tanpa jaringan. Browser dan versi yang tidak lulus uji perangkat tetap menggunakan mode online.

| Object store | Kunci, isi dan indeks |
| --- | --- |
| device_state | Satu binding aktif per database. Simpan tenant, outlet, register, epoch, lease penulis, versi schema, shift, last_seq dan contiguous_ack. |
| catalog_snapshot | Kunci versi dan variant_id. Indeks barcode unik per versi. Simpan harga, rasio, status layak offline dan versi aturan. Tahan versi yang masih dirujuk antrean. |
| grants dan lines | grant_id, epoch, valid_until, batas nilai, batas jumlah dan unit tersisa per lokasi serta SKU. Cegah pemakaian setelah masa aktif atau perubahan jam mencurigakan. |
| draft dan receipt | draft_id, sale_id, operation_id, waktu, snapshot harga, unit dan kembalian. Simpan struk final terpisah dari draf. Lindungi dari perubahan. |
| cash dan stock | Mutasi dengan sumber unik per operasi dan baris. Saldo turunan dapat diverifikasi dari mutasi lokal, tanpa menimpa saldo dari snapshot baru. |
| outbox | Kunci (epoch, seq), indeks operation_id unik, payload tersimpan, status, retry_at, last_error dan ACK. print_job terpisah dari outbox bisnis. |

### Urutan satu commit lokal

```text
db.transaction("rw", stores, async () => {
  await checkWriterEpochShiftAndLimits()
  await verifySnapshotAndConsumeGrant()
  const seq = await allocateSequence()
  await appendReceiptCashAndStock(seq)
  await appendOutboxAndSealDraft(seq)
})
// Print only after the transaction promise resolves.
```

> **Batas operasi.** Pseudocode menyederhanakan pemanggilan. Semua store yang disentuh harus terdaftar. Jangan menunggu network, timer atau printer dalam transaksi. Jika kuota habis, jangan tampilkan lunas. Beri nota darurat dan simpan nomor rujukan.

<a id="v29"></a>

## V29 · Protokol sinkronisasi dan ACK

Urutkan berdasarkan tenant, perangkat, epoch dan nomor lokal. Satu operasi yang diakui tetap aman dikirim ulang. Nomor yang hilang memblokir penutupan dan terlihat pada layar perangkat.

```mermaid
sequenceDiagram
    participant P0 as Terminal
    participant P1 as Sync API
    participant P2 as PostgreSQL
    P0->>P1: Batch 17, 18, 19
    P1->>P2: Terapkan 17 lalu commit
    P1->>P2: Terapkan 18 lalu commit
    P1-->>P0: Respons terputus
    P0->>P1: Kirim ulang 17, 18, 19
    P1->>P2: Cari dua hasil tersimpan
    P1->>P2: Terapkan 19 sekali
    P1-->>P0: ACK kontinu sampai 19
```

### Contoh respons ringkas

```json
{
  "device_id": "A1", "epoch": "3", "ack_through": "19",
  "results": [
    {"seq": "17", "status": "duplicate"},
    {"seq": "18", "status": "duplicate"},
    {"seq": "19", "status": "applied"}
  ]
}
```

| Hasil | Konsekuensi di terminal dan pusat |
| --- | --- |
| applied | Commit menyimpan operasi, nomor struk, jatah terpakai, mutasi, audit dan posisi urutan dalam transaksi yang sama. |
| duplicate | Hanya berlaku untuk ID, urutan dan isi identik. Kembalikan referensi awal. Jangan mengurangi jatah dua kali. |
| gap | Jika baru menerima 19 sesudah 17, kembalikan expected_seq 18. Tahan 19 hingga 18 dapat diproses atau diselesaikan secara tercatat. |
| conflict | Simpan bukti konflik. Jangan ACK sebagai sukses. Operator dapat mengaitkan bukti manual yang sudah diposting dan menyegel resolusi dengan audit. |

> **Format kirim.** POST /api/v1/sync/batches membawa device_id, epoch, grant_id dan operations berisi seq, operation_id, versi aturan, waktu, nomor struk, baris, nilai serta detail kas. Batch berbeda grant dikirim terpisah sesuai urutan perangkat.

<a id="v30"></a>

## V30 · Penguncian shift dan pemulihan kehilangan

Shift merupakan batas tanggung jawab petugas. Status uang tunai, perangkat, pencairan dan penutupan hari diperiksa terpisah. Finalisasi tidak dapat dilakukan saat terminal masih memiliki hak tulis lokal yang belum ditutup.

~~~mermaid
flowchart TD
    A["Kasir membekukan penjualan dan menyimpan hitung pecahan tanpa melihat ekspektasi."]
    B["Perangkat sehat menuntaskan antrean, mengembalikan jatah dan menutup shift lokal."]
    C["Blokir perangkat hilang. Cocokkan bukti, stok fisik dan urutan yang hilang."]
    D["Pusat memeriksa kasus, menyimpan keputusan dan mengunci laporan shift."]
    A --> B
    A --> C
    B --> D
    C --> D
~~~

| Kendali | Perilaku |
| --- | --- |
| Rumus | Harapan = modal + tunai neto setelah kembalian − refund tunai + kas masuk lain − kas keluar lain. Selisih = fisik − harapan. DP tunai termasuk penerimaan pada shift ketika dibayar. |
| Selisih | Simpan hitung pertama, hitung ulang dan penelaah. Catat tindakan koreksi terpisah. Pembayaran ambigu dibuktikan atau dialihkan ke penanggung jawab sebelum kunci. |
| Duplikasi manual | Kunci nomor nota darurat dan referensi lokal bila ada. Jika perangkat kembali, cocokkan bukti sebelum pengiriman berikut. Jangan otomatis menyamakan dua penjualan hanya dari nominal. |
| Hari usaha | Kunci satu laporan per outlet dan tanggal setelah semua register selesai. Ledger pencairan boleh menyusul. Koreksi setelah kunci masuk periode berjalan dengan referensi asal. |

> **Contoh.** Modal Rp200.000, penjualan tunai Rp1.250.000, refund Rp30.000, tambahan Rp50.000 dan setoran Rp100.000 menghasilkan harapan Rp1.370.000. Fisik Rp1.365.000 memberi selisih −Rp5.000.

<a id="v31"></a>

## V31 · Restoran, resep dan tiket produksi

Bedakan status pembayaran, kesiapan tiket, pemakaian bahan dan penyerahan pesanan. Pembayaran ulang, pindah meja dan cetak tiket tidak boleh memulai ulang produksi.

```mermaid
sequenceDiagram
    participant P0 as Pramusaji
    participant P1 as API
    participant P2 as KDS
    participant P3 as Stok
    P0->>P1: Terbitkan revisi
    P1->>P2: Kirim delta item
    P2-->>P1: Mulai baris unik
    P1->>P3: Pakai bahan sekali
    P3-->>P1: Referensi mutasi
    P1->>P2: Tampilkan dibuat
    P0->>P1: Pindah meja
    P1-->>P0: Perbarui sesi saja
```

| Peristiwa | Aturan konsistensi |
| --- | --- |
| Pesan | Mode kedai menunggu lunas. Mode meja memakai open bill. Kunci resep serta modifier. Periksa hasil jadi dan bahan teralokasi. Simpan station_id, ticket_id, line_id, revision dan status. |
| Mulai | API mengonsumsi bahan melalui port inventory dalam transaksi yang sama dengan transisi baris. Kunci unik issue pada identitas porsi sumber. Revisi tidak boleh mendebit ulang porsi lama. Tambahan mendapat identitas baru. |
| Batal | Sebelum produksi, lepaskan reservasi. Sesudahnya pindahkan klasifikasi biaya ke limbah bila perlu. Dua gelas @200 ml yang satu dibatalkan setelah dibuat tetap memakan total 400 ml. |
| Pembagian | Kunci meja, sesi dan bagian tagihan. Bagi kuantitas terpilih, diskon, pajak dan selisih rupiah dengan algoritma V23. Setelah pindah meja, ticket_line tetap terkait sumber yang sama. |
| Penutupan | Sisa saldo, item belum diserahkan dan kasus batal harus diselesaikan. Meja Rp101.001 yang dibagi dua memiliki bagian Rp50.501 dan Rp50.500. |

> **Produk jadi.** Batch roti memakai bahan pada produksi. Saat menjual roti yang sudah jadi, ambil unit jadi saja. Bila KDS gagal mengonfirmasi, gunakan tiket bernomor sama dan rekonsiliasi manual.

<a id="v32"></a>

## V32 · Kalender, jasa dan pengakuan uang muka

Gunakan interval setengah terbuka agar akhir sesi pertama sama dengan awal sesi berikutnya bila tidak ada jeda. Satu pemesanan dapat membutuhkan beberapa sumber daya secara bersamaan.

```sql
-- Pola PostgreSQL, dengan btree_gist untuk kolom UUID.
ALTER TABLE resource_slot
  ADD CONSTRAINT no_resource_overlap
  EXCLUDE USING gist (
    tenant_id WITH =, resource_id WITH =,
    tstzrange(starts_at, blocked_until, '[)') WITH &&
  ) WHERE (state IN ('held','confirmed','in_service'));
```

Pasang constraint setelah memastikan field wajib NOT NULL, akhir setelah awal dan ekstensi tersedia [M19, 05]. Rekam slot setiap petugas, kursi dan ruang dalam satu transaksi. Urutkan resource_id. Ubah status hold kedaluwarsa secara eksplisit menggunakan jam server. Konflik constraint menjadi 409 SLOT_TAKEN.

| Tahap | Aturan pelaksanaan |
| --- | --- |
| Booking | Simpan zona lokal dan waktu UTC. Jika bayar DP tiba sesudah hold dilepas, buka kasus DP tanpa slot. Jangan menimpa reservasi baru. |
| Pengerjaan | Klaim pekerjaan mencatat petugas, versi lingkup biaya dan kondisi. Perubahan harga memerlukan persetujuan pelanggan. Gagal QC mengembalikan ke pengerjaan. |
| Pengambilan | Validasi hak pengambilan dan saldo di bawah lock. Tandai bukti terpakai dan catat serah dalam tx. Simpan foto privat dengan tujuan serta masa simpan. |
| Uang muka | Penerimaan Rp30.000 hari pertama mengubah kas dan saldo DP. Pelunasan jasa Rp80.000 menambah laci kedua Rp50.000. Terapkan DP tanpa mengulang penerimaan. |
| Komisi | Nilai jasa neto Rp100.000 dengan tarif 10% dan bobot 60/40 menghasilkan Rp6.000 dan Rp4.000. Setelah periode ditutup, masukkan pembalikan sebagai koreksi periode berikut. |

> **Paket.** Kaitkan hak ke pelanggan dan kontrak. Satu sesi hanya boleh menggunakan satu entri pemakaian yang sah. Jangan otomatis menghabiskan kuota karena slot terlewat atau perubahan petugas.

<a id="v33"></a>

## V33 · SaaS, paket dan pengawasan operator

Pengelolaan langganan berjalan terpisah dari uang pelanggan merchant. Satu identitas platform tidak mendapat akses membaca transaksi tenant hanya karena dapat mengubah paket.

**Alur**  Trial → Aktif → Tenggang → Baca saja → Arsip

| Keadaan | Boleh | Batas sistem |
| --- | --- | --- |
| Trial | Modul sesuai hak uji dan tanggal kedaluwarsa. | Usulan 14 hari. Pisahkan latihan dan produksi serta tagihan contoh. |
| Aktif | Operasi sesuai profil, outlet, peran dan kuota. | Kunci baris penggunaan sebelum membuat register. Layanan membership pelanggan tetap domain terpisah. |
| Upgrade | Gunakan paket baru setelah pembayaran dan jumlah tervalidasi. | Aktivasi unik per invoice dan periode. Ulang webhook tidak memperpanjang dua kali. |
| Downgrade | Jadwalkan versi paket masa depan. Pemilik memilih unit yang dipertahankan. | Tahan perubahan bila masih melebihi batas atau terdapat shift terbuka yang akan terdampak. |
| Tenggang | Usulan 7 hari dengan pemberitahuan selama periode. | Tampilkan waktu akhir menurut zona kontrak. Hindari akun yang memblokir penyelesaian uang lama. |
| Baca saja | Lihat dan ekspor berizin, pulihkan bukti, sinkron, tutup shift, proses callback serta kewajiban refund. | Blokir shift dan penjualan baru. Minta review untuk operasi offline setelah batas yang disepakati. |
| Arsip | Akses terbatas sesuai retensi dan kewajiban bukti. | Hentikan sesi, pekerjaan yang tidak perlu dan jatah baru. Dokumentasikan ekspor serta keputusan penghapusan. |

### Proyeksi laporan

Simpan watermark proyeksi dan status sinkron register per outlet. Pisahkan MRR platform dari nilai penjualan merchant. Admin bantuan menerima metadata diagnosa minimum. Akses dokumen memerlukan grant per sesi dan audit. Periksa kembali hak saat worker merender ekspor dan ketika pengguna mengunduhnya.

> **Pemeriksaan konkurensi.** Dua admin menghabiskan satu kuota terakhir. Salah satu pembuatan harus ditolak tanpa menambah perangkat atau menagih ulang.

<a id="v34"></a>

## V34 · Kasir web dan periferal

Utamakan satu kombinasi perangkat yang stabil untuk pilot. Jalur cetak langsung memerlukan driver, SDK atau bridge yang diuji. Dialog cetak standar browser tidak membuktikan hasil fisik [M19, 12].

| Antarmuka | Kontrak pengendali |
| --- | --- |
| Scanner HID | Fokus default pada kolom scan ketika layar siap. Pisahkan akhiran Enter dari konfirmasi bayar. Jangan mengabaikan dua scan sengaja berurutan. Pertahankan nol awal dan tampilkan unit. |
| Kamera | Minta izin hanya saat dipakai. Hentikan stream setelah pemilihan atau layar terkunci. Jika tidak tersedia, buka pencarian SKU manual. |
| ReceiptPrinter | render(snapshot, width) menghasilkan format 58 atau 80 mm. submit(job_id, payload) menghasilkan queued, submitted, failed atau unknown. Job menautkan nomor struk dan jumlah salinan. |
| Laci | Satu permintaan buka per penerimaan tunai dan tindakan berizin. Simpan identitas efek. Jangan ulang otomatis setelah timeout. QRIS, preview dan salinan tidak mengirim perintah laci. |
| KDS dan layar pembeli | Socket memberi sinyal perubahan. Setelah reconnect baca snapshot revisi server. Layar pelanggan tidak memuat data biaya, pelanggan lain atau endpoint administratif. |
| Timbangan | Simpan nilai, satuan, presisi dan sumber. Bila alat tidak stabil, hentikan pembacaan. Masukan manual memerlukan izin dan alasan. |

### Keadaan antarmuka yang harus berbeda

Penanda “Tersimpan lokal” tetap tampak walau struk telah dicetak. Pesan “Pembayaran sedang diperiksa” mengunci penagihan ulang. Pesan “Lunas, cetak belum dipastikan” membawa kasir ke cetak salinan saja. Status kritis memakai teks yang diumumkan pembaca layar.

> **Penerimaan alat.** Uji 100 pemindaian, kertas habis, pencetakan tanpa jaringan, sambung ulang, dua tab, kehilangan fokus dan restart. Rekam model, koneksi, OS, browser, firmware, hasil dan fallback. Fitur khusus alat hanya diaktifkan pada kombinasi lulus.

<a id="v35"></a>

## V35 · Model relasional dan kunci kritis

ERD logis untuk operasi V1. Satu baris menunjukkan hubungan dan kardinalitas. Nama pendek merujuk tabel operasional yang perlu disahkan pada desain database fisik.

- `tenant` 1 memiliki N `outlet`
- `outlet` 1 memiliki N `register`
- `register` 1 membuka N `shift`
- `shift` 1 mencatat N `cash_move`
- `sales_order` 1 berisi N `sale_line`
- `sales_order` 1 dibagi 1..N `bill_part`
- `bill_part` 1 mencoba 0..N `payment_attempt`
- `payment` 1 memiliki 0..N `payment_allocation`
- `bill_part` 1 menerima 0..N `payment_allocation`
- `sale_line` 1 dirujuk 0..N `return_line`
- `refund` 1 memiliki 1..N `refund_allocation`
- `payment` 1 dirujuk 0..N `refund_allocation`

| Objek | Kunci dan aturan |
| --- | --- |
| Order dan baris | PK teknis stabil. Unik (tenant_id, order_id, line_no). FK gabungan mencegah alokasi ke usaha lain. Nomor struk terpisah dari nomor order dan ID upaya. |
| Penerimaan | Satu kunci unik penerimaan pada merchant, provider dan transaction_id. FK allocation memuat payment_id dan bill_part_id. Satu bagian dapat memiliki beberapa upaya historis. |
| Retur | return_line membawa sale_line_id sumber. Hubungkan refund ke otorisasi dan setiap alokasi ke penerimaan asal. Batasi total dengan mengunci saldo sumber bahkan bila ada dua pengaju. |

> **Pengecualian.** Penerimaan yang belum dapat dialokasikan tetap tersimpan dengan status unapplied dan kasus tindak lanjut. Jangan membentuk order baru untuk menghilangkan selisih.

<a id="v36"></a>

## V36 · Data persediaan, dapur dan jasa

Gunakan pengidentifikasi sumber yang sama pada audit, mutasi dan outbox. Setiap perubahan kuantitas menyatakan satuan dasar, lokasi, arah, nilai, waktu dan alasan.

- `product` 1 memiliki N `variant`
- `variant` 1 memiliki N `unit_conversion`
- `variant` 1 tercatat di N `stock_balance`
- `stock_location` 1 menyimpan N `stock_move`
- `offline_grant` 1 menyisihkan N `grant_line`
- `transfer_line` 1 diterima 0..N `transfer_receipt`
- `recipe_version` 1 memakai N `ingredient_line`
- `kitchen_ticket` 1 memiliki N `kitchen_ticket_line`
- `kitchen_ticket_line` 1 memakai 0..N `ingredient_issue`
- `booking` 1 memesan N `resource_slot`
- `work_order` 1 memiliki N `work_event`
- `work_order` 1 memakai 0..N `deposit_allocation`
- `work_order` 1 menghasilkan 0..N `commission_entry`

| Indeks awal | Akses yang dilayani |
| --- | --- |
| Stok | Unik tenant, lokasi, SKU dan identitas lot yang tidak ambigu. Pisahkan kunci tanpa lot dari berlot dengan indeks bersyarat. Jurnal diurutkan menurut posting_seq. |
| Dapur dan jasa | Indeks outlet, station_id, status dan waktu masuk. Satu issue per ID konsumsi serta bahan. Resource slot menggunakan exclusion constraint V32. |
| Pengiriman | Unik tenant, device_id, epoch dan seq. Tambah keunikan operation_id dalam tenant. Outbox terindeks berdasarkan status dan next_attempt_at. |

> **Bukti desain.** Tinjau rencana query pada data realistis. Jangan membangun indeks untuk semua kolom. Cocokkan biaya tulis, ukuran dan waktu baca dengan target M15.

<a id="v37"></a>

## V37 · Mesin status dan kepemilikan keputusan

Setiap transisi memerlukan keadaan asal yang sah dan versi saat perintah dibuat. Ulangi hasil yang sama bila operasi telah selesai. Tolak transisi lain dengan kode konflik yang dapat ditindaklanjuti.

| Agregat | Jalur sah | Pengendali dan cabang gagal |
| --- | --- | --- |
| Order | draft → open → confirmed → completed | Sales. held kembali ke open setelah validasi. Pembatalan sesudah bayar membutuhkan penyelesaian dana. |
| Upaya QR | created → pending → succeeded | Payments. unknown wajib verifikasi. Setelah gagal pasti, tutup upaya lama sebelum upaya baru. Jangan menurunkan sukses karena pending lama. |
| Pemenuhan | waiting → preparing → ready → delivered | Fulfillment mengunci bukti serah. Bayar berhasil tidak otomatis berarti delivered. Kurir menolak mengembalikan ke ready. |
| Retur | requested → inspected → approved → disposed | Petugas memeriksa sebelum disposisi akhir. Penolakan sebelum penerimaan melepaskan kuota. Barang yang sudah diterima perlu jejak fisik. |
| Refund | requested → approved → submitted → succeeded | Keuangan. pending mempertahankan saldo ditahan. Gagal pasti membuka perbaikan terotorisasi. |
| Shift | open → counting → review → closed | Register. Sesudah counting, blokir transaksi baru. Izinkan bukti lama dalam urutan yang disepakati hingga rekonsiliasi. |
| Pekerjaan | received → assigned → working → qc → ready → delivered | Services. QC gagal kembali ke working. Penyerahan wajib saldo nol dan bukti belum digunakan. |
| Transfer | draft → approved → in_transit → received | Inventory. partial tidak menghilangkan stok transit. Sengketa perlu disposisi berizin. |

### Tes lintas status

Bayar prabayar sah saat tiket gagal dikirim harus menghasilkan order sudah dibayar dan fulfillment menunggu. Retur fisik selesai dengan dana pending harus tetap muncul di daftar pengembalian uang. Pembayaran dari shift lama tidak membuka ulang laporan yang telah dikunci.

> **Penolakan.** Simpan alasan, target dan aktor untuk penolakan penting secara aman di luar transaksi yang dibatalkan. Jangan melaporkan perubahan bisnis berhasil bila commit gagal.

<a id="v38"></a>

## V38 · Regresi UAT · 01–15

Nomor kasus dan judul mengikuti PRD V1 bab 36. Kolom terakhir menyatakan pemeriksaan teknis tambahan. Lampirkan bukti hasil aktual saat pengujian.

| UAT dan kasus | Kode FR | Pemeriksaan tambahan |
| --- | --- | --- |
| 01 · Batas data usaha | ORG, IAM, OUT, CRM, REP, OPS | Bandingkan API, berkas, cache dan job untuk dua tenant. |
| 02 · Pergantian staf | IAM, AUD, OPS | Cabut sesi lalu coba aksi lama melalui API dan layar. |
| 03 · Impor salah | CAT | Pastikan staging gagal tanpa perubahan katalog aktif. |
| 04 · Impor ulang | CAT | Bandingkan ID impor, SKU, barcode dan saldo awal. |
| 05 · Pembelian terbuka | SUP | Periksa PO terbuka tanpa mutasi laci atau stok. |
| 06 · Penerimaan parsial | RCV | Verifikasi 36 diterima, sisa 24 dan biaya 2.300. |
| 07 · Kiriman rusak | RCV, LOT | Pisahkan 34 baik, 2 karantina dan status klaim. |
| 08 · Penerimaan berulang | RCV | Putus sesudah commit, ulangi delivery_ref yang sama. |
| 09 · Shift bertumpuk | DEV, SHF | Gunakan dua koneksi dan periksa indeks laci aktif. |
| 10 · Campuran unit | CAT, PRC, LOT, SAL | Pindai dua kode kemasan, total 14 unit sebelum jual. |
| 11 · Persetujuan diskon | DSC, AUD | Ubah baris setelah approval dan periksa penolakan. |
| 12 · Tahan keranjang | PRC, SAL | Habiskan unit terakhir sebelum melanjutkan draf. |
| 13 · Bayar tunai | CSH | Periksa satu payment, kas +42.000 dan stok −14. |
| 14 · Uang kurang | CSH, PAY | Pastikan tidak ada mutasi baru saat input kurang. |
| 15 · Tekan dua kali | CSH | Uji dua permintaan paralel, lalu dua ID berbeda. |

> **Catatan uji.** Gunakan data sintetis dan reset per kasus independen. Cantumkan build, perangkat, langkah reproduksi, ID operasi, saldo sebelum dan sesudah, hasil observasi, penguji serta status uji ulang.

<a id="v39"></a>

## V39 · Regresi UAT · 16–30

Nomor kasus dan judul mengikuti PRD V1 bab 36. Kolom terakhir menyatakan pemeriksaan teknis tambahan. Lampirkan bukti hasil aktual saat pengujian.

| UAT dan kasus | Kode FR | Pemeriksaan tambahan |
| --- | --- | --- |
| 16 · Printer mati | CSH, RTL | Matikan printer dan periksa jumlah perintah laci. |
| 17 · Pembulatan | DSC, TAX | Bandingkan jumlah alokasi dengan refund kumulatif. |
| 18 · Histori harga | PRC, TAX, REP, RTL | Ubah versi harga dan cetak salinan dari snapshot. |
| 19 · QR dibuat | QRP | Periksa satu upaya dan satu reservasi untuk bagian. |
| 20 · Bukti pelanggan | QRP | Tolak penyelesaian berdasarkan bukti layar. |
| 21 · Sukses sah | QRP | Periksa konfirmasi server dan kas tidak berubah. |
| 22 · Notifikasi tidak cocok | QRP | Gunakan fixture merchant atau nominal berbeda. |
| 23 · Notifikasi berulang | QRP, PAY | Putar sukses dua kali lalu pending, periksa efek. |
| 24 · Respons hilang | QRP | Matikan backend sesudah sukses provider dan pulihkan. |
| 25 · Batas waktu | QRP | Pastikan timeout lokal tidak melepas kuota stok. |
| 26 · Dua penerimaan | QRP, PAY | Bedakan dana kedua yang sah dari callback duplikat. |
| 27 · Pencairan | REC | Impor ulang batch dan ukur selisih bank. |
| 28 · Batas MDR | REC | Uji kedua sisi batas per kategori dan tanggal efektif. |
| 29 · Retur layak | RET | Bandingkan HPP neto 29.900 dan stok 47. |
| 30 · Retur rusak | RET | Pastikan satu karantina dan tidak ada restock jual. |

> **Catatan uji.** Gunakan data sintetis dan reset per kasus independen. Cantumkan build, perangkat, langkah reproduksi, ID operasi, saldo sebelum dan sesudah, hasil observasi, penguji serta status uji ulang.

<a id="v40"></a>

## V40 · Regresi UAT · 31–45

Nomor kasus dan judul mengikuti PRD V1 bab 36. Kolom terakhir menyatakan pemeriksaan teknis tambahan. Lampirkan bukti hasil aktual saat pengujian.

| UAT dan kasus | Kode FR | Pemeriksaan tambahan |
| --- | --- | --- |
| 31 · Nilai melebihi sisa | RET, CRM | Kiriman serentak untuk satu unit terakhir dikunci. |
| 32 · Refund tertunda | RET | Periksa satu refund_key setelah timeout. |
| 33 · Retur lintas hari | RET | Bandingkan laci hari ini dan arsip hari asal. |
| 34 · Opname parsial | STK | SKU yang belum dihitung tetap tidak berubah. |
| 35 · Tutup kas | SHF, MOV, CLS | Hitung ulang kekurangan 5.000 dari mutasi laci. |
| 36 · Tutup hari | OUT, CLS, REC, REP | Kunci ringkasan walau batch bank belum cair. |
| 37 · Jaringan putus | OFF | Verifikasi batas operasi tunai yang diizinkan. |
| 38 · Aplikasi tertutup | OFF | Buka kembali shell offline dan struk terakhir. |
| 39 · Sinkronisasi berulang | OFF | Ulangi dua putus sambungan, hitung 20 ID unik. |
| 40 · Konflik persediaan | STK, OFF | Lindungi bukti lokal ketika pusat berbeda. |
| 41 · Perangkat penuh | OFF | Simulasikan kuota penuh dan impor nota dua kali. |
| 42 · Penutupan tertunda | CLS, OFF | Pastikan cursor belum lengkap mencegah finalisasi. |
| 43 · Pemulihan | REP, OFF | Bandingkan ID dan saldo di pemulihan terisolasi. |
| 44 · Kinerja alat | SAL, DEV | Ambil observasi ke-95 dari 100 waktu pindai. |
| 45 · Kedai | MNU, KIT, FUL, PRD | Periksa pemakaian susu 400 ml saat retry. |

> **Catatan uji.** Gunakan data sintetis dan reset per kasus independen. Cantumkan build, perangkat, langkah reproduksi, ID operasi, saldo sebelum dan sesudah, hasil observasi, penguji serta status uji ulang.

<a id="v41"></a>

## V41 · Regresi UAT · 46–58

Nomor kasus dan judul mengikuti PRD V1 bab 36. Kolom terakhir menyatakan pemeriksaan teknis tambahan. Lampirkan bukti hasil aktual saat pengujian.

| UAT dan kasus | Kode FR | Pemeriksaan tambahan |
| --- | --- | --- |
| 46 · Restoran | KIT, TBL | Pastikan meja tetap terbuka sampai seluruh saldo nol. |
| 47 · Jasa | RTL, JOB, DEP, COM | Verifikasi bukti DP, sisa, alokasi dan total kas. |
| 48 · Cabang | OUT, TRF | Periksa transit masih satu setelah terima 11 dari 12. |
| 49 · Register paralel | SAL | Kirim checkout serentak untuk satu hak stok bebas. |
| 50 · Jatah putus | OFF | Uji kuota 4 dan 3 sampai salah satu ditolak. |
| 51 · Perangkat hilang | DEV, OFF | Cocokkan operasi asli dan nota pemulihan manual. |
| 52 · Batas paket | DEV, BIL | Kunci penggunaan paket selama aktivasi terakhir. |
| 53 · Tenggang berakhir | CLS, BIL | Pertahankan submit struk lama saat paket dibatasi. |
| 54 · Jadwal layanan | BKG, JOB, COM | Coba dua slot bentrok untuk petugas dan kursi sama. |
| 55 · Asal tiket | KIT, TBL, FUL | Hitung delta tiket dan limbah sesudah pindah meja. |
| 56 · Hak akses | IAM, REP, AUD, OPS | Cabut hak saat ekspor menunggu worker. |
| 57 · Konflik versi | PRC, OFF | Biarkan versi harga berubah saat terminal terputus. |
| 58 · Pencadangan | OPS, OFF | Matikan efek eksternal dan ukur RPO serta RTO. |

> **Catatan uji.** Gunakan data sintetis dan reset per kasus independen. Cantumkan build, perangkat, langkah reproduksi, ID operasi, saldo sebelum dan sesudah, hasil observasi, penguji serta status uji ulang.

<a id="v42"></a>

## V42 · Tahapan implementasi dan gerbang rilis

Bangun potongan operasional yang dapat dijalankan dari layar sampai bukti audit. P0 mengunci pilot sesuai ketergantungan. Sebelum rilis V1 lengkap, seluruh 38 AC dan 58 UAT relevan perlu bukti kelulusan.

| Tahap | Lingkup | Gerbang keputusan |
| --- | --- | --- |
| 0 · Kelayakan | Mock gateway dan sandbox, printer, IndexedDB, dua tab, restart dan mode terputus. | Satu transaksi tersimpan, dicetak, dikirim ulang dan diverifikasi pada alat target. |
| 1 · Fondasi | Sesi, isolasi dua tenant, outlet, terminal, schema, migrasi, audit dan observabilitas. | Tes izin negatif, rollback, deployment dan pemulihan lulus. |
| 2 · Ritel | Penerimaan, harga, barcode, penjualan, stok, retur, kas, transfer, QRIS dan pencairan. | Contoh angka PRD cocok. Dua register tidak menghabiskan unit terakhir bersamaan. |
| 3 · Offline | Grant, antrean lokal, ACK, resolusi manual dan kontrol versi. | 20 struk dengan dua putus sambungan dan uji kinerja 100 struk memiliki hasil yang dapat direkonsiliasi. |
| 4 · F&B dan jasa | Resep, stasiun, meja, paket, jadwal, pekerjaan, DP dan komisi. | Uji dapur, pindah meja, pembatalan, perebutan slot dan pekerjaan lintas shift. |
| 5 · SaaS | Paket, operator, perpanjangan, dukungan, ekspor dan status data. | Trial, pembatasan, kuota bersamaan, akses sementara dan pencabutan lulus. |
| 6 · Pilot | Minimum 7 hari per kategori, 2 outlet, 2 register paralel, 100 struk termasuk 20 offline, retur, transfer parsial dan 1 payout nyata. | Merchant dan keuangan menyetujui rekonsiliasi. Bukti beban, pemulihan dan akses tersedia. Hentikan bila data atau uang berisiko. |

> **Status.** Belum diuji. Catat keputusan lanjut atau tunda per profil bersama versi build dan perangkat. Tidak ada dasar menyatakan siap produksi sebelum alat, akun pembayaran, keamanan dan uji lapangan dinyatakan lulus.

<a id="v43"></a>

## V43 · Keputusan sebelum pengkodean dan pilot

Gunakan daftar ini saat menyiapkan backlog engineering. Nilai awal mengikuti PRD bila tersedia. Perubahan harus ditulis sebagai keputusan berversi beserta efek dan uji regresi.

| Pemilik | Rekomendasi awal | Bukti yang diminta |
| --- | --- | --- |
| Teknik | Gunakan kontrak M07 dan M08. Bekukan nama tabel, tipe, FK, indeks, event dan definisi OpenAPI sebelum modul diintegrasikan. | Migrasi kosong dan dari versi lama, uji data sintetis, kontrak dua versi terminal. |
| Pemilik usaha | Maksimal 2 jam offline, 100 struk atau Rp5 juta per shift dan terminal. Batasi barang berisiko serta jumlah per SKU. | Persetujuan nilai eksposur per outlet dan prosedur nota darurat. |
| Keuangan | Biaya rata-rata saat posting pusat, pembulatan deterministik dan distribusi refund ke kanal asal. | Rekonsiliasi contoh stok terlambat, tarif bertanggal dan payout satu batch. |
| Pembayaran | Akun merchant terpisah dari SaaS. Konfirmasi metode pembatalan, kemampuan refund dan batas waktu provider. | Transaksi sandbox dan uji produksi terbatas yang disahkan merchant. |
| Operasi | Persetujuan dua pihak untuk tindakan berisiko, penahanan jatah perangkat hilang dan prosedur penutupan. | Simulasi pergantian staf, kasus pending, nota manual dan eskalasi. |
| Keamanan | Hak platform minimum, retensi per data, persetujuan foto, rotasi secret dan kebijakan perangkat. | Rekam keputusan hukum serta pengujian izin dari UI sampai ekspor. |

### Referensi untuk implementasi

Acuan utama adalah PRD V1 bab 14–19 untuk perilaku, bab 23–30 untuk layar, data serta integrasi, dan bab 36–41 untuk penerimaan dan migrasi. Gunakan SDD Master M01–M19 bersama dokumen ini. Nomor rujukan teknologi mengarah ke direktori M19.

> **Batas pekerjaan.** Nama tabel dan rute di sini merupakan kontrak rancangan. Cuplikan SQL dan pseudocode perlu diintegrasikan serta diuji terhadap skema final. Implementasi produksi dan SDD V2 berada di tahap terpisah.
