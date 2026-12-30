# Rekavell POS · Spesifikasi API V1

**Kandidat 1.0.0-rc.1 · 28 Desember 2026 · OpenAPI 3.1.1**

100 operasi HTTP · 38 kebutuhan fungsional · 58 rujukan UAT · 3 sektor

## Navigasi


|Bagian | Isi |
| --- | --- |
| [ORG](#fr-org) | Pendaftaran usaha |
| [IAM](#fr-iam) | Akses dan identitas |
| [OUT](#fr-out) | Outlet dan lokasi stok |
| [DEV](#fr-dev) | Registrasi terminal |
| [CAT](#fr-cat) | Katalog dan impor |
| [PRC](#fr-prc) | Satuan dan harga bertingkat |
| [SUP](#fr-sup) | Pemasok dan pesanan beli |
| [RCV](#fr-rcv) | Penerimaan dan klaim |
| [LOT](#fr-lot) | Lot, masa simpan dan nomor seri |
| [STK](#fr-stk) | Kartu stok dan opname |
| [TRF](#fr-trf) | Transfer antarlokasi |
| [SHF](#fr-shf) | Buka shift dan laci |
| [SAL](#fr-sal) | Keranjang dan pemindaian |
| [DSC](#fr-dsc) | Diskon, voucher dan paket |
| [TAX](#fr-tax) | Pajak, biaya layanan dan struk |
| [CSH](#fr-csh) | Pembayaran tunai dan bukti jual |
| [QRP](#fr-qrp) | Pembayaran QRIS dinamis |
| [PAY](#fr-pay) | Pembayaran campuran dan EDC |
| [RET](#fr-ret) | Retur, penukaran dan refund |
| [MOV](#fr-mov) | Kas masuk dan keluar |
| [CLS](#fr-cls) | Tutup shift dan tanggal usaha |
| [REC](#fr-rec) | Rekonsiliasi pencairan |
| [OFF](#fr-off) | Penjualan offline terbatas |
| [CRM](#fr-crm) | Pelanggan dan program loyalitas |
| [REP](#fr-rep) | Dasbor dan laporan operasional |
| [AUD](#fr-aud) | Audit dan pemberitahuan |
| [BIL](#fr-bil) | Langganan platform |
| [OPS](#fr-ops) | Pengelolaan SaaS dan bantuan |
| [RTL](#fr-rtl) | Label, garansi dan pesanan khusus |
| [MNU](#fr-mnu) | Menu, resep dan pilihan |
| [KIT](#fr-kit) | Tiket dapur, bar dan antrean |
| [TBL](#fr-tbl) | Meja, reservasi dan open bill |
| [FUL](#fr-ful) | Kanal dan pemenuhan pesanan |
| [PRD](#fr-prd) | Produksi batch dan limbah |
| [BKG](#fr-bkg) | Jadwal, reservasi dan antrean |
| [JOB](#fr-job) | Penerimaan dan perintah kerja |
| [DEP](#fr-dep) | Uang muka dan paket layanan |
| [COM](#fr-com) | Komisi dan kinerja staf |


## Cara membaca kontrak

### Yang sudah dipetakan

Seluruh 38 kebutuhan fungsional V1 memiliki operasi utama, aturan kegagalan dan kaitan ke 58 skenario penerimaan. Rujukan utamanya PRD V1 bab 17, 30 dan 36, SDD Master M07–M08, SDD V1 V03–V43 serta DDS V1 D02–D04 dan D28–D30. Nomor UAT mengikuti PRD V1. Daftar pilot 48 kasus memiliki cakupan lebih sempit.

### Mengapa ada 100 operasi

Tiga fitur pembayaran berbagi satu rute. Hasilnya 36 operasi utama ditambah tiga rute eksplisit untuk status pembayaran, notifikasi Midtrans dan pemulihan operasi. Sebanyak 61 rute tambahan berstatus usulan. Kolom Asal di CSV dan x-origin di OpenAPI membedakan keduanya. Semua detail DTO tetap perlu ditinjau.

### Urutan penggunaan

Mulai dari uji tunai pada halaman 4. Buka kontrak dengan Swagger UI yang mendukung OAS 3.1, lalu cocokkan operationId dengan koleksi Postman. Gunakan matriks CSV untuk mencari tabel dan uji terkait. Satu rute pembayaran memiliki tiga baris pemetaan. Kolom event dan tabel merujuk ke fitur induk.

### Batas versi

Dokumen memakai OpenAPI 3.1.1. Versi kontrak 1.0.0-rc.1 dan prefiks /api/v1 berdiri sendiri dari versi produk. REST ada di NestJS. Next.js PWA menggunakan klien HTTP. Skema basis data dikelola melalui Drizzle dan PostgreSQL. Design System Rekavell tetap digunakan.

### Lingkup pekerjaan lanjutan

Paket ini mencakup kontrak domain utama dan rute pendukung terpilih. Autentikasi internal Better Auth, unggahan berkas, penyediaan data induk tertentu dan administrasi rinci perlu integrasi tersendiri. Gunakan fixture untuk prasyarat seperti approval, berkas, resep, tiket dukungan dan paket. API mitra V2 di luar cakupan.

## Aturan untuk semua klien

### Sesi dan cakupan

Cookie sesi Better Auth diverifikasi server. Nama pos_session dan header X-CSRF-Token adalah usulan integrasi. Gunakan HttpOnly, Secure dan SameSite sesuai alur. Periksa Origin dan CSRF pada perintah browser. GET /session membaca konteks. POST /session/scope memilih keanggotaan serta outlet. Saat onboarding, gunakan subjek terverifikasi sampai tenant terbentuk.

### Isolasi dan izin

Periksa keanggotaan, kewenangan tindakan, outlet, perangkat, shift dan paket sebelum mengakses data. Konteks tenant untuk RLS diturunkan dari sesi pada setiap transaksi. Jangan percaya tenant_id di payload. Objek yang tidak terlihat menghasilkan 404. Setelah pencabutan hak, batalkan akses baru ke ekspor, socket dan hasil operasi lama.

### Representasi data

JSON UTF-8 dengan snake_case. UUID dikirim sebagai string. Nominal IDR berupa string rupiah bulat. Batasi angka di server sesuai BIGINT. Kuantitas dan biaya unit memakai maksimum enam angka pecahan dan 18 angka sebelum desimal. Gunakan waktu RFC 3339, zona IANA dan tanggal usaha setempat. Tolak properti tulis yang tidak dikenal.

### Daftar, filter dan pencarian

GET /products?q=Pulpen&limit=50&sort=-created_at mencari nama atau SKU. Untuk alat pindai gunakan barcode=PB12. Filter izin diterapkan lebih dahulu. Cursor mengikat filter, urutan waktu dan ID searah. Limit 1–200, default 50. next_cursor bernilai null pada halaman akhir. Mulai ulang jika filter berubah.

### Penelusuran

X-Request-Id menghubungkan permintaan, respons dan log tanpa data pribadi. Idempotency-Key mengidentifikasi satu tindakan bisnis. Simpan UUID itu sebelum mengirim perintah. Gunakan UUID baru untuk aksi berikutnya. Perintah internal yang mengubah data memerlukan kunci tersebut. Notifikasi penyedia mengikuti verifikasi tersendiri.

## Uji pertama di meja kasir

### 01   Siapkan data contoh

Pakai dua usaha dengan SKU yang sama. Di toko A, terima 36 pulpen seharga Rp2.500 dari pesanan 60. Stok awal 24 buah @Rp2.000. Sesudah penerimaan tersedia 60 buah bernilai Rp138.000, dengan biaya rata-rata Rp2.300. Siapkan register A1, staf yang berwenang dan modal Rp200.000.

### 02   Buka dan isi keranjang

POST /shifts membuka register. Pindai PB12 sekali dan PB1 dua kali. Kirim dua baris ke POST /orders. Satu kotak Rp36.000 ditambah dua eceran @Rp3.500 menghasilkan Rp43.000. Gunakan order_id, part_id dan version dari respons. Stok fisik belum berubah.

### 03   Terapkan diskon

Minta penelaah menyetujui potongan Rp1.000 untuk baris eceran. POST /orders/{id}/discounts mengembalikan saldo Rp42.000. Perubahan keranjang membatalkan persetujuan lama. Contoh memakai versi 7. Selalu baca ulang nilai aktual dari respons.

### 04   Bayar satu kali

POST /orders/{id}/pay menerima Rp50.000. Harapkan HTTP 201, status paid, kembalian Rp8.000, sisa nol dan satu nomor struk. Periksa saldo laci Rp242.000, stok 46 dan HPP Rp32.200 di penyimpanan setelah commit. Respons HTTP saja belum membuktikan saldo ini.

### 05   Uji koreksi

Pada cabang uji terpisah, retur satu pulpen eceran yang layak jual. Kembalikan Rp3.000 ke kanal asal. Hasil yang diharapkan adalah kas Rp239.000, stok 47, penjualan neto Rp39.000 dan HPP Rp29.900. Pisahkan status barang dari status refund sampai keduanya selesai.

### Contoh POST /api/v1/orders/{id}/pay

Gunakan UUID pada operation_id sebagai Idempotency-Key. Contoh ini memakai fixture sintetik.


```json
{
  "operation_id": "b9093de9-a04c-5026-8dcf-05e7ca7bf6b2",
  "expected_version": "7",
  "part_id": "b5f8e543-25d7-5080-93ca-93f673cf5463",
  "currency": "IDR",
  "channel": "cash",
  "amount": "42000",
  "tendered": "50000"
}
```


**HTTP 201**


```json
{
  "order_id": "3a0e255c-ae68-562f-a651-138a52594cf5",
  "payment_id": "73c09cee-8c1e-50bf-97d3-76a4a61f47c9",
  "version": "8",
  "receipt_id": "A-A1-03-00017",
  "status": "paid",
  "currency": "IDR",
  "amount": "42000",
  "change": "8000",
  "balance_due": "0",
  "print_state": "not_requested"
}
```


## Pembayaran dan pemulihan

### Satu rute untuk empat kanal

POST /orders/{id}/pay memilih bentuk request melalui channel. Cash membutuhkan tendered. QRIS memulai satu upaya per bagian. EDC dan transfer memerlukan terminal_ref serta proof_id. Periksa referensi dan hak verifikasi pembayaran eksternal. Jangan simpan PIN atau nomor kartu. Gunakan operasi tersendiri untuk tiap bagian.

### Hasil akhir dan sebagian

HTTP 201 dengan paid mempunyai receipt_id berupa nomor publik dari receipt.receipt_no. Nilai partial menyimpan sisa yang harus ditagih. Jangan membatalkan pembayaran pertama saat kanal kedua gagal. HTTP 202 berarti verifikasi masih diperlukan. Ikuti Location yang sama dengan status_url.

### Kunci sama, isi sama

Periksa izin terlebih dahulu, lalu klaim kunci unik per usaha. Bandingkan aksi, aktor, sumber, outlet dan isi. Untuk operasi identik yang selesai, kembalikan snapshot awal sebelum memeriksa versi baru. Jika isi berbeda, balas 409 OP_CONFLICT. Jangan membuat UUID pengganti untuk melewati konflik.

### Respons hilang

Nonaktifkan tombol bayar baru dan panggil GET /operations/{operation_id}. Jika committed, ikuti resource_url atau baca struk. Jika running, tunggu. Jika conflict, arahkan ke peninjauan. Hasil 404 belum membuktikan transaksi gagal. Periksa sesi dan ulang identik dengan kunci lama hanya ketika aman.

### Efek tunggal

Kunci shift, order, bagian dan saldo terkait dalam urutan tetap. Periksa harga dan stok terbaru. Simpan pembayaran, alokasi, jurnal kas, barang, struk, audit, outbox dan hasil dalam satu commit sesuai tahap. Cetak setelah commit. Jika printer mati, catat salinan dengan ID struk lama tanpa membuka laci atau memanggil pay kembali.

## QRIS dan verifikasi dana

### Buat niat transaksi

Simpan upaya dan reservasi sebelum menghubungi penyedia. Nomor order penyedia dipetakan ke payment_attempt.provider_ref. Jangan menyamakan ID upaya dengan ID pembayaran final. GET /payments/{id} menerima UUID upaya. Jika belum ada qr_payload, tunggu hasil melalui status_url.

### Penerimaan notifikasi

POST /hooks/midtrans menerima pesan penyedia tanpa cookie kasir. Ambil konfigurasi merchant dari referensi internal yang sesuai. Verifikasi keaslian melalui backend dan cocokkan ID order penyedia, transaksi, merchant, nominal eksak serta mata uang. Simpan inbox yang tahan gagal sebelum memberikan 200. Jika penyimpanan gagal, berikan 503.

### Keputusan pembayaran

Untuk jalur QRIS rujukan SDD V26, periksa settlement dan fraud_status accept pada hasil yang sah. Bukti pelanggan, respons 200 webhook dan penghitung lokal tidak membuktikan lunas. Status ambigu tetap menahan bagian. Verifikasi perilaku masing-masing akun di sandbox sebelum menetapkan pemetaan final.

### Urutan terbalik

Jangan turunkan sukses dengan pending yang datang terlambat. Deduplicasi menurut identitas event atau transaksi dan jenis perubahan. Penerimaan kedua yang berbeda tetap dicatat sebagai dana belum teralokasi bila tagihan sudah tertutup. Buat kasus peninjauan tanpa menggandakan stok keluar.

### Rekonsiliasi

Jika koneksi putus setelah penyedia sukses, worker mengecek upaya lama. Periksa satu pembayaran dan alokasi. Cocokkan pembayaran dengan batch pencairan, biaya aktual dan mutasi bank. Selisih tetap terpisah dari kas shift. Contoh webhook Postman sengaja memakai bukti palsu untuk uji penolakan.

## Sinkronisasi dan Socket.IO

### Hak jual lokal

Saat online, sisihkan jatah untuk perangkat, epoch dan shift yang sah. Usulan batas awal per terminal dan shift adalah 2 jam, 100 struk atau Rp5 juta. Hentikan ketika salah satu tercapai. Batas ini perlu persetujuan merchant. Batasi transaksi lokal pada tunai dan SKU yang memiliki jatah.

### Tulis sebelum mencetak

Di Dexie, simpan operasi, urutan, harga, versi aturan, rincian tunai, mutasi, struk, pengurangan kuota dan antrean dalam satu transaksi. Kunci penulis lintas tab. Jika penyimpanan penuh, jangan mengaku berhasil. Setelah tersimpan tampilkan “Lunas tunai · belum sinkron”.

### Pulihkan urutan 17–19

Kirim satu grant per POST /sync/batches. Idempotency-Key luar mengidentifikasi batch. Masing-masing transaksi memegang operation_id sendiri. Bila 17 dan 18 tersimpan lalu koneksi putus, ulangi batch identik. Harapkan duplicate, duplicate, applied dan ack_through 19. Batasi 100 operasi per batch dalam rancangan ini.

### Jeda dan konflik

Jika 18 hilang, kembalikan gap dengan expected_seq 18. Jangan melewati lubang. Untuk konflik, tahan bukti sampai diselesaikan oleh pihak berizin. Jangan lepaskan kuota hanya karena kedaluwarsa. Tutup shift setelah antrean selesai, hak tulis ditutup dan selisih ditinjau.

### Pembaruan langsung

Outbox menyimpan event internal. Kanal usulan pos.changed hanya mengirim proyeksi minimum yang lolos pemeriksaan izin. Gunakan event_id untuk deduplikasi. Abaikan versi lama. Jika versi melompat atau koneksi pulih, baca ulang lewat REST. Jangan meneruskan seluruh outbox ke browser. Spesifikasi Event disertakan dalam x-socket-io.

### Contoh respons sinkronisasi


```json
{
  "device_id": "acd288dc-b0da-5deb-b9ea-1bf11717f257",
  "epoch": "1",
  "ack_through": "19",
  "results": [
    {
      "seq": "17",
      "operation_id": "7cb7ba53-96f6-5eee-ba03-84b221c97c68",
      "receipt_no": "A-A1-03-00017",
      "status": "duplicate"
    },
    {
      "seq": "18",
      "operation_id": "c7651c95-bc8d-5dd0-87a2-4d631b030467",
      "receipt_no": "A-A1-03-00018",
      "status": "duplicate"
    },
    {
      "seq": "19",
      "operation_id": "3df20eae-79b8-56ae-a3cc-4fdcf911804b",
      "receipt_no": "A-A1-03-00019",
      "status": "applied"
    }
  ]
}
```


### Proyeksi event berizin


```json
{
  "event_id": "99d9afce-b256-5ebf-b64f-04b856f3da5b",
  "tenant_id": "102e4c7f-7397-57d4-b4f6-07e1af522497",
  "aggregate_id": "80569ba6-6db6-5f0c-af2a-fe6f6baa3ba9",
  "aggregate_version": "1",
  "type": "tenant.created",
  "schema_version": "1",
  "occurred_at": "2026-12-28T09:00:00+07:00",
  "correlation_id": "Contoh",
  "payload": {
    "reload": "true"
  }
}
```


## Menjalankan pemeriksaan

### Berkas dan perintah

Ekstrak ZIP. Di lingkungan Python terpisah, jalankan python -m pip install -r requirements.txt lalu python verify_contract.py. Pemeriksa membaca YAML, JSON, CSV dan Postman dari folder yang sama. Uji ini tidak mengirim permintaan ke penyedia atau terminal.

### Postman untuk sandbox

Impor postman_collection.json. Ganti baseUrl hingga /api/v1, origin tanpa path, cookie uji dan csrfToken. Isi ID dari fixture. Jangan gunakan data produksi. Folder merupakan contoh per operasi, sehingga menjalankan semua folder berurutan bukan pengujian end-to-end. Gunakan UUID baru untuk setiap aksi baru.

### Jalankan folder 00

Siapkan order terbuka Rp42.000. Isi orderId, partId, orderVersion, operationId dan key_short dengan nilai sesuai data uji. Dua kunci harus berbeda. Jalankan empat request sesuai urutan. Harapkan 422 untuk Rp40.000, 201 untuk Rp50.000, 201 dengan ID lama saat diulang, lalu 409 saat nominal berubah dengan kunci lama.

### Arti hasil validasi

Validasi statis memeriksa sintaks OpenAPI, kesamaan YAML dan JSON, 200 contoh, 107 request koleksi, 16 input negatif, 38 fitur dan rujukan ke 58 skenario UAT. Validasi skema tidak memeriksa relasi saldo lintas baris, kecocokan sesi, versi atau efek nyata.

### Sebelum integrasi

Tinjau 61 rute usulan, nama cookie, cara memperoleh token, hak per endpoint, ID dan pemetaan kolom Drizzle. Uji data dua tenant dan dua register. Jalankan kasus kas dengan PostgreSQL nyata, pengujian kegagalan, perangkat dan QR sandbox. Bandingkan kontrak versi aktif dengan satu versi terminal sebelumnya.

## Penanganan galat


|HTTP | Kode | Tindakan |
| --- | --- | --- |
| 400 | INVALID_REQUEST | Perbaiki header dan sintaks JSON. |
| 401 | UNAUTHENTICATED | Verifikasi sesi atau bukti penyedia. |
| 403 | SCOPE_DENIED | Hentikan aksi dan periksa hak. |
| 404 | NOT_FOUND | Periksa konteks dan ID tanpa membuka data lain. |
| 409 | OP_CONFLICT | Bandingkan isi dengan permintaan pertama. |
| 409 | VERSION_STALE | Muat ulang versi dan minta konfirmasi. |
| 409 | STOCK_CONFLICT | Perbarui saldo dan koreksi jumlah. |
| 422 | TENDER_TOO_LOW | Tampilkan shortfall dan pertahankan keranjang. |
| 429 | RATE_LIMITED | Patuhi Retry-After bila tersedia. |
| 503 | TEMPORARY_UNAVAILABLE | Periksa hasil lama sebelum mencoba kembali. |


Nama kode lain pada fitur merujuk ke SDD. Sebagian menandai status proses atau masalah internal. Pemetaan setiap kode ke status HTTP perlu ditinjau.


```json
{
  "code": "TENDER_TOO_LOW",
  "message": "Uang kurang Rp2.000.",
  "request_id": "req-pos-001",
  "retryable": false,
  "details": {
    "shortfall": "2000",
    "currency": "IDR"
  }
}
```


## Katalog operasi

Kolom input dan hasil merujuk ke components.schemas dalam OpenAPI. Tanda ? berarti opsional. Rute GET memakai parameter path dan query. Referensi event berlaku di tingkat fitur.

<a id="fr-org"></a>

### FR-ORG · Pendaftaran usaha

P0 · Pemilik · SDD V03 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/tenants | createTenant | SDD | Pemilik | CreateTenantInput | 201 | CreateTenantResult |


**Input utama**  name, profiles, timezone, locale

**Hasil utama**  tenant_id, membership_id, outlet_id, onboarding_step

**Proses**  Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan.

**Penanganan kegagalan**  EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan.

**Kriteria penerimaan**  Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

**Tabel**  tenant, membership, outlet, onboarding_step

**Event domain**  tenant.created · **Regresi**  UAT-01

<a id="fr-iam"></a>

### FR-IAM · Akses dan identitas

P0 · Pemilik · SDD V03 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/memberships/{id}/roles | changeRoles | SDD | Pemilik | ChangeRolesInput | 200 | ChangeRolesResult |
| GET /api/v1/session | getSession | Usulan | Pengguna terverifikasi | — | 200 | GetSessionResult |
| POST /api/v1/session/scope | selectScope | Usulan | Anggota | SelectScopeInput | 200 | SelectScopeResult |
| POST /api/v1/invitations | inviteStaff | Usulan | Pemilik | InviteStaffInput | 201 | InviteStaffResult |
| POST /api/v1/sessions/{id}/revoke | revokeSession | Usulan | Pemilik | RevokeSessionInput | 200 | RevokeSessionResult |


**Input utama**  roles, outlets, expected_version

**Hasil utama**  membership_id, version, authz_version

**Proses**  Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor.

**Penanganan kegagalan**  LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat.

**Kriteria penerimaan**  Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

**Tabel**  membership, role_assignment, session_revocation

**Event domain**  membership.changed · **Regresi**  UAT-01, UAT-02, UAT-56

<a id="fr-out"></a>

### FR-OUT · Outlet dan lokasi stok

P0 · Pemilik · SDD V04 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/outlets/{id}/archive | archiveOutlet | SDD | Pemilik | ArchiveOutletInput | 200 | ArchiveOutletResult |
| POST /api/v1/outlets | createOutlet | Usulan | Pemilik | CreateOutletInput | 201 | CreateOutletResult |
| GET /api/v1/outlets | listOutlets | Usulan | Pemilik | — | 200 | ListOutletsResult |


**Input utama**  expected_version, reason

**Hasil utama**  outlet_id, archived_at, version

**Proses**  Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama.

**Penanganan kegagalan**  OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404.

**Kriteria penerimaan**  Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

**Tabel**  outlet, stock_location, outlet_policy

**Event domain**  outlet.archived · **Regresi**  UAT-01, UAT-36, UAT-48

<a id="fr-dev"></a>

### FR-DEV · Registrasi terminal

P0 · Kepala toko · SDD V04 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/registers/{id}/pair | pairRegister | SDD | Kepala toko | PairRegisterInput | 201 | PairRegisterResult |
| POST /api/v1/registers | createRegister | Usulan | Kepala toko | CreateRegisterInput | 201 | CreateRegisterResult |
| POST /api/v1/registers/{id}/pair-tokens | issuePairToken | Usulan | Kepala toko | IssuePairTokenInput | 201 | IssuePairTokenResult |
| POST /api/v1/devices/{id}/block | blockDevice | Usulan | Kepala toko | BlockDeviceInput | 200 | BlockDeviceResult |


**Input utama**  token, drawer_id, device_key_id

**Hasil utama**  register_id, device_id, epoch

**Proses**  Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline.

**Penanganan kegagalan**  DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko.

**Kriteria penerimaan**  Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

**Tabel**  register, device_binding, drawer, device_epoch

**Event domain**  register.paired · **Regresi**  UAT-09, UAT-44, UAT-51, UAT-52

<a id="fr-cat"></a>

### FR-CAT · Katalog dan impor

P0 · Admin katalog · SDD V05 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/imports/{id}/publish | publishCatalog | SDD | Admin katalog | PublishCatalogInput | 200 | PublishCatalogResult |
| POST /api/v1/imports | previewImport | Usulan | Admin katalog | PreviewImportInput | 201 | PreviewImportResult |
| GET /api/v1/products | listProducts | Usulan | Kasir | — | 200 | ListProductsResult |


**Input utama**  preview_version, file_id, mode

**Hasil utama**  catalog_version, imported

**Proses**  Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah.

**Penanganan kegagalan**  IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang.

**Kriteria penerimaan**  Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

**Tabel**  import_row, product, variant, barcode, catalog_version

**Event domain**  catalog.published · **Regresi**  UAT-03, UAT-04, UAT-10

<a id="fr-prc"></a>

### FR-PRC · Satuan dan harga bertingkat

P0 · Admin katalog · SDD V05 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/prices/versions | publishPrice | SDD | Admin katalog | PublishPriceInput | 201 | PublishPriceResult |
| GET /api/v1/prices/{id} | getPrice | Usulan | Kasir | — | 200 | CatalogItem |


**Input utama**  variant, unit, tier, window, currency, amount

**Hasil utama**  price_version, valid_from

**Proses**  Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual.

**Penanganan kegagalan**  PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online.

**Kriteria penerimaan**  Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

**Tabel**  unit_conversion, price_rule, price_version

**Event domain**  price.published · **Regresi**  UAT-10, UAT-12, UAT-18, UAT-57

<a id="fr-sup"></a>

### FR-SUP · Pemasok dan pesanan beli

P0 · Pembelian · SDD V06 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/purchase-orders/{id}/submit | submitPO | SDD | Pembelian | SubmitPOInput | 200 | SubmitPOResult |
| POST /api/v1/suppliers | createSupplier | Usulan | Pembelian | CreateSupplierInput | 201 | CreateSupplierResult |
| POST /api/v1/purchase-orders | createPO | Usulan | Pembelian | CreatePOInput | 201 | CreatePOResult |
| POST /api/v1/purchase-orders/{id}/approve | approvePO | Usulan | Kepala toko | ApprovePOInput | 200 | ApprovePOResult |


**Input utama**  supplier_id, lines, expected_version, currency

**Hasil utama**  purchase_order_id, version, state

**Proses**  Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup.

**Penanganan kegagalan**  PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan.

**Kriteria penerimaan**  Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

**Tabel**  supplier, purchase_order, po_line, approval

**Event domain**  po.submitted · **Regresi**  UAT-05

<a id="fr-rcv"></a>

### FR-RCV · Penerimaan dan klaim

P0 · Petugas stok · SDD V06 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/purchase-orders/{id}/receipts | receivePO | SDD | Petugas stok | ReceivePOInput | 201 | ReceivePOResult |
| POST /api/v1/goods-receipts/{id}/claims | claimDamage | Usulan | Petugas stok | ClaimDamageInput | 201 | ClaimDamageResult |


**Input utama**  delivery_ref, good, damaged, costs, currency, approval_id?

**Hasil utama**  goods_receipt_id, version, received, damaged, outstanding

**Proses**  Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba.

**Penanganan kegagalan**  OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit.

**Kriteria penerimaan**  Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

**Tabel**  goods_receipt, receipt_line, supplier_claim, stock_move

**Event domain**  goods.received · **Regresi**  UAT-06, UAT-07, UAT-08

<a id="fr-lot"></a>

### FR-LOT · Lot, masa simpan dan nomor seri

P1 · Petugas stok · SDD V07 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/lots/{id}/hold | holdLot | SDD | Petugas stok | HoldLotInput | 200 | HoldLotResult |


**Input utama**  reason, expected_version, scope

**Hasil utama**  lot_id, version, held

**Proses**  Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline.

**Penanganan kegagalan**  LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka.

**Kriteria penerimaan**  Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

**Tabel**  lot, serial_unit, stock_hold, sale_line_lot

**Event domain**  lot.held · **Regresi**  UAT-07, UAT-10

<a id="fr-stk"></a>

### FR-STK · Kartu stok dan opname

P0 · Petugas stok · SDD V07 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/counts/{id}/approve | approveCount | SDD | Petugas stok | ApproveCountInput | 200 | ApproveCountResult |
| GET /api/v1/stock-movements | listMovements | Usulan | Petugas stok | — | 200 | ListMovementsResult |
| POST /api/v1/counts | beginCount | Usulan | Petugas stok | BeginCountInput | 201 | BeginCountResult |


**Input utama**  cutoff_seq, counted, approval_id

**Hasil utama**  count_id, document_id, version, posted_at

**Proses**  Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali.

**Penanganan kegagalan**  COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat.

**Kriteria penerimaan**  Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

**Tabel**  stock_count, count_line, stock_balance, stock_move

**Event domain**  count.posted · **Regresi**  UAT-34, UAT-40

<a id="fr-trf"></a>

### FR-TRF · Transfer antarlokasi

P0 · Petugas stok · SDD V08 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/transfers/{id}/receive | receiveTransfer | SDD | Petugas stok | ReceiveTransferInput | 201 | ReceiveTransferResult |
| POST /api/v1/transfers | createTransfer | Usulan | Petugas stok | CreateTransferInput | 201 | CreateTransferResult |
| POST /api/v1/transfers/{id}/dispatch | dispatchTransfer | Usulan | Petugas stok | DispatchTransferInput | 200 | DispatchTransferResult |


**Input utama**  lines, receipt_ref, expected_version

**Hasil utama**  transfer_id, transfer_receipt_id, version, state

**Proses**  Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka.

**Penanganan kegagalan**  TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama.

**Kriteria penerimaan**  Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

**Tabel**  transfer_line, transfer_receipt, stock_move, transit_balance

**Event domain**  transfer.received · **Regresi**  UAT-48

<a id="fr-shf"></a>

### FR-SHF · Buka shift dan laci

P0 · Kasir · SDD V08 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/shifts | openShift | SDD | Kasir | OpenShiftInput | 201 | OpenShiftResult |
| GET /api/v1/shifts/{id} | getShift | Usulan | Kasir | — | 200 | GetShiftResult |


**Input utama**  register_id, opening_cash, currency, business_date

**Hasil utama**  shift_id, version, state

**Proses**  Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan.

**Penanganan kegagalan**  SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil.

**Kriteria penerimaan**  Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

**Tabel**  shift, drawer, opening_count, cash_move

**Event domain**  shift.opened · **Regresi**  UAT-09, UAT-35

<a id="fr-sal"></a>

### FR-SAL · Keranjang dan pemindaian

P0 · Kasir · SDD V09 · DDS D28


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/orders | createOrder | SDD | Kasir | CreateOrderInput | 201 | OrderSummary |
| GET /api/v1/orders/{id} | getOrder | Usulan | Kasir | — | 200 | OrderSummary |
| POST /api/v1/orders/{id}/lines | updateCart | Usulan | Kasir | UpdateCartInput | 200 | OrderSummary |
| POST /api/v1/orders/{id}/hold | holdOrder | Usulan | Kasir | HoldOrderInput | 200 | HoldOrderResult |
| POST /api/v1/orders/{id}/resume | resumeOrder | Usulan | Kasir | ResumeOrderInput | 200 | OrderSummary |


**Input utama**  client_id, shift_id, lines, price_version

**Hasil utama**  order_id, version, state, currency, total, balance_due, part_id, lines, parts?, warnings?

**Proses**  Validasi unit, katalog dan scope. Simpan salinan harga serta faktor. Tahan ritel tanpa reservasi. Resume lewat versi terbaru dan beri selisih. Bekukan isi saat ada upaya aktif.

**Penanganan kegagalan**  ORDER_LOCKED ketika pembayaran berlangsung. STOCK_CONFLICT bila jumlah bebas berubah sebelum finalisasi.

**Kriteria penerimaan**  Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.

**Tabel**  sales_order, sale_line, order_snapshot

**Event domain**  order.created · **Regresi**  UAT-10, UAT-12, UAT-44, UAT-49

<a id="fr-dsc"></a>

### FR-DSC · Diskon, voucher dan paket

P0 · Kepala toko · SDD V09 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/orders/{id}/discounts | applyDiscount | SDD | Kepala toko | ApplyDiscountInput | 200 | OrderSummary |
| POST /api/v1/orders/{id}/discount-requests | requestDiscount | Usulan | Kasir | RequestDiscountInput | 201 | RequestDiscountResult |
| POST /api/v1/approvals/{id}/decisions | decideApproval | Usulan | Kepala toko | DecideApprovalInput | 200 | DecideApprovalResult |


**Input utama**  promo_id?, approval_id?, expected_version, amount?, currency

**Hasil utama**  order_id, version, state, currency, total, balance_due, part_id, lines, parts?, warnings?

**Proses**  Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval.

**Penanganan kegagalan**  APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline.

**Kriteria penerimaan**  Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

**Tabel**  discount_allocation, redemption, approval

**Event domain**  discount.applied · **Regresi**  UAT-11, UAT-17

<a id="fr-tax"></a>

### FR-TAX · Pajak, biaya layanan dan struk

P0 · Keuangan · SDD V10 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/tax-profiles/{id}/publish | publishTax | SDD | Keuangan | PublishTaxInput | 200 | PublishTaxResult |


**Input utama**  basis, rates, rounding, valid_from

**Hasil utama**  tax_version, valid_from

**Proses**  Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber.

**Penanganan kegagalan**  TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis.

**Kriteria penerimaan**  Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

**Tabel**  tax_rule, service_charge_rule, receipt_template

**Event domain**  tax.published · **Regresi**  UAT-17, UAT-18

<a id="fr-csh"></a>

### FR-CSH · Pembayaran tunai dan bukti jual

P0 · Kasir · SDD V10 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/orders/{id}/pay | payOrder | SDD | Kasir | PaymentInput | 201, 202 | PaymentResult / Pending |
| GET /api/v1/operations/{operation_id} | getOperation | SDD | Pemilik operasi | — | 200 | OperationResult |
| GET /api/v1/orders/{id}/receipt | getReceipt | Usulan | Kasir | — | 200 | Receipt |
| POST /api/v1/orders/{id}/receipt/copies | reprintReceipt | Usulan | Kasir | ReprintReceiptInput | 201 | ReprintReceiptResult |


**Input utama**  operation_id, expected_version, part_id, currency, channel, amount, tendered

**Hasil utama**  Paid / Partial

**Proses**  Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit.

**Penanganan kegagalan**  TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru.

**Kriteria penerimaan**  Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

**Tabel**  payment, payment_allocation, cash_move, receipt, stock_move

**Event domain**  cash.accepted · **Regresi**  UAT-13, UAT-14, UAT-15, UAT-16

<a id="fr-qrp"></a>

### FR-QRP · Pembayaran QRIS dinamis

P0 · Kasir · SDD V11 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/orders/{id}/pay | payOrder | SDD | Kasir | PaymentInput | 201, 202 | PaymentResult / Pending |
| GET /api/v1/payments/{id} | getPayment | SDD | Kasir | — | 200 | PaymentStatus |
| POST /api/v1/hooks/midtrans | receiveMidtrans | SDD | Midtrans | MidtransNotice | 200 | ReceiveMidtransResult |
| POST /api/v1/payments/{id}/cancel | cancelAttempt | Usulan | Kasir | CancelAttemptInput | 202 | CancelAttemptResult |


**Input utama**  operation_id, expected_version, part_id, currency, channel, amount

**Hasil utama**  order_id, attempt_id, status, currency, amount, status_url, expires_at?, qr_payload?

**Proses**  Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans.

**Penanganan kegagalan**  PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau.

**Kriteria penerimaan**  Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

**Tabel**  payment_attempt, stock_reservation, provider_inbox

**Event domain**  payment.updated · **Regresi**  UAT-19, UAT-20, UAT-21, UAT-22, UAT-23, UAT-24, UAT-25, UAT-26

<a id="fr-pay"></a>

### FR-PAY · Pembayaran campuran dan EDC

P1 · Kasir · SDD V11 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/orders/{id}/pay | payOrder | SDD | Kasir | PaymentInput | 201, 202 | PaymentResult / Pending |


**Input utama**  operation_id, expected_version, part_id, currency, channel, amount, terminal_ref, proof_id

**Hasil utama**  Paid / Partial

**Proses**  Hitung saldo per bagian di bawah lock. Kunci referensi EDC per merchant dan terminal sesuai bukti. Pertahankan pembayaran sah jika kanal kedua gagal. Rekap semua bagian pada order.

**Penanganan kegagalan**  PART_ALREADY_PAID atau EDC_REF_USED. Periksa penyesuaian kredit bila nilai melebihi saldo.

**Kriteria penerimaan**  Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

**Tabel**  bill_part, payment, payment_allocation, tender_evidence

**Event domain**  tender.allocated · **Regresi**  UAT-14, UAT-23, UAT-26

<a id="fr-ret"></a>

### FR-RET · Retur, penukaran dan refund

P0 · Kepala toko · SDD V12 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/returns | requestReturn | SDD | Kepala toko | RequestReturnInput | 201 | RequestReturnResult |
| POST /api/v1/returns/{id}/inspect | inspectReturn | Usulan | Kepala toko | InspectReturnInput | 200 | InspectReturnResult |
| POST /api/v1/returns/{id}/approve | approveReturn | Usulan | Kepala toko | ApproveReturnInput | 200 | ApproveReturnResult |
| POST /api/v1/returns/{id}/dispose | disposeReturn | Usulan | Kepala toko | DisposeReturnInput | 200 | DisposeReturnResult |
| POST /api/v1/returns/{id}/refunds | createRefund | Usulan | Keuangan | CreateRefundInput | 202 | CreateRefundResult |
| GET /api/v1/refunds/{id} | getRefund | Usulan | Keuangan | — | 200 | GetRefundResult |


**Input utama**  sale_line_id, qty, disposition, reason, approval_id

**Hasil utama**  return_id, state, refund_state?

**Proses**  Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar.

**Penanganan kegagalan**  RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang.

**Kriteria penerimaan**  Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

**Tabel**  return_line, refund, refund_allocation, stock_move

**Event domain**  return.accepted · **Regresi**  UAT-29, UAT-30, UAT-31, UAT-32, UAT-33

<a id="fr-mov"></a>

### FR-MOV · Kas masuk dan keluar

P0 · Kasir · SDD V12 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/shifts/{id}/movements | moveCash | SDD | Kasir | MoveCashInput | 201 | MoveCashResult |


**Input utama**  direction, category, currency, amount, proof_id, approval_id, reason?

**Hasil utama**  cash_move_id, shift_id, version

**Proses**  Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli.

**Penanganan kegagalan**  DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih.

**Kriteria penerimaan**  Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

**Tabel**  cash_move, approval_use, attachment_link

**Event domain**  cash.moved · **Regresi**  UAT-35

<a id="fr-cls"></a>

### FR-CLS · Tutup shift dan tanggal usaha

P0 · Kepala toko · SDD V13 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/shifts/{id}/close | closeShift | SDD | Kepala toko | CloseShiftInput | 200 | CloseShiftResult |
| POST /api/v1/shifts/{id}/counting | beginClosing | Usulan | Kasir | BeginClosingInput | 200 | BeginClosingResult |
| POST /api/v1/day-closures | closeDay | Usulan | Kepala toko | CloseDayInput | 201 | CloseDayResult |


**Input utama**  counts, currency, reason?, last_seq, expected_version

**Hasil utama**  shift_id, version, state, discrepancy, currency

**Proses**  Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register.

**Penanganan kegagalan**  SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal.

**Kriteria penerimaan**  Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

**Tabel**  closing_count, shift_close, day_close, discrepancy

**Event domain**  shift.closed · **Regresi**  UAT-35, UAT-36, UAT-42, UAT-53

<a id="fr-rec"></a>

### FR-REC · Rekonsiliasi pencairan

P0 · Keuangan · SDD V13 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/settlements/{id}/match | matchPayout | SDD | Keuangan | MatchPayoutInput | 200 | MatchPayoutResult |


**Input utama**  batch_ref, payment_refs, bank_line_id

**Hasil utama**  batch_id, state, difference, currency

**Proses**  Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut.

**Penanganan kegagalan**  PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan.

**Kriteria penerimaan**  Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

**Tabel**  payout_batch, payout_line, bank_match, fee_component

**Event domain**  payout.matched · **Regresi**  UAT-27, UAT-28, UAT-36

<a id="fr-off"></a>

### FR-OFF · Penjualan offline terbatas

P0 · Kasir · SDD V14 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/sync/batches | syncBatch | SDD | Kasir | SyncBatchInput | 200 | AckList |
| POST /api/v1/offline-grants | issueGrant | Usulan | Kasir | IssueGrantInput | 201 | IssueGrantResult |
| GET /api/v1/devices/{id}/sync-cursor | getCursor | Usulan | Kasir | — | 200 | GetCursorResult |
| POST /api/v1/offline-grants/{id}/release | releaseGrant | Usulan | Kasir | ReleaseGrantInput | 200 | ReleaseGrantResult |
| POST /api/v1/sync/conflicts/{id}/resolve | resolveConflict | Usulan | Kepala toko | ResolveConflictInput | 200 | ResolveConflictResult |


**Input utama**  device_id, grant_id, epoch, operations

**Hasil utama**  device_id, epoch, ack_through, results

**Proses**  Proses urut, satu transaksi per operasi. Cek identitas, versi, kuota dan saldo jatah. ACK untuk urutan berkesinambungan saja. Kirim hasil dan referensi bukti per ID.

**Penanganan kegagalan**  SEQ_GAP menghentikan operasi berikut. OP_CONFLICT mengarantina identitas ganda dengan isi berbeda.

**Kriteria penerimaan**  Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.

**Tabel**  offline_grant, grant_line, sync_operation, device_cursor

**Event domain**  sync.applied · **Regresi**  UAT-37, UAT-38, UAT-39, UAT-40, UAT-41, UAT-42, UAT-43, UAT-50, UAT-51, UAT-57, UAT-58

<a id="fr-crm"></a>

### FR-CRM · Pelanggan dan program loyalitas

P1 · Kasir · SDD V14 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/members/{id}/redemptions | redeemPoints | SDD | Kasir | RedeemPointsInput | 201 | RedeemPointsResult |
| POST /api/v1/members | createMember | Usulan | Kasir | CreateMemberInput | 201 | CreateMemberResult |
| POST /api/v1/members/{id}/consents | changeConsent | Usulan | Kasir | ChangeConsentInput | 201 | ChangeConsentResult |


**Input utama**  order_id, points, expected_version

**Hasil utama**  redemption_id, version, remaining

**Proses**  Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil.

**Penanganan kegagalan**  POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre.

**Kriteria penerimaan**  Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

**Tabel**  customer, consent, points_ledger, points_balance

**Event domain**  points.redeemed · **Regresi**  UAT-01, UAT-31

<a id="fr-rep"></a>

### FR-REP · Dasbor dan laporan operasional

P0 · Pemilik · SDD V15 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/reports/exports | buildExport | SDD | Pemilik | BuildExportInput | 202 | BuildExportResult |
| GET /api/v1/reports/exports/{id} | getExport | Usulan | Pemilik | — | 200 | ExportRow |
| GET /api/v1/reports/sales | salesSummary | Usulan | Pemilik | — | 200 | SalesSummaryResult |


**Input utama**  report_key, filters, business_date, as_of

**Hasil utama**  job_id, status, status_url

**Proses**  Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data.

**Penanganan kegagalan**  EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah.

**Kriteria penerimaan**  Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

**Tabel**  report_job, projection_cursor, file_grant

**Event domain**  export.ready · **Regresi**  UAT-01, UAT-18, UAT-36, UAT-43, UAT-56

<a id="fr-aud"></a>

### FR-AUD · Audit dan pemberitahuan

P0 · Pemilik · SDD V15 · DDS D29


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| GET /api/v1/audit-events | readAudit | SDD | Pemilik | — | 200 | ReadAuditResult |


**Input utama**  Tanpa body

**Hasil utama**  items, next_cursor

**Proses**  Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif.

**Penanganan kegagalan**  NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal.

**Kriteria penerimaan**  Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

**Tabel**  audit_event, notification_job, delivery_attempt

**Event domain**  audit.recorded · **Regresi**  UAT-02, UAT-11, UAT-56

<a id="fr-bil"></a>

### FR-BIL · Langganan platform

P0 · Pemilik · SDD V16 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/subscriptions/{id}/change | changePlan | SDD | Pemilik | ChangePlanInput | 200 | ChangePlanResult |
| GET /api/v1/subscriptions/{id} | getPlan | Usulan | Pemilik | — | 200 | GetPlanResult |


**Input utama**  target_plan, effective_date, invoice_ref

**Hasil utama**  subscription_id, version, effective_date

**Proses**  Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko.

**Penanganan kegagalan**  PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah.

**Kriteria penerimaan**  Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

**Tabel**  subscription, platform_invoice, entitlement, quota_usage

**Event domain**  entitlement.changed · **Regresi**  UAT-52, UAT-53

<a id="fr-ops"></a>

### FR-OPS · Pengelolaan SaaS dan bantuan

P0 · Admin platform · SDD V16 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/support-grants | grantSupport | SDD | Admin platform | GrantSupportInput | 201 | GrantSupportResult |
| POST /api/v1/support-grants/{id}/revoke | revokeGrant | Usulan | Admin platform | RevokeGrantInput | 200 | RevokeGrantResult |


**Input utama**  ticket_id, scope, expires_at, approver

**Hasil utama**  grant_id, expires_at

**Proses**  Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan.

**Penanganan kegagalan**  GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening.

**Kriteria penerimaan**  Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

**Tabel**  support_ticket, access_grant, access_audit

**Event domain**  support.granted · **Regresi**  UAT-01, UAT-02, UAT-56, UAT-58

<a id="fr-rtl"></a>

### FR-RTL · Label, garansi dan pesanan khusus

P1 · Staf ritel · SDD V17 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/preorders/{id}/handover | fulfillPreorder | SDD | Staf ritel | FulfillPreorderInput | 200 | FulfillPreorderResult |
| POST /api/v1/preorders | createPreorder | Usulan | Staf ritel | CreatePreorderInput | 201 | CreatePreorderResult |


**Input utama**  serial_ids, deposit_id?, proof_id

**Hasil utama**  preorder_id, delivered_at

**Proses**  Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian.

**Penanganan kegagalan**  SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP.

**Kriteria penerimaan**  Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

**Tabel**  preorder, serial_assignment, warranty, trade_in_receipt

**Event domain**  preorder.handed_over · **Regresi**  UAT-16, UAT-18, UAT-47

<a id="fr-mnu"></a>

### FR-MNU · Menu, resep dan pilihan

P0 · Manajer F&B · SDD V17 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/recipes/{id}/publish | publishRecipe | SDD | Manajer F&B | PublishRecipeInput | 201 | PublishRecipeResult |
| POST /api/v1/recipes | createRecipe | Usulan | Manajer F&B | CreateRecipeInput | 201 | CreateRecipeResult |


**Input utama**  yield_qty, components, modifiers

**Hasil utama**  recipe_id, recipe_version

**Proses**  Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim.

**Penanganan kegagalan**  RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap.

**Kriteria penerimaan**  Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

**Tabel**  recipe_version, ingredient_line, modifier_rule

**Event domain**  recipe.published · **Regresi**  UAT-45

<a id="fr-kit"></a>

### FR-KIT · Tiket dapur, bar dan antrean

P0 · Petugas dapur · SDD V18 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/tickets/{id}/start | startTicket | SDD | Petugas dapur | StartTicketInput | 200 | StartTicketResult |
| POST /api/v1/tickets | createTicket | Usulan | Petugas dapur | CreateTicketInput | 201 | CreateTicketResult |
| POST /api/v1/tickets/{id}/ready | readyTicket | Usulan | Petugas dapur | ReadyTicketInput | 200 | ReadyTicketResult |


**Input utama**  station_id, revision, ticket_line_ids

**Hasil utama**  ticket_id, revision, state

**Proses**  Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua.

**Penanganan kegagalan**  STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru.

**Kriteria penerimaan**  Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

**Tabel**  kitchen_ticket, kitchen_ticket_line, ingredient_issue

**Event domain**  ticket.started · **Regresi**  UAT-45, UAT-46, UAT-55

<a id="fr-tbl"></a>

### FR-TBL · Meja, reservasi dan open bill

P0 · Pramusaji · SDD V18 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/bills/{id}/split | splitBill | SDD | Pramusaji | SplitBillInput | 200 | SplitBillResult |
| POST /api/v1/table-sessions | openTable | Usulan | Pramusaji | OpenTableInput | 201 | OpenTableResult |
| POST /api/v1/table-sessions/{id}/move | moveTable | Usulan | Pramusaji | MoveTableInput | 200 | MoveTableResult |


**Input utama**  parts, allocation_mode, expected_version, currency

**Hasil utama**  bill_id, version, parts, currency

**Proses**  Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai.

**Penanganan kegagalan**  BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok.

**Kriteria penerimaan**  Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

**Tabel**  dining_table, table_session, bill_part, item_allocation

**Event domain**  bill.split · **Regresi**  UAT-46, UAT-55

<a id="fr-ful"></a>

### FR-FUL · Kanal dan pemenuhan pesanan

P1 · Pramusaji · SDD V19 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/fulfillments/{id}/handover | handover | SDD | Pramusaji | HandoverInput | 200 | HandoverResult |
| POST /api/v1/fulfillments | createFulfillment | Usulan | Pramusaji | CreateFulfillmentInput | 201 | CreateFulfillmentResult |
| POST /api/v1/fulfillments/{id}/state | updateFulfillment | Usulan | Pramusaji | UpdateFulfillmentInput | 200 | UpdateFulfillmentResult |


**Input utama**  channel, courier_ref?, proof_id, expected_version

**Hasil utama**  fulfillment_id, version, state

**Proses**  Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan.

**Penanganan kegagalan**  COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan.

**Kriteria penerimaan**  Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

**Tabel**  fulfillment, dispatch_attempt, handover_evidence

**Event domain**  fulfillment.delivered · **Regresi**  UAT-45, UAT-55

<a id="fr-prd"></a>

### FR-PRD · Produksi batch dan limbah

P1 · Petugas produksi · SDD V19 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/production-batches/{id}/complete | completeBatch | SDD | Petugas produksi | CompleteBatchInput | 200 | CompleteBatchResult |
| POST /api/v1/production-batches | startProduction | Usulan | Petugas produksi | StartProductionInput | 201 | StartProductionResult |


**Input utama**  input_lots, output_qty, waste_qty

**Hasil utama**  batch_id, output_lot_id?, version

**Proses**  Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu.

**Penanganan kegagalan**  ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol.

**Kriteria penerimaan**  Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

**Tabel**  production_batch, material_issue, output_lot, waste_line

**Event domain**  production.completed · **Regresi**  UAT-45

<a id="fr-bkg"></a>

### FR-BKG · Jadwal, reservasi dan antrean

P0 · Resepsionis · SDD V20 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/bookings | reserveSlot | SDD | Resepsionis | ReserveSlotInput | 201 | ReserveSlotResult |
| POST /api/v1/bookings/{id}/confirm | confirmBooking | Usulan | Resepsionis | ConfirmBookingInput | 200 | ConfirmBookingResult |


**Input utama**  service_id, starts_at, resources, hold_until

**Hasil utama**  booking_id, version, state, hold_until

**Proses**  Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi.

**Penanganan kegagalan**  SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis.

**Kriteria penerimaan**  Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

**Tabel**  booking, resource_slot, waitlist_entry

**Event domain**  booking.held · **Regresi**  UAT-54

<a id="fr-job"></a>

### FR-JOB · Penerimaan dan perintah kerja

P0 · Petugas jasa · SDD V20 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/jobs/{id}/handover | handoverJob | SDD | Petugas jasa | HandoverJobInput | 200 | HandoverJobResult |
| POST /api/v1/jobs | createJob | Usulan | Petugas jasa | CreateJobInput | 201 | CreateJobResult |
| POST /api/v1/jobs/{id}/state | updateJob | Usulan | Petugas jasa | UpdateJobInput | 200 | UpdateJobResult |


**Input utama**  proof_id, claim_code, expected_version

**Hasil utama**  job_id, version, state

**Proses**  Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui.

**Penanganan kegagalan**  QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain.

**Kriteria penerimaan**  Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

**Tabel**  work_order, work_event, inspection, claim_redemption

**Event domain**  job.handed_over · **Regresi**  UAT-47, UAT-54

<a id="fr-dep"></a>

### FR-DEP · Uang muka dan paket layanan

P0 · Kasir · SDD V21 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/jobs/{id}/deposits | applyDeposit | SDD | Kasir | ApplyDepositInput | 201 | ApplyDepositResult |
| POST /api/v1/packages/{id}/usages | redeemSession | Usulan | Kasir | RedeemSessionInput | 201 | RedeemSessionResult |


**Input utama**  payment_id, amount, currency, job_version

**Hasil utama**  allocation_id, job_version, balance_due, currency

**Proses**  Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai.

**Penanganan kegagalan**  DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda.

**Kriteria penerimaan**  Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

**Tabel**  deposit_ledger, deposit_allocation, package_usage

**Event domain**  deposit.applied · **Regresi**  UAT-47

<a id="fr-com"></a>

### FR-COM · Komisi dan kinerja staf

P1 · Kepala toko · SDD V21 · DDS D30


|Operasi | operationId | Asal | Aktor | Input | HTTP | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| POST /api/v1/commission-runs/{id}/approve | approveCommission | SDD | Kepala toko | ApproveCommissionInput | 200 | ApproveCommissionResult |
| POST /api/v1/commission-runs | createRun | Usulan | Kepala toko | CreateRunInput | 201 | CreateRunResult |


**Input utama**  period, rule_version, service_lines

**Hasil utama**  run_id, version, state

**Proses**  Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut.

**Penanganan kegagalan**  WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah.

**Kriteria penerimaan**  Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

**Tabel**  commission_rule, contribution, commission_entry

**Event domain**  commission.approved · **Regresi**  UAT-47, UAT-54

## Kamus skema

Rincian tipe dan kewajiban field di tingkat objek. Terapkan juga aturan bersyarat, pola angka dan batas dalam OpenAPI.

### Ack

AckApplied / AckGap / AckConflict

### AckApplied


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| seq | Version | Ya |
| status | applied / duplicate | Ya |
| receipt_no | ReceiptNo | Ya |


### AckConflict


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| seq | Version | Ya |
| status | conflict | Ya |
| code | Text | Ya |
| conflict_id | Id | Ya |


### AckGap


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| seq | Version | Ya |
| status | gap | Ya |
| expected_seq | Version | Ya |
| code | SEQ_GAP | Ya |


### AckList


|Field | Tipe | Wajib |
| --- | --- | --- |
| device_id | Id | Ya |
| epoch | Version | Ya |
| ack_through | Seq | Ya |
| results | Ack[] (1–100) | Ya |


### ApplyDepositInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| payment_id | Id | Ya |
| amount | PositiveMoney | Ya |
| currency | Currency | Ya |
| job_version | Version | Ya |


### ApplyDepositResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| allocation_id | Id | Ya |
| job_version | Version | Ya |
| balance_due | Money | Ya |
| currency | Currency | Ya |


### ApplyDiscountInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| promo_id | Id | Tidak |
| approval_id | Id | Tidak |
| expected_version | Version | Ya |
| amount | PositiveMoney | Tidak |
| currency | Currency | Ya |


### ApproveCommissionInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| period | Period | Ya |
| rule_version | Version | Ya |
| service_lines | Contribution[] (1–200) | Ya |


### ApproveCommissionResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| run_id | Id | Ya |
| version | Version | Ya |
| state | approved | Ya |


### ApproveCountInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| cutoff_seq | Seq | Ya |
| counted | CountLine[] (1–200) | Ya |
| approval_id | Id | Ya |


### ApproveCountResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| count_id | Id | Ya |
| document_id | Id | Ya |
| version | Version | Ya |
| posted_at | Time | Ya |


### ApprovePOInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |
| approval_id | Id | Ya |


### ApprovePOResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| purchase_order_id | Id | Ya |
| version | Version | Ya |
| state | approved | Ya |


### ApproveReturnInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| approval_id | Id | Ya |
| expected_version | Version | Ya |


### ApproveReturnResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| return_id | Id | Ya |
| version | Version | Ya |
| state | approved | Ya |


### ArchiveOutletInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |
| reason | Text | Ya |


### ArchiveOutletResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| outlet_id | Id | Ya |
| archived_at | Time | Ya |
| version | Version | Ya |


### Attempt

pending / created / unknown / succeeded / failed / expired / cancelled

### AuditItem


|Field | Tipe | Wajib |
| --- | --- | --- |
| audit_id | Id | Ya |
| occurred_at | Time | Ya |
| actor_id | Id | Ya |
| aggregate_id | Id | Ya |
| action | Text | Ya |
| request_id | Text | Ya |


### BeginClosingInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |


### BeginClosingResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| shift_id | Id | Ya |
| version | Version | Ya |
| state | counting | Ya |


### BeginCountInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| location_id | Id | Ya |
| variant_ids | Id[] (1–200) | Ya |


### BeginCountResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| count_id | Id | Ya |
| cutoff_seq | Seq | Ya |
| version | Version | Ya |


### BlockDeviceInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| reason | Text | Ya |
| expected_version | Version | Ya |


### BlockDeviceResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| device_id | Id | Ya |
| blocked_at | Time | Ya |


### BookingTime

string

### BuildExportInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| report_key | Text | Ya |
| filters | Filter | Ya |
| business_date | Day | Ya |
| as_of | Time | Ya |


### BuildExportResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| job_id | Id | Ya |
| status | queued | Ya |
| status_url | Link | Ya |


### BuyLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| unit_id | Id | Ya |
| qty | Qty | Ya |
| unit_cost | Decimal | Ya |


### CancelAttemptInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| reason | Text | Ya |


### CancelAttemptResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| attempt_id | Id | Ya |
| status_url | Link | Ya |


### CashCount


|Field | Tipe | Wajib |
| --- | --- | --- |
| denomination | PositiveMoney | Ya |
| count | Count | Ya |


### CatalogItem


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| unit_id | Id | Ya |
| sku | Text | Ya |
| barcode | Text | Ya |
| name | Text | Ya |
| price | Money | Ya |
| currency | Currency | Ya |
| price_version | Version | Ya |
| available | Decimal | Ya |


### ChangeConsentInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| purpose | Text | Ya |
| granted | Flag | Ya |
| evidence_id | Id | Ya |


### ChangeConsentResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| consent_id | Id | Ya |
| version | Version | Ya |


### ChangePlanInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| target_plan | Text | Ya |
| effective_date | Day | Ya |
| invoice_ref | Text | Ya |


### ChangePlanResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| subscription_id | Id | Ya |
| version | Version | Ya |
| effective_date | Day | Ya |


### ChangeRolesInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| roles | Text[] (0–200) | Ya |
| outlets | Id[] (1–200) | Ya |
| expected_version | Version | Ya |


### ChangeRolesResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| membership_id | Id | Ya |
| version | Version | Ya |
| authz_version | Version | Ya |


### Channel

cash / qris / edc / transfer

### ClaimDamageInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| lines | ReceiptLine[] (1–200) | Ya |
| reason | Text | Ya |


### ClaimDamageResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| claim_id | Id | Ya |
| version | Version | Ya |


### CloseDayInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| outlet_id | Id | Ya |
| business_date | Day | Ya |
| approval_id | Id | Ya |


### CloseDayResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| day_close_id | Id | Ya |
| closed_at | Time | Ya |


### CloseShiftInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| counts | CashCount[] (1–200) | Ya |
| currency | Currency | Ya |
| reason | Text | Tidak |
| last_seq | Seq | Ya |
| expected_version | Version | Ya |


### CloseShiftResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| shift_id | Id | Ya |
| version | Version | Ya |
| state | closed / review | Ya |
| discrepancy | Delta | Ya |
| currency | Currency | Ya |


### CompleteBatchInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| input_lots | LotUse[] (1–200) | Ya |
| output_qty | Decimal | Ya |
| waste_qty | Decimal | Ya |


### CompleteBatchResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| batch_id | Id | Ya |
| output_lot_id | Id | Tidak |
| version | Version | Ya |


### ConfirmBookingInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |


### ConfirmBookingResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| booking_id | Id | Ya |
| version | Version | Ya |


### Contribution


|Field | Tipe | Wajib |
| --- | --- | --- |
| service_line_id | Id | Ya |
| shares | Share[] (1–200) | Ya |


### Cost


|Field | Tipe | Wajib |
| --- | --- | --- |
| freight | Money | Ya |
| adjustment | Delta | Ya |


### Count

integer

### CountLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| lot_id | Id | Tidak |
| qty | Decimal | Ya |


### CreateFulfillmentInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| channel | pickup / delivery / dine_in | Ya |
| due_at | Time | Ya |


### CreateFulfillmentResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| fulfillment_id | Id | Ya |
| version | Version | Ya |


### CreateJobInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| service_id | Id | Ya |
| order_id | Id | Ya |
| booking_id | Id | Tidak |


### CreateJobResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| job_id | Id | Ya |
| version | Version | Ya |
| state | received | Ya |


### CreateMemberInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| display_name | Text | Ya |


### CreateMemberResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| member_id | Id | Ya |
| version | Version | Ya |


### CreateOrderInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| client_id | Id | Ya |
| shift_id | Id | Ya |
| lines | Line[] (1–200) | Ya |
| price_version | Version | Ya |


### CreateOutletInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| name | Text | Ya |
| timezone | Zone | Ya |


### CreateOutletResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| outlet_id | Id | Ya |
| location_id | Id | Ya |
| version | Version | Ya |


### CreatePOInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| supplier_id | Id | Ya |
| location_id | Id | Ya |


### CreatePOResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| purchase_order_id | Id | Ya |
| version | Version | Ya |


### CreatePreorderInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| member_id | Id | Ya |
| lines | Line[] (1–200) | Ya |
| due_at | Time | Ya |


### CreatePreorderResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| preorder_id | Id | Ya |
| version | Version | Ya |


### CreateRecipeInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| name | Text | Ya |


### CreateRecipeResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| recipe_id | Id | Ya |
| version | Version | Ya |


### CreateRefundInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| payment_id | Id | Ya |
| amount | PositiveMoney | Ya |
| currency | Currency | Ya |
| approval_id | Id | Ya |


### CreateRefundResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| refund_id | Id | Ya |
| status_url | Link | Ya |


### CreateRegisterInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| outlet_id | Id | Ya |
| name | Text | Ya |
| drawer_name | Text | Ya |


### CreateRegisterResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| register_id | Id | Ya |
| drawer_id | Id | Ya |
| version | Version | Ya |


### CreateRunInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| period | Period | Ya |
| rule_version | Version | Ya |


### CreateRunResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| run_id | Id | Ya |
| version | Version | Ya |


### CreateSupplierInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| name | Text | Ya |


### CreateSupplierResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| supplier_id | Id | Ya |
| version | Version | Ya |


### CreateTenantInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| name | Text | Ya |
| profiles | Profile[] (1–200) | Ya |
| timezone | Zone | Ya |
| locale | string | Ya |


### CreateTenantResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| tenant_id | Id | Ya |
| membership_id | Id | Ya |
| outlet_id | Id | Ya |
| onboarding_step | Text | Ya |


### CreateTicketInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| sale_line_ids | Id[] (1–200) | Ya |
| station_id | Id | Ya |


### CreateTicketResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| ticket_id | Id | Ya |
| revision | Version | Ya |
| ticket_line_ids | Id[] (1–200) | Ya |


### CreateTransferInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| origin_id | Id | Ya |
| destination_id | Id | Ya |
| lines | Line[] (1–200) | Ya |


### CreateTransferResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| transfer_id | Id | Ya |
| version | Version | Ya |
| line_ids | Id[] (1–200) | Ya |


### Currency

IDR

### Cursor

['string', 'null']

### Day

string

### DecideApprovalInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| decision | approved / rejected | Ya |
| revision | Version | Ya |
| reason | Text | Ya |


### DecideApprovalResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| approval_id | Id | Ya |
| decision | approved / rejected | Ya |


### Decimal

string · `^(0|[1-9][0-9]{0,17})(\.[0-9]{1,6})?$`

### Delta

string · `^-?(0|[1-9][0-9]{0,18})$`

### Details


|Field | Tipe | Wajib |
| --- | --- | --- |
| shortfall | Money | Tidak |
| currency | Currency | Tidak |
| expected_seq | Version | Tidak |
| field | Text | Tidak |
| current_version | Version | Tidak |
| available | Decimal | Tidak |
| blockers | Text[] (0–200) | Tidak |


### DispatchTransferInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| approval_id | Id | Ya |
| expected_version | Version | Ya |


### DispatchTransferResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| transfer_id | Id | Ya |
| version | Version | Ya |
| state | in_transit | Ya |


### DisposeReturnInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |


### DisposeReturnResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| return_id | Id | Ya |
| state | disposed | Ya |


### Email

string

### Error


|Field | Tipe | Wajib |
| --- | --- | --- |
| code | string | Ya |
| message | Text | Ya |
| request_id | Text | Ya |
| operation_id | Id | Tidak |
| retryable | Flag | Ya |
| details | Details | Tidak |


### Event

Envelope outbox. Hanya proyeksi berizin yang dikirim ke ruang Socket.IO.


|Field | Tipe | Wajib |
| --- | --- | --- |
| event_id | Id | Ya |
| tenant_id | Id | Ya |
| outlet_id | Id | Tidak |
| aggregate_id | Id | Ya |
| aggregate_version | Version | Ya |
| type | EventName | Ya |
| schema_version | Version | Ya |
| occurred_at | Time | Ya |
| correlation_id | Text | Ya |
| payload | EventPayload | Ya |


### EventName

tenant.created / membership.changed / outlet.archived / register.paired / catalog.published / price.published / po.submitted / goods.received / lot.held / count.posted / transfer.received / shift.opened / order.created / discount.applied / tax.published / cash.accepted / payment.updated / tender.allocated / return.accepted / cash.moved / shift.closed / payout.matched / sync.applied / points.redeemed / export.ready / audit.recorded / entitlement.changed / support.granted / preorder.handed_over / recipe.published / ticket.started / bill.split / fulfillment.delivered / production.completed / booking.held / job.handed_over / deposit.applied / commission.approved

### EventPayload


|Field | Tipe | Wajib |
| --- | --- | --- |
| reload | true | Ya |


### ExportRow

Tautan diberi usia terbatas dan memerlukan otorisasi ulang.


|Field | Tipe | Wajib |
| --- | --- | --- |
| job_id | Id | Ya |
| status | queued / running / ready / failed | Ya |
| as_of | Time | Ya |
| download_path | Link | Tidak |
| expires_at | Time | Tidak |


### Filter


|Field | Tipe | Wajib |
| --- | --- | --- |
| outlet_id | Id | Tidak |
| cashier_id | Id | Tidak |
| sku | Text | Tidak |
| channel | Channel | Tidak |


### Flag

boolean

### FulfillPreorderInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| serial_ids | Id[] (0–200) | Ya |
| deposit_id | Id | Tidak |
| proof_id | Id | Ya |


### FulfillPreorderResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| preorder_id | Id | Ya |
| delivered_at | Time | Ya |


### GetCursorResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| device_id | Id | Ya |
| epoch | Version | Ya |
| ack_through | Seq | Ya |


### GetPlanResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| subscription_id | Id | Ya |
| plan | Text | Ya |
| register_limit | Count | Ya |
| version | Version | Ya |


### GetRefundResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| refund_id | Id | Ya |
| state | RefundState | Ya |
| amount | PositiveMoney | Ya |
| currency | Currency | Ya |


### GetSessionResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| subject_id | Text | Ya |
| membership_id | Id | Tidak |
| outlet_id | Id | Tidak |
| authz_version | Version | Tidak |
| permissions | Text[] (0–200) | Ya |


### GetShiftResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| shift_id | Id | Ya |
| state | ShiftState | Ya |
| version | Version | Ya |
| business_date | Day | Ya |


### GrantLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| qty | Qty | Ya |
| lot_id | Id | Tidak |


### GrantSupportInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| ticket_id | Id | Ya |
| scope | SupportScope[] (1–200) | Ya |
| expires_at | Time | Ya |
| approver | Id | Ya |


### GrantSupportResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| grant_id | Id | Ya |
| expires_at | Time | Ya |


### HandoverInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| channel | pickup / delivery / dine_in | Ya |
| courier_ref | Text | Tidak |
| proof_id | Id | Ya |
| expected_version | Version | Ya |


### HandoverJobInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| proof_id | Id | Ya |
| claim_code | Text | Ya |
| expected_version | Version | Ya |


### HandoverJobResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| job_id | Id | Ya |
| version | Version | Ya |
| state | delivered | Ya |


### HandoverResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| fulfillment_id | Id | Ya |
| version | Version | Ya |
| state | delivered | Ya |


### HoldLotInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| reason | Text | Ya |
| expected_version | Version | Ya |
| scope | outlet / tenant | Ya |


### HoldLotResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| lot_id | Id | Ya |
| version | Version | Ya |
| held | Flag | Ya |


### HoldOrderInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |


### HoldOrderResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| version | Version | Ya |
| state | held | Ya |


### Id

UUID objek. Identitas numerik lokal tidak berlaku lintas usaha.

string

### ImportIssue


|Field | Tipe | Wajib |
| --- | --- | --- |
| row | Count | Ya |
| field | Text | Ya |
| code | Text | Ya |


### Ingredient


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| unit_id | Id | Ya |
| qty | Qty | Ya |


### InspectReturnInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| condition | Text | Ya |
| proof_id | Id | Ya |
| expected_version | Version | Ya |


### InspectReturnResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| return_id | Id | Ya |
| state | inspected | Ya |
| version | Version | Ya |


### InviteStaffInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| email | Email | Ya |
| role | Text | Ya |
| outlet_id | Id | Ya |


### InviteStaffResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| invitation_id | Id | Ya |
| expires_at | Time | Ya |


### IssueGrantInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| device_id | Id | Ya |
| shift_id | Id | Ya |
| epoch | Version | Ya |
| lines | GrantLine[] (1–200) | Ya |


### IssueGrantResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| grant_id | Id | Ya |
| lines | GrantLine[] (1–200) | Ya |
| expires_at | Time | Ya |
| receipt_limit | Count | Ya |
| amount_limit | Money | Ya |
| currency | Currency | Ya |
| rule_version | Version | Ya |


### IssuePairTokenInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| drawer_id | Id | Ya |


### IssuePairTokenResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| token | Text | Ya |
| expires_at | Time | Ya |


### ItemShare


|Field | Tipe | Wajib |
| --- | --- | --- |
| sale_line_id | Id | Ya |
| qty | Qty | Ya |


### Line


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| unit_id | Id | Ya |
| qty | Qty | Ya |
| lot_id | Id | Tidak |
| serial_ids | Id[] (0–200) | Tidak |
| modifiers | Id[] (0–200) | Tidak |


### Link

string

### ListMovementsResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| items | Movement[] (0–200) | Ya |
| next_cursor | Cursor | Ya |


### ListOutletsResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| items | Outlet[] (0–200) | Ya |
| next_cursor | Cursor | Ya |


### ListProductsResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| items | CatalogItem[] (0–200) | Ya |
| next_cursor | Cursor | Ya |


### LotUse


|Field | Tipe | Wajib |
| --- | --- | --- |
| lot_id | Id | Ya |
| qty | Qty | Ya |


### MatchPayoutInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| batch_ref | Text | Ya |
| payment_refs | Text[] (1–200) | Ya |
| bank_line_id | Id | Ya |


### MatchPayoutResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| batch_id | Id | Ya |
| state | matched / review | Ya |
| difference | Delta | Ya |
| currency | Currency | Ya |


### MidtransNotice


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Text | Ya |
| transaction_id | Text | Ya |
| transaction_status | string | Ya |
| status_code | string | Ya |
| gross_amount | string | Ya |
| signature_key | string | Ya |
| payment_type | string | Ya |
| currency | Currency | Tidak |
| merchant_id | Text | Tidak |
| fraud_status | Text | Tidak |


### Modifier


|Field | Tipe | Wajib |
| --- | --- | --- |
| option_id | Id | Ya |
| variant_id | Id | Ya |
| qty | Qty | Ya |


### Money

Rupiah bulat tanpa pemisah. Batas server 9223372036854775807.

string · `^(0|[1-9][0-9]{0,18})$`

### MoveCashInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| direction | in / out | Ya |
| category | Text | Ya |
| currency | Currency | Ya |
| amount | PositiveMoney | Ya |
| proof_id | Id | Ya |
| approval_id | Id | Ya |
| reason | Text | Tidak |


### MoveCashResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| cash_move_id | Id | Ya |
| shift_id | Id | Ya |
| version | Version | Ya |


### MoveTableInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| target_table_id | Id | Ya |
| expected_version | Version | Ya |


### MoveTableResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| session_id | Id | Ya |
| version | Version | Ya |


### Movement


|Field | Tipe | Wajib |
| --- | --- | --- |
| movement_id | Id | Ya |
| variant_id | Id | Ya |
| direction | in / out | Ya |
| qty | Qty | Ya |
| posting_seq | Version | Ya |
| occurred_at | Time | Ya |


### OfflineLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant_id | Id | Ya |
| unit_id | Id | Ya |
| qty | Qty | Ya |
| unit_price | Money | Ya |
| discount | Money | Ya |
| tax | Money | Ya |
| net | Money | Ya |
| lot_id | Id | Tidak |


### OfflineSale


|Field | Tipe | Wajib |
| --- | --- | --- |
| seq | Version | Ya |
| operation_id | Id | Ya |
| rule_version | Version | Ya |
| price_version | Version | Ya |
| occurred_at | Time | Ya |
| receipt_no | ReceiptNo | Ya |
| lines | OfflineLine[] (1–200) | Ya |
| currency | Currency | Ya |
| amount | PositiveMoney | Ya |
| tendered | PositiveMoney | Ya |
| change | Money | Ya |
| channel | cash | Ya |


### OpenShiftInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| register_id | Id | Ya |
| opening_cash | Money | Ya |
| currency | Currency | Ya |
| business_date | Day | Ya |


### OpenShiftResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| shift_id | Id | Ya |
| version | Version | Ya |
| state | open | Ya |


### OpenTableInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| table_id | Id | Ya |
| order_id | Id | Ya |


### OpenTableResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| session_id | Id | Ya |
| bill_id | Id | Ya |
| version | Version | Ya |


### OperationResult

Proyeksi API dari hasil operasi. Status committed memastikan penulisan perintah, status pembayaran dibaca terpisah.


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| state | committed / running / conflict | Ya |
| resource_url | Link | Tidak |
| receipt_id | ReceiptNo | Tidak |
| code | Text | Tidak |


### OrderState

open / draft / confirmed / held / completed / cancelled

### OrderSummary

part_id menunjuk bagian default sebelum pemisahan. Gunakan parts sesudah pemisahan.


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| version | Version | Ya |
| state | OrderState | Ya |
| currency | Currency | Ya |
| total | Money | Ya |
| balance_due | Money | Ya |
| part_id | Id | Ya |
| lines | SaleLine[] (1–200) | Ya |
| parts | SplitPart[] (0–∞) | Tidak |
| warnings | Text[] (0–∞) | Tidak |


### Outlet


|Field | Tipe | Wajib |
| --- | --- | --- |
| outlet_id | Id | Ya |
| name | Text | Ya |
| timezone | Zone | Ya |


### Paid


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| payment_id | Id | Ya |
| version | Version | Ya |
| receipt_id | ReceiptNo | Ya |
| status | paid | Ya |
| currency | Currency | Ya |
| amount | PositiveMoney | Ya |
| change | Money | Ya |
| balance_due | 0 | Ya |
| print_state | not_requested / queued / printed / failed | Ya |


### PairRegisterInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| token | Text | Ya |
| drawer_id | Id | Ya |
| device_key_id | Id | Ya |


### PairRegisterResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| register_id | Id | Ya |
| device_id | Id | Ya |
| epoch | Version | Ya |


### Partial


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| payment_id | Id | Ya |
| version | Version | Ya |
| status | partial | Ya |
| currency | Currency | Ya |
| amount | PositiveMoney | Ya |
| change | Money | Ya |
| balance_due | PositiveMoney | Ya |


### PaymentCash


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| expected_version | Version | Ya |
| part_id | Id | Ya |
| currency | Currency | Ya |
| channel | cash | Ya |
| amount | PositiveMoney | Ya |
| tendered | Money | Ya |


### PaymentInput

PaymentCash / PaymentQris / PaymentManual

### PaymentManual


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| expected_version | Version | Ya |
| part_id | Id | Ya |
| currency | Currency | Ya |
| channel | edc / transfer | Ya |
| amount | PositiveMoney | Ya |
| terminal_ref | Text | Ya |
| proof_id | Id | Ya |


### PaymentQris


|Field | Tipe | Wajib |
| --- | --- | --- |
| operation_id | Id | Ya |
| expected_version | Version | Ya |
| part_id | Id | Ya |
| currency | Currency | Ya |
| channel | qris | Ya |
| amount | PositiveMoney | Ya |


### PaymentResult

Lunas setelah alokasi lengkap. partial masih menyisakan kewajiban.

Paid / Partial

### PaymentStatus


|Field | Tipe | Wajib |
| --- | --- | --- |
| attempt_id | Id | Ya |
| order_id | Id | Ya |
| status | Attempt | Ya |
| checked_at | Time | Ya |
| currency | Currency | Ya |
| amount | PositiveMoney | Ya |
| payment_id | Id | Tidak |
| receipt_id | ReceiptNo | Tidak |
| qr_payload | Text | Tidak |
| expires_at | Time | Tidak |


### Pending


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| attempt_id | Id | Ya |
| status | pending / unknown / created | Ya |
| currency | Currency | Ya |
| amount | PositiveMoney | Ya |
| status_url | Link | Ya |
| expires_at | Time | Tidak |
| qr_payload | Text | Tidak |


### Period


|Field | Tipe | Wajib |
| --- | --- | --- |
| start | Day | Ya |
| end | Day | Ya |


### PositiveMoney

Rupiah positif, maksimum BIGINT bertanda.

string · `^[1-9][0-9]{0,18}$`

### PreviewImportInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| file_id | Id | Ya |


### PreviewImportResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| import_id | Id | Ya |
| preview_version | Version | Ya |
| issues | ImportIssue[] (0–200) | Ya |


### PriceWindow

Rentang waktu dan jumlah setengah terbuka. Akhir harus lebih besar daripada awal.


|Field | Tipe | Wajib |
| --- | --- | --- |
| starts_at | Time | Ya |
| ends_at | Time | Tidak |
| min_qty | Decimal | Tidak |
| max_qty | Qty | Tidak |


### Profile

retail / food_beverage / services

### PublishCatalogInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| preview_version | Version | Ya |
| file_id | Id | Ya |
| mode | merge / create | Ya |


### PublishCatalogResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| catalog_version | Version | Ya |
| imported | Count | Ya |


### PublishPriceInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| variant | Id | Ya |
| unit | Id | Ya |
| tier | Text | Ya |
| window | PriceWindow | Ya |
| currency | Currency | Ya |
| amount | Money | Ya |


### PublishPriceResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| price_version | Version | Ya |
| valid_from | Time | Ya |


### PublishRecipeInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| yield_qty | Qty | Ya |
| components | Ingredient[] (1–200) | Ya |
| modifiers | Modifier[] (0–200) | Ya |


### PublishRecipeResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| recipe_id | Id | Ya |
| recipe_version | Version | Ya |


### PublishTaxInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| basis | inclusive / exclusive | Ya |
| rates | Rate[] (1–200) | Ya |
| rounding | half_up | Ya |
| valid_from | Time | Ya |


### PublishTaxResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| tax_version | Version | Ya |
| valid_from | Time | Ya |


### Qty

string · `^(?!0(?:\.0+)?$)(?:0|[1-9][0-9]{0,17})(?:\.[0-9]{1,6})?$`

### Rate


|Field | Tipe | Wajib |
| --- | --- | --- |
| label | Text | Ya |
| rate | Decimal | Ya |


### ReadAuditResult

Proyeksi minimum audit tanpa rahasia pengguna.


|Field | Tipe | Wajib |
| --- | --- | --- |
| items | AuditItem[] (0–200) | Ya |
| next_cursor | Cursor | Ya |


### ReadyTicketInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| revision | Version | Ya |


### ReadyTicketResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| ticket_id | Id | Ya |
| revision | Version | Ya |
| state | ready | Ya |


### Receipt


|Field | Tipe | Wajib |
| --- | --- | --- |
| receipt_id | ReceiptNo | Ya |
| order_id | Id | Ya |
| currency | Currency | Ya |
| total | Money | Ya |
| lines | SaleLine[] (1–200) | Ya |
| issued_at | Time | Ya |


### ReceiptLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| po_line_id | Id | Ya |
| qty | Qty | Ya |
| lot_id | Id | Tidak |
| serial_ids | Id[] (0–200) | Tidak |


### ReceiptNo

string

### ReceiveMidtransResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| accepted | Flag | Ya |


### ReceivePOInput

Setidaknya satu baris barang layak atau rusak. Verifikasi biaya ke dokumen pembelian.


|Field | Tipe | Wajib |
| --- | --- | --- |
| delivery_ref | Text | Ya |
| good | ReceiptLine[] (0–200) | Ya |
| damaged | ReceiptLine[] (0–200) | Ya |
| costs | Cost | Ya |
| currency | Currency | Ya |
| approval_id | Id | Tidak |


### ReceivePOResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| goods_receipt_id | Id | Ya |
| version | Version | Ya |
| received | Decimal | Ya |
| damaged | Decimal | Ya |
| outstanding | Decimal | Ya |


### ReceiveTransferInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| lines | TransferLine[] (1–200) | Ya |
| receipt_ref | Text | Ya |
| expected_version | Version | Ya |


### ReceiveTransferResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| transfer_id | Id | Ya |
| transfer_receipt_id | Id | Ya |
| version | Version | Ya |
| state | received / partial / disputed | Ya |


### RedeemPointsInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| order_id | Id | Ya |
| points | Version | Ya |
| expected_version | Version | Ya |


### RedeemPointsResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| redemption_id | Id | Ya |
| version | Version | Ya |
| remaining | Seq | Ya |


### RedeemSessionInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| job_id | Id | Ya |
| session_id | Id | Ya |
| expected_version | Version | Ya |


### RedeemSessionResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| usage_id | Id | Ya |
| remaining | Count | Ya |


### RefundState

requested / approved / submitted / pending / succeeded / failed / rejected

### ReleaseGrantInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| last_seq | Seq | Ya |
| epoch | Version | Ya |


### ReleaseGrantResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| grant_id | Id | Ya |
| released_at | Time | Ya |


### ReprintReceiptInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| reason | Text | Ya |


### ReprintReceiptResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| receipt_id | ReceiptNo | Ya |
| copy_no | Version | Ya |
| open_drawer | False | Ya |


### RequestDiscountInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| amount | PositiveMoney | Ya |
| currency | Currency | Ya |
| reason | Text | Ya |
| expected_version | Version | Ya |


### RequestDiscountResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| approval_id | Id | Ya |
| revision | Version | Ya |


### RequestReturnInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| sale_line_id | Id | Ya |
| qty | Qty | Ya |
| disposition | restock / quarantine / discard | Ya |
| reason | Text | Ya |
| approval_id | Id | Ya |


### RequestReturnResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| return_id | Id | Ya |
| state | requested | Ya |
| refund_state | RefundState | Tidak |


### ReserveSlotInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| service_id | Id | Ya |
| starts_at | BookingTime | Ya |
| resources | Id[] (1–200) | Ya |
| hold_until | Time | Ya |


### ReserveSlotResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| booking_id | Id | Ya |
| version | Version | Ya |
| state | held | Ya |
| hold_until | Time | Ya |


### ResolveConflictInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| document_id | Id | Ya |
| approval_id | Id | Ya |
| reason | Text | Ya |


### ResolveConflictResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| conflict_id | Id | Ya |
| resolved_at | Time | Ya |


### ResumeOrderInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| expected_version | Version | Ya |


### RevokeGrantInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| reason | Text | Ya |


### RevokeGrantResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| grant_id | Id | Ya |
| revoked_at | Time | Ya |


### RevokeSessionInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| reason | Text | Ya |


### RevokeSessionResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| revoked_at | Time | Ya |


### SaleLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| sale_line_id | Id | Ya |
| variant_id | Id | Ya |
| unit_id | Id | Ya |
| qty | Qty | Ya |
| unit_price | Money | Ya |
| net | Money | Ya |


### SalesSummaryResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| as_of | Time | Ya |
| currency | Currency | Ya |
| gross | Money | Ya |
| net | Money | Ya |
| receipts | Count | Ya |


### SelectScopeInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| membership_id | Id | Ya |
| outlet_id | Id | Ya |


### SelectScopeResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| membership_id | Id | Ya |
| outlet_id | Id | Ya |
| authz_version | Version | Ya |


### Seq

string · `^(0|[1-9][0-9]{0,18})$`

### Share


|Field | Tipe | Wajib |
| --- | --- | --- |
| staff_id | Id | Ya |
| weight | Qty | Ya |


### ShiftState

open / counting / review / closed

### SplitBillInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| parts | SplitPart[] (2–200) | Ya |
| allocation_mode | item / amount | Ya |
| expected_version | Version | Ya |
| currency | Currency | Ya |


### SplitBillResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| bill_id | Id | Ya |
| version | Version | Ya |
| parts | SplitPart[] (1–200) | Ya |
| currency | Currency | Ya |


### SplitPart


|Field | Tipe | Wajib |
| --- | --- | --- |
| part_id | Id | Ya |
| amount | PositiveMoney | Ya |
| items | ItemShare[] (1–200) | Tidak |


### StartProductionInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| recipe_id | Id | Ya |
| recipe_version | Version | Ya |
| location_id | Id | Ya |


### StartProductionResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| batch_id | Id | Ya |
| version | Version | Ya |


### StartTicketInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| station_id | Id | Ya |
| revision | Version | Ya |
| ticket_line_ids | Id[] (1–200) | Ya |


### StartTicketResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| ticket_id | Id | Ya |
| revision | Version | Ya |
| state | preparing | Ya |


### SubmitPOInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| supplier_id | Id | Ya |
| lines | BuyLine[] (1–200) | Ya |
| expected_version | Version | Ya |
| currency | Currency | Ya |


### SubmitPOResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| purchase_order_id | Id | Ya |
| version | Version | Ya |
| state | submitted | Ya |


### SupportScope

Usulan hak sementara baca terbatas. Tidak ada kewenangan memindahkan dana.

diagnostics / masked_logs / configuration_read

### SyncBatchInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| device_id | Id | Ya |
| grant_id | Id | Ya |
| epoch | Version | Ya |
| operations | OfflineSale[] (1–100) | Ya |


### Text

string

### Time

string

### TransferLine


|Field | Tipe | Wajib |
| --- | --- | --- |
| transfer_line_id | Id | Ya |
| qty | Qty | Ya |


### UpdateCartInput

Perubahan isi membatalkan setiap persetujuan lama.


|Field | Tipe | Wajib |
| --- | --- | --- |
| lines | Line[] (1–200) | Ya |
| expected_version | Version | Ya |
| price_version | Version | Ya |


### UpdateFulfillmentInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| state | preparing / ready | Ya |
| expected_version | Version | Ya |


### UpdateFulfillmentResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| fulfillment_id | Id | Ya |
| version | Version | Ya |
| state | preparing / ready | Ya |


### UpdateJobInput


|Field | Tipe | Wajib |
| --- | --- | --- |
| state | assigned / working / qc / ready | Ya |
| staff_id | Id | Ya |
| expected_version | Version | Ya |
| evidence_id | Id | Tidak |


### UpdateJobResult


|Field | Tipe | Wajib |
| --- | --- | --- |
| job_id | Id | Ya |
| version | Version | Ya |
| state | assigned / working / qc / ready | Ya |


### Version

string · `^[1-9][0-9]{0,18}$`

### Zone

Nama zona IANA yang didukung.

string

## Indeks pengujian PRD V1

Seluruh kasus di bawah masih perlu diuji terhadap implementasi.


|Kasus | Fitur | Skenario dan hasil yang diharapkan |
| --- | --- | --- |
| 01 · Batas data usaha | ORG, IAM, OUT, CRM, REP, OPS | Masuk sebagai pemilik A. Buka laporan, ekspor dan pencarian struk. Seluruh hasil dan file unduhan hanya memuat data A. Ulangi sebagai B. |
| 02 · Pergantian staf | IAM, AUD, OPS | Kunci terminal pemilik lalu masuk sebagai kasir. Layar biaya, ekspor pelanggan, perubahan harga dan persetujuan pengajuan sendiri tidak tersedia. Periksa pembatasan di layanan server memakai tes izin otomatis. |
| 03 · Impor salah | CAT | Impor dua barcode identik, faktor kemasan nol dan baris tanpa SKU. Pratinjau menunjukkan nomor baris dan alasan. Katalog aktif belum berubah. |
| 04 · Impor ulang | CAT | Konfirmasi berkas valid lalu kirim ulang operasi yang sama. Satu produk, dua barcode dan saldo awal 24 buah tetap tercatat tepat sekali. |
| 05 · Pembelian terbuka | SUP | Pesan 5 kotak. Saldo siap jual tetap 24 buah, pesanan terbuka 60 buah. Laci tetap sama. |
| 06 · Penerimaan parsial | RCV | Terima 3 kotak dari pesanan tersebut. Tersedia 60 buah, tersisa 24 buah yang belum dikirim, biaya rata-rata Rp2.300. |
| 07 · Kiriman rusak | RCV, LOT | Dari 36 buah kiriman, pisahkan 2 rusak saat inspeksi. Terima 34 layak sehingga saldo jual 58. Dua rusak dapat ditelusuri ke klaim. Sisa pesanan mencerminkan keputusan penggantian yang dicatat. |
| 08 · Penerimaan berulang | RCV | Putuskan koneksi sesudah server menyimpan penerimaan, lalu ulangi pengiriman dokumen yang sama. Hanya ada satu penambahan 36 buah. |
| 09 · Shift bertumpuk | DEV, SHF | Buka laci dengan modal Rp200.000. Kasir kedua mencoba membuka shift pada laci yang sama. Sistem menolak dan menampilkan shift yang perlu diserahterimakan. |
| 10 · Campuran unit | CAT, PRC, LOT, SAL | Pindai PB12 sekali dan PB1 dua kali. Keranjang berisi dua baris, total 14 buah dan Rp43.000 sebelum diskon. Saldo fisik belum dipotong. |
| 11 · Persetujuan diskon | DSC, AUD | Kasir mengajukan diskon manual. Kepala toko menyetujui Rp1.000. Ubah jumlah setelah persetujuan. Persetujuan lama tidak dapat dipakai untuk versi baru. |
| 12 · Tahan keranjang | PRC, SAL | Tahan keranjang, jual unit terakhir kepada pelanggan lain, lalu buka kembali keranjang. Sistem memeriksa ulang stok dan mencegah penjualan berlebih. |
| 13 · Bayar tunai | CSH | Selesaikan struk standar dengan Rp50.000. Kembalian Rp8.000, kas Rp242.000, stok 46, satu struk dan HPP Rp32.200. |
| 14 · Uang kurang | CSH, PAY | Terima input Rp40.000 untuk tagihan Rp42.000. Sistem menunjukkan kekurangan Rp2.000, tanpa status lunas atau pengurangan stok. |
| 15 · Tekan dua kali | CSH | Tekan konfirmasi pembayaran dua kali dengan cepat. Satu ID penjualan, satu pembayaran, satu gerakan kas bersih dan total pengurangan 14 buah. |
| 16 · Printer mati | CSH, RTL | Matikan printer sebelum penyelesaian tunai. Pembayaran tetap tersimpan. Cetak ulang setelah printer hidup menghasilkan nomor sama, label salinan dan tidak memicu laci kedua kali. |
| 17 · Pembulatan | DSC, TAX | Bagi diskon Rp1.000 pada tiga barang dengan harga sama. Jumlah alokasi tepat Rp1.000, misalnya Rp334, Rp333 dan Rp333. Retur seluruh baris secara bertahap menghasilkan nilai bersih awal. |
| 18 · Histori harga | PRC, TAX, REP, RTL | Ubah harga dan biaya P01 setelah transaksi. Cetak ulang struk dan hitung margin lama. Nilai historis tidak berubah. |
| 19 · QR dibuat | QRP | Buat QR dinamis Rp42.000. Nominal cocok dengan pesanan, stok direservasi sekali, saldo kas tetap, tombol bayar kedua terkunci dan struk lunas belum tersedia. |
| 20 · Bukti pelanggan | QRP | Saat penyedia masih pending, simulasikan pelanggan menunjukkan tangkapan layar. Sistem tetap menunggu verifikasi merchant dan tidak mengizinkan penyerahan sebagai lunas. |
| 21 · Sukses sah | QRP | Kirim hasil sukses terverifikasi dari simulator penyedia. Terjadi satu penjualan Rp42.000, stok 46 buah, reservasi terpakai, kas tetap Rp200.000. |
| 22 · Notifikasi tidak cocok | QRP | Gunakan fixture pengujian dengan autentisitas tidak valid, merchant berbeda, jumlah berbeda atau mata uang salah. Tidak ada penjualan yang ditandai lunas. Kasus dicatat tanpa membocorkan rahasia. |
| 23 · Notifikasi berulang | QRP, PAY | Terima dua notifikasi sukses dan satu pending lama. Hanya satu nilai dibukukan. Status akhir tetap mengikuti hasil sah penyedia. |
| 24 · Respons hilang | QRP | Simulasikan pembayaran berhasil di penyedia saat backend belum menyimpan hasil. Pengecekan status berikutnya memulihkan satu transaksi, tanpa meminta pelanggan membayar ulang. |
| 25 · Batas waktu | QRP | Matikan koneksi saat penghitung lokal habis. Status belum pasti tetap terkunci. Sesudah penyedia mengonfirmasi kedaluwarsa, reservasi dilepas sekali dan metode lain dapat dipilih. |
| 26 · Dua penerimaan | QRP, PAY | Simulasikan dua referensi sukses berbeda untuk satu tagihan. Satu penjualan, satu pengurangan stok, dua penerimaan yang dapat diaudit dan satu kasus dana lebih. |
| 27 · Pencairan | REC | Untuk merchant reguler usaha kecil sesuai asumsi laporan, cocokkan tiga pembayaran Rp150.000 dengan fee total Rp3.150. Neto Rp446.850. Jika bank hanya mencatat Rp445.850, tandai kurang Rp1.000 tanpa mengubah laci. |
| 28 · Batas MDR | REC | Uji tarif usaha kecil pada Rp100.000 dan Rp100.001 serta mikro pada Rp500.000 dan Rp500.001 menurut panduan BI efektif 1 Oktober 2026. Pilihan tarif mengikuti kategori, nilai per transaksi dan tanggal. Pembeli tidak dikenai tambahan MDR. |
| 29 · Retur layak | RET | Dari struk standar tunai, kembalikan satu buah eceran layak jual. Refund Rp3.000, stok 47, kas Rp239.000, penjualan neto Rp39.000 dan laba kotor Rp9.100. |
| 30 · Retur rusak | RET | Ulangi kasus 29 dengan barang rusak. Saldo jual tetap 46, karantina bertambah satu. Penghapusan berikutnya tidak memotong stok jual lagi. |
| 31 · Nilai melebihi sisa | RET, CRM | Ajukan pengembalian tiga unit eceran dari baris berisi dua. Sistem menolak. Lakukan dua pengajuan bersamaan untuk unit terakhir. Hanya satu disetujui. |
| 32 · Refund tertunda | RET | Putus respons penyedia setelah permohonan diterima. Tampilkan status diproses. Cek ulang memakai referensi lama, tanpa refund kedua dan tanpa menambah stok lagi. |
| 33 · Retur lintas hari | RET | Tutup shift penjualan lalu kembalikan satu item tunai pada shift berikutnya. Kas keluar dicatat pada laci pembayar hari ini. Laporan final kemarin tetap sama. |
| 34 · Opname parsial | STK | Saldo 47, fisik 46. Setelah hitung ulang dan persetujuan, satu koreksi −1 tercatat. SKU yang belum dihitung tidak diubah menjadi nol. |
| 35 · Tutup kas | SHF, MOV, CLS | Modal Rp200.000, tunai Rp1.250.000, refund tunai Rp30.000, kas masuk Rp50.000, setoran Rp100.000. Kas seharusnya Rp1.370.000. Fisik Rp1.365.000 memicu selisih −Rp5.000 dan tindak lanjut. |
| 36 · Tutup hari | OUT, CLS, REC, REP | Tambahkan QRIS Rp450.000 pada kasus 35. Penjualan neto Rp1.670.000. Pencairan masih terbuka tetapi kas tetap sama. Koreksi sesudah penguncian harus merujuk dokumen asal. |
| 37 · Jaringan putus | OFF | Dengan shift aktif dan harga tersinkron, matikan internet. Penjualan tunai lokal berhasil. QRIS baru, refund dan perubahan data pusat diblokir. |
| 38 · Aplikasi tertutup | OFF | Tutup paksa aplikasi setelah transaksi lokal disimpan sebelum cetak. Buka lagi. Satu struk tetap ada, antrean belum hilang dan kasir bisa mencetak salinan. |
| 39 · Sinkronisasi berulang | OFF | Buat 20 struk tunai saat offline dengan stok cukup. Putus koneksi di tengah sinkronisasi lalu sambungkan ulang dua kali. Pusat menyimpan tepat 20 struk dengan jumlah kas dan SKU yang identik. |
| 40 · Konflik persediaan | STK, OFF | Simulasikan perubahan stok pusat saat terminal terputus. Kasir tidak kehilangan bukti jual. Konflik tampil untuk petugas dan saldo pusat tidak ditimpa oleh salinan lokal. |
| 41 · Perangkat penuh | OFF | Uji kegagalan penyimpanan pada perangkat uji. Aplikasi tidak menampilkan sukses. Catat nota darurat bernomor lalu impor dua kali. Hanya satu efek penjualan yang tercatat. |
| 42 · Penutupan tertunda | CLS, OFF | Coba finalisasi shift dengan satu transaksi lokal belum terkirim. Draf fisik tersimpan, penutupan final dan pergantian perangkat menunggu rekonsiliasi. |
| 43 · Pemulihan | OFF, REP | Pulihkan cadangan ke lingkungan terisolasi. Bandingkan nomor struk, total pendapatan, kartu stok, saldo shift dan audit dengan titik cadangan. Catat lama pemulihan dan selisih dari transaksi terakhir. |
| 44 · Kinerja alat | DEV, SAL | Dengan katalog setara toko, catat 100 jeda dari pemindaian sampai baris muncul. Urutkan dari tercepat. Usulan batas nilai ke-95 adalah 300 ms. Periksa juga hasil cetak panjang, sambungan ulang dan kecocokan laci. |
| 45 · Kedai | MNU, KIT, FUL, PRD | Buat dua gelas masing-masing 200 ml susu. Kirim ulang tiket. Stok turun 400 ml sekali. Batal satu setelah selesai dibuat menghasilkan catatan pemborosan tanpa menambah susu. |
| 46 · Restoran | KIT, TBL | Pindah meja, tambah satu hidangan dan bagi tagihan. Dapur hanya menerima tambahan. Total seluruh tagihan anak sama dengan induk. Meja bebas setelah saldo habis. |
| 47 · Jasa | RTL, JOB, DEP, COM | Pekerjaan Rp80.000 menerima uang muka Rp30.000. Sistem menagih Rp50.000 saat selesai. Dua pembayaran terkait satu pekerjaan. |
| 48 · Cabang | OUT, TRF | Kirim 12 unit dari A1 ke A2 dalam satu usaha. Saat di perjalanan, stok asal turun 12 dan transit naik 12. Terima 11 di tujuan. Satu unit tersisa sebagai selisih transit sampai bukti penyelesaian tersedia. |
| 49 · Register paralel | SAL | A1 dan A2 meminta unit bebas terakhir secara bersamaan. Satu berhasil. Yang lain mendapat konflik dan harga keranjang tetap dapat diperiksa. |
| 50 · Jatah putus | OFF | Jatah A1 empat, A2 tiga. Putus jaringan keduanya. Upaya kelima A1 ditolak tanpa mengambil jatah A2. Sinkron terbalik memberi stok akhir yang sama. |
| 51 · Perangkat hilang | DEV, OFF | Blokir A1 sebelum mengirim dua struk. Pusat menahan sisa jatah sampai berita acara. Impor bukti manual lalu terima kiriman lama. Tidak ada penghitungan ganda setelah pencocokan. |
| 52 · Batas paket | DEV, BIL | Dua admin mengaktifkan register terakhir bersamaan. Hanya satu berhasil. Downgrade tidak menghapus riwayat. |
| 53 · Tenggang berakhir | CLS, BIL | Shift masih memiliki struk offline saat masa bayar berakhir. Sinkron dan tutup tetap tersedia. Shift baru diblokir. |
| 54 · Jadwal layanan | BKG, JOB, COM | Pesan kursi yang sama dari dua ponsel. Hanya satu slot berhasil. Pindah staf tidak menggandakan komisi. |
| 55 · Asal tiket | KIT, TBL, FUL | Pindah meja ketika tiket mulai dibuat, cetak ulang lalu batalkan satu item. Tidak ada potong bahan kedua. Satu alasan limbah tersimpan. |
| 56 · Hak akses | IAM, REP, AUD, OPS | Cabut akses petugas saat ekspor sedang dibuat. Unduhan dan notifikasi hasil diblokir. Audit menyimpan penyebab. |
| 57 · Konflik versi | PRC, OFF | Terminal lama memiliki harga sah sebelum offline. Harga berubah di pusat. Rekonsiliasi mempertahankan struk asal dan menandai penyimpangan yang harus ditinjau. |
| 58 · Pencadangan | OFF, OPS | Pulihkan data produksi contoh, nonaktifkan semua efek eksternal, kirim ulang antrean. Uji selisih dan ukur waktu nyata. |


## Acuan teknis

[OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html) · [Notifikasi Midtrans](https://docs.midtrans.com/docs/https-notification-webhooks) · [Skema koleksi Postman](https://schema.getpostman.com/collection/json/v2.1.0/draft-07/collection.json)
