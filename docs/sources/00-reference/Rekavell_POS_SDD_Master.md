# Rekavell POS · Master Architecture

**System Design Document · Revisi 1.0 · 28 Desember 2026**

Rancangan untuk implementasi dan pengujian. Acuan produk berupa PRD Rekavell POS revisi 1.0.

## Daftar isi

- [M01 · Mandat desain dan cara membaca](#m01)
- [M02 · Konteks dan komponen sistem](#m02)
- [M03 · Keputusan arsitektur dan alternatif](#m03)
- [M04 · Struktur kode dan aturan dependensi](#m04)
- [M05 · Identitas, hak dan batas tenant](#m05)
- [M06 · Model data dan integritas relasional](#m06)
- [M07 · Batas transaksi dan pengulangan aman](#m07)
- [M08 · Kontrak REST dan kompatibilitas](#m08)
- [M09 · Pengiriman event dan pekerjaan latar](#m09)
- [M10 · Integrasi yang memindahkan uang](#m10)
- [M11 · Perangkat offline dan kepemilikan stok](#m11)
- [M12 · Antarmuka dan batas penyimpanan](#m12)
- [M13 · Keamanan dan pengelolaan data](#m13)
- [M14 · Topologi produksi dan pengiriman versi](#m14)
- [M15 · Target layanan dan observabilitas](#m15)
- [M16 · Cadangan, gangguan dan pemulihan](#m16)
- [M17 · Verifikasi dan tata kerja engineering](#m17)
- [M18 · Perluasan V2 dan keputusan terbuka](#m18)
- [M19 · Rujukan teknis dan batas validasi](#m19)

<a id="m01"></a>

## M01 · Mandat desain dan cara membaca

SDD Master menetapkan aturan bersama untuk Rekavell POS. SDD V1 memakai aturan ini pada 38 fitur untuk ritel, restoran dan jasa. Seluruh contoh merupakan spesifikasi yang masih harus diuji.

| Kendali | Keputusan |
| --- | --- |
| Identitas | REK-POS-SDD-M · 1.0 · 28 Desember 2026. Pemilik rancangan adalah pimpinan teknik Rekavell. Status usulan untuk ditinjau. |
| Acuan produk | Rekavell POS PRD V1 dan V2 revisi 1.0. Cakupan, prioritas dan kriteria bisnis mengikuti PRD. Desain di sini memperinci pelaksanaan teknisnya. |
| Cakupan | Arsitektur tingkat tinggi, batas kode, protokol transaksi, teknologi web, operasi, kontrol akses dan perluasan V2. Rancangan fisik rinci setiap tabel dan OpenAPI lengkap menjadi artefak implementasi. |
| Keterlacakan | Kode Mxx menunjuk aturan bersama. Kode Vxx menunjuk rincian versi pertama. FR, UI, AC, NF dan UAT mempertahankan identitas dari PRD. |
| Perubahan | Catat keputusan yang berubah, pemicu, alternatif, data terdampak, rencana balik dan uji regresi. Perubahan hak pelanggan atau alur bisnis memerlukan pembaruan PRD. |

### Keputusan yang menentukan keselamatan data

Satu penjualan memiliki satu identitas yang tetap sama setelah aplikasi dibuka ulang. Stok, uang dan pemenuhan memiliki catatan terpisah dengan tautan ke sumber. Bukti pembayaran eksternal tetap disimpan saat pemenuhan gagal. Setiap perubahan status memiliki pelaku dan waktu.

> **Batas janji.** Penjualan tunai offline hanya boleh memakai hak stok yang telah disisihkan. Perangkat yang hilang atau dihapus sebelum sinkron bisa menyebabkan kehilangan bukti. Ekspansi fitur dibatasi oleh kemampuan membuktikan rekonsiliasi.

### Urutan pembacaan

Pimpinan teknik meninjau M02–M07. Tim frontend mulai dengan M11–M12. Tim operasi memakai M13–M17. Sebelum implementasi, tetapkan perangkat, batas offline, akun penyedia dan toleransi pemulihan bersama merchant pilot.

<a id="m02"></a>

## M02 · Konteks dan komponen sistem

Browser berinteraksi dengan satu alamat HTTPS. Aplikasi web, API dan worker dirilis dari monorepo yang sama. Database pusat menjadi acuan laporan setelah peristiwa lokal diterima.

~~~mermaid
flowchart TD
    A["Pengguna masuk melalui Nginx. Pisahkan akses operasional merchant dan pengelolaan platform."]
    B["Next.js menyajikan UI. PWA menyimpan aset, jatah dan antrean tunai di perangkat."]
    C["NestJS memeriksa sesi, lokasi dan perintah. Worker menangani efek eksternal."]
    D["API mencatat hasil ke PostgreSQL. Terminal menerima konfirmasi dengan ID yang dapat diperiksa ulang."]
    A --> B
    A --> C
    B --> D
    C --> D
~~~

| Komponen | Menerima | Menghasilkan |
| --- | --- | --- |
| Web dan terminal | Interaksi kasir, pemilik, dapur dan staf. | Perintah tervalidasi awal, tampilan, bukti lokal, permintaan cetak. |
| API NestJS | REST, callback penyedia dan sesi terverifikasi. | Keputusan bisnis, perubahan data dan event setelah commit. |
| Worker | Pesan BullMQ dan pemindaian pekerjaan tertunda. | Integrasi, laporan, notifikasi, pengecekan status dan alert. |
| Sistem eksternal | Midtrans, penyimpanan objek R2, layanan pesan dan driver printer. | Bukti pembayaran, objek privat, hasil kirim dan cetak. Semua hasil diperiksa sesuai konteks. |

> **Batas kepercayaan.** Browser tidak memegang rahasia merchant atau koneksi database. Next.js tidak menulis tabel bisnis langsung. Redis dan Socket.IO dapat hilang tanpa menghilangkan sumber penjualan.

<a id="m03"></a>

## M03 · Keputusan arsitektur dan alternatif

Daftar keputusan ini menyimpan alasan pilihan serta keadaan yang memerlukan evaluasi ulang. Tinjau keputusan saat profil beban, kontrak penyedia atau perangkat berubah.

| ID dan pilihan | Alasan serta konsekuensi | Kapan perlu ditinjau |
| --- | --- | --- |
| ADR-01 · Monolit modular | Satu transaksi PostgreSQL dapat mencakup kas, stok dan penjualan. Modul tetap memiliki kontrak tulis sendiri. | Pisahkan proses bila pengukuran menunjukkan gangguan antarbeban dan kontrak event sudah stabil. |
| ADR-02 · API NestJS | Kebijakan domain berlaku sama untuk terminal, pemilik dan worker. Next.js fokus pada antarmuka. Ada biaya pengelolaan dua proses. | Evaluasi batas API ketika klien native atau mitra V2 hadir. |
| ADR-03 · PostgreSQL dan Drizzle | Constraint, transaksi dan SQL terukur untuk stok dan dana. Tim wajib meninjau migrasi serta query kritis [01–06]. | Skala lewat indeks, partisi atau replika setelah profiling. Baca saldo untuk keputusan dari primary. |
| ADR-04 · PWA dan Dexie | Satu antarmuka untuk banyak perangkat. Cache, batas browser dan kompatibilitas cetak perlu ditangani [07, 09–12]. | Jika printer, mode kios atau durabilitas tidak lulus, gunakan pendamping lokal khusus perangkat. |
| ADR-05 · Outbox dan antrean | Data bisnis dan niat pengiriman masuk dalam commit yang sama. Worker dapat menerima duplikat dan harus aman diulang. | Ukur umur antrean sebelum membagi konsumen atau menambah broker. |
| ADR-06 · Isolasi bersama | Satu skema dengan tenant_id dan kebijakan baris memudahkan migrasi. Wajib uji konteks koneksi dan hak setiap pekerjaan. | Kontrak isolasi, wilayah atau kapasitas khusus dapat memerlukan database terpisah. |
| ADR-07 · Jatah offline | Jatah mencegah beberapa terminal memakai hak jual yang sama selama perangkat tepercaya. Stok dapat tertahan ketika alat putus. | Jika risiko residual terlalu tinggi, tutup offline untuk SKU terkait atau gunakan koordinator lokal. |

> **Disiplin dependensi.** Bekukan versi Node LTS, package manager, framework, driver dan basis data melalui matriks kompatibilitas serta lockfile setelah proof of concept. Verifikasi pembaruan di staging.

<a id="m04"></a>

## M04 · Struktur kode dan aturan dependensi

Gunakan TypeScript strict, pnpm workspaces dan Turborepo. Tiap aplikasi memiliki entry point dan kredensial sendiri. Backend dan worker memakai use case serta aturan yang sama.

| Lokasi | Isi yang diizinkan |
| --- | --- |
| apps/web | Next.js App Router, UI kasir, back office, tampilan dapur dan administrasi platform. Akses data melalui klien API. |
| apps/api | Bootstrap NestJS, controller, guard, validasi input, perakitan modul dan REST. Mount sesi pada satu otoritas identitas. |
| apps/worker | Consumer, scheduler, relay outbox dan pengecekan status. Gunakan kembali application service tanpa memanggil controller. |
| packages/domain | Nilai uang, kuantitas, harga, state machine dan fungsi murni. Tidak boleh bergantung pada React, NestJS, ORM atau waktu global. |
| packages/contracts | Skema Zod, DTO lintas proses, daftar error dan versi event. Pisahkan model internal dari respons eksternal. |
| packages/database | Schema Drizzle, migrasi, transaksi, pembentukan konteks tenant dan implementasi repository. Hanya server. |
| packages/ui dan printing | Komponen, token, renderer struk dan adapter. Lapisan cetak menerima snapshot yang sudah tersimpan. |
| packages/offline | Dexie, migrasi lokal, antrean, pemeriksaan jatah dan pengulangan. Hanya browser. |
| packages/testing | Fixture sintetis, jam terkendali, simulator gateway dan contract test. Jangan distribusikan ke bundle produksi. |

### Struktur internal setiap modul

**Alur**  Controller → Use case → Domain → Port → Adapter

Gunakan direktori transport, application, domain, ports dan infrastructure. Controller memetakan DTO ke perintah. Use case memiliki batas transaksi. Port menerima konteks eksplisit. Provider NestJS menghubungkan adapter di composition root [08]. Larang impor internal modul tetangga melalui aturan lint.

> **Konvensi.** Tabel dan JSON memakai snake_case. Properti TypeScript memakai camelCase. Perintah berupa kata kerja, event memakai kejadian lampau. Gunakan injeksi Clock, IdGenerator dan PaymentGateway untuk tes deterministik.

<a id="m05"></a>

## M05 · Identitas, hak dan batas tenant

Better Auth mengelola sesi identitas. Otorisasi bisnis tetap diperiksa oleh backend pada setiap aksi dan pada pengambilan hasil tertunda. Hak platform tidak otomatis memberikan akses merchant [15–17].

```mermaid
sequenceDiagram
    participant P0 as Browser
    participant P1 as API
    participant P2 as PostgreSQL
    P0->>P1: Kirim sesi dan pilihan outlet
    P1->>P2: Cocokkan keanggotaan
    P2-->>P1: Peran dan versi hak
    P1->>P2: Mulai transaksi berscope
    P1->>P2: Validasi kebijakan aksi
    P2-->>P1: Hasil sesuai hak
    P1-->>P0: DTO yang telah disaring
```

| Pemeriksaan | Aturan |
| --- | --- |
| Sesi | Cookie HttpOnly, Secure, SameSite sesuai alur. Periksa origin dan CSRF pada perubahan berbasis cookie. PIN lokal hanya membuka sesi perangkat yang sudah diberi izin. |
| Konteks aktif | Resolusi tenant dari keanggotaan sah. Periksa entitas, outlet, register, shift, paket dan izin tindakan. Tolak objek di luar cakupan tanpa membocorkan keberadaannya. |
| Aksi sensitif | Wajib MFA untuk pemilik, keuangan dan platform. Autentikasi ulang untuk rekening dan ekspor sensitif. Ikat persetujuan pada actor, versi, nilai dan batas waktu. |
| Delegasi | Dukungan meminta tiket dan izin eksplisit dengan durasi serta cakupan. Hindari tindakan atas nama pelanggan. Catat pemberi akses dan pencabutan. |
| Revokasi | Naikkan authz_version, hapus cache dan putuskan ruang socket. Cek ulang sebelum mengirim file atau job. Terminal yang putus tidak dapat menerima pencabutan seketika. |

> **Konflik offline.** Perintah baru dari akun dicabut diblokir. Bukti lama diunggah lewat proses pemulihan yang diotorisasi supervisor. Karantina data yang belum dapat diverifikasi sampai keputusan audit.

<a id="m06"></a>

## M06 · Model data dan integritas relasional

Gunakan skema bersama dengan identitas stabil. Setiap tabel operasional memasangkan tenant_id dengan ID lokal, termasuk referensi lintas modul. Contoh SQL berikut menunjukkan pola untuk migrasi [01–06].

```sql
ALTER TABLE sales_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_order FORCE ROW LEVEL SECURITY;
CREATE POLICY order_scope ON sales_order
  USING (tenant_id = nullif(
    current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = nullif(
    current_setting('app.tenant_id', true), '')::uuid);
```

CREATE UNIQUE INDEX one_live_shift_per_drawer   ON shift (tenant_id, drawer_id)   WHERE state IN ('open','counting','review'); CREATE UNIQUE INDEX one_live_shift_per_register   ON shift (tenant_id, register_id)   WHERE state IN ('open','counting','review');

### Penggunaan pada connection pool

Di dalam transaksi, panggil set_config('app.tenant_id', $1, true) dengan parameter dari sesi tervalidasi sebelum query bisnis. Teruskan handle tx sampai repository terdalam. Role aplikasi tidak memiliki tabel, hak superuser atau BYPASSRLS. Terapkan pola untuk worker dan tugas ulang. Gunakan akses terpisah untuk migrasi.

| Tipe data | Keputusan |
| --- | --- |
| Identitas | UUID sebagai ID teknis. Nomor struk mudah dibaca memakai outlet, register, epoch dan urutan. Unik per tenant termasuk bukti offline. |
| Jumlah dan nilai | Uang akhir IDR bigint dalam database. Angka uang dan desimal eksak dikirim sebagai string. Kuantitas dan biaya satuan numeric(24,6). Batasi skala dan rentang pada validasi. |
| Waktu dan versi | timestamptz untuk kejadian dan penerimaan. Simpan business_date serta zona IANA outlet saat kejadian. Versi bigint untuk konflik edit. |

> **Uji wajib.** Pinjam koneksi yang sama berurutan untuk dua tenant, termasuk sesudah rollback. Tanpa konteks, baris bisnis tidak boleh terlihat. RLS tenant tetap memerlukan pembatasan outlet dan aksi.

<a id="m07"></a>

## M07 · Batas transaksi dan pengulangan aman

Perintah diulang akibat klik ganda, timeout atau crash. Target sistem adalah satu efek bisnis per operasi yang sah, meskipun permintaan dan event dapat terkirim beberapa kali.

### Protokol tulis bersama

```text
execute(actor, command, operation_id)
  validate payload and resolve active membership
  begin transaction with tenant context
    check live access, entitlement and device grant
    claim unique (tenant_id, operation_id)
    if already committed with same actor, scope and input
      return authorized snapshot of original result
    if same key, different input or operation => conflict
    lock aggregates in fixed order and validate versions
    apply guarded changes and check affected row counts
    append audit and outbox, persist result reference
  commit
  return operation_id and resulting resource version
```

| Kondisi | Tindakan |
| --- | --- |
| Klik berbeda ID | Perlindungan kedua memakai constraint domain, misalnya satu efek penutupan per order dan satu upaya aktif per bagian tagihan. UUID saja tidak cukup. |
| Penguncian | Gunakan urutan global per tenant. Klaim operasi, shift, dokumen induk, bagian bayar, hak pelanggan lalu stok terurut lokasi, SKU dan lot. Hindari menunggu jaringan di dalam transaksi. |
| Konflik | Versi lama mengembalikan 409 beserta versi sah jika diizinkan. Untuk deadlock atau kegagalan serialisasi, batalkan transaksi penuh dan ulang terbatas dengan jeda acak memakai ID lama. |
| Respons putus | GET hasil operasi dengan hak setara. Jika penyedia mungkin sudah menerima dana, periksa status penyedia sebelum upaya lain. Pertahankan penanda unik setelah arsip. |
| Persetujuan | Approval hanya dapat dikonsumsi sekali oleh versi yang sama. Pembaruan jumlah, alasan, target atau nilai membatalkan approval sebelumnya. |

> **Kebijakan awal.** READ COMMITTED dengan mutasi bersyarat untuk saldo tunggal. Jika invariant menjangkau banyak baris, kunci induk bersama, gunakan constraint atau SERIALIZABLE disertai retry lengkap.

<a id="m08"></a>

## M08 · Kontrak REST dan kompatibilitas

NestJS menyediakan /api/v1 untuk web dan perangkat. Versi URL adalah versi kontrak. Rilis produk V2 tetap dapat memakai API v1 selama semantik kompatibel.

| Permukaan | Kontrak |
| --- | --- |
| Identitas permintaan | X-Request-Id untuk korelasi. Idempotency-Key wajib pada perintah internal yang berdampak. operation_id di body, bila ada, harus identik. Webhook mengikuti skema penyedia. |
| Bentuk payload | JSON UTF-8. ID sebagai string, waktu RFC 3339, currency eksplisit. Tolak properti tulis tak dikenal. Jangan menerima tenant atau biaya pokok dari klien sebagai otoritas. |
| Respons | 201 untuk dokumen baru, 200 pembacaan dan hasil akhir, 202 untuk proses tertunda dengan lokasi cek. Jangan ubah kode menjadi lunas hanya karena HTTP sukses. |
| Daftar | Cursor stabil dengan pasangan waktu dan ID. Terapkan filter izin sebelum paginasi. Batas awal 50 dan maksimum 200. Ekspor besar dibuat melalui job dengan snapshot filter. |
| Kegagalan | 401 sesi, 403 hak, 404 objek yang tak terlihat, 409 konflik, 422 aturan bisnis, 429 batas laju, 503 sementara. Hanya ulang secara otomatis untuk kelas yang diizinkan. |

### Contoh respons konflik, HTTP 409

```json
{
  "code": "STOCK_CONFLICT",
  "message": "Stok berubah. Periksa jumlah sebelum membayar.",
  "request_id": "req-567",
  "operation_id": "op-102",
  "retryable": false,
  "details": {"sku": "P01", "available": "0.000000"}
}
```

> **Kompatibilitas.** Tambah kolom opsional sebelum menjadikannya wajib. Uji klien aktif dan versi sebelumnya. Terima pengiriman bukti lama lewat jalur kompatibel walau checkout baru harus memakai versi terbaru. Dokumentasikan perubahan kontrak dengan OpenAPI.

<a id="m09"></a>

## M09 · Pengiriman event dan pekerjaan latar

Outbox PostgreSQL memegang niat pengiriman hingga konsumen menyelesaikan tugas. Redis dan BullMQ membantu distribusi. Socket.IO mempercepat tampilan. Setiap konsumen harus aman saat menerima ulang [13–14].

```mermaid
sequenceDiagram
    participant P0 as Use case
    participant P1 as PostgreSQL
    participant P2 as Relay
    participant P3 as Worker
    P0->>P1: Simpan efek dan event
    P1-->>P0: Commit
    P2-->>P1: Klaim dengan lease
    P1->>P2: ID dan revisi
    P2->>P3: Kirim job
    P3-->>P1: Cek inbox, jalankan dan tandai
    P1->>P3: Commit efek konsumen
    P3-->>P2: Konfirmasi
```

| Bagian | Implementasi |
| --- | --- |
| Event | event_id, tenant_id, outlet_id, aggregate_id, aggregate_version, type, schema_version, occurred_at, correlation_id dan payload minimum. Hindari salinan seluruh objek pelanggan. |
| Relay | Pilih pekerjaan jatuh tempo dengan FOR UPDATE SKIP LOCKED. Catat leased_until lalu commit sebelum akses Redis. Pulihkan lease kedaluwarsa. Periksa ulang tugas yang tidak memiliki ACK. |
| Konsumen | Kunci unik (tenant, consumer, event_id). Efek basis data dan penyelesaian inbox harus satu commit. Untuk efek eksternal catat niat unik lalu periksa status sebelum retry. |
| Urutan | Proyeksi menyimpan versi terakhir per agregat. Lewati duplikat. Bila versi hilang, ambil snapshot atau putar ulang sumber sebelum memperbarui tampilan. |
| Kegagalan | Usulan retry 5 detik, 30 detik, 2 menit, 10 menit lalu antrean investigasi. Pekerjaan finansial tetap tersedia untuk rekonsiliasi. Replay wajib mempertahankan ID sumber. |

> **Pengujian.** Hentikan worker tepat setelah commit dan sebelum ACK. Jalankan kembali event sama. Pastikan saldo tidak bertambah lagi dan proyeksi pada layar pulih setelah reconnect.

<a id="m10"></a>

## M10 · Integrasi yang memindahkan uang

Pisahkan order, upaya bayar, penerimaan, alokasi, refund dan pencairan. Setiap tahap memiliki ID, jumlah, status dan bukti sendiri. Pembayaran merchant tidak boleh masuk ke rekening langganan SaaS.

```mermaid
sequenceDiagram
    participant P0 as Kasir
    participant P1 as API
    participant P2 as Penyedia
    participant P3 as Worker
    P0->>P1: Minta pembayaran
    P1->>P2: Buat tagihan
    P2-->>P1: ID eksternal dan QR
    P1-->>P0: Tampilkan pending
    P2-->>P1: Kirim notifikasi
    P1->>P3: Jadwalkan verifikasi
    P3-->>P2: Baca status resmi
    P2->>P3: Hasil sah
    P3-->>P1: Finalisasi atau kasus
    P1-->>P0: Muat status terbaru
```

| Kejadian | Efek yang diperbolehkan |
| --- | --- |
| Pembuatan putus | Upaya tetap ambigu. Cek merchant dan referensi lama melalui kanal resmi. Jangan mulai debit baru hingga status pasti. |
| Sukses valid | Catat penerimaan unik dan alokasi setinggi saldo terbuka. Finalisasi penjualan setelah terpenuhi seluruhnya mengikuti titik keluar barang tiap domain. |
| Dua penerimaan | Keduanya disimpan. Alokasikan satu kali ke tagihan. Pindahkan sisanya ke daftar kelebihan bayar untuk pemeriksaan dan keputusan pengembalian. |
| Refund | ID refund dan permintaan ulang ditautkan ke transaksi sumber. Reservasikan nilai refund tertunda. Catat hasil kanal manual dengan bukti terpisah. |
| Pencairan | Kelompokkan menurut merchant dan batch. Simpan biaya aktual dan mutasi bank. Tidak mengubah laporan uang tunai. |

> **Kontrak adapter.** createAttempt, inspectAttempt, cancelAttempt, requestRefund dan inspectRefund mengembalikan hasil terstruktur. Jika metode tidak tersedia, kembalikan UNSUPPORTED dan prosedur pemeriksaan. Rincian Midtrans ada pada SDD V1 [19–23].

<a id="m11"></a>

## M11 · Perangkat offline dan kepemilikan stok

Pusat mengalokasikan hak pakai sebelum perangkat offline. Saldo global tidak bisa diasumsikan mutakhir ketika terminal masih memiliki transaksi lokal. Fitur ini khusus transaksi tunai terbatas.

**Alur**  Buka online → Sisihkan hak → Commit lokal → Kirim → Rekonsiliasi

| Komponen | Kontrak |
| --- | --- |
| Hak perangkat | grant_id, tenant, register, device_epoch, shift, authz_version, periode, price_version, batas nilai, batas jumlah, daftar SKU dan unit. Server menyimpan salinan otoritatif. |
| Ketersediaan | Bebas pusat = fisik layak − reservasi pusat − jatah tersisa. Gunakan sumber stok eksplisit. Penjualan dari jatah mengurangi fisik dan jatah bersama, tanpa pengurangan kedua pada stok bebas. |
| Penulis lokal | Web Locks bila tersedia dan transaksi tulis IndexedDB yang memeriksa epoch, pemilik sesi serta nomor urut. Tab kedua hanya membaca. Blokir aktivasi offline pada kombinasi yang gagal uji [09, 24]. |
| Penyimpanan | Cache aset PWA terpisah dari Dexie. Minta penyimpanan persisten. Periksa kapasitas, versi schema lokal dan keterbacaan antrean. Jangan reset data untuk mengatasi error [07, 10]. |
| Sinkronisasi | Kirim dari outbox saat aplikasi dibuka, tersambung kembali, timer aktif atau permintaan manual. Background Sync hanya tambahan [11]. Pertahankan data sampai ACK dan rekonsiliasi. |
| Penutupan | Tahan laporan final sampai urutan terpenuhi, seluruh kasus diputuskan dan sisa jatah dikembalikan. Batas waktu menghentikan penjualan baru. Kuota tidak otomatis kembali. |

### Ancaman yang tidak ditanggung browser

Salinan perangkat yang dikloning, perubahan jam, penghapusan profil, kerusakan atau pencabutan hak saat putus bisa merusak bukti lokal. Batasi ke alat terkelola, tolak indikasi jam mundur dan blokir jatah bila terjadi ketidaksesuaian. Sediakan nota darurat dengan nomor unik dan tinjauan supervisor.

> **Prinsip akuntabilitas.** Jangan membuang struk yang sudah diserahkan hanya karena data pusat berbeda. Pertahankan bukti, tandai konflik dan rekonsiliasi tanpa mendebit ulang.

<a id="m12"></a>

## M12 · Antarmuka dan batas penyimpanan

Satu shell Next.js melayani pemilik, kasir, dapur dan petugas. Pemilihan konteks terjadi sebelum memuat data sensitif. Terminal yang telah disiapkan harus dapat membuka kembali tugas lokal saat offline.

| Lapisan | Sumber kebenaran serta aturan invalidasi |
| --- | --- |
| App Router | Gunakan Server Components untuk halaman administrasi awal. Terminal dan perangkat menggunakan Client Components. Sediakan shell kasir termuat lokal yang tidak membutuhkan permintaan server untuk membuka ulang shift sah. |
| TanStack Query | Kunci mencakup tenant, outlet, versi hak, fitur, parameter dan cursor. Hapus cache sensitif saat keluar. Invalidate setelah commit dan ambil ulang bila versi socket melompat. |
| Zustand | Fokus, panel, baris dipilih dan status interaksi. Keranjang harus punya salinan persisten berkonteks. Jangan simpan token atau saldo final sebagai state antarmuka. |
| Dexie dan Serwist | Aset publik berversi boleh di-cache. API berisi data akun, sesi, webhook dan laporan privat tidak masuk cache umum. Pisahkan database per tenant, outlet dan register. |
| Form dan komponen | React Hook Form dan Zod untuk validasi awal. Tailwind serta shadcn/ui memakai token. TanStack Table dan ECharts harus menyediakan pembacaan nilai numerik yang setara. |
| Navigasi | Akses langsung ke detail mengulangi otorisasi. Pindah outlet memerlukan checkout aktif selesai atau draf ditahan secara aman. Dilarang meneruskan keranjang ke tenant lain. |

### Kebutuhan aksesibilitas dan perangkat

Terapkan target WCAG 2.2 AA [18]. Uji navigasi dengan keyboard, fokus setelah modal dan scan, status live terbaca, target sentuh cukup serta indikasi selain warna. Di ukuran 360, 768, 1024 dan 1440 piksel, total, tindakan utama dan status offline harus tetap dapat ditemukan.

> **Pembaruan.** Unduh bundle baru di latar. Aktivasi menunggu status pembayaran pasti dan antrean aman. Migrasi Dexie diproses transaksional dan diuji memakai fixture versi sebelumnya. Pulihkan pembaca lama jika ada kegagalan.

<a id="m13"></a>

## M13 · Keamanan dan pengelolaan data

Periksa risiko berdasarkan batas kepercayaan. Bukti keamanan mencakup pengujian negatif, kebijakan akses, log peninjauan dan pemulihan. Acuan verifikasi teknis menggunakan OWASP [16–17].

| Risiko | Kontrol minimum | Cara verifikasi |
| --- | --- | --- |
| Kebocoran usaha | Scope pada SQL, antrean, berkas, cache, pencarian dan room Socket.IO. URL unduh singkat setelah pemeriksaan hak. | Gunakan tenant A dan B dengan SKU, nama dan nomor struk sama. Uji akses setelah peran dicabut. |
| Pembayaran palsu | Rahasia hanya di server. Verifikasi provider dan referensi. Jangan percaya screenshot atau callback browser. | Simulasikan nominal, akun atau status berbeda dan notifikasi berulang. |
| Aksi istimewa | Persetujuan terpisah, log append-only pada role aplikasi, review akses dan penyamaran informasi pribadi. | Pastikan perubahan nominal membatalkan persetujuan. Admin dukungan tidak dapat mencairkan refund. |
| Perangkat bersama | Kunci otomatis, sesi terikat perangkat, cache terisolasi, hapus draf sesuai prosedur dan pertahankan bukti belum terkirim. | Uji pengguna kedua, layar terkunci, sesi habis, penggantian perangkat dan profil penuh. |
| Berkas dan ekspor | Batasi jenis, ukuran dan isi. Karantina unggahan sebelum tersedia. Ekspor spreadsheet menetralkan formula yang berasal dari data tak tepercaya. | Uji berkas rusak, formula tampak seperti teks, URL kedaluwarsa dan objek milik usaha lain. |
| Rahasia dan log | Simpan rahasia di pengelola kredensial. Enkripsi cadangan. Hindari token, data kartu, foto dan body lengkap dalam telemetry. | Periksa artefak build, log contoh dan pemulihan setelah rotasi kunci. |

### Retensi dan respons insiden

Sebelum produksi, tetapkan tujuan, dasar penggunaan, masa simpan dan penanggung jawab per kelas data. Bedakan data akuntansi, foto layanan, persetujuan, log diagnostik dan payload penyedia. Catat permintaan akses atau koreksi. Terapkan proses legal hold dan pemberitahuan insiden sesuai kebijakan yang telah disahkan.

<a id="m14"></a>

## M14 · Topologi produksi dan pengiriman versi

Tempatkan terminal di jaringan toko. Hanya reverse proxy menerima trafik web publik. Gunakan jaringan privat untuk layanan data. Topologi ini adalah titik awal yang perlu diuji beban dan kegagalan.

- `Internet` HTTPS ke `Nginx`
- `Nginx` / dan aset ke `Next.js`
- `Nginx` /api dan socket ke `NestJS`
- `NestJS` transaksi ke `PostgreSQL`
- `Worker` outbox dan inbox `PostgreSQL`
- `Worker` antrean privat `Redis dan BullMQ`
- `API atau worker` HTTPS terkontrol `Midtrans dan R2`
- `Pusat observasi` metrik dan log `API dan worker`

### Rilis aplikasi

**Alur**  CI dan tes → Build image → Migrasi aditif → Canary → Promosi

Gunakan Docker image immutable berdasarkan commit. Pisahkan sandbox, staging dan produksi untuk database, object storage, secret, URL callback dan akun provider. Validasi konfigurasi saat startup. Readiness mengecek kemampuan menerima operasi. Liveness hanya mengukur proses agar gangguan eksternal tidak memicu restart massal.

| Tahap | Aturan |
| --- | --- |
| Sebelum deploy | Typecheck strict, lint batas modul, tes, pemeriksaan migrasi, audit dependensi, pemindaian rahasia dan hasil build. Catat digest dan versi kontrak. |
| Saat deploy | Jalankan migrasi satu kali memakai role terpisah. Drain worker lama, aktifkan canary satu kelompok tenant. Pantau status pembayaran dan sinkronisasi. |
| Rollback | Alihkan image ke versi stabil yang kompatibel. Pertahankan data dan antrean. Dilarang menghapus kolom saat terminal lama masih bisa mengirim struk. |

> **Kapasitas.** Saat menambah instance API, bagi status room secara aman dan atur afinitas bila transport membutuhkannya. Batasi pool koneksi per proses berdasarkan kapasitas database. Hilangkan titik kegagalan tunggal sebelum menjanjikan SLA.

<a id="m15"></a>

## M15 · Target layanan dan observabilitas

Gunakan ambang PRD sebagai sasaran awal. Ukur pada perangkat dan beban terdokumentasi. Hasil pengukuran menjadi syarat sebelum target dijadikan komitmen kontraktual.

| Indikator | Definisi pengukuran | Target dan eskalasi |
| --- | --- | --- |
| Pindai lokal | Dari karakter akhir barcode ke baris terlihat. 100 pindai pada katalog 10.000 SKU per perangkat. | p95 ≤300 ms. Catat frame lambat, pencarian dan render terpisah. |
| Checkout pusat | Dari penerimaan perintah sampai commit dan respons. Ukur waktu provider serta cetak secara terpisah. | p95 ≤2 detik. V1 pada 5 checkout/detik selama 15 menit dengan 20 register. |
| Integritas | Bandingkan UUID final, struk, jumlah pembayaran, mutasi dan total independen. | Nol hilang atau ganda pada uji. Satu kejadian memicu penghentian fitur terkait. |
| Ketersediaan | Proporsi menit lulus pemeriksaan sintetis dari luar jaringan per bulan. | Usulan 99,9%. Laporkan waktu pemeliharaan dan dampak penyedia terpisah. |
| Sinkron | Usia outbox tertua, ACK berurutan dan jumlah perangkat tertahan. | 100 struk satu terminal ≤120 detik pada koneksi stabil 10 Mbps. |
| Dasbor | 30 hari dari 100.000 struk per tenant. Uji bersama ekspor tenant lain. | p95 ≤3 detik. Tampilkan waktu pembaruan proyeksi. |
| Antrean finansial | Waktu sejak operasi menunggu verifikasi atau posting ulang. | Di atas 10 menit, tindak lanjut keuangan dan teknik. Kasus ambigu terlihat sejak awal. |

### Jejak operasi

Sambungkan request_id, operation_id, aggregate_id, event_id dan provider_ref tersamarkan di log terstruktur. Sentry menerima error yang telah disaring. Batasi label metrik pada operasi, kelas hasil dan environment. Jangan memasukkan ID struk per pengguna sebagai label.

> **Peringatan awal.** p95 tidak tercapai selama lima menit atau error server >1% selama lima menit memicu panggilan petugas. Laporan uji menuntut galat <0,5%. Alarm integritas tidak perlu menunggu jendela lima menit.

<a id="m16"></a>

## M16 · Cadangan, gangguan dan pemulihan

Usulan pusat adalah RPO lima menit dan RTO dua jam. RPO mengukur celah data yang belum pulih. RTO mengukur durasi sampai layanan kembali aman. Perangkat lokal yang belum sinkron merupakan risiko tersendiri.

| Fase | Tindakan teknis | Titik pemeriksaan |
| --- | --- | --- |
| Persiapan | Cadangan dasar harian dan arsip WAL berkelanjutan untuk PITR PostgreSQL [04]. Versioning objek privat, kunci terpisah dan snapshot konfigurasi. | Pastikan rantai arsip dapat dibaca. Pantau umur arsip terakhir dan ruang tersisa. |
| Isolasi | Tetapkan komandan insiden. Hentikan penulis bermasalah. Cegah dua primary menerima perubahan. Buka jalur komunikasi toko. | Catat waktu gangguan, batas kejadian, perangkat belum sinkron dan tenant terdampak. |
| Pulihkan | Buat klaster terisolasi dan pulihkan sampai titik sah. Nonaktifkan notifikasi, debit, refund dan akses keluar. Rekonstruksi antrean dari outbox. | Uji izin dan dokumen sampel. Cocokkan objek terhadap referensi serta kunci akses. |
| Rekonsiliasi | Bandingkan bukti provider, struk lokal, laporan dan mutasi. Cari operasi yang mungkin hilang sesudah titik cadangan. | Periksa dana eksternal sebelum menjalankan replay. Gunakan ID asal. |
| Aktifkan | Buka satu kelompok tenant. Uji baca, tulis, stok dan rekonsiliasi. Pantau antrean, baru buka bertahap. | Catat RPO aktual, RTO aktual, selisih dan penanggung jawab setiap kasus. |
| Evaluasi | Uji pemulihan sampel bulanan dan simulasi penuh tiap kuartal atau sebelum perubahan besar. | Lampirkan hasil ukur dan tindak lanjut ke keputusan rilis. |

> **Pemulihan satu tenant.** Pulihkan ke salinan terisolasi. Ekstrak data yang diizinkan dan bandingkan dengan perubahan setelah insiden. Gunakan koreksi terotorisasi. Jangan menimpa produksi semua usaha dengan cadangan lama.

<a id="m17"></a>

## M17 · Verifikasi dan tata kerja engineering

Gunakan jalur uji yang dapat direproduksi. Setiap perubahan mencantumkan FR, desain M dan V, skenario, risiko data, rencana balik dan dampak perangkat lama. QA menyimpan bukti sebelum rilis.

| Lapisan | Pemeriksaan | Alat dan bukti |
| --- | --- | --- |
| Unit | Harga, diskon, pajak, unit, stok dan transisi status dengan jam terkendali. Uji pembulatan, batas, nol dan urutan input. | Vitest. Simpan nilai harapan yang dihitung independen dari fungsi produksi. |
| Integrasi | PostgreSQL nyata dengan RLS, pool, dua koneksi, migrasi, konflik dan rollback. | Tes melawan container. Periksa jumlah baris, saldo dan audit setelah commit. |
| Kontrak | DTO, error, event dan payload penyedia yang disamarkan. Klien aktif dan satu versi sebelumnya. | Snapshot OpenAPI, fixture provider dan pemeriksaan kompatibilitas. |
| Kegagalan | Matikan proses sebelum commit, setelah commit, sebelum ACK serta selama refund. Hilangkan Redis dan ulangi job. | Bukti dengan UUID yang sama, hasil provider dan jumlah efek bisnis. |
| Antarmuka | Kasir, dapur, jasa, pemilik, administrator dan pengguna tanpa hak. PWA terpasang, restart dan pergantian profil. | Playwright, pemeriksaan keyboard dan perangkat sesungguhnya untuk printer. |
| Operasional | Satu hari kerja penuh, dua register, beberapa outlet, selisih laci dan dana digital. | Wakil usaha memeriksa laporan serta bukti sumber. Rekam keberatan dan keputusan. |

### Kriteria perubahan siap digabung

Jangan buat jalur khusus yang melewati policy, idempotensi, versi atau audit. Pisahkan commit migrasi dan perilaku yang dapat dinyalakan lewat flag. Uji perubahan schema dari salinan data lama. Hindari pengiriman integrasi hingga bukti primer tersimpan.

> **Urutan implementasi.** Bangun transaksi tunai ritel yang mencakup API, data, UI dan pemulihan terlebih dahulu. Buktikan printer dan QR sandbox secara paralel. Jangan menambah fitur lintas sektor sebelum invariant kas dan stok lulus.

<a id="m18"></a>

## M18 · Perluasan V2 dan keputusan terbuka

Sediakan titik perluasan yang bisa diuji pada V1. Implementasi operasi enterprise mengikuti PRD V2 dan membutuhkan desain rinci terpisah. Hindari mengaktifkan kapabilitas yang belum tervalidasi.

| Kelompok PRD V2 | Yang disiapkan V1 | Yang ditunda ke V2 |
| --- | --- | --- |
| ENT, GLA, FIN, APL, ARL, BNK, AST | ID dokumen, sumber mutasi, waktu usaha, nilai historis dan versi pajak. | Entitas efektif, bagan akun, jurnal, subbuku, aset dan konsolidasi. |
| APR, PRQ, WMS, B2B, DST | Approval terikat versi, PO parsial, lokasi, lot dan transfer. | Persetujuan bertingkat, limit dan distribusi. |
| HRM, FRA, UPR, UPF, UPS | Karyawan, komisi, hak paket, versi resep dan identitas lokasi. | Payroll, jaringan dan pembagian hasil lintas badan. |
| AUT, AGR, RNT, RTN, PHA, MEM, TIM, TKT | Work order, serial, unit, jadwal, bukti dan kebijakan akses. | Kendaraan, komoditas, aset sewa, resep terbatas, anggota dan pintu masuk. |
| OMN, API, MSG, SEC | Versi API, outbox, persetujuan kontak, sesi dan pemisahan tenant. | Konektor, akses publik, domain, SSO dan komunikasi mitra. |
| BIR, FCT, RSK, AIA | Proyeksi baca, metrik berversi, audit dan akses per lokasi. | BI, prediksi, tinjauan risiko dan asisten baca terbatas. |

### Peralihan buku dan identitas

Petakan setiap outlet ke entitas efektif. Selesaikan seluruh jatah tertahan. Tentukan titik potong, jurnal saldo pembukaan dan batas event pertama. Larang posting ulang histori yang sudah membentuk pembukaan. Lakukan dua gladi, cocokkan per cabang, lalu aktifkan satu tenant. Bila transaksi baru telah terjadi, lakukan kompensasi atau koreksi maju.

> **Keputusan sebelum pilot.** Teknik menguji kompatibilitas runtime, printer dan jalur offline. Keuangan mengesahkan profil pajak, pembulatan dan penyedia. Pemilik usaha menetapkan kuota, masa simpan dan SOP darurat. Catat hasil pada ADR dan daftar rilis.

<a id="m19"></a>

## M19 · Rujukan teknis dan batas validasi

Rujukan resmi untuk meninjau keputusan rancangan. Pilih judul untuk membuka dokumentasi. Acuan produk internal tercantum di M01. Tanggal peninjauan 28 Desember 2026.

- [01] · [PostgreSQL · Hak akses baris](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

- [02] · [PostgreSQL · Penguncian dan deadlock](https://www.postgresql.org/docs/current/explicit-locking.html)

- [03] · [PostgreSQL · Indeks unik bersyarat](https://www.postgresql.org/docs/current/indexes-partial.html)

- [04] · [PostgreSQL · Pemulihan ke titik waktu](https://www.postgresql.org/docs/current/continuous-archiving.html)

- [05] · [PostgreSQL · Rentang waktu dan exclusion constraint](https://www.postgresql.org/docs/current/rangetypes.html)

- [06] · [Drizzle · Transaksi basis data](https://orm.drizzle.team/docs/transactions)

- [07] · [Next.js · PWA, service worker dan cache](https://nextjs.org/docs/app/guides/progressive-web-apps)

- [08] · [NestJS · Modul dan penyedia](https://docs.nestjs.com/fundamentals/dynamic-modules)

- [09] · [Dexie.js · Transaksi lokal](https://dexie.org/docs/Dexie/Dexie.transaction%28%29)

- [10] · [MDN · Kuota dan penghapusan data](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

- [11] · [MDN · Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API)

- [12] · [MDN · Dialog cetak](https://developer.mozilla.org/en-US/docs/Web/API/Window/print)

- [13] · [BullMQ · Pekerjaan idempoten](https://docs.bullmq.io/patterns/idempotent-jobs)

- [14] · [Socket.IO · Jaminan pengiriman](https://socket.io/docs/v4/delivery-guarantees/)

- [15] · [Better Auth · Pengelolaan sesi](https://www.better-auth.com/docs/concepts/session-management)

- [16] · [OWASP · Isolasi tenant](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)

- [17] · [OWASP · Verifikasi keamanan aplikasi](https://asvs.owasp.org/downloads/)

- [18] · [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/)

- [19] · [Midtrans · QRIS POS](https://docs.midtrans.com/docs/gopay-qris-pos-integration)

- [20] · [Midtrans · Verifikasi dan urutan notifikasi](https://docs.midtrans.com/reference/handle-notifications)

- [21] · [Midtrans · Identitas refund dan batas dukungan](https://docs.midtrans.com/reference/refund-transaction)

- [22] · [Midtrans · Rincian pencairan](https://docs.midtrans.com/docs/cara-download-payout-report)

- [23] · [Bank Indonesia · MDR QRIS](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/mdr-qris.aspx)

- [24] · [MDN · Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)
