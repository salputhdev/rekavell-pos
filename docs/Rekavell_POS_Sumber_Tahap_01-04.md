# Rekavell POS • Audit Tahap 04

**29 Desember 2026 · Roadmap 1.1 · Build asal 0.4.1 → kandidat lokal 0.4.2**

**G01 tertahan. Tahap 05 belum dimulai.** Sepuluh tiket ditinjau. Enam memiliki bukti teknis lokal yang memenuhi skenario fondasi. Empat masih membutuhkan bukti eksternal atau keputusan produk. Penutupan resmi mengikuti seluruh dependensi. Belum ada pilot, akun produksi, pembayaran, deploy atau perubahan GitHub.

| Tiket | Hasil pada 0.4.2 | Bukti dan batas keputusan |
|---|---|---|
| INI-01 | Lulus lokal | SQL, RC1 dan tiga aset cocok. Sepuluh tes PoC independen lulus. Tidak ada rute lab, persetujuan otomatis atau QR simulasi pada aplikasi. |
| INI-02 | Tertahan | PR-04 masih contoh. Perlu wawancara ritel, F&B dan jasa, merchant awal, dua outlet, perangkat, batas offline, serta PIC penghentian. |
| INI-03 | Menunggu CI | Checkout bersih lulus instalasi terkunci, lint, tes, tipe dan tiga build. Kesalahan TS2322 sengaja ditolak. Repo GitHub dan mesin kedua belum tersedia. |
| INI-04 | Menunggu Produk | 39 acuan SDD dan 61 rekomendasi telah ditelaah. Perlu ratifikasi 21 terima, 24 revisi, 16 tunda beserta pemiliknya. |
| INI-05 | Lulus lokal | Migrasi ulang ditolak. Seluruh 38 tes DDS lulus. Periksa 142 kebijakan baca dan tulis, koneksi berulang, FK silang, session scope dan pencabutan hak fixture. |
| INI-06 | Lulus lokal | Verifikasi tautan email SMTP lokal sebelum ada anggota, Origin, CSRF, DTO ketat, izin, kedaluwarsa, pencabutan serta format respons dan galat diuji. Pengiriman eksternal belum diuji. |
| INI-07 | Lulus lokal | Replay paralel dan respons diabaikan tidak menggandakan dokumen. Worker dihentikan saat transaksi, Redis dimatikan dan antrean dimulai kosong. Satu efek indeks dan satu sinyal pada skenario uji. |
| INI-08 | Lulus lokal | Studio 1.9 dengan dua tema, empat lebar, keyboard, sentuhan emulasi, pergantian usaha, draf dan pencabutan izin. |
| INI-09 | Lulus lokal | Data sintetis dua usaha, tiga outlet, empat terminal. Jam bisnis tetap, empat reset dua urutan, SKU 001 dan barcode 0000123. |
| INI-10 | Tertahan | Restore terpisah, rotasi sandi basis, Nginx TLS, probe, monitor dan penyimpanan S3 tiruan lulus lokal. Belum ada staging, R2 nyata, bukti pemantauan dan persetujuan pemulihan. |

## Apa yang berubah setelah audit 0.4.1

Instalasi, lint, pemeriksaan tipe, Vitest, build, sesi, integrasi dan browser 0.4.1 berhasil diulang. Uji awal dijalankan bersamaan dengan PoC dan bertabrakan pada port 3101. Pengulangan terpisah menggunakan Chromium yang tersedia sebagai biner pengujian berhasil pada empat lebar. Hasil lama dan hasil ulang disimpan terpisah.

Generator awal menghasilkan ApplyDiscountInput dengan cabang unknown. Generator baru menyebarkan field wajib ke setiap pilihan tanpa mengubah berkas RC1. Guard Zod menolak diskon campuran manual dan promo sampai aturan produk diputuskan. Seluruh 100 operasi, 248 skema, 200 contoh, 107 permintaan Postman dan 16 input negatif diperiksa secara statis. Hanya getSession dan selectScope yang dihubungkan untuk fondasi. Respons nyata kedua operasi dan struktur Error diuji terhadap skema. Satu payOrder melayani CSH, QRP dan PAY di dokumen. Operasi impor nota darurat, administrasi, dan callback invoice SaaS tetap perlu keputusan kontrak. Tidak ada rute bisnis baru.

## Bukti angka

- PoC terpisah menghasilkan satu pembayaran Rp42.000, kas akhir Rp242.000, stok 46, HPP Rp32.200. Kedua urutan jatah 4 dan 3 menghasilkan tujuh struk, pendapatan Rp24.500 dan stok 53.
- Fixture 0.4.2 dimulai dari 24 unit bernilai Rp48.000. PO lima kotak berisi 12 per kotak. Penerimaan tiga kotak menambah 36 unit senilai Rp90.000. Kartu dan saldo menjadi 60 unit bernilai Rp138.000, rata-rata Rp2.300 dan sisa PO 24.
- Klaster kedua memulihkan dua ID usaha, enam operasi termasuk dokumen fixture, kas awal Rp200.000, 60 unit dan dua bukti konsumsi. Tidak ada operasi snapshot yang hilang. Durasi lokal putaran akhir 2,385 detik mencakup initdb, restore, rotasi dan pembandingan setelah dump. Tidak ada lalu lintas tulis saat pencadangan. Angka ini tidak membuktikan RPO lima menit atau RTO dua jam di staging.
- Setelah pemulihan worker, pemeriksaan outbox pada usaha A menemukan nol event tertunda dan nol bukti konsumsi yang hilang. Efeknya berupa indeks internal. UAT modul penjualan dan pembayaran belum dinyatakan lulus.

## Keputusan sebelum membuka tahap selanjutnya

Produk dan merchant melengkapi Fieldwork.csv serta Device.csv. Pimpinan teknik menghubungkan repo yang disetujui, memeriksa Actions pada SHA yang sama dan mengulang dari mesin lain. Produk dan arsitektur menandatangani keputusan per operasi dalam Review-RC1.csv. DevOps menjalankan latihan dengan R2 privat, TLS dan pemantauan staging, mencatat RPO/RTO aktual dan memperoleh persetujuan. Setelah seluruh bukti diperiksa, perbarui G01.json dan tinjau kembali dependensi. Gate saat ini mengembalikan kode keluar 1. Tidak ada mekanisme pembukaan otomatis.


---

## Cara memakai sumber gabungan

Untuk percakapan POS Rekavell, gunakan keputusan audit di atas sebagai status terkini. Bagian historis sesudah lampiran berasal dari dokumen sebelum audit. Sumber ini melengkapi 12 dokumen awal yang sudah ada di proyek. Berkas asli termasuk CSV, PDF, HTML, kontrak, log dan tangkapan layar tersimpan dalam paket kode.

---

## Lampiran • Peninjauan teknis RC1

Belum disahkan Produk.

| Operasi | Asal | Rekomendasi | Pemilik usulan | Alasan | Alternatif |
|---|---|---|---|---|---|
| createTenant | SDD | Acuan SDD | Arsitektur API / API-ORG | Acuan FR-ORG untuk pendaftaran usaha. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| changeRoles | SDD | Acuan SDD | Arsitektur API / API-IAM | Acuan FR-IAM untuk akses dan identitas. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getSession | Usulan | Terima | Arsitektur API / API-IAM | Izin kosong sebelum keanggotaan. Muat ulang setiap perubahan hak. | Tampilkan akses terkunci bila sesi tak bisa diperiksa. |
| selectScope | Usulan | Terima | Arsitektur API / API-IAM | Hanya pasangan anggota dan outlet aktif. Kunci terikat sesi. | Kembali ke keadaan tanpa cakupan. |
| inviteStaff | Usulan | Revisi | Arsitektur API / API-IAM | Tetapkan masa berlaku dan penggunaan tunggal undangan. | Tutup undangan hingga kebijakan disetujui. |
| revokeSession | Usulan | Revisi | Arsitektur API / API-IAM | Bedakan keluar sendiri, pencabutan admin dan perangkat offline. | Blokir penggunaan sesi yang ditandai dicabut. |
| archiveOutlet | SDD | Acuan SDD | Arsitektur API / API-OUT | Acuan FR-OUT untuk outlet dan lokasi stok. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createOutlet | Usulan | Revisi | Arsitektur API / API-OUT | Pastikan lokasi utama ikut tercatat atomik dan kuota terkunci. | Jangan membuka lokasi separuh jadi. |
| listOutlets | Usulan | Terima | Arsitektur API / API-OUT | Saring outlet aktif sesuai peran, termasuk staf lintas cabang. | Hanya tampilkan pilihan terverifikasi dari sesi. |
| pairRegister | SDD | Acuan SDD | Arsitektur API / API-DEV | Acuan FR-DEV untuk registrasi terminal. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createRegister | Usulan | Revisi | Arsitektur API / API-DEV | Pisahkan laci, terminal dan kuota agar dua pemasangan tidak bersaing. | Pertahankan register yang sudah sah. |
| issuePairToken | Usulan | Revisi | Arsitektur API / API-DEV | Kedaluwarsa, penggunaan tunggal dan redaksi token perlu eksplisit. | Jangan pasangkan perangkat baru. |
| blockDevice | Usulan | Revisi | Arsitektur API / API-DEV | Bedakan blokir daring dari pengembalian kuota offline. | Bekukan hak, tahan jatah hingga rekonsiliasi. |
| publishCatalog | SDD | Acuan SDD | Arsitektur API / API-CAT | Acuan FR-CAT untuk katalog dan impor. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| previewImport | Usulan | Terima | Arsitektur API / API-CAT | Validasi berkas terisolasi sebelum publikasi, jaga nol awal. | Koreksi berkas dan validasi ulang. |
| listProducts | Usulan | Terima | Arsitektur API / API-CAT | Pisahkan pencarian teks dan kode kemasan persis. | Tahan barang tanpa identifikasi pasti. |
| publishPrice | SDD | Acuan SDD | Arsitektur API / API-PRC | Acuan FR-PRC untuk satuan dan harga bertingkat. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getPrice | Usulan | Terima | Arsitektur API / API-PRC | Gunakan satuan, versi harga dan waktu berlaku dari server. | Hentikan baris bila harga tak ditemukan. |
| submitPO | SDD | Acuan SDD | Arsitektur API / API-SUP | Acuan FR-SUP untuk pemasok dan pesanan beli. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createSupplier | Usulan | Terima | Arsitektur API / API-SUP | Deduplikasi kode pemasok dalam satu usaha. | Pilih pemasok aktif yang sudah diverifikasi. |
| createPO | Usulan | Terima | Arsitektur API / API-SUP | Draf dapat diubah tanpa menggerakkan stok. | Simpan rancangan tanpa penerimaan. |
| approvePO | Usulan | Revisi | Arsitektur API / API-SUP | Larangan persetujuan sendiri dan versi dokumen perlu diuji. | Tahan PO berstatus diajukan. |
| receivePO | SDD | Acuan SDD | Arsitektur API / API-RCV | Acuan FR-RCV untuk penerimaan dan klaim. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| claimDamage | Usulan | Revisi | Arsitektur API / API-RCV | Ikat bukti dan jumlah rusak ke penerimaan asal. | Karantina fisik dan tunda klaim. |
| holdLot | SDD | Acuan SDD | Arsitektur API / API-LOT | Acuan FR-LOT untuk lot, masa simpan dan nomor seri. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| approveCount | SDD | Acuan SDD | Arsitektur API / API-STK | Acuan FR-STK untuk kartu stok dan opname. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| listMovements | Usulan | Terima | Arsitektur API / API-STK | Kartu stok memerlukan urutan posting stabil. | Baca saldo hanya bila proyeksi sesuai. |
| beginCount | Usulan | Revisi | Arsitektur API / API-STK | Tentukan titik potong dan gerakan selama opname. | Tunda sampai antrean selesai. |
| receiveTransfer | SDD | Acuan SDD | Arsitektur API / API-TRF | Acuan FR-TRF untuk transfer antarlokasi. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createTransfer | Usulan | Terima | Arsitektur API / API-TRF | Pisahkan lokasi asal dan tujuan sebelum kirim. | Pertahankan stok di asal. |
| dispatchTransfer | Usulan | Revisi | Arsitektur API / API-TRF | Wajib persetujuan dan pergerakan ke transit atomik. | Tahan pengiriman di asal. |
| openShift | SDD | Acuan SDD | Arsitektur API / API-SHF | Acuan FR-SHF untuk buka shift dan laci. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getShift | Usulan | Terima | Arsitektur API / API-SHF | Saldo harapan disembunyikan untuk hitung buta. | Batasi ke status shift. |
| createOrder | SDD | Acuan SDD | Arsitektur API / API-SAL | Acuan FR-SAL untuk keranjang dan pemindaian. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getOrder | Usulan | Terima | Arsitektur API / API-SAL | Versi pesanan perlu dibaca sesudah respons hilang. | Cari operation asal terlebih dahulu. |
| updateCart | Usulan | Revisi | Arsitektur API / API-SAL | Perubahan baris harus membatalkan persetujuan lama. | Muat ulang dan minta persetujuan baru. |
| holdOrder | Usulan | Terima | Arsitektur API / API-SAL | Penahanan tidak menjanjikan stok. | Tinggalkan sebagai draf lokal terpisah. |
| resumeOrder | Usulan | Terima | Arsitektur API / API-SAL | Harga dan stok diperiksa lagi sebelum pembayaran. | Minta kasir meninjau perubahan. |
| applyDiscount | SDD | Acuan SDD | Arsitektur API / API-DSC | Pertahankan RC1. Turunkan anyOf menjadi cabang lengkap di generator dan gunakan Zod saat runtime. | Tolak gabungan promo dan manual hingga aturan disetujui. |
| requestDiscount | Usulan | Revisi | Arsitektur API / API-DSC | Ikat permintaan pada versi dan nilai potongan. | Jangan terapkan diskon manual. |
| decideApproval | Usulan | Revisi | Arsitektur API / API-DSC | Kunci persetujuan sekali pakai dan pemisahan pelaku. | Pertahankan status menunggu. |
| publishTax | SDD | Acuan SDD | Arsitektur API / API-TAX | Acuan FR-TAX untuk pajak, biaya layanan dan struk. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| payOrder | SDD | Acuan SDD | Arsitektur API / API-CSH, API-QRP, API-PAY | Acuan FR-CSH, FR-QRP, FR-PAY untuk bayar bagian pesanan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getOperation | SDD | Acuan SDD | Arsitektur API / API-CSH | Acuan FR-CSH untuk pulihkan hasil setelah koneksi terputus. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getReceipt | Usulan | Terima | Arsitektur API / API-CSH | Struk harus berasal dari snapshot lunas. | Lacak transaksi tanpa memicu cetak. |
| reprintReceipt | Usulan | Revisi | Arsitektur API / API-CSH | Salinan diberi penanda dan tidak menggerakkan laci. | Tampilkan struk baca saja. |
| getPayment | SDD | Acuan SDD | Arsitektur API / API-QRP | Acuan FR-QRP untuk periksa status upaya qris. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| receiveMidtrans | SDD | Acuan SDD | Arsitektur API / API-QRP | Acuan FR-QRP untuk terima notifikasi midtrans. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| cancelAttempt | Usulan | Revisi | Arsitektur API / API-QRP | Permintaan batal belum memastikan pembatalan penyedia. | Tunggu status final terverifikasi. |
| requestReturn | SDD | Acuan SDD | Arsitektur API / API-RET | Acuan FR-RET untuk retur, penukaran dan refund. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| inspectReturn | Usulan | Terima | Arsitektur API / API-RET | Pemeriksaan barang terpisah dari perintah refund. | Karantina dan tunggu pemeriksa. |
| approveReturn | Usulan | Revisi | Arsitektur API / API-RET | Hitung plafon bersih setelah pengembalian sebelumnya. | Tunda pencairan dana. |
| disposeReturn | Usulan | Revisi | Arsitektur API / API-RET | Cegah stok masuk dua kali karena disposisi ulang. | Simpan barang di karantina. |
| createRefund | Usulan | Revisi | Arsitektur API / API-RET | Sumber dana, plafon dan status belum pasti perlu diikat. | Rekonsiliasi dulu, jangan membuat instruksi kedua. |
| getRefund | Usulan | Terima | Arsitektur API / API-RET | Pisahkan pembacaan status dari pengiriman dana. | Tunggu hasil rekonsiliasi. |
| moveCash | SDD | Acuan SDD | Arsitektur API / API-MOV | Acuan FR-MOV untuk kas masuk dan keluar. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| closeShift | SDD | Acuan SDD | Arsitektur API / API-CLS | Acuan FR-CLS untuk tutup shift dan tanggal usaha. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| beginClosing | Usulan | Terima | Arsitektur API / API-CLS | Tutup akses penjualan baru sebelum perhitungan. | Pertahankan shift jika antrean belum bersih. |
| closeDay | Usulan | Revisi | Arsitektur API / API-CLS | Buktikan seluruh terminal sinkron dan selisih ditangani. | Tampilkan laporan sementara. |
| matchPayout | SDD | Acuan SDD | Arsitektur API / API-REC | Acuan FR-REC untuk rekonsiliasi pencairan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| syncBatch | SDD | Acuan SDD | Arsitektur API / API-OFF | Acuan FR-OFF untuk penjualan offline terbatas. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| issueGrant | Usulan | Revisi | Arsitektur API / API-OFF | Ikat epoch, stok bebas dan masa berlaku ke terminal. | Hanya izinkan mode daring. |
| getCursor | Usulan | Terima | Arsitektur API / API-OFF | Kembalikan urutan terakhir tanpa celah. | Ulang kirim dari ACK terakhir yang sah. |
| releaseGrant | Usulan | Revisi | Arsitektur API / API-OFF | Pastikan bukti sinkron lengkap sebelum pengembalian. | Jatah tetap dikunci. |
| resolveConflict | Usulan | Revisi | Arsitektur API / API-OFF | Nota darurat belum memiliki jalur impor yang tegas. | Pisahkan pengecualian untuk tinjauan manual. |
| redeemPoints | SDD | Acuan SDD | Arsitektur API / API-CRM | Acuan FR-CRM untuk pelanggan dan program loyalitas. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createMember | Usulan | Tunda | Arsitektur API / API-CRM | Identitas pelanggan tidak dibutuhkan pada tahap fondasi. | Biarkan transaksi mendatang anonim. |
| changeConsent | Usulan | Tunda | Arsitektur API / API-CRM | Retensi dan bukti persetujuan belum ditetapkan. | Jangan hubungi pelanggan. |
| buildExport | SDD | Acuan SDD | Arsitektur API / API-REP | Acuan FR-REP untuk dasbor dan laporan operasional. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getExport | Usulan | Revisi | Arsitektur API / API-REP | Periksa ulang hak saat unduh dan batasi usia URL. | Tolak unduhan setelah pencabutan. |
| salesSummary | Usulan | Terima | Arsitektur API / API-REP | Nyatakan batas waktu data proyeksi. | Tandai data belum final. |
| readAudit | SDD | Acuan SDD | Arsitektur API / API-AUD | Acuan FR-AUD untuk audit dan pemberitahuan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| changePlan | SDD | Acuan SDD | Arsitektur API / API-BIL | Acuan FR-BIL untuk langganan platform. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| getPlan | Usulan | Terima | Arsitektur API / API-BIL | Tampilkan kuota yang terhitung tanpa mutasi layanan. | Blokir aktivasi bila hak tak terbaca. |
| grantSupport | SDD | Acuan SDD | Arsitektur API / API-OPS | Acuan FR-OPS untuk pengelolaan saas dan bantuan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| revokeGrant | Usulan | Revisi | Arsitektur API / API-OPS | Cabut akses bantuan aktif beserta sesi terkait. | Nonaktifkan bantuan jarak jauh. |
| fulfillPreorder | SDD | Acuan SDD | Arsitektur API / API-RTL | Acuan FR-RTL untuk label, garansi dan pesanan khusus. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createPreorder | Usulan | Tunda | Arsitektur API / API-RTL | Konfirmasi kebutuhan pesanan khusus dan uang muka per profil. | Tutup pesanan khusus. |
| publishRecipe | SDD | Acuan SDD | Arsitektur API / API-MNU | Acuan FR-MNU untuk menu, resep dan pilihan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createRecipe | Usulan | Tunda | Arsitektur API / API-MNU | Validasi satuan bahan dan hasil pada profil F&B. | Sembunyikan resep hingga profil disahkan. |
| startTicket | SDD | Acuan SDD | Arsitektur API / API-KIT | Acuan FR-KIT untuk tiket dapur, bar dan antrean. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createTicket | Usulan | Tunda | Arsitektur API / API-KIT | Rute stasiun dan perilaku cetak perlu observasi. | Nonaktifkan pengiriman dapur. |
| readyTicket | Usulan | Tunda | Arsitektur API / API-KIT | Gunakan versi tiket sesudah stasiun teruji. | Jangan tampilkan status siap otomatis. |
| splitBill | SDD | Acuan SDD | Arsitektur API / API-TBL | Acuan FR-TBL untuk meja, reservasi dan open bill. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| openTable | Usulan | Tunda | Arsitektur API / API-TBL | Kapasitas dan konflik meja memerlukan profil layanan meja. | Tutup mode meja. |
| moveTable | Usulan | Tunda | Arsitektur API / API-TBL | Perpindahan tidak boleh mengulang produksi. | Tahan perpindahan meja. |
| handover | SDD | Acuan SDD | Arsitektur API / API-FUL | Acuan FR-FUL untuk kanal dan pemenuhan pesanan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createFulfillment | Usulan | Tunda | Arsitektur API / API-FUL | Metode pemenuhan belum dikonfirmasi merchant. | Tutup penjadwalan pemenuhan. |
| updateFulfillment | Usulan | Tunda | Arsitektur API / API-FUL | Aturan serah terima mengikuti metode terpilih. | Pertahankan status sebelumnya. |
| completeBatch | SDD | Acuan SDD | Arsitektur API / API-PRD | Acuan FR-PRD untuk produksi batch dan limbah. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| startProduction | Usulan | Tunda | Arsitektur API / API-PRD | Konsumsi bahan mengikuti resep yang sudah disahkan. | Tutup produksi batch. |
| reserveSlot | SDD | Acuan SDD | Arsitektur API / API-BKG | Acuan FR-BKG untuk jadwal, reservasi dan antrean. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| confirmBooking | Usulan | Tunda | Arsitektur API / API-BKG | Durasi slot dan batas reservasi menunggu profil jasa. | Jangan menjanjikan slot. |
| handoverJob | SDD | Acuan SDD | Arsitektur API / API-JOB | Acuan FR-JOB untuk penerimaan dan perintah kerja. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createJob | Usulan | Tunda | Arsitektur API / API-JOB | Alur tanda terima menunggu wawancara jasa. | Nonaktifkan penerimaan pekerjaan. |
| updateJob | Usulan | Tunda | Arsitektur API / API-JOB | Tentukan penanggung jawab dan titik inspeksi. | Tahan perubahan pekerjaan. |
| applyDeposit | SDD | Acuan SDD | Arsitektur API / API-DEP | Acuan FR-DEP untuk uang muka dan paket layanan. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| redeemSession | Usulan | Tunda | Arsitektur API / API-DEP | Pastikan pengurangan tepat satu per pekerjaan selesai. | Tutup paket layanan. |
| approveCommission | SDD | Acuan SDD | Arsitektur API / API-COM | Acuan FR-COM untuk komisi dan kinerja staf. | Pertahankan rute SDD tanpa menambah endpoint paralel. |
| createRun | Usulan | Tunda | Arsitektur API / API-COM | Dasar komisi dan pengaruh refund memerlukan persetujuan. | Jangan hitung komisi otomatis. |

---

# INI-02 • Catatan persiapan wawancara

**29 Desember 2026.** Pengguna mengonfirmasi bahwa PR-04 Alat tulis masih contoh. Tidak ada persetujuan aktivasi. Ketiga profil tetap ditutup. Batas untuk pengujian internal adalah nol transaksi riil dan tanpa pemberian jatah offline untuk merchant. Jatah 4 dan 3 hanya dipakai dalam PoC terpisah.

## Agenda verifikasi

| Profil | Kasus yang perlu diperagakan | Bukti yang dicatat |
|---|---|---|
| Ritel, PR-04 sebagai contoh | Kasir mengulang selisih terakhir. Pindai PB12 dan dua PB1. Bandingkan dua register saat stok tersisa satu. | Urutan tindakan, sumber harga, selisih, otoritas koreksi dan dampak jaringan putus |
| F&B, belum dipilih | Ulangi perubahan pesanan setelah tiket ke dapur, lalu kondisi printer mati. | Stasiun, penanggung jawab, salinan tiket dan pencegahan produksi ganda |
| Jasa, belum dipilih | Ulangi pemindahan jadwal, penggunaan DP dan serah terima pada pergantian staf. | Identitas bukti, penanganan benturan dan siapa yang menyetujui pengecualian |

Lengkapi Fieldwork.csv untuk setiap wawancara nyata. Catat nama merchant dan narasumber yang menyetujui pencatatan, tanggal, dua outlet, terminal, laci, jaringan, skenario terakhir dan keputusan. Device.csv memisahkan alat simulasi dari alat sasaran. Satu usaha A memakai A1 dan A2 pada outlet A serta T1 pada outlet T. B1 milik usaha B. Alias A3 hanya berlaku pada log PoC lama.

## Pertanyaan keputusan

1. Saat koneksi putus, transaksi apa yang boleh diterima, oleh siapa, berapa menit, berapa rupiah per nota dan total per terminal, serta berapa unit per SKU? Jika tidak disetujui, mode offline tetap tertutup.
2. Siapa yang dapat menghentikan pilot, memeriksa selisih, merekonsiliasi jatah dan mengizinkan operasi kembali? Bagaimana bukti tindakan dan kontak pemulihannya?
3. Perangkat mana yang benar-benar digunakan? Rekam OS, browser, driver, ukuran struk, pemindai dan laci. Uji printer mati tanpa pembukaan laci kedua. Catat 100 waktu pemindaian dan ambil observasi urutan ke-95 sesudah pengurutan.
4. P1 apa yang diminta di luar contoh profil? Catat persetujuan atau penolakan, bukti dan konsekuensi pada peta tiket. Simpan keputusan rilis terpisah di Pilot.csv. Jangan mengisi hasil QA rilis berdasarkan pengujian fondasi.


---

# Rekavell Studio 1.9 • Implementasi akses

Acuan desain adalah ekspor 27 Desember 2026, blok bmasuk pada Library.dc.html. Ketiga digest sesuai sumber. Versi dibaca dari sources/studio-1.9/CARA-PAKAI.md. Lihat Design.sha256 untuk salinan produksi di apps/web/public/rekavell.

| Kebutuhan | Sumber Studio dan adaptasi |
|---|---|
| Warna dan tema | rv.css di App Router, body.rv, data-theme system dan --surface-app |
| Logo | assets/395a7c2823d8b7ad2780c8e4d2b382f5.png disalin sebagai mark.png |
| Kartu | card, col, row dan nw. Lebar maksimum 380 px, ruang tepi --space-4 |
| Teks | --text-md, --text-2xl dan --text-secondary |
| Email dan kata sandi | fld, inp, ig, btn sq. Label terhubung dan pesan dengan aria-describedby |
| Tombol | Action di controls.tsx memakai pola Button shadcn/ui dengan Slot dan CVA. Styling memakai btn dan data-v/data-s Studio |
| Pilihan usaha | select.inp native. Nama usaha dan outlet dari pilihan sah di server |
| Status | role=status, role=alert, alr dan data-t=danger |
| Fokus dan sentuh | --focus-ring, --touch-target. Tinggi aksi utama minimal 44 px |
| Ikon | icons.css, ic-eye, ic-eye-off, ic-arrow-right, ic-log-out, ic-refresh-cw |

TanStack Query memisahkan cache dengan subjek, keanggotaan, outlet, versi dan daftar izin terurut. Cache cakupan lama dihapus. Catatan Zustand hanya berada di memori selama akses bersangkutan masih aktif. React Hook Form dan Zod menangani formulir masuk. Tailwind mendukung layout. Belum ada draf penjualan atau data offline pelanggan.

Empat lebar diuji pada tinggi 740 px, terang dan gelap. Pada setiap lebar, tes memeriksa fokus awal, validasi sandi, pemulihan 503, sentuhan pada tindakan utama, pilihan A lalu B lewat keyboard dan penghapusan catatan. Pencabutan akses dan sesi juga diuji pada 1440 px. Bukti ada di evidence/042/shots dan clean.log. Sentuhan diemulasi Chromium. Printer, laci, HID dan perangkat merchant belum diuji.


---

# Operasi, akses, dan pemulihan • 0.4.2

## Pemisahan lingkungan

```mermaid
flowchart TB
  A["QA sintetis"] --> B["API dan web lokal"]
  B --> C["PostgreSQL QA"]
  B --> D["Redis lokal"]
  C --> E["Dump sementara"]
  E --> F["Klaster pemulihan terisolasi"]
  G["Staging yang direncanakan"] --> H["Nginx TLS"]
  H --> I["Web dan API staging"]
  I --> J["Basis data staging"]
  I --> K["R2 privat staging"]
```

Jalur atas dijalankan lokal. Staging belum tersedia. Tidak ada aliran data ke produksi. Jangan salin .env, akun, bucket atau antrean antarlingkungan. Jalankan migrator sekali di basis kosong. Role pos_runtime tidak boleh menjadi superuser, BYPASSRLS, pembuat basis, pembuat role atau anggota role pemilik schema. 001_pos.sql tidak berubah. 002_session.sql hanya menambah metadata pada schema public setelah migrasi Better Auth. FORCE RLS berlaku pada 142 tabel pos. Aturan akses ke tabel sesi publik tetap bergantung pada server. Hak fixture bersifat sementara pada basis loopback qa atau rekavell. Periksa pencabutan dengan tests/permissions.ts. Buang lingkungan QA jika pengujian terputus secara paksa.

## Pelayanan sesi

| HTTP | Kondisi | Respons |
|---|---|---|
| 200 | Akun terverifikasi tanpa keanggotaan | Identitas, pilihan kosong, izin kosong dan CSRF pada header |
| 200 | Pilihan aktif dan hak masih berlaku | ID keanggotaan dan outlet, versi hak, daftar izin |
| 400 atau 422 | JSON rusak, tipe konten salah, field asing atau UUID tidak valid | INVALID_BODY atau INVALID_SCOPE |
| 401 | Sesi absen, dicabut atau kedaluwarsa | UNAUTHENTICATED |
| 403 | Origin atau CSRF salah, email belum sah, akses di luar cakupan | ORIGIN_INVALID, CSRF_INVALID, EMAIL_UNVERIFIED atau SCOPE_DENIED |
| 404 | Rute tidak terdaftar sesudah autentikasi | NOT_FOUND |
| 409 | Kunci lama untuk pilihan atau versi berbeda | OPERATION_CONFLICT |
| 503 | Dependensi gagal | UNAVAILABLE dan retryable |

Tabel berlaku untuk /api/v1. Rute /api/auth memakai respons Better Auth. Server menetapkan X-Request-Id, Cache-Control private/no-store dan memeriksa Origin. Login memakai email dan kata sandi. Keluar dan pemilihan akses membutuhkan token CSRF. Pemilihan akses memakai dua field membership_id dan outlet_id serta Idempotency-Key berbentuk UUID. Server menentukan tenant dari daftar tepercaya SCOPE_TENANTS, maksimum 32 UUID pada build ini. Tanpa daftar tersebut tidak ada akses usaha. Setelah perubahan hak, server membaca ulang izin dan versi dari basis. Browser memeriksa sesi aktif setiap empat detik dan saat kembali fokus. Perangkat tidur atau terputus dapat menunda pembaruan tampilan.

Setiap kunci pemilihan diserialisasi pada baris sesi. Replay yang masih sah membaca hasil lama tanpa mengganti pilihan aktif yang lebih baru. Pencabutan mengalahkan replay. Kolom tambahan choices hanya dipakai shell internal dan masih memerlukan ratifikasi RC1. MFA dan alur administrasi tidak diaktifkan. Jangan membuka akses istimewa. SMTP lokal menggunakan kotak masuk sementara. Untuk staging, injeksikan SMTP_FROM, SMTP_HOST, SMTP_PORT, SMTP_USER dan SMTP_PASSWORD melalui pengelola rahasia khusus API. Uji dengan alamat milik tim yang diizinkan. Jangan menyimpan tautan verifikasi di log.

## Transaksi dan reliabilitas

record membutuhkan tenant tepercaya, aktor, aksi, UUID dan string input yang sudah dikanonisasi. Klaim, dokumen, audit, outbox dan snapshot disimpan dalam satu transaksi. Untuk document.created, konsumen mencatat inbox dan menaikkan watermark document-index satu kali. PostgreSQL menyampaikan sinyal setelah commit. Saat ENABLE_LIVE=1, Socket.IO hanya mengirim invalidasi tanpa isi dokumen setelah mengecek izin document.read. Sinyal bisa hilang. Ambil ulang data dari basis bila koneksi pulih. Worker menerima WORKER_TENANTS dari server. Jangan gunakan cursor teknis ini sebagai bukti pembayaran atau pencatatan stok.

Jalankan ops/monitor.sql sebagai runtime dengan UUID tepercaya. Periksa outstanding, oldest_seconds dan missing_receipts. Untuk latihan, selidiki setiap missing_receipts atau antrean yang terus bertambah selama dua siklus. Periksa proses worker, konektivitas Redis dan status koneksi LISTEN. Bila LIVE_DISCONNECTED muncul, pulihkan koneksi basis dan mulai ulang API. Jangan mengubah status sent secara manual. Periksa respons 401 untuk probe sesi anonim dan 503 untuk kegagalan dependensi. Pencatatan akses Nginx hanya memuat waktu, metode, status, durasi dan ID korelasi. Pemantauan serta notifikasi staging belum dihubungkan.

## Latihan staging yang masih diperlukan

1. Sediakan lingkungan khusus nonproduksi dengan Nginx, TLS tepercaya, PostgreSQL, Redis, akses objek privat, dan penerima email uji. Pisahkan akun backup, migrator, API, worker, dan pemantauan. ops/staging.env.example adalah inventaris tanpa nilai. Hanya berikan variabel yang digunakan tiap proses. Jangan edarkan kredensial lewat chat.
2. Gunakan snapshot sintetis dan sebuah penanda waktu sebelum gangguan. Bekukan tulisan. Hentikan semua penerbit outbox, notifikasi, webhook dan pembayaran. Tolak egress eksternal pada klaster pemulihan. Verifikasi aturan jaringan. Catat waktu snapshot dan posisi WAL. Pulihkan ke klaster kosong dengan role yang setara. Jangan hidupkan worker pada salinan.
3. Cocokkan ID usaha dan operasi, saldo per laci, kuantitas dan nilai stok, audit, inbox, outbox, serta digest objek. Untuk R2 gunakan objek sintetis privat isolated/canary.txt berukuran kurang dari 4 KiB. Berikan izin baca terbatas lewat lingkungan yang dikelola. Jalankan OBJECT_CHECK=r2-staging dengan scripts/private-object.py. Periksa juga domain publik dan pengaturan akses bucket dari panel penyedia karena pemeriksaan API saja tidak membuktikan seluruh jalur publik ditutup. Rotasi kunci dan buktikan kunci lama ditolak.
4. Ukur RPO dari selisih transaksi terakhir yang diakui sebelum insiden terhadap transaksi terakhir yang pulih. Ukur RTO dari awal insiden sampai layanan dinyatakan aman oleh penanggung jawab. Sasaran usulan PRD adalah lima menit dan dua jam. Dump lokal saat tulisan berhenti tidak membuktikan sasaran tersebut. Uji arsip WAL dan pemulihan pada titik waktu, pantau keterlambatan cadangan, lalu arsipkan bukti teredaksi.
5. Jika hasil berbeda, pertahankan blokir efek, isolasi target, simpan bukti dan gunakan snapshot valid terakhir. Jangan menimpa sumber atau menggabungkan kedua ledger. Untuk rollback aplikasi, pilih artefak sebelumnya hanya jika skema kompatibel. Jika tidak, pulihkan pasangan skema dan build ke lingkungan baru lalu verifikasi ulang. Minta keputusan teknis dan operasional sebelum perpindahan. Catat peninjau, waktu, hasil dan lokasi bukti di G01.

## Rincian pembuktian

Lingkungan lokal menggunakan Debian 13 x64, Node 24.24.0, pnpm 11.25.0, TypeScript 5.9.3, Next 16.5.3, React 19.3.1, Nest 11.2.15, Better Auth 1.7.32, Drizzle 0.45.4, PostgreSQL 17.11, klien PostgreSQL 17.12, Redis 8.0.2, BullMQ 6.9.3, Chromium 158, Playwright 1.66.1 dan Nginx 1.26.3. Compose menargetkan Redis 7. Kompatibilitas Compose dan runner GitHub masih perlu diuji.


---

# Indeks sumber POS Rekavell

Gunakan Status.md untuk keputusan terbaru. Berkas sumber terdahulu menyimpan riwayat pada tanggal masing-masing.

| Lokasi pada paket | Isi dan prioritas |
|---|---|
| docs/sources/00-reference | Seluruh 12 sumber awal proyek. PRD V1, SDD Master, SDD V1, DDS, riset, UAT lama dan PRD V2. Termasuk katalog basis dan ERD. PRD V2 hanya perluasan. |
| docs/sources/01-api | Dokumen API V1, OpenAPI JSON dan YAML, Postman serta matriks 102 hubungan. Kontrak kerja di packages/contract. |
| docs/sources/02-poc | Laporan, contoh struk dan log PoC. Kode lab disimpan terpisah dari monorepo. |
| docs/sources/03-roadmap-1.1 | Roadmap, backlog HTML, 107 tiket, peta profil, 58 UAT, daftar keputusan dan QA per profil. PDF dari paket Engineering dan PDF terpisah berbeda byte, hasil ekstraksi teks sama. |
| docs/archive/roadmap-1.0 | Arsip perencanaan yang telah digantikan revisi 1.1. |
| docs/sources/04-history | Status historis 0.4.0 dan 0.4.1, catatan desain, bukti build lama dan tampilan masuk. |
| docs/sources/studio-1.9 | Panduan desain asli. Aset yang dipakai berada di apps/web/public/rekavell. |
| docs/10-Bukti-041.csv | Peninjauan ulang sepuluh bukti awal dan rujukan ke tes baru. |
| docs/Review-RC1.csv | Perbandingan 100 operasi, usulan keputusan, pemilik, alternatif, status dan bukti. |
| docs/G01.json dan docs/Progres-1.1.json | Register keputusan dan data impor backlog. Impor hanya pada salinan baru karena data progres browser dapat tergantikan. |
| docs/Fieldwork.md, Fieldwork.csv, Device.csv dan Pilot.csv | Wawancara, matriks perangkat dan keputusan yang belum disahkan. |
| docs/Operations.md dan Design.md | Kontrak sesi, pemulihan, batas staging, komponen dan perilaku antarusaha. |
| docs/evidence/042 | clean.log adalah putaran akhir. previous.log dan recovery-first.log merupakan putaran pengembangan terdahulu. 041.log, initial.log dan install.log adalah audit ulang build awal. dds.log dan poc.log berasal dari tes independen. |
| docs/Inputs.sha256 dan MANIFEST.sha256 | Sidik arsip masukan dan seluruh file distribusi selain manifest itu sendiri. |

Gunakan penomoran PRD V1 dan Roadmap 1.1 untuk pelacakan. Skenario UAT lama hanya referensi historis. File sumber proyek di dalam arsip ini merupakan salinan dokumentasi. Daftar Sumber pada antarmuka ChatGPT disimpan terpisah.


---

## Bukti pemeriksaan 0.4.2

```text
PASS Roadmap 1.1 PDF text identical, standalone and engineering package
PASS Studio 1.9 icons.css 6eaf2dda7eb1db545029264c17d01f1c16c1f6e01cb2a638204acf0caa06a135
PASS Studio 1.9 rv.css 553898fd33aaab049e15f5151dd34d1330fdd0d16bcdf1169fa6073e19c19867
PASS Studio 1.9 395a7c2823d8b7ad2780c8e4d2b382f5.png f3f0b7e7c7a1a489b83fa44f195e98619ce9d4af303626830ca7b8c82ea76982
PASS DDS / RC1 001_pos.sql 521cb86fd4240cfe9bbc59c9b2ad183e13ddb332febab2b87177510625a340ae
PASS DDS / RC1 API_TRACEABILITY_MATRIX.csv 26f97c1210ebeda2475d0ccf27f4c9dcd00e890802f66d46103682dc0419be4a
PASS DDS / RC1 postman_collection.json 11c9f9f719ea63350c4364cdd2745738caf1a43e8d5bef74ab568032ba0d3b2c
PASS DDS / RC1 openapi.json e5d3f1b416650579d2064896c238178c727307078b4dfa3c8aae3b24453225bc
PASS DDS / RC1 openapi.yaml cc83d998a79ab4fdb878069001b4fb2d47e37d086a118b3c7338fbe2a6f1953d
PASS 12 / 12 project source files verified against supplied bytes
PASS PoC cash, COGS and both quota output totals agree with original log
packages/db/001_pos.sql: OK
packages/contract/openapi.json: OK
packages/contract/openapi.yaml: OK
packages/contract/API_TRACEABILITY_MATRIX.csv: OK
packages/contract/postman_collection.json: OK
apps/web/public/rekavell/icons.css: OK
apps/web/public/rekavell/mark.png: OK
apps/web/public/rekavell/rv.css: OK
OpenAPI valid. JSON = YAML. 100 operasi, 248 skema, 200 contoh, 107 request Postman, 16 kasus negatif ditolak. 38 FR dan 58 UAT terpetakan.
Validasi statis saja. Tidak ada koneksi ke server POS atau penyedia pembayaran.
Fixture kas, total baris, versi, kunci replay, kembalian dan contoh ACK konsisten.
PASS RC1 39 SDD + 61 proposals, owner and alternative, routes and responses, one payOrder. No lab markers.
Scope: all 7 workspace projects
✓ Lockfile passes supply-chain policies (verified 10m ago)
Lockfile is up to date, resolution step is skipped
Progress: resolved 1, reused 0, downloaded 0, added 0
Packages: +324
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
Packages are hard linked from the content-addressable store to the virtual store.
  Content-addressable store is at: /workspace/.pnpm-store/v11
  Virtual store is at:             node_modules/.pnpm
Progress: resolved 324, reused 324, downloaded 0, added 324, done

dependencies:
+ @biomejs/biome 2.6.12
+ @nestjs/common 11.2.15
+ @nestjs/core 11.2.15
+ @nestjs/platform-express 11.2.15
+ @radix-ui/react-slot 1.5.6
+ @tailwindcss/postcss 4.3.5
+ @tanstack/react-query 5.108.10
+ ajv 8.21.0
+ ajv-formats 3.0.1
+ better-auth 1.7.32
+ bullmq 6.9.3
+ class-variance-authority 0.7.1
+ dexie 4.4.7
+ drizzle-orm 0.45.4
+ ioredis 6.2.0
+ next 16.5.3
+ nodemailer 11.4.1
+ openapi-fetch 0.15.2
+ pg 8.23.1
+ react 19.3.1
+ react-dom 19.3.1
+ react-hook-form 7.94.0
+ redis 6.4.0
+ reflect-metadata 0.2.2
+ rxjs 7.8.2
+ serwist 9.6.0
+ socket.io 4.8.4
+ socket.io-client 4.8.4
+ swagger-ui-express 5.0.1
+ tailwindcss 4.3.5
+ zod 4.6.7
+ zustand 5.1.1

devDependencies:
+ @types/express 5.0.6
+ @types/node 24.19.5
+ @types/nodemailer 8.0.2
+ @types/pg 8.23.1
+ @types/react 19.3.4
+ @types/react-dom 19.3.0
+ @types/swagger-ui-express 4.1.8
+ esbuild 0.27.7
+ openapi-typescript 7.13.0
+ playwright 1.66.1
+ prettier 3.10.3
+ tsx 4.23.16
+ turbo 2.11.17
+ typescript 5.9.3
+ vitest 4.1.12

Done in 2s using pnpm v11.25.0
$ node packages/contract/generate.mjs
$ biome lint --diagnostic-level=error apps/api/*.ts apps/worker/*.ts apps/web/app/*.tsx packages/db/*.ts packages/domain/*.ts tests/*.ts && prettier --check "apps/**/*.{tsx,ts}" "packages/{db,domain}/*.ts" "tests/*.ts"
Checked 22 files in 12ms. No fixes applied.
Checking formatting...
All matched files use Prettier code style!
tests/probe-5rA17d.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.
$ tsc --noEmit
PASS negative TypeScript probe rejected, clean checkout recovered
$ vitest run

 RUN  v4.1.12 /workspace/scratch/7cf6bfdef82e/check2


 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  14:44:42
   Duration  231ms (transform 53ms, setup 0ms, import 129ms, tests 10ms, environment 0ms)

$ pnpm generate && turbo run build
$ node packages/contract/generate.mjs

   • turbo 2.11.17
   • Packages in scope: @pos/api, @pos/contract, @pos/db, @pos/domain, @pos/web, @pos/worker
   • Running build in 6 packages
   • Remote caching disabled

@pos/api:build: cache miss, executing af7aaccd8bd3bf3c
@pos/web:build: cache miss, executing 201b3d4e0dd964d1
@pos/worker:build: cache miss, executing f44de90cfea8510b
@pos/worker:build: $ tsc --noEmit -p ../../tsconfig.json
@pos/api:build: $ tsc --noEmit -p ../../tsconfig.json
@pos/web:build: $ next build --webpack
@pos/web:build: ▲ Next.js 16.5.3 (webpack)
@pos/web:build: ✓ Running next.config.mjs took 27ms
@pos/web:build: - Experiments (use with caution):
@pos/web:build:   · cpus: 2
@pos/web:build: 
@pos/web:build:   Creating an optimized production build ...
@pos/web:build: ✓ Compiled successfully in 6.5s
@pos/web:build:   Running TypeScript ...
@pos/web:build:   Finished TypeScript in 1957ms ...
@pos/web:build:   Collecting page data using 2 workers ...
@pos/web:build:   Generating static pages using 2 workers (0/3) ...
@pos/web:build: ✓ Generating static pages using 2 workers (3/3) in 185ms
@pos/web:build:   Finalizing page optimization ...
@pos/web:build:   Collecting build traces ...
@pos/web:build: 
@pos/web:build: Route (app)
@pos/web:build: ┌ ○ /
@pos/web:build: └ ○ /_not-found
@pos/web:build: 
@pos/web:build: 
@pos/web:build: ○  (Static)  prerendered as static content
@pos/web:build: 

 Tasks:    3 successful, 3 total
Cached:    0 cached, 3 total
  Time:    14.806s 

waiting for server to start.... done
server started
PONG
Rekavell POS  /  PostgreSQL 17.11
tables 142
columns 1314
indexes 541
FK 444
CHECK 530
EXCLUDE 6
01  PASS   RLS dipaksa untuk seluruh tabel
02  PASS   Koneksi tanpa konteks sesudah commit melihat nol baris
03  PASS   Pemakaian ulang koneksi oleh usaha B
04  PASS   Rollback membersihkan konteks
05  PASS   A dan B boleh memakai kode outlet yang sama
06  PASS   RLS menolak tulis milik B [42501]
07  PASS   FK menolak outlet asing walau tenant_id sendiri [23503]
08  PASS   Shift kedua saat laci aktif [23505]
09  PASS   Faktor konversi nol [23514]
10  PASS   Nol awal barcode tetap utuh
11  PASS   Rentang jumlah dan waktu harga bertumpuk [23P01]
12  PASS   Batas harga tepat pada 12 unit
13  PASS   Saldo kedua untuk SKU tanpa lot [23505]
14  PASS   Reservasi melebihi saldo setelah jatah [23514]
15  PASS   Penjualan offline 2 unit menyisakan 3 unit bebas dan versi naik
16  PASS   Klaim operasi ganda [23505]
17  PASS   Total order berbeda dari komponen [23514]
18  PASS   Pembayaran lebih dari nilai bagian [23514]
19  PASS   Refund tertahan dan final melampaui uang diterima [23514]
20  PASS   Penerimaan provider ganda dengan ID operasi baru [23505]
21  PASS   Kembalian tunai salah [23514]
22  PASS   Pembayaran dan refund dapat memakai transaksi penyedia yang sama
23  PASS   Trigger mengalokasikan dua sisi dalam satu transaksi
24  PASS   Penerimaan yang sudah habis tidak dapat dipakai lagi [23514]
25  PASS   Porsi melebihi sisa tagihan ditolak [23514]
26  PASS   Penolakan sisi tagihan mengembalikan saldo pembayaran
27  PASS   Pemakaian uang muka tidak menggandakan penerimaan
28  PASS   DP tersisa 5.000 tidak dapat dipakai 6.000 [23514]
29  PASS   Saldo DP bertahan setelah penolakan
30  PASS   Batas nilai transaksi offline per izin [23514]
31  PASS   Dua operasi berbeda memakai nomor urut perangkat yang sama [23505]
32  PASS   Generasi terminal tidak sesuai izin [23503]
33  PASS   Alokasi historis tidak bisa diubah [23514]
34  PASS   Alokasi historis tidak bisa dihapus [23514]
35  PASS   Konflik kursi satu menit [23P01]
36  PASS   Sesi bersebelahan diizinkan
37  PASS   Dua koneksi berebut satu unit, tepat satu UPDATE berhasil
38  PASS   Saldo dan nilai akhir sama dengan nol
TOTAL PASS 38
$ node --import tsx packages/db/migrate.ts
DDS V1 + Better Auth initialized
PASS migration refused non-empty database
$ node --import tsx tests/integration.ts
PASS RLS 142, A1 A2 T1 B1, SKU + barcode, cross-write
PASS parallel replay, conflict, isolated journal, delayed BullMQ, dedup
PASS 142 policies read + write, no context, same connection commit/rollback, foreign FK
PASS 4 resets, clock 2026-12-28T02:00:00Z order receipt-first {
  qty: 60,
  total: 138000,
  avg: 2300,
  remaining: 24,
  cash: 200000,
  moves: 60,
  valuation: 138000
}
PASS Better Auth, session, origin, CSRF, expiry
PASS unverified denied, SMTP capture, verification link, session before membership
PASS foreign fields, foreign outlet, forged membership, scope replay + conflict
PASS lost response, kill -9 worker in transaction + Redis, restart empty queue, inbox + cursor + Socket.IO once
PASS revoke permission, deny replay, switch tenant, revoke session
PASS RC1 real responses and missing required fields for session, scope and error
▲ Next.js 16.5.3
- Local:         http://127.0.0.1:3100
- Network:       http://127.0.0.1:3100
✓ Ready in 93ms
✓ Running next.config.mjs took 14ms
2026-12-29T07:45:17.067Z WARN [Better Auth]: Invalid password
PASS touch, switch A to B, draft cleared, reload, session ended
PASS light/dark, focus, validation, visibility, retry 360
2026-12-29T07:45:19.338Z WARN [Better Auth]: Invalid password
PASS touch, switch A to B, draft cleared, reload, session ended
PASS light/dark, focus, validation, visibility, retry 768
2026-12-29T07:45:21.492Z WARN [Better Auth]: Invalid password
PASS touch, switch A to B, draft cleared, reload, session ended
PASS light/dark, focus, validation, visibility, retry 1024
2026-12-29T07:45:23.756Z WARN [Better Auth]: Invalid password
PASS screen clears on role and session revocation
PASS touch, switch A to B, draft cleared, reload, session ended
PASS light/dark, focus, validation, visibility, retry 1440
PASS fixture grants revoked
BEGIN
              set_config              
--------------------------------------
 80000000-0000-4000-a000-000000000001
(1 row)

 outstanding | oldest_seconds | missing_receipts 
-------------+----------------+------------------
           0 |              0 |                0
(1 row)

COMMIT
PASS isolated restore pg_dump / pg_restore, old credential denied, new credential accepted
PASS two tenant IDs, 6 operations, IDR 200000 opening, stock 60 / 138000, pending 0, inbox 2
RTO drill ms including initdb, credential rotation and checks = 2385, missing committed operations at snapshot = 0 (quiescent)
nginx: the configuration file /tmp/tmp.wtRb0TgLVE/conf syntax is ok
nginx: configuration file /tmp/tmp.wtRb0TgLVE/conf test is successful
PASS Nginx TLS, session probe 401, access log omits query and cookies
waiting for server to shut down.... done
server stopped
PASS local authorized digest matches, anonymous access denied at API endpoint
PASS-ALL
TAHAP 05 DITAHAN INI-02 INI-03 INI-04 INI-10
Expected exit 1
```

---

# Riwayat • Tahap 03 dan rencana berikutnya

Teks PDF Roadmap 1.1. Seluruh tiket sesudah INI-10 adalah rencana.

R     Rekavell POS                                                            TAHAP 03 / ROADMAP DAN BACKLOG

Rencana pengembangan V1
Mulai dari satu toko alat tulis sebagai contoh. Ikuti barang dari penerimaan sampai penjualan dan
tutup kas. Uji alur yang sama pada dua kasir sebelum memperluas pilot ke restoran dan jasa.

TIKET                      FITUR                          OPERASI API                KASUS UAT

107                        38                             100                        58

Tiga tahap pelaksanaan

Tahap proyek                   Tiket        Hasil yang diharapkan

04 Inisialisasi                10           Proyek baru dapat dibangun dari checkout bersih. Kontrak dan
database teruji. Jalur simulasi terpisah.

05 Implementasi                88           38 fitur memiliki layanan dan antarmuka. Dua belas tiket integrasi
menguji alur yang melintasi banyak fitur.

06 Uji dan rilis               9            Lima pemeriksaan kesiapan, satu pilot per kategori dan satu
keputusan rilis V1 lengkap.

Urutan awal yang disarankan
Tinjau bukti PoC pada INI-01. Secara paralel, konfirmasikan profil dan perangkat pilot pada INI-02. Dari 40
profil usaha, 16 membutuhkan fitur P1 untuk proses khasnya. Lihat contoh pada halaman 3 dan bukti
inisialisasi pada halaman 5.

BATAS KEPUTUSAN

Tahap 03 menetapkan urutan dan bukti yang perlu dikumpulkan. Jadwal kalender baru dapat
dihitung setelah kapasitas tim, perangkat sasaran dan akses sandbox diketahui. Bukti build 0.4.1
dicatat terpisah dari status tiket.

28 Desember 2026    /   Rencana pengembangan V1   /   Revisi 1.1                         REKAVELL    /   01   —   08

---

R     Rekavell POS                                                                   TAHAP 03 / URUTAN IMPLEMENTASI

Sepuluh gelombang kerja
Nomor gelombang mengelompokkan pekerjaan. Tim boleh menjalankan tiket independen secara
paralel. Gunakan daftar prasyarat di backlog untuk menentukan kapan satu tiket dapat dimulai.

ID          Pekerjaan                       Tiket          Bukti keluar

G01         Inisialisasi proyek             10             Versi terkunci, kontrak ditinjau dan migrasi bersih. Dua
tenant uji tidak bisa saling membaca.

G02         Usaha, akses dan terminal       15             Staf yang dicabut kehilangan akses. Satu laci memiliki satu
shift aktif dan kuota register tidak terlampaui.

G03         Katalog dan persediaan          17             24 + 36 menjadi 60 unit senilai Rp138.000. Satu unit dari
transfer 12 masih dalam transit setelah 11 diterima.

G04         Kasir dan tunai                 12             Klik ganda mencatat satu penjualan. Dua kasir tidak bisa
membeli unit bebas terakhir secara bersamaan.

G05         Pembayaran dan koreksi          12             QRIS, refund dan pencairan terhubung ke transaksi asal.
Kelebihan penerimaan membuka satu kasus.

G06         Offline dan tutup hari          9              Antrean tahan dua gangguan. Nomor hilang menahan
penutupan. Laporan final dapat direkonsiliasi.

G07         Makanan dan minuman             11             Tambahan pesanan hanya mengirim baris baru. Stok
bahan, limbah dan pembagian tagihan dapat dilacak.

G08         Jasa dan pesanan khusus         12             Slot tidak tumpang tindih. Uang muka terpakai sekali dan
garansi tertaut ke serial asal.

G09         Kesiapan pilot                  5              Ada bukti pengujian akses, kapasitas, pemulihan,
perangkat dan prosedur operasional untuk profil terkait.

G10         Pilot dan rilis                 4              Keputusan per kategori ditandatangani. Rilis lengkap
menunggu seluruh fitur termasuk P1.

JALUR PARALEL

Setelah INT-09, tim bisa menyiapkan pilot ritel dan mengembangkan F&B serta jasa secara paralel.
Masing-masing profil tetap menjalani pemeriksaan QA tersendiri.

28 Desember 2026    /    Rencana pengembangan V1     /   Revisi 1.1                           REKAVELL     /   02   —   08

---

R     Rekavell POS                                                                       TAHAP 03 / CAKUPAN PRODUK

Memilih profil pilot
PRD bab 08 memuat 15 profil ritel, 15 makanan dan minuman, serta 10 jasa. Masing-masing
memiliki proses yang perlu diuji sebelum merchant mulai berjualan.

FITUR P0                            FITUR P1                             PROFIL DENGAN P1

31                                  7                                    16 dari 40

Contoh kebutuhan sebelum pengujian QA

Profil                    P1 terkait       Tiket¹             Yang harus dibuktikan

04 Alat tulis             —                69                 Pindai satu kotak dan dua buah. Periksa harga dan stok
dalam satuan dasar.

09 Elektronik             LOT, RTL         76                 Lacak nomor seri dari penjualan sampai klaim garansi.

16 Restoran               —                76                 Pindahkan meja dan bagi tagihan tanpa mengulang tiket
dapur.

20 Bakery                 PRD, LOT         80                 Catat hasil produksi yang layak jual, barang rusak dan
sisa per lot.

31 Barbershop             COM              78                 Pindahkan barber lalu periksa pembagian komisi.

33 Laundry                —                76                 Timbang cucian dan periksa pengambilan lintas shift.

¹ Jumlah tiket unik sampai integrasi kategori dan fitur pembeda, termasuk semua prasyarat. Belum termasuk lima
pemeriksaan QA, pilot dan fitur tambahan pilihan merchant.

CARA MEMBACA PROFIL

Buka tab Profil di backlog. Pilih usaha, lalu klik Lihat tiket profil ini. Periksa P1 tambahan bersama
merchant dan catat hasil per perangkat di 09-QA-Profil.csv. Semua P1 wajib untuk rilis V1 lengkap.

28 Desember 2026    /   Rencana pengembangan V1      /   Revisi 1.1                          REKAVELL     /   03   —    08

---

R     Rekavell POS                                                             TAHAP 03 / TAHAP 04 / INISIALISASI

Sepuluh tiket pertama
Mulai dengan arsip PoC dan data merchant. Sebelum membuat layanan produk, pastikan
konfigurasi staging terpisah dan alur uji bisa diulang oleh anggota tim lain.

Tiket         Pemilik usulan      Sesudah INI        Hasil kerja

INI-01        Teknik              Langsung           Catat versi dan checksum SQL serta RC1. Pisahkan akun lab,
data tetap dan jalur persetujuan otomatis.

INI-02        Produk              Langsung           Pilih merchant, dua outlet, dua register bersamaan,
perangkat sasaran dan batas operasi ketika jaringan putus.

INI-03        Teknik              01                 Siapkan monorepo pnpm dan Turborepo, Node LTS,
TypeScript strict serta CI untuk web, API dan worker.

INI-04        Arsitektur          01                 Tinjau semua operasi. Catat keputusan dan alternatif untuk
61 usulan. Verifikasi tipe dan kontrak error.

INI-05        Data                03                 Jalankan migrasi DDS di database kosong. Uji RLS di 142
tabel dan pisahkan role migrator dari runtime.

INI-06        Backend             03, 04             Integrasikan Better Auth, NestJS, sesi, CSRF, Origin, validasi
Zod, Swagger UI dan tipe klien.

INI-07        Backend             05, 06             Pastikan klaim operasi, jurnal, audit dan outbox tersimpan
bersama. Uji pemulihan setelah worker mati.

INI-08        Frontend            03                 Gunakan Rekavell Studio 1.9 di Next.js. Periksa fokus, izin,
draf dan cache saat berganti usaha.

INI-09        QA                  05, 06             Siapkan tenant A dan B, dua outlet A serta register A1, A2
dan T1. Pastikan setiap kasus memiliki data awal sendiri.

INI-10        DevOps              03, 05             Pisahkan staging, penyimpanan privat, log dan rahasia.
Pulihkan backup awal tanpa mengirim efek eksternal.

KAPAN BOLEH MEMULAI API-ORG

Tutup seluruh prasyarat langsung dan turunannya. Pastikan proses onboarding mengenali akun
terverifikasi sebelum tenant tersedia dan membentuk satu usaha saat permintaan diulang.

28 Desember 2026    /   Rencana pengembangan V1   /   Revisi 1.1                          REKAVELL     /   04   —    08

---

R     Rekavell POS                                                                     TAHAP 03 / TINJAUAN BUILD 0.4.1

Bukti yang sudah tersedia
Catatan pengujian lokal membantu menentukan apa yang perlu diperiksa ulang. Status tiket
tetap terbuka sampai bukti memenuhi seluruh kriteria penerimaan.

Tiket          Hasil lokal yang tercatat                             Pemeriksaan tersisa

INI-01         Checksum SQL dan kontrak cocok. Kode                  Cocokkan arsip dengan sumber. Ulangi uji jika
simulasi dipisahkan.                                  versi acuan berubah.

INI-02         Dua usaha sintetis. Dua register di outlet A          Tetapkan merchant, perangkat, risiko offline dan
dan satu di outlet T.                                 penanggung jawab.

INI-03         Instalasi dari cache lokal, lint, tes, tipe dan       Ulangi di mesin lain dan periksa hasil GitHub
tiga build berhasil.                                  Actions.

INI-04         Validasi statis 100 operasi dan 248 skema.            Putuskan 61 usulan dan tinjau tipe diskon. Periksa
getSession sebelum dipakai.

INI-05         142 tabel memakai FORCE RLS. Sampel                   Uji kebijakan akses per peran dan konteks pada
lintas usaha ditolak.                                 jalur aplikasi.

INI-06         Login, sesi kedaluwarsa, Origin dan token             Verifikasi email, pemilihan usaha, pencabutan
CSRF diuji.                                           akses dan isi permintaan.

INI-07         Dua permintaan sama menghasilkan satu                 Matikan worker ketika proses berjalan, pulihkan
dokumen dan satu event.                               dan cocokkan efek bisnis.

INI-08         Form masuk memakai Studio 1.9. Dua tema               Ganti usaha dan izin saat ada draf. Pastikan data
diuji di empat lebar.                                 lama tidak terlihat.

INI-09         Data dua usaha terpisah. Nol awal SKU dan             Kendalikan waktu, siapkan transaksi dan acak
barcode tetap utuh.                                   urutan pengujian.

INI-10         Salinan fisik PostgreSQL pulih di port lokal          Uji pemulihan di staging dengan kas, berkas
terpisah.                                             privat, TLS dan pemantauan.

BATAS BUKTI

Sumber data berasal dari catatan Status, Design dan log integrasi 0.4.1. Belum ada persetujuan pilot.
Catat penilaian ulang setiap bukti dalam 10-Bukti-041.csv.

28 Desember 2026   /   Rencana pengembangan V1       /   Revisi 1.1                            REKAVELL    /   05     —   08

---

R     Rekavell POS                                                                    TAHAP 03 / RISIKO INTEGRASI

Dari bukti lab ke aplikasi toko
PoC 0.2.0 membuktikan sebagian alur dengan PostgreSQL 17.9 dan Chromium di Linux. Kolom
terakhir menjelaskan pemeriksaan lanjutan pada aplikasi yang akan digunakan merchant.

Bidang                     Bukti Tahap 02                          Pekerjaan berikutnya

Kontrak dan sesi           9 dari 100 operasi terhubung. Sesi      INI-04 dan INI-06. Periksa ulang DTO, izin,
dan persetujuan memakai data            kontrak error, hak lintas usaha dan
simulasi.                               pencabutan sesi.

Kas dan barang             Rp42.000 dilunasi sekali. Kas           INT-03. Ulangi dengan data hasil
Rp242.000, HPP Rp32.200, stok 46.       penerimaan, keranjang dinamis, dua laci dan
persetujuan berbeda pengguna.

QRIS                       Dua penerimaan Rp3.500 melunasi         INT-05. Uji penagihan, webhook, pemulihan
satu tagihan. Kelebihan dicatat         status dan pencatatan dalam satu alur
terpisah.                               sandbox. Kredensial belum tersedia saat
PoC.

Perangkat                  Dua PDF struk 58 dan 80 mm.             INT-04 dan INT-08. Cetak pada perangkat
Pencarian sintetis p95 34,7 ms.         fisik, cabut printer, uji laci, pindai HID dan
nyalakan ulang perangkat.

Sinkronisasi               20 struk bertahan setelah dua           INT-07 dan INT-08. Uji migrasi Dexie,
respons hilang. Uji 100 struk lokal     kehilangan alat, nota manual, jatah dan
selesai 2,493 detik.                    pengiriman ulang pada 10 Mbps.

Dua register               Empat dan tiga unit jatah memberi       UAT-49 dan UAT-50. Verifikasi stok pusat,
tujuh penjualan pada kedua urutan       fisik dan hak masing-masing terminal pada
sinkronisasi.                           konfigurasi toko.

Tiga keputusan teknis yang perlu dijaga
Pertahankan satu payOrder untuk CSH, QRP dan PAY. Biarkan trigger allocate_funds mengalokasikan
pembayaran dari nilai awal nol. Untuk transaksi offline, bedakan penerimaan batch dari pengakuan setiap
operasi agar nomor yang hilang tetap terdeteksi.

SEBELUM INTEGRASI

Periksa ApplyDiscountInput yang menghasilkan tipe unknown pada generator RC1. Tambahkan
validasi runtime dan tes tipe. Pastikan skema mencakup kebutuhan yang belum memiliki rute final.

28 Desember 2026    /   Rencana pengembangan V1    /   Revisi 1.1                          REKAVELL    /   06   —    08

---

R     Rekavell POS                                                              TAHAP 03 / CONTOH TIKET / API-CSH

Cara menutup satu tiket
Gunakan tiket API-CSH untuk melihat bagaimana aturan bisnis, kontrak REST, data dan bukti
pengujian saling terhubung. Lanjutkan ke UI-CSH dan INT-03 untuk menguji alur kasir.

FR-CSH / P0 / G04 / BACKEND / KOMPLEKSITAS TINGGI

Pembayaran tunai dan bukti jual

Prasyarat dan batas transaksi
Selesaikan API-DSC, API-SAL dan API-STK. Kunci shift, order, bagian tagihan dan saldo. Simpan
pembayaran, alokasi, kas, stok, struk, audit dan outbox dalam satu commit. Cetak hanya setelah commit
berhasil.

Kasus             Kondisi uji                                    Hasil wajib

UAT-13            Bayar Rp50.000 untuk tagihan Rp42.000.         Kembali Rp8.000. Kas bertambah Rp42.000 dan
stok berkurang 14 unit.

UAT-14            Kasir hanya menerima Rp40.000.                 Kekurangan Rp2.000. Tidak ada pelunasan
ataupun mutasi baru.

UAT-15            Dua permintaan paralel, lalu cek ulang         Satu payOrder final. Kunci sama dengan isi
setelah respons hilang.                        berbeda ditolak. Baca getOperation untuk
memulihkan hasil.

UAT-16            Matikan printer saat kasir melakukan           Struk tetap tersimpan. Salinan memakai nomor
pembayaran.                                    lama dan laci tidak terbuka lagi.

Bukti yang ditinjau
Lampirkan versi build, hasil uji positif dan negatif, ID operasi tersamarkan, perbandingan jurnal sebelum
dan sesudah transaksi serta bukti satu efek final. Cetak fisik tetap membutuhkan verifikasi INT-04.

RUJUKAN

PRD V1 bab 15, 17 dan 36 · SDD V10 serta V22–V25 · DDS D22 dan D29 · OpenAPI payOrder,
getOperation, getReceipt dan reprintReceipt. Dua operasi terakhir masih berupa usulan.

28 Desember 2026   /   Rencana pengembangan V1   /   Revisi 1.1                           REKAVELL    /   07   —   08

---

R    Rekavell POS                                                        TAHAP 03 / TAHAP 06 / BUKTI LAPANGAN

Keputusan pilot dan rilis
Rilis diputuskan per profil usaha dan konfigurasi perangkat. Catat versi, tanggal, alat, penguji,
hasil aktual, bukti, pemilik temuan dan tanggal uji ulang.

Pemeriksaan                 Kriteria keputusan

QA-01 · Regresi             Uji P0 terkait serta P1 yang digunakan. Periksa keyboard, pembaca layar, status dan
lebar 360, 768, 1024 serta 1440 px.

QA-02 · Beban               20 register, 5 checkout per detik selama 15 menit. Target p95 ≤2 detik, galat server
<0,5%, nol duplikasi. Dasbor 100.000 struk p95 ≤3 detik.

QA-03 · Pemulihan           Uji restore di lingkungan terisolasi. Usulan awal RPO 5 menit dan RTO 2 jam perlu
persetujuan serta pengukuran. Rekonsiliasi antrean perangkat terpisah.

QA-04 · Keamanan            Tidak ada masalah kritis atau tinggi terbuka yang memengaruhi data, uang atau
layanan. Verifikasi pencabutan sesi, akses objek dan hak bantuan.

QA-05 · Operasi             Alat tersertifikasi, data awal sesuai, staf terlatih, prosedur cadangan tersedia dan
penanggung jawab penghentian ditetapkan.

Pilot terkendali per kategori
Jalankan minimal tujuh hari operasi dengan dua outlet, dua kasir paralel, 100 struk termasuk 20 tunai
offline, satu retur, transfer parsial dan satu pencairan nyata yang sah setelah aktivasi resmi. Perpanjang
bila siklus belum lengkap. Cocokkan uang dan stok setiap hari.

Rilis lengkap dan penghentian
Tinjau 38 kriteria penerimaan fitur dan 58 skenario UAT. Tuntaskan semua P1. Jika uang, akses atau
sinkronisasi bermasalah, hentikan perluasan, amankan bukti dan kembali ke proses terakhir yang
tervalidasi. Produk, teknik, QA, keuangan dan merchant menandatangani keputusan.

SUMBER DAN RUANG LINGKUP

PRD V1 bab 08–40, SDD Master, SDD V1, DDS V1, OpenAPI 3.1.1 versi 1.0.0-rc.1 dan PoC Tahap 02. PRD V2 digunakan
untuk memeriksa batas perluasan. Urutan, peran dan tingkat kompleksitas merupakan usulan perencanaan. Rujukan
tambahan mencakup catatan build 0.4.1 dan Rekavell Studio 1.9.

28 Desember 2026   /   Rencana pengembangan V1    /   Revisi 1.1                          REKAVELL     /   08   —   08

---


---

# Rekavell POS · Tahap 03

Development Roadmap & Engineering Backlog · Rencana 1.1 · 28 Desember 2026

Mulai dari INI-01 dan INI-02. Urutan nomor memberi satu cara pengerjaan yang sah. Dependensi pada tiket menentukan pekerjaan yang dapat dijalankan bersamaan. Gunakan 03-Review-API.csv untuk memutuskan usulan sebelum menerapkan operasinya dan 04-UAT.csv untuk merekam hasil tiap build. Kode UI di dalam 05-Layar.csv merujuk urutan PRD V1 bab 23. Status awal pada lembar ini terpisah dari bukti build 0.4.1. Hasil laboratorium Tahap 02 tidak menggantikan pengujian kandidat rilis.

P0 wajib untuk profil yang memakainya. P1 dapat menyusul pilot awal kecuali digunakan oleh profil itu. Seluruh P1 wajib untuk V1 lengkap. Ukuran kecil, sedang dan tinggi menunjukkan kompleksitas teknis, bukan jumlah hari. Peran bertindak sebagai pemilik usulan, nama PIC diisi saat penugasan. Pengikatan opsional untuk profil harus ditambahkan ke syarat QA-05. Satu payOrder melayani tiga fitur. Selalu gunakan kontrak dan audit tunggal untuk operasi yang sama.

# INI-01 · Bekukan bukti awal dan pisahkan PoC

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Teknik

**Prasyarat** — Bisa dimulai langsung  
**Rujukan** — PRD 38,40 · M04,V42 · D26

## Tujuan dan cakupan

Inventarisasi SQL, RC1, log, nomor build dan data sintetis. Tetapkan bagian yang boleh dipakai ulang.





## Kriteria penerimaan

- [ ] Versi sumber dan checksum dapat ditelusuri. Login lab, persetujuan otomatis dan status QR tiruan tidak masuk aplikasi operasional.

## Skenario uji

Jalankan PoC terisolasi, cocokkan struk standar dan kedua urutan jatah dengan log referensi.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.

## Definisi selesai

- [ ] Daftar aset, checksum dan daftar pengecualian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-03, INI-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Checksum DDS dan RC1 cocok. Kode simulasi dikeluarkan. Inventaris bukti PoC tersimpan.

**Perlu ditinjau** — Ulangi pengujian PoC independen bila baseline berganti.


---

# INI-02 · Tetapkan profil dan perangkat uji

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Produk

**Prasyarat** — Bisa dimulai langsung  
**Rujukan** — PRD 8,29,38 · V43 · D27

## Tujuan dan cakupan

Wawancarai merchant ritel, F&B dan jasa. Catat alur, dua outlet, laci, perangkat, penanggung jawab dan batas risiko.





## Kriteria penerimaan

- [ ] Ada profil pertama, daftar alat, aturan offline dan pemilik keputusan. Profil yang belum disetujui tetap tertutup.

## Skenario uji

Minta kasir mengulang kasus selisih terakhir, lalu konfirmasi proses ketika internet putus.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Berita acara per profil, daftar alat dan keputusan terbuka. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, INT-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Lembar profil tersedia. Simulasi A1 dan A2 di outlet A, T1 di outlet T, B1 di usaha B.

**Perlu ditinjau** — Konfirmasi merchant ritel, perangkat, batas offline dan pemilik keputusan.


---

# INI-03 · Siapkan workspace dan pipeline

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Teknik

**Prasyarat** — INI-01  
**Rujukan** — PRD 12,34 · M04,M14 · D26

## Tujuan dan cakupan

Siapkan pnpm, Turborepo, Node 24 sebagai kandidat, TypeScript strict, apps/web, api, worker, paket domain, contracts dan database.





## Kriteria penerimaan

- [ ] Instalasi dari lockfile, pemeriksaan tipe, lint, Vitest dan build lulus pada checkout bersih. CI menolak perubahan tidak kompatibel.

## Skenario uji

Masukkan galat tipe pada cabang uji. Pastikan pipeline gagal dan pulih setelah perbaikan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Log CI bersih, inventaris versi dan petunjuk lokal. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-05, INI-06, INI-08, INI-10  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Instalasi bersih dengan cache paket lokal, lint, TypeScript strict, Vitest dan tiga build lulus.

**Perlu ditinjau** — Jalankan workflow di GitHub dan verifikasi di lingkungan pengembang lain.


---

# INI-04 · Tinjau kontrak RC1 per operasi

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Arsitektur

**Prasyarat** — INI-01  
**Rujukan** — PRD 30 · M08,V43 · D27 · RC1

## Tujuan dan cakupan

Pisahkan 39 operasi SDD dari 61 usulan. Putuskan terima, revisi atau tunda beserta pemilik, alasan dan alternatif untuk setiap usulan.





## Kriteria penerimaan

- [ ] 100 operationId memiliki keputusan tercatat. Satu payOrder untuk CSH, QRP dan PAY. Kontrak yang dipakai memiliki contoh dan validasi positif serta negatif.

## Skenario uji

Bandingkan JSON dan YAML, periksa contoh, 16 input negatif dan tipe ApplyDiscountInput. Pastikan anyOf tidak membiarkan DTO tanpa penjagaan runtime.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.

## Definisi selesai

- [ ] Catatan keputusan, perubahan skema berversi, hasil generator dan pengujian kontrak. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-06  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

100 operasi, 248 skema, 200 contoh, 107 permintaan Postman dan 16 uji negatif lolos validasi statis. payOrder tunggal.

**Perlu ditinjau** — Review-RC1.csv memisahkan 39 acuan SDD dan 61 usulan. Keputusan produk per usulan belum final, termasuk getSession yang dipakai untuk uji.


---

# INI-05 · Pasang DDS dan pisahkan role database

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Data

**Prasyarat** — INI-03  
**Rujukan** — PRD 25,31 · M05,M06 · D03,D26,D31–32

## Tujuan dan cakupan

Jalankan 001_pos.sql hanya pada klaster kosong. Gunakan Drizzle, akun migrator terpisah dan runtime tanpa bypass RLS.





## Kriteria penerimaan

- [ ] 142 tabel memaksa RLS. Tenant dari sesi dibatasi per transaksi. Pool tanpa konteks melihat nol data. Trigger alokasi tetap otoritatif.

## Skenario uji

Uji dua tenant dengan SKU sama, FK lintas tenant, commit, rollback dan pemakaian ulang koneksi. Ulangi 38 pemeriksaan DDS.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Log verifikasi, katalog skema, hak runtime dan prosedur migrasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-07, INI-09, INI-10, API-ORG  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Migrasi kosong, role runtime terpisah, 142 tabel terhitung dengan FORCE RLS. Uji contoh akses silang ditolak, tanpa konteks tidak ada tenant.

**Perlu ditinjau** — Uji seluruh jalur hak akses saat pilihan usaha dan izin terhubung. Hitungan tabel tidak membuktikan setiap kebijakan.


---

# INI-06 · Siapkan identitas dan transport API

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Backend

**Prasyarat** — INI-03, INI-04  
**Rujukan** — PRD 24,30–31 · M05,M08 · D03

## Tujuan dan cakupan

Integrasikan Better Auth, NestJS, REST /api/v1, sesi, CSRF, pemeriksaan Origin, korelasi, Zod, Swagger UI dan tipe klien.





## Kriteria penerimaan

- [ ] Sesi terverifikasi tersedia sebelum pembuatan tenant. Identitas dan tenant tidak dapat dipilih lewat payload bebas. Endpoint lab tidak terdaftar.

## Skenario uji

Uji sesi kedaluwarsa, asal tak diizinkan, token salah dan field tulis asing. Cocokkan format error RC1.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Tes HTTP, tabel status, kebijakan sesi dan contoh aman. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INI-07, INI-09, API-ORG, API-IAM  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Better Auth, NestJS, cookie sesi, pemeriksaan Origin dan token CSRF, penolakan sesi kedaluwarsa dan korelasi error diuji lewat HTTP.

**Perlu ditinjau** — Hubungkan verifikasi email nyata, pemilihan scope, pencabutan izin dan validasi payload mutasi.


---

# INI-07 · Bangun transaksi dan outbox bersama

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · Backend

**Prasyarat** — INI-05, INI-06  
**Rujukan** — PRD 26,34 · M07–09 · D04,D08

## Tujuan dan cakupan

Klaim operation per tenant dan sidik isi. Simpan dokumen, audit dan outbox dalam transaksi. Pakai Redis, BullMQ serta Socket.IO untuk efek sesudah commit.





## Kriteria penerimaan

- [ ] Replay identik mengembalikan snapshot. Konflik isi menolak perubahan. Konsumen mengulang pekerjaan tanpa efek bisnis kedua.

## Skenario uji

Putuskan respons sesudah commit, matikan Redis dan worker, lalu pulihkan. Pastikan transaksi dapat dicari dengan ID asal.

- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.

## Definisi selesai

- [ ] Log replay, korelasi, uji konsumen dan rekonsiliasi outbox. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, API-AUD, API-QRP  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Dua permintaan identik bersamaan menghasilkan satu dokumen, audit dan outbox. Isi berbeda ditolak. Worker terlambat mengambil satu event dan menolak duplikasi.

**Perlu ditinjau** — Uji penghentian paksa Redis dan worker di tengah proses, efek bisnis, rekonsiliasi dan Socket.IO.


---

# INI-08 · Hubungkan Design System Rekavell

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · Frontend

**Prasyarat** — INI-03  
**Rujukan** — PRD 16,21–24 · M12,V34 · D03

## Tujuan dan cakupan

Gunakan ekspor Rekavell Studio 1.9 dan verifikasi checksum aset. Petakan token dan komponen yang tersedia ke Next.js App Router, Tailwind dan shadcn/ui. Siapkan TanStack Query, Zustand, React Hook Form dan Zod.





## Kriteria penerimaan

- [ ] Paket atau ekspor komponen dapat dirujuk beserta versi. Shell mendukung izin, keadaan gagal, fokus, status terbaca dan cache terpisah.

## Skenario uji

Uji 360, 768, 1024 dan 1440 px. Ganti tenant saat ada draf. Pastikan data lama tidak tampil dan tombol utama tetap terjangkau.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.

## Definisi selesai

- [ ] Peta komponen dan hasil uji visual, keyboard serta sentuh. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, UI-CAT, UI-PRC, UI-TAX, UI-STK, UI-SUP, UI-RCV, UI-TRF, UI-LOT, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV, UI-QRP, UI-RET, UI-REC, UI-PAY, UI-CRM, UI-OFF, UI-CLS, UI-REP, UI-MNU, UI-KIT, UI-TBL, UI-FUL, UI-PRD, UI-BKG, UI-JOB, UI-DEP, UI-COM, UI-RTL  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Rekavell Studio v1.9, CSS dan logo asli, formulir masuk, sesi dan keluar. Tema terang dan gelap diuji di empat ukuran.

**Perlu ditinjau** — Uji pergantian izin, cache dan draf setelah tersedia pemilihan usaha.


---

# INI-09 · Siapkan data deterministik dan pengujian

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas sedang · QA

**Prasyarat** — INI-05, INI-06  
**Rujukan** — PRD 17,36 · V38–41 · D31–32

## Tujuan dan cakupan

Buat usaha A dan B, A1, A2 dan T1 di dua outlet A. Petakan A3 lab ke T1 hanya untuk data contoh. Sediakan fixture independen dan jam uji.





## Kriteria penerimaan

- [ ] Skenario dapat diulang dari keadaan awal tanpa pengaruh urutan. SKU dan barcode bernol awal tetap utuh.

## Skenario uji

Bandingkan dua reset. Siapkan 24 unit awal dan PO 60 unit. Pastikan 36 unit berikutnya berasal dari penerimaan untuk E2E.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.

## Definisi selesai

- [ ] Seed, reset lingkungan sementara dan bukti isolasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, INT-01, UI-CAT, UI-PRC, UI-TAX, UI-STK, UI-SUP, UI-RCV, UI-TRF, UI-LOT, INT-02, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV, UI-QRP, UI-RET, UI-REC, UI-PAY, UI-CRM, UI-OFF, UI-CLS, UI-REP, UI-MNU, UI-KIT, UI-TBL, UI-FUL, UI-PRD, UI-BKG, UI-JOB, UI-DEP, UI-COM, UI-RTL  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

Dua tenant sintetis, SKU 001 dan barcode 0000123 tetap utuh. Fixture diisolasi dengan basis data baru.

**Perlu ditinjau** — Lengkapi jam terkendali, skenario transaksi dan pengacakan urutan kasus.


---

# INI-10 · Pisahkan staging dan latihan pemulihan

Tahap 04 · Gelombang 01 · Lintas fitur · Wajib · Kompleksitas tinggi · DevOps

**Prasyarat** — INI-03, INI-05  
**Rujukan** — PRD 31–35 · M13–16 · D26

## Tujuan dan cakupan

Siapkan Docker, Nginx, TLS, penyimpanan privat R2, rahasia per layanan, log tersamarkan, pemantauan dan cadangan.





## Kriteria penerimaan

- [ ] Tidak ada akun produksi pada lab. Backup staging dapat dipulihkan ke klaster terisolasi tanpa efek pembayaran atau pemberitahuan.

## Skenario uji

Pulihkan snapshot contoh, blokir efek eksternal, verifikasi akses objek privat dan rotasi kunci pada lingkungan tes.

- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Diagram lingkungan, bukti restore pertama dan petunjuk rollback. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-ORG, INT-01, INT-05, QA-02, QA-03, QA-04  
**Status awal** — Belum mulai

## Tinjauan build lokal 0.4.1

PostgreSQL lokal dipadamkan, data disalin ke direktori terpisah dan dijalankan pada port lain. ID kedua tenant serta ID, status dan hasil operasi cocok.

**Perlu ditinjau** — Latihan staging dengan saldo kas, penyimpanan privat R2, rotasi rahasia, TLS, pemantauan dan persetujuan pemulihan.


---

# API-ORG · Pendaftaran usaha · layanan dan data

Tahap 05 · Gelombang 02 · FR-ORG · P0 · Kompleksitas sedang · Backend

**Prasyarat** — INI-05, INI-06, INI-07, INI-02, INI-08, INI-09, INI-10  
**Rujukan** — PRD 15, 23, 24 · FR-ORG / AC-ORG · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan onboarding dari data latihan dan tangani pengajuan ganda. Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan.

Tabel utama · tenant, membership, outlet, onboarding_step  
Event fitur · tenant.created

- POST /api/v1/tenants · createTenant (SDD)

## Kriteria penerimaan

- [ ] Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

## Skenario uji

EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan. Jika pembuatan gagal, lanjut dari langkah tersimpan dengan kunci yang sama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-ORG, API-IAM  
**Status awal** — Belum mulai


---

# UI-ORG · Pendaftaran usaha · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-ORG · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-ORG, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-ORG / AC-ORG · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Verifikasi email → Buat usaha → Pilih modul → Coba transaksi. Pisahkan data latihan dan data aktif. Buat keanggotaan pemilik dan outlet pertama dalam satu transaksi.

Layar /start · Daftar, verifikasi, profil usaha, panduan aktivasi

- POST /api/v1/tenants · createTenant (SDD)

## Kriteria penerimaan

- [ ] Dua kali kirim formulir membuat satu tenant. Struk latihan tidak memengaruhi laporan aktif.

## Skenario uji

Putuskan respons setelah outlet pertama dibuat. Buka ulang di langkah tersimpan tanpa usaha kedua.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-IAM · Akses dan identitas · layanan dan data

Tahap 05 · Gelombang 02 · FR-IAM · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-ORG, INI-06  
**Rujukan** — PRD 15, 23, 24 · FR-IAM / AC-IAM · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Hubungkan sesi Better Auth dengan membership, hak per outlet dan versi otorisasi. Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor.

Tabel utama · membership, role_assignment, session_revocation  
Event fitur · membership.changed

- POST /api/v1/memberships/{id}/roles · changeRoles (SDD)
- GET /api/v1/session · getSession (Usulan)
- POST /api/v1/session/scope · selectScope (Usulan)
- POST /api/v1/invitations · inviteStaff (Usulan)
- POST /api/v1/sessions/{id}/revoke · revokeSession (Usulan)

## Kriteria penerimaan

- [ ] Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

## Skenario uji

LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat. Undangan kedaluwarsa perlu diterbitkan ulang. Sesi online yang dicabut kehilangan akses pada permintaan berikut.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-IAM, API-OUT, API-AUD, API-OPS, API-CRM  
**Status awal** — Belum mulai


---

# UI-IAM · Akses dan identitas · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-IAM · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-IAM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-IAM / AC-IAM · SDD V03 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Undang → Terima → Buka sesi → Cabut akses. Satu akun dapat memiliki peran berbeda per usaha. Periksa hak saat tindakan dan saat unduh. MFA wajib untuk akun istimewa.

Layar /settings · Masuk, MFA, pemulihan, undangan, peran, sesi

- POST /api/v1/memberships/{id}/roles · changeRoles (SDD)
- GET /api/v1/session · getSession (Usulan)
- POST /api/v1/session/scope · selectScope (Usulan)
- POST /api/v1/invitations · inviteStaff (Usulan)
- POST /api/v1/sessions/{id}/revoke · revokeSession (Usulan)

## Kriteria penerimaan

- [ ] Kasir B tidak dapat membaca ekspor A walau SKU identik. Pencabutan tidak menghapus nama pada audit.

## Skenario uji

Cabut sesi di tab kedua. Tolak tautan langsung dan bersihkan data lama saat berpindah usaha.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-OUT · Outlet dan lokasi stok · layanan dan data

Tahap 05 · Gelombang 02 · FR-OUT · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM  
**Rujukan** — PRD 15, 23, 24 · FR-OUT / AC-OUT · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Tetapkan lokasi utama, zona waktu dan batas hari untuk tiap outlet. Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama.

Tabel utama · outlet, stock_location, outlet_policy  
Event fitur · outlet.archived

- POST /api/v1/outlets/{id}/archive · archiveOutlet (SDD)
- POST /api/v1/outlets · createOutlet (Usulan)
- GET /api/v1/outlets · listOutlets (Usulan)

## Kriteria penerimaan

- [ ] Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

## Skenario uji

OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404. Arsip ditolak jika ada shift, transfer atau pesanan terbuka. Tampilkan semua penghalang.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-OUT, API-AUD, API-BIL, API-DEV, API-CAT, API-STK, API-TRF, API-BKG  
**Status awal** — Belum mulai


---

# UI-OUT · Outlet dan lokasi stok · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-OUT · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-OUT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-OUT / AC-OUT · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Buat outlet → Kaitkan gudang → Tetapkan staf → Aktifkan. Satu lokasi fisik memiliki satu pemilik saldo. Setiap outlet memiliki tanggal usaha dan aturan pajak efektif.

Layar /settings · Outlet, gudang, lokasi stok, hari usaha

- POST /api/v1/outlets/{id}/archive · archiveOutlet (SDD)
- POST /api/v1/outlets · createOutlet (Usulan)
- GET /api/v1/outlets · listOutlets (Usulan)

## Kriteria penerimaan

- [ ] Arsip setelah penyelesaian menghilangkan outlet dari pilihan jual dan mempertahankan laporan lama.

## Skenario uji

Coba arsip saat shift aktif, lalu arsip setelah rekonsiliasi dan periksa laporan lama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-AUD · Audit dan pemberitahuan · layanan dan data

Tahap 05 · Gelombang 02 · FR-AUD · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM, API-OUT, INI-07  
**Rujukan** — PRD 15, 23, 24 · FR-AUD / AC-AUD · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan jejak pelaku, korelasi, perubahan dan percobaan pengiriman tanpa menyalin rahasia. Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif.

Tabel utama · audit_event, notification_job, delivery_attempt  
Event fitur · audit.recorded

- GET /api/v1/audit-events · readAudit (SDD)

## Kriteria penerimaan

- [ ] Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

## Skenario uji

NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal. Kegagalan kirim email tidak membatalkan penjualan. Gabungkan peringatan sama dan tampilkan di aplikasi.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-AUD, API-BIL, API-OPS, API-CAT, API-SHF, API-DSC, API-MOV, API-REP  
**Status awal** — Belum mulai


---

# UI-AUD · Audit dan pemberitahuan · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-AUD · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-AUD, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-AUD / AC-AUD · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Rekam → Kelompokkan → Beri tahu → Tindak lanjuti. Rekam pelaku, pemberi izin, nilai lama dan baru yang disamarkan, perangkat serta korelasi. Penerima dibatasi outlet. Catat gagal kirim.

Layar /settings · Audit, persetujuan, notifikasi, preferensi

- GET /api/v1/audit-events · readAudit (SDD)

## Kriteria penerimaan

- [ ] Satu perubahan harga menyimpan dua versi. Pengiriman notifikasi ulang tidak menggandakan kejadian.

## Skenario uji

Buka detail satu perubahan lalu kirim ulang notifikasi. Pastikan linimasa tidak bertambah dua kali.

- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-BIL · Langganan platform · layanan dan data

Tahap 05 · Gelombang 02 · FR-BIL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-BIL / AC-BIL · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan invoice platform dari dana merchant dan kunci pemakaian kuota saat aktivasi. Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko.

Tabel utama · subscription, platform_invoice, entitlement, quota_usage  
Event fitur · entitlement.changed

- POST /api/v1/subscriptions/{id}/change · changePlan (SDD)
- GET /api/v1/subscriptions/{id} · getPlan (Usulan)

## Kriteria penerimaan

- [ ] Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

## Skenario uji

PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah. Tunggakan memasuki masa tenggang. Lindungi ekspor, sinkronisasi lama dan penutupan shift. Tidak ada penghapusan karena batas paket.

- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-BIL, API-DEV, API-OPS, API-OFF  
**Status awal** — Belum mulai


---

# UI-BIL · Langganan platform · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-BIL · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-BIL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-BIL / AC-BIL · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Mulai trial → Pilih paket → Bayar → Aktifkan → Perpanjang. Simpan hak akses per periode. Upgrade aktif setelah konfirmasi. Downgrade pada periode berikut setelah pemilik memilih cabang aktif. Tagihan platform terpisah dari kas merchant.

Layar /settings · Paket, penggunaan, tagihan, pembayaran, perubahan, berhenti

- POST /api/v1/subscriptions/{id}/change · changePlan (SDD)
- GET /api/v1/subscriptions/{id} · getPlan (Usulan)

## Kriteria penerimaan

- [ ] Dua webhook untuk invoice sama hanya memperpanjang satu periode. Cabang yang diarsipkan tetap bisa direkap.

## Skenario uji

Dua admin mengaktifkan slot terakhir. Setelah tenggang, tampilkan alasan blokir dan jalan untuk menyelesaikan transaksi lama.

- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# API-DEV · Registrasi terminal · layanan dan data

Tahap 05 · Gelombang 02 · FR-DEV · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-BIL  
**Rujukan** — PRD 15, 23, 24 · FR-DEV / AC-DEV · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Ikat perangkat, register, laci dan epoch dengan token sekali pakai. Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline.

Tabel utama · register, device_binding, drawer, device_epoch  
Event fitur · register.paired

- POST /api/v1/registers/{id}/pair · pairRegister (SDD)
- POST /api/v1/registers · createRegister (Usulan)
- POST /api/v1/registers/{id}/pair-tokens · issuePairToken (Usulan)
- POST /api/v1/devices/{id}/block · blockDevice (Usulan)

## Kriteria penerimaan

- [ ] Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

## Skenario uji

DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko. Perangkat hilang masuk karantina. Jangan alihkan jatah stok offline sebelum rekonsiliasi.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DEV, API-SHF, API-OFF  
**Status awal** — Belum mulai


---

# UI-DEV · Registrasi terminal · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-DEV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DEV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-DEV / AC-DEV · SDD V04 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Pasangkan → Uji alat → Sinkron awal → Aktifkan. Batasi satu sesi penulis per register dan satu shift aktif per laci. Bedakan ID perangkat dari ID staf.

Layar /settings · Perangkat, pasangan laci, tes printer, cabut terminal

- POST /api/v1/registers/{id}/pair · pairRegister (SDD)
- POST /api/v1/registers · createRegister (Usulan)
- POST /api/v1/registers/{id}/pair-tokens · issuePairToken (Usulan)
- POST /api/v1/devices/{id}/block · blockDevice (Usulan)

## Kriteria penerimaan

- [ ] Dua tab pada register sama tidak bisa menerima dua pembayaran. Dua register dengan laci sendiri dapat menjual bersamaan.

## Skenario uji

Gunakan ulang token dan coba tukar terminal yang memiliki antrean. Tampilkan alasan karantina tanpa melepaskan jatah.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01, INT-07  
**Status awal** — Belum mulai


---

# API-OPS · Pengelolaan SaaS dan bantuan · layanan dan data

Tahap 05 · Gelombang 02 · FR-OPS · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-IAM, API-BIL, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-OPS / AC-OPS · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Beri dukungan akses terbatas pada tiket, waktu dan ruang lingkup yang disetujui. Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan.

Tabel utama · support_ticket, access_grant, access_audit  
Event fitur · support.granted

- POST /api/v1/support-grants · grantSupport (SDD)
- POST /api/v1/support-grants/{id}/revoke · revokeGrant (Usulan)

## Kriteria penerimaan

- [ ] Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

## Skenario uji

GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening. Akses darurat memakai persetujuan ganda serta tinjauan. Dilarang membuat refund atas nama merchant.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-OPS, API-REP  
**Status awal** — Belum mulai


---

# UI-OPS · Pengelolaan SaaS dan bantuan · antarmuka dan uji alur

Tahap 05 · Gelombang 02 · FR-OPS · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-OPS, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-OPS / AC-OPS · SDD V16 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Admin platform menjalankan alur Tinjau kesehatan → Buka tiket → Minta izin → Tutup akses. Dasbor menampilkan tenant aktif, pendapatan langganan, error dan antrean. Dukungan hanya melihat data pelanggan dengan izin terbatas, tercatat dan dapat dicabut.

Layar /platform · Tenant, paket, MRR, tiket, akses bantuan, kesehatan

- POST /api/v1/support-grants · grantSupport (SDD)
- POST /api/v1/support-grants/{id}/revoke · revokeGrant (Usulan)

## Kriteria penerimaan

- [ ] Sesudah izin berakhir, petugas kehilangan akses ke dokumen dan file lama. Pemilik melihat jejak sesi.

## Skenario uji

Cabut akses saat petugas membuka berkas. Tautan lama wajib ditolak dan jejak terlihat oleh pemilik.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-01  
**Status awal** — Belum mulai


---

# INT-01 · Uji isolasi pengguna dan perangkat

Tahap 05 · Gelombang 02 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-ORG, UI-IAM, UI-OUT, UI-AUD, UI-BIL, UI-DEV, UI-OPS, INI-09, INI-10  
**Rujukan** — PRD 24,31 · M05,M13 · D03

## Tujuan dan cakupan

Jalankan dua usaha pada API, pekerjaan latar, cache, ekspor contoh dan URL berkas. Bedakan dukungan platform dari akses merchant.





## Kriteria penerimaan

- [ ] Pencabutan berlaku segera pada permintaan berikut. Satu laci tidak memiliki dua sesi aktif dan satu slot tidak terpakai dua kali.

## Skenario uji

Cabut staf saat job berjalan dan habiskan slot terakhir dari dua admin. Periksa akses tautan lama.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-52** · Batas paket. Kunci penggunaan paket selama aktivasi terakhir.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Matriks izin dan hasil pengujian negatif lintas usaha. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-CAT, INT-03  
**Status awal** — Belum mulai


---

# API-CAT · Katalog dan impor · layanan dan data

Tahap 05 · Gelombang 03 · FR-CAT · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-AUD, INT-01  
**Rujukan** — PRD 15, 23, 24 · FR-CAT / AC-CAT · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Validasi impor di area sementara dan terbitkan katalog berversi secara atomik. Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah.

Tabel utama · import_row, product, variant, barcode, catalog_version  
Event fitur · catalog.published

- POST /api/v1/imports/{id}/publish · publishCatalog (SDD)
- POST /api/v1/imports · previewImport (Usulan)
- GET /api/v1/products · listProducts (Usulan)

## Kriteria penerimaan

- [ ] Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

## Skenario uji

IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang. Laporkan nomor baris bermasalah. Jangan aktifkan impor parsial tanpa keputusan eksplisit.

- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-04** · Impor ulang. Bandingkan ID impor, SKU, barcode dan saldo awal.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CAT, API-PRC, API-STK, API-SUP, API-MNU, API-BKG  
**Status awal** — Belum mulai


---

# UI-CAT · Katalog dan impor · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-CAT · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-CAT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-CAT / AC-CAT · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Admin katalog menjalankan alur Unggah → Validasi → Pratinjau → Terbitkan. Bedakan produk fisik, bahan, jasa dan menu. Simpan barcode sebagai teks. Kombinasi kode dan satuan menunjuk satu varian aktif per usaha.

Layar /office · Katalog, kategori, varian, editor, impor, hasil validasi

- POST /api/v1/imports/{id}/publish · publishCatalog (SDD)
- POST /api/v1/imports · previewImport (Usulan)
- GET /api/v1/products · listProducts (Usulan)

## Kriteria penerimaan

- [ ] Barcode 0012 tetap utuh. Impor ulang dengan ID sama tidak menggandakan produk atau saldo.

## Skenario uji

Impor barcode ganda, faktor nol dan SKU kosong. Tampilkan nomor baris, perbaiki, lalu ulangi impor valid.

- **UAT-03** · Impor salah. Pastikan staging gagal tanpa perubahan katalog aktif.
- **UAT-04** · Impor ulang. Bandingkan ID impor, SKU, barcode dan saldo awal.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02, UI-SAL  
**Status awal** — Belum mulai


---

# API-PRC · Satuan dan harga bertingkat · layanan dan data

Tahap 05 · Gelombang 03 · FR-PRC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT  
**Rujukan** — PRD 15, 23, 24 · FR-PRC / AC-PRC · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pilih harga per unit, tier, periode dan outlet dengan faktor konversi tersimpan. Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual.

Tabel utama · unit_conversion, price_rule, price_version  
Event fitur · price.published

- POST /api/v1/prices/versions · publishPrice (SDD)
- GET /api/v1/prices/{id} · getPrice (Usulan)

## Kriteria penerimaan

- [ ] Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

## Skenario uji

PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online. Tolak rentang yang tumpang tindih. Keranjang lama perlu persetujuan ulang setelah perubahan total.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PRC, API-TAX, API-SUP, API-SAL, API-MNU  
**Status awal** — Belum mulai


---

# UI-PRC · Satuan dan harga bertingkat · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-PRC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-PRC, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PRC / AC-PRC · SDD V05 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Admin katalog menjalankan alur Pilih unit → Tentukan harga → Simulasikan → Terbitkan. Rasio harus positif. Dahulukan harga outlet untuk unit dan tingkat yang cocok. Simpan versi harga, faktor serta aturan terpilih di baris jual.

Layar /office · Satuan, daftar harga, grosir, simulasi

- POST /api/v1/prices/versions · publishPrice (SDD)
- GET /api/v1/prices/{id} · getPrice (Usulan)

## Kriteria penerimaan

- [ ] Satu kotak isi 12 seharga Rp36.000 dan dua buah Rp3.500 menghasilkan 14 unit dasar dengan bruto Rp43.000.

## Skenario uji

Simulasikan harga kotak dan buah. Cegah periode bertumpuk dan minta konfirmasi saat harga keranjang berubah.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-TAX · Pajak, biaya layanan dan struk · layanan dan data

Tahap 05 · Gelombang 03 · FR-TAX · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-PRC  
**Rujukan** — PRD 15, 23, 24 · FR-TAX / AC-TAX · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan basis tarif inklusif, eksklusif, biaya layanan dan versi templat. Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber.

Tabel utama · tax_rule, service_charge_rule, receipt_template  
Event fitur · tax.published

- POST /api/v1/tax-profiles/{id}/publish · publishTax (SDD)

## Kriteria penerimaan

- [ ] Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

## Skenario uji

TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis. Hentikan publikasi bila profil wajib belum diverifikasi atau aturan bertentangan.

- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TAX, API-SAL  
**Status awal** — Belum mulai


---

# UI-TAX · Pajak, biaya layanan dan struk · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-TAX · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-TAX, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TAX / AC-TAX · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Keuangan menjalankan alur Konfigurasi → Tinjau contoh → Setujui → Aktifkan. Simpan dasar, tarif, urutan, pembulatan dan pemisahan biaya layanan. Gunakan versi saat jual untuk koreksi. Konfigurasi dikunci per periode.

Layar /settings · Profil pajak, biaya layanan, simulasi, templat struk

- POST /api/v1/tax-profiles/{id}/publish · publishTax (SDD)

## Kriteria penerimaan

- [ ] Contoh matematis tarif 10% inklusif Rp110.000 menampilkan dasar Rp100.000 dan komponen Rp10.000 tanpa tambahan ulang.

## Skenario uji

Bandingkan contoh Rp110.000 inklusif dengan dasar Rp100.000. Perubahan tarif tidak mengubah salinan struk lama.

- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03  
**Status awal** — Belum mulai


---

# API-STK · Kartu stok dan opname · layanan dan data

Tahap 05 · Gelombang 03 · FR-STK · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT, API-OUT  
**Rujukan** — PRD 15, 23, 24 · FR-STK / AC-STK · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Sediakan jurnal stok, pembaruan saldo bersyarat, HPP dan hitung fisik tanpa menimpa saldo. Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali.

Tabel utama · stock_count, count_line, stock_balance, stock_move  
Event fitur · count.posted

- POST /api/v1/counts/{id}/approve · approveCount (SDD)
- GET /api/v1/stock-movements · listMovements (Usulan)
- POST /api/v1/counts · beginCount (Usulan)

## Kriteria penerimaan

- [ ] Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

## Skenario uji

COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat. Jika ada mutasi setelah batas hitung, tandai konflik dan minta hitung ulang. Jangan ganti saldo dengan angka mentah.

- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-STK, API-RCV, API-TRF, API-LOT, API-SAL, API-CSH, API-RET, API-OFF, API-MNU, API-PRD  
**Status awal** — Belum mulai


---

# UI-STK · Kartu stok dan opname · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-STK · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-STK, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-STK / AC-STK · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Bekukan SKU → Hitung buta → Bandingkan → Sahkan. Tuntaskan sinkronisasi semua jatah yang terpengaruh. Bedakan jumlah nol dari belum dihitung. Koreksi menyimpan petugas dan penelaah.

Layar /office · Kartu stok, stok minimum, opname, koreksi

- POST /api/v1/counts/{id}/approve · approveCount (SDD)
- GET /api/v1/stock-movements · listMovements (Usulan)
- POST /api/v1/counts · beginCount (Usulan)

## Kriteria penerimaan

- [ ] Saldo 47, fisik 46 memicu mutasi −1 tepat sekali. SKU lain tetap sama.

## Skenario uji

Biarkan satu SKU kosong dan hitung SKU lain nol. Mutasi saat penghitungan memicu hitung ulang.

- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-SUP · Pemasok dan pesanan beli · layanan dan data

Tahap 05 · Gelombang 03 · FR-SUP · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-CAT, API-PRC  
**Rujukan** — PRD 15, 23, 24 · FR-SUP / AC-SUP · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kelola pemasok dan revisi PO dengan persetujuan atas versi biaya aktif. Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup.

Tabel utama · supplier, purchase_order, po_line, approval  
Event fitur · po.submitted

- POST /api/v1/purchase-orders/{id}/submit · submitPO (SDD)
- POST /api/v1/suppliers · createSupplier (Usulan)
- POST /api/v1/purchase-orders · createPO (Usulan)
- POST /api/v1/purchase-orders/{id}/approve · approvePO (Usulan)

## Kriteria penerimaan

- [ ] Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

## Skenario uji

PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan. Revisi jumlah mengikuti persetujuan baru. Tutup sisa dengan alasan yang terlihat pada riwayat.

- **UAT-05** · Pembelian terbuka. Periksa PO terbuka tanpa mutasi laci atau stok.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SUP, API-RCV  
**Status awal** — Belum mulai


---

# UI-SUP · Pemasok dan pesanan beli · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-SUP · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-SUP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-SUP / AC-SUP · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pembelian menjalankan alur Buat PO → Minta persetujuan → Kirim → Pantau sisa. Pesanan beli yang disetujui mengikat harga versi tersebut. Stok bertambah setelah penerimaan. Catat referensi pembayaran pemasok terpisah.

Layar /office · Pemasok, pesanan beli, revisi, pemantauan

- POST /api/v1/purchase-orders/{id}/submit · submitPO (SDD)
- POST /api/v1/suppliers · createSupplier (Usulan)
- POST /api/v1/purchase-orders · createPO (Usulan)
- POST /api/v1/purchase-orders/{id}/approve · approvePO (Usulan)

## Kriteria penerimaan

- [ ] Pesanan lima kotak isi 12 menunjukkan 60 dipesan dan nol diterima. Kas laci tetap.

## Skenario uji

Ubah biaya setelah persetujuan. Minta revisi tanpa menggerakkan kas ataupun stok.

- **UAT-05** · Pembelian terbuka. Periksa PO terbuka tanpa mutasi laci atau stok.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-RCV · Penerimaan dan klaim · layanan dan data

Tahap 05 · Gelombang 03 · FR-RCV · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SUP, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-RCV / AC-RCV · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Posting penerimaan parsial dan karantina terhadap sisa PO dengan referensi kiriman unik. Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba.

Tabel utama · goods_receipt, receipt_line, supplier_claim, stock_move  
Event fitur · goods.received

- POST /api/v1/purchase-orders/{id}/receipts · receivePO (SDD)
- POST /api/v1/goods-receipts/{id}/claims · claimDamage (Usulan)

## Kriteria penerimaan

- [ ] Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

## Skenario uji

OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit. Blokir penerimaan berlebih tanpa otorisasi. Koreksi melalui pembalikan terkait.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RCV, API-TRF, API-LOT  
**Status awal** — Belum mulai


---

# UI-RCV · Penerimaan dan klaim · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-RCV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-RCV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RCV / AC-RCV · SDD V06 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Cocokkan → Periksa → Terima sebagian → Buat klaim. Terima per baris. Alokasikan biaya perolehan sesuai dasar terdokumentasi. Barang rusak masuk karantina, menunggu penggantian atau kredit pemasok.

Layar /office · Penerimaan, inspeksi, klaim, retur pemasok

- POST /api/v1/purchase-orders/{id}/receipts · receivePO (SDD)
- POST /api/v1/goods-receipts/{id}/claims · claimDamage (Usulan)

## Kriteria penerimaan

- [ ] Dari 60 pesanan, 36 diterima baik satu kali dan 24 tersisa. Bukti kirim ganda tidak menambah saldo.

## Skenario uji

Ulangi bukti kiriman. Dari 36 unit rusak dua, tampilkan 34 layak dan dua dalam klaim.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-TRF · Transfer antarlokasi · layanan dan data

Tahap 05 · Gelombang 03 · FR-TRF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-RCV, API-STK, API-OUT  
**Rujukan** — PRD 15, 23, 24 · FR-TRF / AC-TRF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan pengiriman, saldo transit dan penerimaan berdasarkan baris dengan biaya asal. Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka.

Tabel utama · transfer_line, transfer_receipt, stock_move, transit_balance  
Event fitur · transfer.received

- POST /api/v1/transfers/{id}/receive · receiveTransfer (SDD)
- POST /api/v1/transfers · createTransfer (Usulan)
- POST /api/v1/transfers/{id}/dispatch · dispatchTransfer (Usulan)

## Kriteria penerimaan

- [ ] Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

## Skenario uji

TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama. Selisih tetap di transit sampai diterima susulan, diretur atau dihapus dengan persetujuan. Kiriman tidak bisa dihapus.

- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TRF  
**Status awal** — Belum mulai


---

# UI-TRF · Transfer antarlokasi · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-TRF · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-TRF, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TRF / AC-TRF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Ajukan → Setujui → Kirim → Terima → Selesaikan. Saat kirim, kurangi asal dan tambah transit. Saat terima, kurangi transit hanya untuk jumlah yang diterima. Pertahankan biaya asal.

Layar /office · Transfer, pengambilan, transit, penerimaan, sengketa

- POST /api/v1/transfers/{id}/receive · receiveTransfer (SDD)
- POST /api/v1/transfers · createTransfer (Usulan)
- POST /api/v1/transfers/{id}/dispatch · dispatchTransfer (Usulan)

## Kriteria penerimaan

- [ ] Kirim 12 dan terima 11 menghasilkan asal −12, transit 1, tujuan +11. Pindai ulang tidak menambah stok.

## Skenario uji

Terima 11 dari 12 lalu ulangi pemindaian. Beri petugas cara membuka bukti sengketa untuk satu unit.

- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-02  
**Status awal** — Belum mulai


---

# API-LOT · Lot, masa simpan dan nomor seri · layanan dan data

Tahap 05 · Gelombang 03 · FR-LOT · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-RCV, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-LOT / AC-LOT · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Tautkan lot, masa simpan dan serial dengan pencatatan keluar serta penahanan produk. Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline.

Tabel utama · lot, serial_unit, stock_hold, sale_line_lot  
Event fitur · lot.held

- POST /api/v1/lots/{id}/hold · holdLot (SDD)

## Kriteria penerimaan

- [ ] Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

## Skenario uji

LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka. Blokir serial ganda, barang kedaluwarsa atau lot ditarik. Pisahkan penjualan yang perlu ditindaklanjuti.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-LOT, API-RTL  
**Status awal** — Belum mulai


---

# UI-LOT · Lot, masa simpan dan nomor seri · antarmuka dan uji alur

Tahap 05 · Gelombang 03 · FR-LOT · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-LOT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-LOT / AC-LOT · SDD V07 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Petugas stok menjalankan alur Terima → Identifikasi → Alokasikan → Telusuri. Untuk stok berlot pilih tanggal kedaluwarsa terdekat yang masih layak. Setiap unit berserial memiliki identitas dan riwayat lokasi sendiri.

Layar /office · Lot, serial, kedaluwarsa, penarikan

- POST /api/v1/lots/{id}/hold · holdLot (SDD)

## Kriteria penerimaan

- [ ] Pemindaian serial terjual ditolak pada penjualan kedua. Penarikan lot mengungkap seluruh struk terdampak.

## Skenario uji

Tahan lot saat order aktif. Uji serial yang sama pada dua penjualan dan telusuri bukti asal.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-02 · Rekonsiliasi jurnal multi-outlet

Tahap 05 · Gelombang 03 · Lintas fitur · Wajib · Kompleksitas tinggi · Data

**Prasyarat** — UI-CAT, UI-PRC, UI-SUP, UI-RCV, UI-STK, UI-TRF, INI-09  
**Rujukan** — PRD 17,27 · V24 · D23–24

## Tujuan dan cakupan

Hubungkan pembelian, penerimaan, biaya rata-rata, karantina, koreksi dan transit. Pisahkan kasus independen.





## Kriteria penerimaan

- [ ] Saldo dan nilai kartu stok sama dengan penjumlahan jurnal. HPP awal Rp2.300 per unit dan selisih transit tercatat.

## Skenario uji

Ulang posting penerimaan dan transfer. Coba opname saat saldo berubah dan uji penghabisan nilai pada unit terakhir.

- **UAT-06** · Penerimaan parsial. Verifikasi 36 diterima, sisa 24 dan biaya 2.300.
- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-08** · Penerimaan berulang. Putus sesudah commit, ulangi delivery_ref yang sama.
- **UAT-34** · Opname parsial. SKU yang belum dihitung tetap tidak berubah.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.

## Definisi selesai

- [ ] Kueri rekonsiliasi tanpa selisih yang tak dijelaskan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-SAL, INT-03  
**Status awal** — Belum mulai


---

# API-SHF · Buka shift dan laci · layanan dan data

Tahap 05 · Gelombang 04 · FR-SHF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DEV, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-SHF / AC-SHF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kunci pembukaan shift aktif per laci dan pisahkan modal dari pendapatan. Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan.

Tabel utama · shift, drawer, opening_count, cash_move  
Event fitur · shift.opened

- POST /api/v1/shifts · openShift (SDD)
- GET /api/v1/shifts/{id} · getShift (Usulan)

## Kriteria penerimaan

- [ ] Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

## Skenario uji

SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil. Jika laci dipakai, tampilkan pemegang shift. Pengambilalihan memerlukan serah terima tercatat.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SHF, API-SAL, API-MOV  
**Status awal** — Belum mulai


---

# UI-SHF · Buka shift dan laci · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-SHF · P0 · Kompleksitas kecil · Frontend + QA

**Prasyarat** — API-SHF, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-SHF / AC-SHF · SDD V08 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Masuk → Hitung modal → Periksa sinkron → Buka shift. Wajib online saat buka. Modal masuk ke saldo laci tanpa menambah pendapatan. Tetapkan kasir penanggung jawab dan waktu server.

Layar /pos · Buka shift, pecahan, serah terima

- POST /api/v1/shifts · openShift (SDD)
- GET /api/v1/shifts/{id} · getShift (Usulan)

## Kriteria penerimaan

- [ ] Dua permintaan bersamaan pada laci sama menghasilkan satu shift. Modal Rp200.000 tidak menambah omzet.

## Skenario uji

Buka laci sama dari dua sesi. Arahkan pengguna kedua ke proses serah terima.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SAL, INT-03  
**Status awal** — Belum mulai


---

# API-SAL · Keranjang dan pemindaian · layanan dan data

Tahap 05 · Gelombang 04 · FR-SAL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SHF, API-PRC, API-STK, API-TAX, INT-02  
**Rujukan** — PRD 15, 23, 24 · FR-SAL / AC-SAL · SDD V09 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Bangun keranjang dinamis dan pemeriksaan versi saat melanjutkan draf. Validasi unit, katalog dan scope. Simpan salinan harga serta faktor. Tahan ritel tanpa reservasi. Resume lewat versi terbaru dan beri selisih. Bekukan isi saat ada upaya aktif.

Tabel utama · sales_order, sale_line, order_snapshot  
Event fitur · order.created

- POST /api/v1/orders · createOrder (SDD)
- GET /api/v1/orders/{id} · getOrder (Usulan)
- POST /api/v1/orders/{id}/lines · updateCart (Usulan)
- POST /api/v1/orders/{id}/hold · holdOrder (Usulan)
- POST /api/v1/orders/{id}/resume · resumeOrder (Usulan)

## Kriteria penerimaan

- [ ] Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.

## Skenario uji

ORDER_LOCKED ketika pembayaran berlangsung. STOCK_CONFLICT bila jumlah bebas berubah sebelum finalisasi. Barang asing membuka pencarian manual. Jika stok habis, minta perubahan baris dan hitung ulang.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-SAL, API-DSC, API-CSH, API-KIT, API-JOB  
**Status awal** — Belum mulai


---

# UI-SAL · Keranjang dan pemindaian · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-SAL · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-SAL, INI-08, INI-09, UI-SHF, UI-CAT  
**Rujukan** — PRD 15, 23, 24 · FR-SAL / AC-SAL · SDD V09 · DDS D28 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Pindai → Ubah jumlah → Tahan atau lanjut → Hitung ulang. Fokus kembali ke kolom pindai setelah tambah. Menahan keranjang ritel tidak mereservasi stok. Periksa versi, harga dan stok saat melanjutkan.

Layar /pos · Jual, cari, detail baris, tahan, lanjutkan

- POST /api/v1/orders · createOrder (SDD)
- GET /api/v1/orders/{id} · getOrder (Usulan)
- POST /api/v1/orders/{id}/lines · updateCart (Usulan)
- POST /api/v1/orders/{id}/hold · holdOrder (Usulan)
- POST /api/v1/orders/{id}/resume · resumeOrder (Usulan)

## Kriteria penerimaan

- [ ] Dua pindai valid menambah dua unit. Melanjutkan keranjang lama yang sudah habis tidak menghasilkan tagihan.

## Skenario uji

Pindai dua kali dengan sengaja lalu tahan order. Ketika stok habis, tampilkan koreksi sebelum pembayaran.

- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-12** · Tahan keranjang. Habiskan unit terakhir sebelum melanjutkan draf.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DSC, UI-CSH, INT-03  
**Status awal** — Belum mulai


---

# API-DSC · Diskon, voucher dan paket · layanan dan data

Tahap 05 · Gelombang 04 · FR-DSC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-SAL, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-DSC / AC-DSC · SDD V09 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kaitkan persetujuan penelaah dengan revisi dan distribusikan sisa rupiah secara deterministik. Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval.

Tabel utama · discount_allocation, redemption, approval  
Event fitur · discount.applied

- POST /api/v1/orders/{id}/discounts · applyDiscount (SDD)
- POST /api/v1/orders/{id}/discount-requests · requestDiscount (Usulan)
- POST /api/v1/approvals/{id}/decisions · decideApproval (Usulan)

## Kriteria penerimaan

- [ ] Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

## Skenario uji

APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline. Jika kuota habis, tampilkan selisih dan minta konfirmasi. Perubahan isi membatalkan persetujuan lama.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DSC, API-CSH  
**Status awal** — Belum mulai


---

# UI-DSC · Diskon, voucher dan paket · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-DSC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DSC, INI-08, INI-09, UI-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-DSC / AC-DSC · SDD V09 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Pilih promo → Simulasikan → Setujui → Alokasikan. Urutkan promo menurut prioritas, lalu ID. Promo eksklusif menghentikan penggabungan. Paket mengurangi komponen. Diskon manual terikat versi.

Layar /pos · Promosi, voucher, bundel, persetujuan

- POST /api/v1/orders/{id}/discounts · applyDiscount (SDD)
- POST /api/v1/orders/{id}/discount-requests · requestDiscount (Usulan)
- POST /api/v1/approvals/{id}/decisions · decideApproval (Usulan)

## Kriteria penerimaan

- [ ] Diskon Rp1.000 untuk tiga baris setara terbagi Rp334, Rp333 dan Rp333. Total refund mengikuti alokasi awal.

## Skenario uji

Ubah jumlah setelah persetujuan. Tampilkan permintaan baru dan cek jumlah tiga alokasi sama dengan diskon.

- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-17** · Pembulatan. Bandingkan jumlah alokasi dengan refund kumulatif.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03  
**Status awal** — Belum mulai


---

# API-CSH · Pembayaran tunai dan bukti jual · layanan dan data

Tahap 05 · Gelombang 04 · FR-CSH · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DSC, API-SAL, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-CSH / AC-CSH · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Finalisasi order, kas bersih, stok, alokasi, audit dan outbox dalam satu transaksi. Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit.

Tabel utama · payment, payment_allocation, cash_move, receipt, stock_move  
Event fitur · cash.accepted

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/operations/{operation_id} · getOperation (SDD)
- GET /api/v1/orders/{id}/receipt · getReceipt (Usulan)
- POST /api/v1/orders/{id}/receipt/copies · reprintReceipt (Usulan)

## Kriteria penerimaan

- [ ] Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

## Skenario uji

TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru. Uang kurang tidak melunasi. Printer mati menghasilkan opsi cetak ulang dengan nomor sama dan tanda salinan.

- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CSH, API-QRP, API-RET, API-PAY, API-OFF, API-TBL, API-DEP  
**Status awal** — Belum mulai


---

# UI-CSH · Pembayaran tunai dan bukti jual · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-CSH · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-CSH, INI-08, INI-09, UI-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-CSH / AC-CSH · SDD V10 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Hitung kembali → Konfirmasi → Simpan → Cetak. Simpan sale, payment, stock move, cash move, audit dan antrean terkait secara atomik pada penyimpan otoritatif. Cetak setelah berhasil.

Layar /pos · Tunai, kembalian, selesai, riwayat, cetak ulang

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/operations/{operation_id} · getOperation (SDD)
- GET /api/v1/orders/{id}/receipt · getReceipt (Usulan)
- POST /api/v1/orders/{id}/receipt/copies · reprintReceipt (Usulan)

## Kriteria penerimaan

- [ ] Tagihan Rp42.000 dari Rp50.000 menambah laci Rp42.000. Klik ganda mencatat satu struk. Cetak ulang tidak memicu laci.

## Skenario uji

Putuskan koneksi sesudah commit. Buka operasi lama, pulihkan struk dan cetak ulang tanpa perintah laci kedua.

- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03, UI-QRP, INT-07  
**Status awal** — Belum mulai


---

# API-MOV · Kas masuk dan keluar · layanan dan data

Tahap 05 · Gelombang 04 · FR-MOV · P0 · Kompleksitas sedang · Backend

**Prasyarat** — API-SHF, API-AUD  
**Rujukan** — PRD 15, 23, 24 · FR-MOV / AC-MOV · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Catat setoran dan koreksi laci melalui dokumen beralasan dan persetujuan. Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli.

Tabel utama · cash_move, approval_use, attachment_link  
Event fitur · cash.moved

- POST /api/v1/shifts/{id}/movements · moveCash (SDD)

## Kriteria penerimaan

- [ ] Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

## Skenario uji

DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih. Di atas ambang wajib persetujuan sebelum uang berpindah. Koreksi memakai gerakan lawan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-MOV, API-CLS  
**Status awal** — Belum mulai


---

# UI-MOV · Kas masuk dan keluar · antarmuka dan uji alur

Tahap 05 · Gelombang 04 · FR-MOV · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-MOV, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-MOV / AC-MOV · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Ajukan → Periksa batas → Catat → Konfirmasi fisik. Setoran brankas, biaya kecil dan tambahan uang pecahan punya kategori terpisah. Nominal positif, arah ditentukan jenis gerakan.

Layar /pos · Kas masuk, kas keluar, setoran, bukti

- POST /api/v1/shifts/{id}/movements · moveCash (SDD)

## Kriteria penerimaan

- [ ] Setoran Rp100.000 mengurangi ekspektasi laci Rp100.000 tanpa mengubah penjualan atau biaya usaha.

## Skenario uji

Kirim setoran dua kali dengan ID sama dan lihat perubahan kas sekali. Omzet harus tetap.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-03, UI-CLS  
**Status awal** — Belum mulai


---

# INT-03 · Buktikan penjualan tunai melalui UI

Tahap 05 · Gelombang 04 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-01, INT-02, UI-TAX, UI-SHF, UI-SAL, UI-DSC, UI-CSH, UI-MOV  
**Rujukan** — PRD 17–18 · V22–25 · D22–24 · payOrder

## Tujuan dan cakupan

Gunakan staf dan persetujuan nyata di staging, kas awal Rp200.000 dan hasil penerimaan. Uji dua koneksi berbeda.





## Kriteria penerimaan

- [ ] Tagihan Rp42.000, kembali Rp8.000, kas Rp242.000, HPP Rp32.200 dan stok 46. Tepat satu efek per order.

## Skenario uji

Dua klik, dua UUID, timeout setelah commit dan kompetisi A1/A2 untuk unit bebas terakhir. Bandingkan audit, kas, struk dan jurnal.

- **UAT-09** · Shift bertumpuk. Gunakan dua koneksi dan periksa indeks laci aktif.
- **UAT-10** · Campuran unit. Pindai dua kode kemasan, total 14 unit sebelum jual.
- **UAT-11** · Persetujuan diskon. Ubah baris setelah approval dan periksa penolakan.
- **UAT-13** · Bayar tunai. Periksa satu payment, kas +42.000 dan stok −14.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Trace Playwright dan kueri SQL independen. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-04, API-QRP, INT-05, API-OFF  
**Status awal** — Belum mulai


---

# INT-04 · Sertifikasi printer, scanner dan dua laci

Tahap 05 · Gelombang 04 · Lintas fitur · Wajib · Kompleksitas tinggi · Perangkat

**Prasyarat** — INT-03, INI-02  
**Rujukan** — PRD 29,34 · V34 · D07,D13 · reprintReceipt

## Tujuan dan cakupan

Pasangkan alat nyata per profil. Uji driver 58/80 mm yang ditawarkan, scanner HID, pemotong dan laci terpisah.





## Kriteria penerimaan

- [ ] Cetak sesudah commit. Salinan, QRIS dan pembatalan tidak membuka laci. Target p95 pindai ≤300 ms dan 0 hilang untuk 100 input dari 10.000 SKU.

## Skenario uji

Cabut printer, habiskan kertas, cetak ulang nama panjang dan ganti laci. Ulangi saat offline bersama INT-08.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.

## Definisi selesai

- [ ] Nomor model, OS, driver, hasil per cakupan dan foto struk uji. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-08  
**Status awal** — Belum mulai


---

# API-QRP · Pembayaran QRIS dinamis · layanan dan data

Tahap 05 · Gelombang 05 · FR-QRP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CSH, INI-07, INT-03  
**Rujukan** — PRD 15, 23, 24 · FR-QRP / AC-QRP · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan niat dan reservasi sebelum memanggil gateway. Proses inbox terverifikasi dan pemulihan status. Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans.

Tabel utama · payment_attempt, stock_reservation, provider_inbox  
Event fitur · payment.updated

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/payments/{id} · getPayment (SDD)
- POST /api/v1/hooks/midtrans · receiveMidtrans (SDD)
- POST /api/v1/payments/{id}/cancel · cancelAttempt (Usulan)

## Kriteria penerimaan

- [ ] Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

## Skenario uji

PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau. Saat respons hilang, cek status dengan ID lama. Batasi pembayaran lain. Dana sukses kedua masuk kasus kelebihan bayar.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-QRP, API-RET, API-REC, API-PAY, API-FUL  
**Status awal** — Belum mulai


---

# UI-QRP · Pembayaran QRIS dinamis · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-QRP · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-QRP, INI-08, INI-09, UI-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-QRP / AC-QRP · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Reservasi → Buat QR → Verifikasi server → Alokasikan. Satu upaya aktif per bagian tagihan. Verifikasi sumber, merchant, nominal, mata uang dan status penyedia. Serahkan barang setelah konfirmasi sesuai alur usaha.

Layar /pos · QR, hitung mundur, cek status, pembayaran ambigu

- POST /api/v1/orders/{id}/pay · payOrder (SDD)
- GET /api/v1/payments/{id} · getPayment (SDD)
- POST /api/v1/hooks/midtrans · receiveMidtrans (SDD)
- POST /api/v1/payments/{id}/cancel · cancelAttempt (Usulan)

## Kriteria penerimaan

- [ ] Notifikasi sukses dua kali disusul pending lama menghasilkan satu penjualan dan satu mutasi stok, tanpa kas tunai.

## Skenario uji

Putuskan respons lalu putar ulang sukses dan pending terbalik. Kasir harus bisa memeriksa referensi awal tanpa QR baru.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-05  
**Status awal** — Belum mulai


---

# API-RET · Retur, penukaran dan refund · layanan dan data

Tahap 05 · Gelombang 05 · FR-RET · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CSH, API-QRP, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-RET / AC-RET · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan persetujuan nilai, disposisi barang dan pengembalian dana ke kanal asal. Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar.

Tabel utama · return_line, refund, refund_allocation, stock_move  
Event fitur · return.accepted

- POST /api/v1/returns · requestReturn (SDD)
- POST /api/v1/returns/{id}/inspect · inspectReturn (Usulan)
- POST /api/v1/returns/{id}/approve · approveReturn (Usulan)
- POST /api/v1/returns/{id}/dispose · disposeReturn (Usulan)
- POST /api/v1/returns/{id}/refunds · createRefund (Usulan)
- GET /api/v1/refunds/{id} · getRefund (Usulan)

## Kriteria penerimaan

- [ ] Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

## Skenario uji

RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang. Barang rusak masuk karantina. Timeout refund mempertahankan ID lama. Kanal tanpa dukungan wajib bukti manual dan persetujuan.

- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RET, API-REC, API-CRM, API-CLS, API-DEP, API-RTL  
**Status awal** — Belum mulai


---

# UI-RET · Retur, penukaran dan refund · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-RET · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-RET, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RET / AC-RET · SDD V12 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Ajukan → Periksa fisik → Otorisasi → Kembalikan dana. Hitung sisa dari unit dan nilai neto asli dikurangi retur selesai serta tertunda. Tautkan penukaran ke penjualan pengganti. Pisahkan status fisik dan dana.

Layar /pos · Cari struk, retur, inspeksi, refund, tukar

- POST /api/v1/returns · requestReturn (SDD)
- POST /api/v1/returns/{id}/inspect · inspectReturn (Usulan)
- POST /api/v1/returns/{id}/approve · approveReturn (Usulan)
- POST /api/v1/returns/{id}/dispose · disposeReturn (Usulan)
- POST /api/v1/returns/{id}/refunds · createRefund (Usulan)
- GET /api/v1/refunds/{id} · getRefund (Usulan)

## Kriteria penerimaan

- [ ] Satu barang neto Rp3.000 rusak menghasilkan refund Rp3.000 tanpa menambah stok siap jual. Shift asal tetap.

## Skenario uji

Ajukan dua retur untuk unit terakhir. Tampilkan satu izin saja dan tahan refund ambigu pada referensi semula.

- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai


---

# API-REC · Rekonsiliasi pencairan · layanan dan data

Tahap 05 · Gelombang 05 · FR-REC · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-QRP, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-REC / AC-REC · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Cocokkan pembayaran, refund, biaya, payout dan mutasi bank per batch. Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut.

Tabel utama · payout_batch, payout_line, bank_match, fee_component  
Event fitur · payout.matched

- POST /api/v1/settlements/{id}/match · matchPayout (SDD)

## Kriteria penerimaan

- [ ] Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

## Skenario uji

PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan. Referensi asing, duplikat atau selisih nominal masuk daftar pengecualian. Koreksi perlu alasan.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-REC, API-CLS  
**Status awal** — Belum mulai


---

# UI-REC · Rekonsiliasi pencairan · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-REC · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-REC, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-REC / AC-REC · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Keuangan menjalankan alur Impor → Cocokkan referensi → Bandingkan neto → Sahkan. Cocokkan baris ke pembayaran lalu batch ke bank. Pisahkan biaya, koreksi, refund dan keterlambatan. Simpan versi berkas dan pencocok.

Layar /finance · Impor pencairan, mutasi, pencocokan, kasus

- POST /api/v1/settlements/{id}/match · matchPayout (SDD)

## Kriteria penerimaan

- [ ] Neto Rp446.850 dan bank Rp445.850 membuka kasus Rp1.000. Impor ulang tidak menghasilkan biaya ganda.

## Skenario uji

Impor ulang batch yang berselisih Rp1.000. Tampilkan satu kasus yang bisa ditelusuri sampai penerimaan.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai


---

# API-PAY · Pembayaran campuran dan EDC · layanan dan data

Tahap 05 · Gelombang 05 · FR-PAY · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-QRP, API-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-PAY / AC-PAY · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Perluas payOrder untuk tender campuran, bukti EDC dan sisa tagihan. Hitung saldo per bagian di bawah lock. Kunci referensi EDC per merchant dan terminal sesuai bukti. Pertahankan pembayaran sah jika kanal kedua gagal. Rekap semua bagian pada order.

Tabel utama · bill_part, payment, payment_allocation, tender_evidence  
Event fitur · tender.allocated

- POST /api/v1/orders/{id}/pay · payOrder (SDD)

## Kriteria penerimaan

- [ ] Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

## Skenario uji

PART_ALREADY_PAID atau EDC_REF_USED. Periksa penyesuaian kredit bila nilai melebihi saldo. Jika bagian kedua gagal, pertahankan bagian pertama, lanjutkan sisa atau kembalikan dana lewat prosedur resmi.

- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PAY  
**Status awal** — Belum mulai


---

# UI-PAY · Pembayaran campuran dan EDC · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-PAY · P1 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-PAY, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PAY / AC-PAY · SDD V11 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Tentukan bagian → Terima → Cek saldo → Selesaikan. Catat referensi EDC dan bukti persetujuan tanpa data kartu rahasia. Pisahkan alokasi per kanal. Blokir selisih di atas saldo kecuali kembalian tunai.

Layar /pos · Bagi pembayaran, EDC, pembayaran sebagian

- POST /api/v1/orders/{id}/pay · payOrder (SDD)

## Kriteria penerimaan

- [ ] Tunai Rp40.000 dan QR Rp60.000 melunasi Rp100.000. Kegagalan QR menyisakan Rp60.000, kas tidak diduplikasi.

## Skenario uji

Setelah tunai Rp40.000, gagalkan QR Rp60.000. Tampilkan hanya saldo terutang dan tahan pengulangan tunai.

- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# API-CRM · Pelanggan dan program loyalitas · layanan dan data

Tahap 05 · Gelombang 05 · FR-CRM · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-IAM, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-CRM / AC-CRM · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan izin kontak, profil dan jurnal poin dengan pembatalan yang merujuk transaksi asal. Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil.

Tabel utama · customer, consent, points_ledger, points_balance  
Event fitur · points.redeemed

- POST /api/v1/members/{id}/redemptions · redeemPoints (SDD)
- POST /api/v1/members · createMember (Usulan)
- POST /api/v1/members/{id}/consents · changeConsent (Usulan)

## Kriteria penerimaan

- [ ] Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

## Skenario uji

POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre. Jika dua terminal menukar saldo sama, kunci saldo dan minta konfirmasi nilai terbaru pada terminal kedua.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CRM  
**Status awal** — Belum mulai


---

# UI-CRM · Pelanggan dan program loyalitas · antarmuka dan uji alur

Tahap 05 · Gelombang 05 · FR-CRM · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-CRM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-CRM / AC-CRM · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Cari anggota → Terapkan manfaat → Catat poin → Tinjau saldo. Belanja tamu tetap tersedia. Jurnal poin memiliki sumber, masa berlaku dan pembalikan saat retur. Penukaran hanya online.

Layar /office · Pelanggan, izin, keanggotaan, poin, histori

- POST /api/v1/members/{id}/redemptions · redeemPoints (SDD)
- POST /api/v1/members · createMember (Usulan)
- POST /api/v1/members/{id}/consents · changeConsent (Usulan)

## Kriteria penerimaan

- [ ] Saldo 100 poin yang ditukar 80 secara bersamaan hanya meloloskan satu penukaran. Sisa 20.

## Skenario uji

Tukar 80 poin dari saldo 100 secara serentak. Tunjukkan saldo 20 dan izin yang telah dicabut.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-05 · Hubungkan sandbox Midtrans ke pembukuan

Tahap 05 · Gelombang 05 · Lintas fitur · Wajib · Kompleksitas tinggi · Pembayaran

**Prasyarat** — UI-QRP, INT-03, INI-10  
**Rujukan** — PRD 26,30 · M10,V26 · D14 · receiveMidtrans

## Tujuan dan cakupan

Gunakan akun sandbox merchant terpisah. Hubungkan charge, webhook terverifikasi, status server dan worker pemulihan pada database sama.





## Kriteria penerimaan

- [ ] Satu settlement sah menyelesaikan order. Referensi kedua yang sah tercatat sebagai dana belum dialokasikan dengan kasus selisih.

## Skenario uji

Uji merchant atau nominal salah, pending terlambat, kedaluwarsa sah, timeout dan dua pembayaran berbeda. Cocokkan dashboard dengan jurnal.

- **UAT-19** · QR dibuat. Periksa satu upaya dan satu reservasi untuk bagian.
- **UAT-20** · Bukti pelanggan. Tolak penyelesaian berdasarkan bukti layar.
- **UAT-21** · Sukses sah. Periksa konfirmasi server dan kas tidak berubah.
- **UAT-22** · Notifikasi tidak cocok. Gunakan fixture merchant atau nominal berbeda.
- **UAT-23** · Notifikasi berulang. Putar sukses dua kali lalu pending, periksa efek.
- **UAT-24** · Respons hilang. Matikan backend sesudah sukses provider dan pulihkan.
- **UAT-25** · Batas waktu. Pastikan timeout lokal tidak melepas kuota stok.
- **UAT-26** · Dua penerimaan. Bedakan dana kedua yang sah dari callback duplikat.

## Definisi selesai

- [ ] Referensi tersamarkan, bukti status, inbox dan mutasi stok. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-06  
**Status awal** — Belum mulai


---

# INT-06 · Uji refund dan pencairan

Tahap 05 · Gelombang 05 · Lintas fitur · Wajib · Kompleksitas tinggi · Keuangan

**Prasyarat** — INT-05, UI-RET, UI-REC  
**Rujukan** — PRD 27 · V27 · D15 · matchPayout

## Tujuan dan cakupan

Gunakan skenario tunai dan digital terpisah. Rekonsiliasi sumber, status refund, nilai bersih dan bank tanpa menimpa shift final.





## Kriteria penerimaan

- [ ] Retur satu eceran layak menghasilkan stok 47, kas Rp239.000 dan HPP Rp29.900. Kasus rusak masuk karantina. Impor ulang tidak menggandakan biaya.

## Skenario uji

Putuskan respons refund lalu ulangi pemeriksaan referensi. Uji perubahan hari dan selisih Rp1.000 pada payout contoh.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-28** · Batas MDR. Uji kedua sisi batas per kategori dan tanggal efektif.
- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-30** · Retur rusak. Pastikan satu karantina dan tidak ada restock jual.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-32** · Refund tertunda. Periksa satu refund_key setelah timeout.
- **UAT-33** · Retur lintas hari. Bandingkan laci hari ini dan arsip hari asal.

## Definisi selesai

- [ ] Kertas kerja transaksi sampai bank dan persetujuan keuangan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-CLS, INT-09  
**Status awal** — Belum mulai


---

# API-OFF · Penjualan offline terbatas · layanan dan data

Tahap 05 · Gelombang 06 · FR-OFF · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-DEV, API-CSH, API-STK, API-BIL, INT-03  
**Rujukan** — PRD 15, 23, 24 · FR-OFF / AC-OFF · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Simpan grant, sequence, bukti, mutasi dan antrean lokal atomik. Terapkan ACK berurutan per epoch. Proses urut, satu transaksi per operasi. Cek identitas, versi, kuota dan saldo jatah. ACK untuk urutan berkesinambungan saja. Kirim hasil dan referensi bukti per ID.

Tabel utama · offline_grant, grant_line, sync_operation, device_cursor  
Event fitur · sync.applied

- POST /api/v1/sync/batches · syncBatch (SDD)
- POST /api/v1/offline-grants · issueGrant (Usulan)
- GET /api/v1/devices/{id}/sync-cursor · getCursor (Usulan)
- POST /api/v1/offline-grants/{id}/release · releaseGrant (Usulan)
- POST /api/v1/sync/conflicts/{id}/resolve · resolveConflict (Usulan)

## Kriteria penerimaan

- [ ] Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.

## Skenario uji

SEQ_GAP menghentikan operasi berikut. OP_CONFLICT mengarantina identitas ganda dengan isi berbeda. Jika penyimpanan penuh atau batas terlampaui, hentikan transaksi digital. Catat nota darurat unik untuk rekonsiliasi.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-07, UI-OFF, API-CLS  
**Status awal** — Belum mulai


---

# INT-07 · Lindungi penyimpanan PWA saat perubahan versi

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · Frontend

**Prasyarat** — API-OFF, UI-CSH, UI-DEV  
**Rujukan** — PRD 28 · M11–12,V28–30 · D12

## Tujuan dan cakupan

Versikan Dexie dan Serwist, tahan aktivasi saat bayar, gunakan satu penulis dan isolasi basis lokal per konteks.





## Kriteria penerimaan

- [ ] Tulis atomik bukti, kas, stok, urutan, jatah dan antrean. Migrasi gagal tetap bisa dibaca. Tidak ada respons privat di cache umum.

## Skenario uji

Paksa kuota penuh pada mutasi akhir, mundurkan jam, buka dua tab, matikan proses dan coba muat versi sebelumnya.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Snapshot tersamarkan sebelum dan sesudah kerusakan serta bukti rollback. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — UI-OFF, INT-08  
**Status awal** — Belum mulai


---

# UI-OFF · Penjualan offline terbatas · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-OFF · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-OFF, INI-08, INI-09, INT-07  
**Rujukan** — PRD 15, 23, 24 · FR-OFF / AC-OFF · SDD V14 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Periksa izin → Simpan lokal → Cetak → Kirim ulang. Offline hanya untuk tunai dan SKU berjatah. Satu transaksi IndexedDB mencakup baris, kas, stok, ID operasi dan antrean. Tampilkan status lokal.

Layar /pos · Status jaringan, jatah, antrean, konflik, nota darurat

- POST /api/v1/sync/batches · syncBatch (SDD)
- POST /api/v1/offline-grants · issueGrant (Usulan)
- GET /api/v1/devices/{id}/sync-cursor · getCursor (Usulan)
- POST /api/v1/offline-grants/{id}/release · releaseGrant (Usulan)
- POST /api/v1/sync/conflicts/{id}/resolve · resolveConflict (Usulan)

## Kriteria penerimaan

- [ ] Setelah 20 struk offline dan dua gangguan sinkron, pusat memiliki 20 struk dengan kas dan unit persis sama.

## Skenario uji

Putus dua kali, buat celah urutan dan buka ulang. Blokir QR serta refund saat offline dan tahan bukti konflik.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CLS, INT-08  
**Status awal** — Belum mulai


---

# API-CLS · Tutup shift dan tanggal usaha · layanan dan data

Tahap 05 · Gelombang 06 · FR-CLS · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MOV, API-OFF, API-RET, API-REC, INT-06  
**Rujukan** — PRD 15, 23, 24 · FR-CLS / AC-CLS · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Bekukan transaksi, simpan hitung buta, selesaikan penghalang dan kunci rekap per tanggal usaha. Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register.

Tabel utama · closing_count, shift_close, day_close, discrepancy  
Event fitur · shift.closed

- POST /api/v1/shifts/{id}/close · closeShift (SDD)
- POST /api/v1/shifts/{id}/counting · beginClosing (Usulan)
- POST /api/v1/day-closures · closeDay (Usulan)

## Kriteria penerimaan

- [ ] Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

## Skenario uji

SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal. Selisih wajib diberi alasan, bukti dan tindak lanjut. Offline hanya menyimpan hitung sementara. Kasus pembayaran ambigu perlu resolusi atau eskalasi yang disahkan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-CLS, API-REP  
**Status awal** — Belum mulai


---

# UI-CLS · Tutup shift dan tanggal usaha · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-CLS · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-CLS, INI-08, INI-09, UI-OFF, UI-MOV  
**Rujukan** — PRD 15, 23, 24 · FR-CLS / AC-CLS · SDD V13 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Hitung buta → Bandingkan → Tinjau → Kunci. Satu laporan final per shift. Tutup hari setelah seluruh register selesai sinkron. Pencairan bank boleh terbuka dengan penanggung jawab.

Layar /pos · Hitung kas, selisih, laporan shift, tutup hari

- POST /api/v1/shifts/{id}/close · closeShift (SDD)
- POST /api/v1/shifts/{id}/counting · beginClosing (Usulan)
- POST /api/v1/day-closures · closeDay (Usulan)

## Kriteria penerimaan

- [ ] Kas aktual Rp1.365.000 terhadap Rp1.370.000 menampilkan kurang Rp5.000. Perubahan berikut memakai dokumen baru.

## Skenario uji

Tutup shift dengan satu struk tertahan. Simpan hitungan, tampilkan penghalang, lalu selesaikan setelah sinkron.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai


---

# API-REP · Dasbor dan laporan operasional · layanan dan data

Tahap 05 · Gelombang 06 · FR-REP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CLS, API-AUD, API-OPS  
**Rujukan** — PRD 15, 23, 24 · FR-REP / AC-REP · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Bangun proyeksi berpenanda waktu, ekspor privat dan verifikasi ulang hak saat unduh. Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data.

Tabel utama · report_job, projection_cursor, file_grant  
Event fitur · export.ready

- POST /api/v1/reports/exports · buildExport (SDD)
- GET /api/v1/reports/exports/{id} · getExport (Usulan)
- GET /api/v1/reports/sales · salesSummary (Usulan)

## Kriteria penerimaan

- [ ] Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

## Skenario uji

EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah. Jangan tampilkan margin definitif pada HPP kosong. Tandai register tertinggal dan nol transaksi secara berbeda.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-REP  
**Status awal** — Belum mulai


---

# UI-REP · Dasbor dan laporan operasional · antarmuka dan uji alur

Tahap 05 · Gelombang 06 · FR-REP · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-REP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-REP / AC-REP · SDD V15 · DDS D29 · OpenAPI RC1

## Tujuan dan cakupan

Pemilik menjalankan alur Pilih filter → Lihat tren → Telusuri dokumen → Ekspor. Tampilkan omzet, neto, HPP, margin, jumlah struk, retur, selisih, stok dan kesegaran data. Arsipkan parameter ekspor serta waktu pembuatan.

Layar /office · Ringkasan, penjualan, margin, stok, kas, ekspor

- POST /api/v1/reports/exports · buildExport (SDD)
- GET /api/v1/reports/exports/{id} · getExport (Usulan)
- GET /api/v1/reports/sales · salesSummary (Usulan)

## Kriteria penerimaan

- [ ] Total penjualan pada ekspor cocok dengan detail pada filter sama. Kasir tanpa hak tidak melihat margin.

## Skenario uji

Cabut hak di tengah ekspor. Tolak unduhan dan tandai ringkasan sementara jika ada register tertinggal.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai


---

# INT-08 · Buktikan pemulihan lintas perangkat

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-07, INT-04, UI-OFF  
**Rujukan** — PRD 28,34 · V28–30 · D12 · syncBatch

## Tujuan dan cakupan

Uji dua terminal, urutan terbalik, gap, perangkat hilang, perubahan harga, nota darurat dan restart OS.





## Kriteria penerimaan

- [ ] 20 struk tetap identik setelah dua gangguan. Jatah empat dan tiga tidak saling terpakai. Pada 10 Mbps, 100 struk per terminal selesai ≤120 detik.

## Skenario uji

Kirim 17 dan 19 tanpa 18. Tahan ACK lalu isi celah. Impor nota dua kali dan kaitkan operasi perangkat lama tanpa penjualan kedua.

- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-38** · Aplikasi tertutup. Buka kembali shell offline dan struk terakhir.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-40** · Konflik persediaan. Lindungi bukti lokal ketika pusat berbeda.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-50** · Jatah putus. Uji kuota 4 dan 3 sampai salah satu ditolak.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-57** · Konflik versi. Biarkan versi harga berubah saat terminal terputus.

## Definisi selesai

- [ ] Daftar nomor, waktu, kas, saldo per SKU, versi dan hasil fisik cetak offline. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-09  
**Status awal** — Belum mulai


---

# INT-09 · Kunci satu hari usaha dua outlet

Tahap 05 · Gelombang 06 · Lintas fitur · Wajib · Kompleksitas tinggi · Keuangan

**Prasyarat** — INT-06, INT-08, UI-CLS, UI-REP  
**Rujukan** — PRD 27,33 · V27,V30 · D07,D24

## Tujuan dan cakupan

Uji hitung buta, saldo dua laci, laporan tertunda, blokir shift dan akses ketika paket dibatasi.





## Kriteria penerimaan

- [ ] Kas harapan Rp1.370.000, fisik Rp1.365.000 dan neto Rp1.670.000 sesuai kasus terpisah. QRIS tidak masuk laci.

## Skenario uji

Tinggalkan satu antrean dan satu payout belum cair. Hanya antrean menghalangi finalisasi kas. Cabut hak ekspor saat job berjalan.

- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-42** · Penutupan tertunda. Pastikan cursor belum lengkap mencegah finalisasi.
- **UAT-53** · Tenggang berakhir. Pertahankan submit struk lama saat paket dibatasi.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Rekap shift, bukti selisih, ekspor dan cap waktu proyeksi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — API-MNU, INT-10, API-BKG, INT-11, QA-01, QA-02, QA-03, QA-04  
**Status awal** — Belum mulai


---

# API-MNU · Menu, resep dan pilihan · layanan dan data

Tahap 05 · Gelombang 07 · FR-MNU · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-CAT, API-STK, API-PRC, INT-09  
**Rujukan** — PRD 15, 23, 24 · FR-MNU / AC-MNU · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Versikan resep per ukuran, pengubah, biaya dan hasil jadi agar bahan yang dipakai dapat diaudit. Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim.

Tabel utama · recipe_version, ingredient_line, modifier_rule  
Event fitur · recipe.published

- POST /api/v1/recipes/{id}/publish · publishRecipe (SDD)
- POST /api/v1/recipes · createRecipe (Usulan)

## Kriteria penerimaan

- [ ] Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

## Skenario uji

RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap. Tolak pilihan kurang dari minimum, stok bahan kurang atau resep melingkar.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-MNU, API-KIT, API-PRD  
**Status awal** — Belum mulai


---

# UI-MNU · Menu, resep dan pilihan · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-MNU · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-MNU, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-MNU / AC-MNU · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Manajer F&B menjalankan alur Susun menu → Pilih versi resep → Uji biaya → Terbitkan. Tambahan menu mengubah harga dan kebutuhan bahan. Pisahkan resep produksi awal dari perakitan saat pesan. Simpan versi tiket.

Layar /food · Menu, kelompok pilihan, resep, hasil, biaya

- POST /api/v1/recipes/{id}/publish · publishRecipe (SDD)
- POST /api/v1/recipes · createRecipe (Usulan)

## Kriteria penerimaan

- [ ] Dua gelas masing-masing 200 ml mengalokasikan 400 ml. Satu tambahan shot hanya menambah bahan untuk satu gelas.

## Skenario uji

Dua gelas susu dengan satu tambahan shot. Tunjukkan jumlah dasar 400 ml dan hanya satu tambahan.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai


---

# API-KIT · Tiket dapur, bar dan antrean · layanan dan data

Tahap 05 · Gelombang 07 · FR-KIT · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MNU, API-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-KIT / AC-KIT · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kirim selisih baris tiket per stasiun dan konsumsi bahan satu kali saat produksi dimulai. Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua.

Tabel utama · kitchen_ticket, kitchen_ticket_line, ingredient_issue  
Event fitur · ticket.started

- POST /api/v1/tickets/{id}/start · startTicket (SDD)
- POST /api/v1/tickets · createTicket (Usulan)
- POST /api/v1/tickets/{id}/ready · readyTicket (Usulan)

## Kriteria penerimaan

- [ ] Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

## Skenario uji

STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru. Tiket tanpa konfirmasi memicu peringatan. Kirim ulang sebagai salinan. Pembatalan setelah mulai memerlukan catatan waste.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-KIT, API-TBL, API-FUL  
**Status awal** — Belum mulai


---

# UI-KIT · Tiket dapur, bar dan antrean · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-KIT · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-KIT, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-KIT / AC-KIT · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas dapur menjalankan alur Kirim → Terima → Mulai → Siap → Serahkan. Kirim selisih item ke stasiun tujuan melalui layar atau printer. Potong bahan saat produksi dimulai. Gunakan ID baris dan revisi untuk deduplikasi.

Layar /food · Antrean, KDS, dapur, bar, panggil nomor, cetak tiket

- POST /api/v1/tickets/{id}/start · startTicket (SDD)
- POST /api/v1/tickets · createTicket (Usulan)
- POST /api/v1/tickets/{id}/ready · readyTicket (Usulan)

## Kriteria penerimaan

- [ ] Tiket minuman tampil sekali di bar meski koneksi ulang. Menambah satu makanan hanya mengirim baris baru ke dapur.

## Skenario uji

Sambungkan ulang layar dapur. Tambahkan satu menu, cetak ulang lalu batalkan sesudah mulai dan periksa limbah.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai


---

# API-TBL · Meja, reservasi dan open bill · layanan dan data

Tahap 05 · Gelombang 07 · FR-TBL · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-KIT, API-CSH  
**Rujukan** — PRD 15, 23, 24 · FR-TBL / AC-TBL · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kelola perpindahan meja, reservasi dan pemisahan tagihan tanpa mengulang produksi. Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai.

Tabel utama · dining_table, table_session, bill_part, item_allocation  
Event fitur · bill.split

- POST /api/v1/bills/{id}/split · splitBill (SDD)
- POST /api/v1/table-sessions · openTable (Usulan)
- POST /api/v1/table-sessions/{id}/move · moveTable (Usulan)

## Kriteria penerimaan

- [ ] Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

## Skenario uji

BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok. Pesanan sedang dibayar tidak dapat digabung. Konflik versi memuat ulang posisi meja tanpa menghapus tiket.

- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-TBL  
**Status awal** — Belum mulai


---

# UI-TBL · Meja, reservasi dan open bill · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-TBL · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-TBL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-TBL / AC-TBL · SDD V18 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pramusaji menjalankan alur Reservasi → Dudukkan → Buka bill → Pindah → Tutup. Cegah benturan kapasitas. Pemindahan memeriksa versi kedua meja. Pemisahan tagihan mengalokasikan unit, pajak dan diskon tepat sekali.

Layar /food · Denah, reservasi, meja, open bill, pindah, pisah, gabung

- POST /api/v1/bills/{id}/split · splitBill (SDD)
- POST /api/v1/table-sessions · openTable (Usulan)
- POST /api/v1/table-sessions/{id}/move · moveTable (Usulan)

## Kriteria penerimaan

- [ ] Dua tamu membagi Rp101.001 menjadi Rp50.501 dan Rp50.500. Meja bebas setelah semua bagian selesai dan layanan ditutup.

## Skenario uji

Pindahkan meja, bagi Rp101.001, lunasi satu bagian dan pastikan meja masih terpakai sampai seluruh bagian selesai.

- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-10  
**Status awal** — Belum mulai


---

# API-FUL · Kanal dan pemenuhan pesanan · layanan dan data

Tahap 05 · Gelombang 07 · FR-FUL · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-KIT, API-QRP  
**Rujukan** — PRD 15, 23, 24 · FR-FUL / AC-FUL · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Ikat pemenuhan pada kanal, syarat bayar dan bukti serah yang unik. Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan.

Tabel utama · fulfillment, dispatch_attempt, handover_evidence  
Event fitur · fulfillment.delivered

- POST /api/v1/fulfillments/{id}/handover · handover (SDD)
- POST /api/v1/fulfillments · createFulfillment (Usulan)
- POST /api/v1/fulfillments/{id}/state · updateFulfillment (Usulan)

## Kriteria penerimaan

- [ ] Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

## Skenario uji

COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan. Penolakan kurir mengembalikan status ke siap diambil. Pembatalan setelah produksi perlu alasan dan penyelesaian dana.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-FUL  
**Status awal** — Belum mulai


---

# UI-FUL · Kanal dan pemenuhan pesanan · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-FUL · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-FUL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-FUL / AC-FUL · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pramusaji menjalankan alur Pilih kanal → Tetapkan tenggat → Siapkan → Serah terima. Kedai prabayar menunggu lunas sebelum produksi. Layanan meja dapat menagih setelah saji. Simpan bukti penyerahan dan identitas kurir secukupnya.

Layar /food · Kanal, pesanan terjadwal, pengantaran, bukti terima

- POST /api/v1/fulfillments/{id}/handover · handover (SDD)
- POST /api/v1/fulfillments · createFulfillment (Usulan)
- POST /api/v1/fulfillments/{id}/state · updateFulfillment (Usulan)

## Kriteria penerimaan

- [ ] Pesanan bayar di muka yang QR-nya masih pending tidak membuat tiket. Serah ulang tidak menambah pendapatan.

## Skenario uji

Pertahankan QR prabayar pada pending. Tiket belum boleh keluar. Ulangi serah setelah lunas.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# API-PRD · Produksi batch dan limbah · layanan dan data

Tahap 05 · Gelombang 07 · FR-PRD · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-MNU, API-STK  
**Rujukan** — PRD 15, 23, 24 · FR-PRD / AC-PRD · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan pengeluaran bahan untuk batch dari penjualan barang hasil produksi. Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu.

Tabel utama · production_batch, material_issue, output_lot, waste_line  
Event fitur · production.completed

- POST /api/v1/production-batches/{id}/complete · completeBatch (SDD)
- POST /api/v1/production-batches · startProduction (Usulan)

## Kriteria penerimaan

- [ ] Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

## Skenario uji

ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol. Hasil nol menahan alokasi biaya. Hasil di luar toleransi wajib disahkan oleh manajer.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-PRD  
**Status awal** — Belum mulai


---

# UI-PRD · Produksi batch dan limbah · antarmuka dan uji alur

Tahap 05 · Gelombang 07 · FR-PRD · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-PRD, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-PRD / AC-PRD · SDD V19 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas produksi menjalankan alur Cadangkan → Pakai bahan → Catat hasil → Tutup batch. Kurangi bahan dan tambah hasil jadi per lot. Penjualan hasil jadi hanya mengurangi hasil. Bedakan susut wajar dan limbah dengan alasan.

Layar /food · Rencana produksi, batch, hasil jadi, limbah

- POST /api/v1/production-batches/{id}/complete · completeBatch (SDD)
- POST /api/v1/production-batches · startProduction (Usulan)

## Kriteria penerimaan

- [ ] Adonan 10 roti menghasilkan 9 layak dan 1 rusak. Jual 2 menyisakan 7 roti tanpa memotong tepung lagi.

## Skenario uji

Masukkan hasil 9 layak dan 1 rusak. Jual dua lalu periksa sisa tujuh. Tolak pembagian biaya jika hasil nol.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-10 · Validasi satu siklus restoran

Tahap 05 · Gelombang 07 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-MNU, UI-KIT, UI-TBL, INT-09  
**Rujukan** — PRD 17,36 · V31 · D17–18

## Tujuan dan cakupan

Jalankan pesanan dari meja sampai pembayaran. Uji pindah meja, tambahan hidangan, cetak ulang dan pembatalan.





## Kriteria penerimaan

- [ ] Dua minuman memakai 400 ml sekali. Tiket hanya membawa tambahan dan alasan limbah dapat ditelusuri.

## Skenario uji

Simulasikan koneksi KDS terputus, bayar bagian terakhir dan periksa meja bebas. Ulangi modul P1 bila aktif.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Rekap tiket, bahan, waste dan tagihan per bagian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-12, REL-02  
**Status awal** — Belum mulai


---

# API-BKG · Jadwal, reservasi dan antrean · layanan dan data

Tahap 05 · Gelombang 08 · FR-BKG · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-OUT, API-CAT, INT-09  
**Rujukan** — PRD 15, 23, 24 · FR-BKG / AC-BKG · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Tahan jadwal petugas dan fasilitas sesuai interval dan masa berlaku. Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi.

Tabel utama · booking, resource_slot, waitlist_entry  
Event fitur · booking.held

- POST /api/v1/bookings · reserveSlot (SDD)
- POST /api/v1/bookings/{id}/confirm · confirmBooking (Usulan)

## Kriteria penerimaan

- [ ] Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

## Skenario uji

SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis. Slot berlomba diberikan kepada satu pemesan. Kedaluwarsa penahanan melepaskan slot, tanpa otomatis menyita uang muka.

- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-BKG, API-JOB  
**Status awal** — Belum mulai


---

# UI-BKG · Jadwal, reservasi dan antrean · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-BKG · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-BKG, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-BKG / AC-BKG · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Resepsionis menjalankan alur Cari slot → Tahan → Konfirmasi → Check-in → Panggil. Cek benturan untuk petugas dan fasilitas termasuk jeda. Walk-in masuk antrean. Tampilkan jadwal lokal dan batas no-show.

Layar /services · Kalender, layanan, slot, antrean, check-in, no-show

- POST /api/v1/bookings · reserveSlot (SDD)
- POST /api/v1/bookings/{id}/confirm · confirmBooking (Usulan)

## Kriteria penerimaan

- [ ] Dua pemesanan 10.00–10.45 untuk kursi sama hanya menghasilkan satu konfirmasi. Antrean tetap berurutan.

## Skenario uji

Dua perangkat memilih kursi dan jam sama. Tampilkan alternatif kepada satu pengguna tanpa mengubah urutan antrean.

- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai


---

# API-JOB · Penerimaan dan perintah kerja · layanan dan data

Tahap 05 · Gelombang 08 · FR-JOB · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-BKG, API-SAL  
**Rujukan** — PRD 15, 23, 24 · FR-JOB / AC-JOB · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Simpan bukti terima, revisi pekerjaan, pemeriksaan dan pemakaian tanda pengambilan. Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui.

Tabel utama · work_order, work_event, inspection, claim_redemption  
Event fitur · job.handed_over

- POST /api/v1/jobs/{id}/handover · handoverJob (SDD)
- POST /api/v1/jobs · createJob (Usulan)
- POST /api/v1/jobs/{id}/state · updateJob (Usulan)

## Kriteria penerimaan

- [ ] Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

## Skenario uji

QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain. Gagal pemeriksaan mengembalikan tugas ke petugas. Saldo belum lunas menahan penyerahan kecuali kebijakan kredit aktif.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-JOB, API-DEP, API-COM  
**Status awal** — Belum mulai


---

# UI-JOB · Penerimaan dan perintah kerja · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-JOB · P0 · Kompleksitas tinggi · Frontend + QA

**Prasyarat** — API-JOB, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-JOB / AC-JOB · SDD V20 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Petugas jasa menjalankan alur Terima → Tugaskan → Kerjakan → Periksa → Serahkan. Simpan riwayat pergantian staf, catatan kondisi sebelum dan sesudah serta persetujuan perubahan biaya. Validasi bukti pengambilan.

Layar /services · Tanda terima, papan kerja, penugasan, pemeriksaan, pengambilan

- POST /api/v1/jobs/{id}/handover · handoverJob (SDD)
- POST /api/v1/jobs · createJob (Usulan)
- POST /api/v1/jobs/{id}/state · updateJob (Usulan)

## Kriteria penerimaan

- [ ] Laundry 4 kg × Rp8.000 menghasilkan Rp32.000. Tanda terima yang telah dipakai tidak bisa menyerahkan dua kali.

## Skenario uji

Serahkan pekerjaan lintas shift. Pindai kembali bukti yang sama dan pastikan pengambilan kedua ditolak.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai


---

# API-DEP · Uang muka dan paket layanan · layanan dan data

Tahap 05 · Gelombang 08 · FR-DEP · P0 · Kompleksitas tinggi · Backend

**Prasyarat** — API-JOB, API-CSH, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-DEP / AC-DEP · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Pisahkan penerimaan DP, pemakaian saldo dan konsumsi sesi dengan batas per sumber. Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai.

Tabel utama · deposit_ledger, deposit_allocation, package_usage  
Event fitur · deposit.applied

- POST /api/v1/jobs/{id}/deposits · applyDeposit (SDD)
- POST /api/v1/packages/{id}/usages · redeemSession (Usulan)

## Kriteria penerimaan

- [ ] Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

## Skenario uji

DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda. DP melebihi tagihan ditolak. Sisa DP setelah revisi perlu penyelesaian yang diotorisasi.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-DEP, API-COM, API-RTL  
**Status awal** — Belum mulai


---

# UI-DEP · Uang muka dan paket layanan · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-DEP · P0 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-DEP, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-DEP / AC-DEP · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kasir menjalankan alur Terima DP → Tautkan → Catat penggunaan → Lunasi. Pisahkan kas yang masuk dari penghasilan layanan selesai. Pemakaian paket berdasarkan sesi terlaksana. Pembatalan mengikuti syarat yang diterima saat pesan.

Layar /services · Uang muka, saldo, paket, sesi, riwayat

- POST /api/v1/jobs/{id}/deposits · applyDeposit (SDD)
- POST /api/v1/packages/{id}/usages · redeemSession (Usulan)

## Kriteria penerimaan

- [ ] Pesanan Rp80.000 dengan DP Rp30.000 menagih Rp50.000. Paket 5 kali setelah satu sesi tersisa 4 walau sinkron diulang.

## Skenario uji

Gunakan DP Rp30.000 satu kali dan ulangi penyelesaian sesi. Tagihan tersisa Rp50.000 dan empat sesi.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-11  
**Status awal** — Belum mulai


---

# API-COM · Komisi dan kinerja staf · layanan dan data

Tahap 05 · Gelombang 08 · FR-COM · P1 · Kompleksitas sedang · Backend

**Prasyarat** — API-JOB, API-DEP  
**Rujukan** — PRD 15, 23, 24 · FR-COM / AC-COM · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Hitung komisi dari kontribusi neto terverifikasi dan buat pembalikan saat pembatalan. Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut.

Tabel utama · commission_rule, contribution, commission_entry  
Event fitur · commission.approved

- POST /api/v1/commission-runs/{id}/approve · approveCommission (SDD)
- POST /api/v1/commission-runs · createRun (Usulan)

## Kriteria penerimaan

- [ ] Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

## Skenario uji

WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah. Aturan tidak lengkap menahan komisi, tanpa menahan pembayaran pelanggan.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-COM  
**Status awal** — Belum mulai


---

# UI-COM · Komisi dan kinerja staf · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-COM · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-COM, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-COM / AC-COM · SDD V21 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Kepala toko menjalankan alur Tetapkan kebijakan → Selesaikan jasa → Hitung → Setujui. Tarif versi saat layanan berlaku pada basis yang ditentukan. Alokasi petugas harus 100%. Retur setelah tutup menghasilkan koreksi berikutnya.

Layar /services · Karyawan, kebijakan komisi, kontribusi, rekap

- POST /api/v1/commission-runs/{id}/approve · approveCommission (SDD)
- POST /api/v1/commission-runs · createRun (Usulan)

## Kriteria penerimaan

- [ ] Jasa neto Rp100.000 dengan komisi 10% dibagi 60/40 menghasilkan Rp6.000 dan Rp4.000. Pembatalan penuh membalik nilai tersebut.

## Skenario uji

Alihkan petugas, bagi kontribusi 60 dan 40 persen lalu batalkan. Cegah pembayaran ganda.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# API-RTL · Label, garansi dan pesanan khusus · layanan dan data

Tahap 05 · Gelombang 08 · FR-RTL · P1 · Kompleksitas tinggi · Backend

**Prasyarat** — API-LOT, API-DEP, API-RET  
**Rujukan** — PRD 15, 23, 24 · FR-RTL / AC-RTL · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Tautkan serial, garansi, label, tukar tambah dan pembatalan pesanan dengan uang muka. Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian.

Tabel utama · preorder, serial_assignment, warranty, trade_in_receipt  
Event fitur · preorder.handed_over

- POST /api/v1/preorders/{id}/handover · fulfillPreorder (SDD)
- POST /api/v1/preorders · createPreorder (Usulan)

## Kriteria penerimaan

- [ ] Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

## Skenario uji

SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP. Unit belum ada memblokir serah. Serial klaim yang berbeda memerlukan pemeriksaan.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan tes layanan dan kontrak RC1, pemeriksaan izin serta rekonsiliasi data. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — UI-RTL  
**Status awal** — Belum mulai


---

# UI-RTL · Label, garansi dan pesanan khusus · antarmuka dan uji alur

Tahap 05 · Gelombang 08 · FR-RTL · P1 · Kompleksitas sedang · Frontend + QA

**Prasyarat** — API-RTL, INI-08, INI-09  
**Rujukan** — PRD 15, 23, 24 · FR-RTL / AC-RTL · SDD V17 · DDS D30 · OpenAPI RC1

## Tujuan dan cakupan

Staf ritel menjalankan alur Cetak label → Catat pesanan → Serahkan → Aktifkan garansi. Garansi terkait unit dan tanggal serah. Pesanan khusus dapat menerima DP dengan tanggal janji dan saldo tersisa. Trade-in dicatat sebagai penerimaan terpisah dengan penilaian berizin.

Layar /office · Label, pre-order, trade-in, garansi, klaim

- POST /api/v1/preorders/{id}/handover · fulfillPreorder (SDD)
- POST /api/v1/preorders · createPreorder (Usulan)

## Kriteria penerimaan

- [ ] Satu serial memiliki satu garansi aktif per penjualan. Batal pesanan ber-DP memicu keputusan dana dan pelepasan reservasi.

## Skenario uji

Batalkan pesanan ber-DP, periksa keputusan dana dan pelepasan reservasi. Cari garansi berdasarkan serial.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-18** · Histori harga. Ubah versi harga dan cetak salinan dari snapshot.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.

## Definisi selesai

- [ ] Lampirkan uji Playwright untuk alur utama dan pemulihan, bukti peran, fokus dan ukuran layar. Kode dan migrasi ditinjau, izin dan kegagalan diuji, audit serta dokumentasi diperbarui, bukti ditautkan ke build dan tidak ada mock di jalur produksi.

**Membuka pekerjaan** — INT-12  
**Status awal** — Belum mulai


---

# INT-11 · Validasi pekerjaan lintas shift

Tahap 05 · Gelombang 08 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — UI-BKG, UI-JOB, UI-DEP, INT-09  
**Rujukan** — PRD 17,36 · V32 · D19–20

## Tujuan dan cakupan

Hubungkan kalender, pemeriksaan, uang muka, saldo dan serah terima memakai dua pengguna.





## Kriteria penerimaan

- [ ] Dua permintaan bersamaan untuk satu slot hanya menghasilkan satu konfirmasi. Sisa tagihan Rp50.000 dari harga Rp80.000.

## Skenario uji

Pindah staf lalu ulangi pemakaian paket dan tanda terima. Periksa pembalikan komisi jika fitur aktif.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Riwayat slot, pekerjaan, saldo, tanda terima dan pembayaran. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — INT-12, REL-03  
**Status awal** — Belum mulai


---

# INT-12 · Tuntaskan fitur P1 lintas profil

Tahap 05 · Gelombang 08 · Lintas fitur · P1 · Kompleksitas tinggi · QA

**Prasyarat** — UI-LOT, UI-PAY, UI-CRM, UI-FUL, UI-PRD, UI-COM, UI-RTL, INT-10, INT-11  
**Rujukan** — PRD 14–15,40 · V17–21 · D28–30

## Tujuan dan cakupan

Jalankan seluruh tujuh AC P1 termasuk pengujian yang tidak mempunyai UAT khusus. Aktifkan satu per satu sesuai profil.





## Kriteria penerimaan

- [ ] Setiap P1 mempunyai bukti mandiri. Kombinasi modul tidak menggandakan penerimaan, bahan, komisi atau hak pelanggan.

## Skenario uji

Uji serial, pembayaran campuran, poin, serah prabayar, hasil batch nol, garansi dan komisi yang dibalik.

- **UAT-07** · Kiriman rusak. Pisahkan 34 baik, 2 karantina dan status klaim.
- **UAT-14** · Uang kurang. Pastikan tidak ada mutasi baru saat input kurang.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-31** · Nilai melebihi sisa. Kiriman serentak untuk satu unit terakhir dikunci.
- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Tujuh bukti AC, daftar kompatibilitas dan hasil regresi kombinasi. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# QA-01 · Jalankan regresi profil dan aksesibilitas

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · QA

**Prasyarat** — INT-09  
**Rujukan** — PRD 16,36 · M12,V38–41 · D28–30

## Tujuan dan cakupan

Uji semua P0 ritel dan P1 yang dipilih dari data baru. Tambahkan INT-10 untuk F&B dan INT-11 untuk jasa sebelum sertifikasi masing-masing.





## Kriteria penerimaan

- [ ] Semua kasus berlaku lulus pada build kandidat. Uji keyboard, pembaca layar, kontras dan fokus dengan target WCAG 2.2 AA untuk tugas inti.

## Skenario uji

Gunakan 360, 768, 1024 dan 1440 px. Uji data kosong, izin hilang, jaringan putus, konflik dan pemulihan di tiap alur inti.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-37** · Jaringan putus. Verifikasi batas operasi tunai yang diizinkan.
- **UAT-44** · Kinerja alat. Ambil observasi ke-95 dari 100 waktu pindai.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.

## Definisi selesai

- [ ] Matriks AC dan UAT bertanda build, profil, penguji dan bukti. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-02 · Buktikan kapasitas V1 dan pemulihan worker

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · DevOps

**Prasyarat** — INT-09, INI-10  
**Rujukan** — PRD 34 · M09,M15 · D25

## Tujuan dan cakupan

Uji 20 register dan 5 checkout per detik selama 15 menit. Siapkan dasbor 30 hari dengan 100.000 struk per tenant.





## Kriteria penerimaan

- [ ] p95 checkout internal ≤2 detik, galat server <0,5%, duplikasi nol, p95 dasbor ≤3 detik. Satu ekspor berat tidak menghambat tenant lain.

## Skenario uji

Putus Redis, mulai ulang worker, pulihkan niat outbox. Periksa latensi, jumlah final dan hak cache.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Profil beban, p50, p95, p99 dan rekonsiliasi akhir. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-03 · Latih pemulihan bencana dan rollback

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · DevOps

**Prasyarat** — INT-09, INI-10  
**Rujukan** — PRD 35 · M16 · D26

## Tujuan dan cakupan

Pulihkan cadangan terisolasi dan ulangi antrean dengan ID asli. Matikan efek eksternal, cek berkas, sesi, pusat dan perangkat.





## Kriteria penerimaan

- [ ] Ukur terhadap sasaran awal RPO 5 menit dan RTO 2 jam. Selisih diinvestigasi. Tidak ada pengiriman atau tagihan ulang.

## Skenario uji

Rollback aplikasi dengan skema kompatibel. Bandingkan stok, shift, pembayaran, audit dan seluruh dokumen antara backup dan hasil pemulihan.

- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Catatan durasi, kehilangan aktual, selisih, persetujuan pembukaan kembali. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-04 · Tinjau hak akses dan perlindungan data

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas tinggi · Keamanan

**Prasyarat** — INT-09, INI-10  
**Rujukan** — PRD 24,31–32 · M13 · D03

## Tujuan dan cakupan

Periksa cakupan peran, audit bantuan, berkas privat, pemisahan cache, kebijakan retensi, rahasia dan kebersihan log.





## Kriteria penerimaan

- [ ] Tidak ada isu kritis atau tinggi terbuka yang memengaruhi uang, data atau ketersediaan. Semua aktivitas sensitif memiliki pemilik.

## Skenario uji

Gunakan akun uji A dan B. Cabut hak staf, cek ulang unduhan, pengiriman job, laporan, koneksi socket dan sesi dukungan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-02** · Pergantian staf. Cabut sesi lalu coba aksi lama melalui API dan layar.
- **UAT-56** · Hak akses. Cabut hak saat ekspor menunggu worker.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Persetujuan keamanan dan bukti perbaikan yang diuji ulang. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — QA-05  
**Status awal** — Belum mulai


---

# QA-05 · Putuskan kesiapan per profil

Tahap 06 · Gelombang 09 · Lintas fitur · Wajib · Kompleksitas sedang · Operasi

**Prasyarat** — QA-01, QA-02, QA-03, QA-04  
**Rujukan** — PRD 38–40 · V42–43 · D27

## Tujuan dan cakupan

Cocokkan saldo awal, alat, akun, pelatihan dan SOP cadangan. Tetapkan siapa yang menghentikan penjualan atau perluasan.





## Kriteria penerimaan

- [ ] Keputusan tertulis untuk satu profil, build dan perangkat. Seluruh P0 terkait dan P1 terpakai disahkan. Profil lain tetap tertutup.

## Skenario uji

Latih prosedur salah harga, terminal hilang, nota manual dan buka kembali setelah rekonsiliasi.

- **UAT-16** · Printer mati. Matikan printer dan periksa jumlah perintah laci.
- **UAT-35** · Tutup kas. Hitung ulang kekurangan 5.000 dari mutasi laci.
- **UAT-41** · Perangkat penuh. Simulasikan kuota penuh dan impor nota dua kali.
- **UAT-51** · Perangkat hilang. Cocokkan operasi asli dan nota pemulihan manual.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Daftar kesiapan merchant, tanda tangan dan skenario penghentian. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-01, REL-02, REL-03  
**Status awal** — Belum mulai


---

# REL-01 · Pilot ritel terkendali

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05  
**Rujukan** — PRD 37,40 · V42 · D24

## Tujuan dan cakupan

Jalankan minimal tujuh hari operasi dengan dua outlet, dua kasir paralel, 100 struk termasuk 20 offline, satu retur dan transfer parsial.





## Kriteria penerimaan

- [ ] Terdapat satu pencairan nyata yang sah dan disetujui pemilik setelah aktivasi resmi. Lanjutkan periode bila siklus belum lengkap.

## Skenario uji

Cocokkan bukti harian dengan kas, bank dan stok. Hentikan perluasan jika ada selisih integritas, masalah akses atau transaksi hilang.

- **UAT-27** · Pencairan. Impor ulang batch dan ukur selisih bank.
- **UAT-29** · Retur layak. Bandingkan HPP neto 29.900 dan stok 47.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-48** · Cabang. Periksa transit masih satu setelah terima 11 dari 12.
- **UAT-49** · Register paralel. Kirim checkout serentak untuk satu hak stok bebas.

## Definisi selesai

- [ ] Catatan harian dan rekonsiliasi yang ditandatangani merchant dan keuangan. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# REL-02 · Pilot F&B per profil

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05, INT-10  
**Rujukan** — PRD 37,40 · V31,V42 · D17–18

## Tujuan dan cakupan

Ulangi QA-01 sampai QA-05 untuk konfigurasi F&B dan setiap P1 aktif. Amati dapur, bar serta meja pada jam ramai.





## Kriteria penerimaan

- [ ] Penuhi seluruh ambang lapangan REL-01 secara mandiri untuk kategori ini, termasuk pencairan sah, retur dan transfer parsial.

## Skenario uji

Kumpulkan waktu tiket, selisih bahan, pembatalan, tagihan dan limbah. Tahan profil jika bahan keluar dua kali.

- **UAT-45** · Kedai. Periksa pemakaian susu 400 ml saat retry.
- **UAT-46** · Restoran. Pastikan meja tetap terbuka sampai seluruh saldo nol.
- **UAT-55** · Asal tiket. Hitung delta tiket dan limbah sesudah pindah meja.

## Definisi selesai

- [ ] Persetujuan merchant F&B dan laporan operasional minimal tujuh hari. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# REL-03 · Pilot jasa per profil

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Operasi

**Prasyarat** — QA-05, INT-11  
**Rujukan** — PRD 37,40 · V32,V42 · D19–20

## Tujuan dan cakupan

Ulangi QA-01 sampai QA-05 untuk jasa dan P1 aktif. Ikuti satu pekerjaan dari pemesanan sampai pengambilan lintas shift.





## Kriteria penerimaan

- [ ] Penuhi seluruh ambang lapangan REL-01 secara mandiri untuk kategori ini. Catat persetujuan sebelum membuka profil baru.

## Skenario uji

Cocokkan slot, DP, pembayaran, sesi dan komisi bila aktif. Periksa serah terima berulang.

- **UAT-47** · Jasa. Verifikasi bukti DP, sisa, alokasi dan total kas.
- **UAT-54** · Jadwal layanan. Coba dua slot bentrok untuk petugas dan kursi sama.

## Definisi selesai

- [ ] Persetujuan merchant jasa dan laporan operasional minimal tujuh hari. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — REL-04  
**Status awal** — Belum mulai


---

# REL-04 · Putuskan rilis V1 lengkap

Tahap 06 · Gelombang 10 · Lintas fitur · Wajib · Kompleksitas tinggi · Produk

**Prasyarat** — REL-01, REL-02, REL-03, INT-12  
**Rujukan** — PRD 40–41 · M17,V42 · D26–27

## Tujuan dan cakupan

Tinjau 38 AC, 58 UAT dengan alasan tertulis untuk kasus tidak berlaku, sertifikasi profil, masalah terbuka dan keputusan kontrak.





## Kriteria penerimaan

- [ ] Seluruh P0 dan P1 selesai. Profil belum tersertifikasi tidak dijual. Pengecualian nonkritis mempunyai pemilik dan tenggat.

## Skenario uji

Buka kelompok kecil, amati satu hari usaha dan satu siklus pembayaran, cek kondisi rollback dan putuskan lanjut atau tahan.

- **UAT-01** · Batas data usaha. Bandingkan API, berkas, cache dan job untuk dua tenant.
- **UAT-15** · Tekan dua kali. Uji dua permintaan paralel, lalu dua ID berbeda.
- **UAT-36** · Tutup hari. Kunci ringkasan walau batch bank belum cair.
- **UAT-39** · Sinkronisasi berulang. Ulangi dua putus sambungan, hitung 20 ID unik.
- **UAT-43** · Pemulihan. Bandingkan ID dan saldo di pemulihan terisolasi.
- **UAT-58** · Pencadangan. Matikan efek eksternal dan ukur RPO serta RTO.

## Definisi selesai

- [ ] Persetujuan produk, teknik, QA, keuangan dan merchant disertai versi rilis. Hasil ditinjau dan dikaitkan ke versi, penanggung jawab dan lingkungan uji.

**Membuka pekerjaan** — Keputusan akhir  
**Status awal** — Belum mulai


---

# Riwayat • Tahap 02

Teks laporan pengujian PoC.

R     Rekavell POS                                                             TAHAP 02 / HASIL PENGUJIAN

Kas dan stok tetap cocok
Transaksi tunai standar hanya tercatat sekali ketika dua permintaan bayar tiba bersamaan.
Pengujian dapat dilanjutkan ke perangkat kasir dan akun sandbox.

KAS SETELAH BAYAR                           STOK FISIK                HPP PENJUALAN

Rp242.000                                   46 buah                   Rp32.200

Rekonsiliasi struk A1-01-C00101

Tahap                      Perhitungan                                       Hasil aktual

Persediaan awal            24 × Rp2.000 + 36 × Rp2.500                       60 buah, Rp138.000

Keranjang                  1 kotak isi 12 + 2 buah eceran                    14 buah, Rp43.000

Tagihan                    Rp43.000 − diskon eceran Rp1.000                  Rp42.000

Uang kembali               Rp50.000 − Rp42.000                               Rp8.000

Kas di laci                Modal Rp200.000 + Rp42.000                        Rp242.000

Harga pokok                14 × biaya rata-rata Rp2.300                      Rp32.200

Stok tersisa               60 − 14, termasuk 20 unit jatah lokal             46 fisik, 26 bebas

Satu pembayaran, satu perubahan saldo
Bukti di PostgreSQL menunjukkan satu pembayaran, satu alokasi, satu struk, satu event penjualan di
outbox dan satu audit penyelesaian. Percobaan bayar Rp40.000 sebelumnya ditolak dengan kekurangan
Rp2.000. Saldo kas belum berubah saat penolakan.

KEPUTUSAN / LANJUT KE UJI TERBATAS

Tunda pilot toko sampai pembayaran sandbox, printer dan laci fisik serta pemulihan di perangkat
target terverifikasi. Pengujian ini belum mencakup seluruh 58 skenario UAT V1.

28 Desember 2026   /   PoC 0.2.0   /   Data sintetis                               REKAVELL    /   01   —   03

---

R    Rekavell POS                                                            TAHAP 02 / KETAHANAN TRANSAKSI

Saat koneksi terputus
Setiap skenario memakai data uji yang ditentukan oleh skrip. Saldo pada baris yang berbeda tidak
dijumlahkan. Nomor UAT mengacu pada PRD V1.

Risiko                    Cara menguji                               Hasil yang diamati

Stok terakhir             A1 dan A2 mengirim permintaan untuk        Satu lunas dan satu STOCK_CONFLICT.
UAT 49                    unit bebas terakhir.                       Seluruh 20 unit alokasi offline tetap
terlindungi.

Dua jatah                 Jatah A1 empat unit, A2 tiga. Urutan       Upaya kelima A1 ditolak. Kedua urutan
UAT 50                    A1–A2 dan A2–A1 diuji di dua database      memberi 7 struk, Rp24.500, stok 53 dan
baru.                                      nilai stok Rp121.900.

Koneksi putus             Simpan 20 struk lokal sesudah struk        Percobaan ketiga menuntaskan antrean.
UAT 37–39                 standar. Buang dua respons HTTP            Stok 26 dan kas Rp312.000. Tidak ada
setelah commit.                            tambahan efek dari replay.

Nomor terlewat            Kirim urutan 2 sebelum 1, lalu nominal     Server meminta urutan 1. Konflik tercatat
SDD V29                   yang diubah. Ulangi ID dengan isi          dan ACK tertahan. Data valid dapat
berbeda.                                   diproses kembali.

Tab dan kuota             Buka tab kedua, tutup tab pertama dan      Tab kedua hanya membaca. Struk tetap
UAT 38, 41                buka kembali tanpa jaringan. Simulasikan   tersedia saat dibuka ulang. Gagal tulis
gagal tulis Dexie.                         menyisakan satu antrean dan jatah 19.

Beban sinkron             Kirim 100 struk A3, termasuk               100 struk unik, omzet Rp350.000, jumlah
PRD V1                    pengulangan sebagian dan seluruh batch     keluar 100 unit. Waktu 2,493 detik
di loopback.                               termasuk pengulangan.

Pencarian lokal pada 10.000 SKU
Persentil ke-95 dari 100 input Enter sintetis di Chromium tanpa jaringan.
34,7 ms                        Semua input ditemukan. Ambang awal PRD adalah 300 ms.

Pengukuran berakhir setelah hasil terlihat di DOM dan frame berikutnya dijadwalkan. Scanner HID, jaringan 10
Mbps serta pemulihan setelah OS mati belum diuji.

28 Desember 2026   /   PoC 0.2.0   /   Data sintetis                                   REKAVELL    /   02   —     03

---

R    Rekavell POS                                                                 TAHAP 02 / GERBANG KEPUTUSAN

Batas bukti dan langkah berikutnya
QRIS dengan penyedia simulasi
Nominal dan merchant yang tidak cocok ditolak. Pengulangan sukses dan status pending yang datang
terlambat tidak mengubah pembayaran final. Kas tunai tetap sama. Penahanan stok dilepas sekali setelah
kedaluwarsa dikonfirmasi oleh simulator.

Dua penerimaan untuk satu tagihan
Satu upaya kedaluwarsa, lalu upaya baru melunasi Rp3.500. Ketika upaya lama ikut terkonfirmasi, total
penerimaan menjadi Rp7.000. Sistem mengalokasikan Rp3.500, mencatat satu selisih dan mengeluarkan
barang sekali. Skenario ini memakai dua referensi penyedia.

Yang perlu dibuktikan sebelum pilot

Area                       Bukti sekarang                         Kriteria uji berikutnya

Midtrans                   Simulator lulus. Kredensial sandbox    Cocokkan charge, status dan webhook sah
belum tersedia.                        dengan satu transaksi di POS. Ulangi respons
hilang.

Printer dan laci           PDF 58/80 mm serta kegagalan           Cetak pada alat target. Putuskan printer,
dialog cetak disimulasikan.            sambungkan ulang, pastikan nomor sama dan
laci tak terbuka lagi.

Perangkat kasir            Chromium headless di Linux. Satu       Ulangi dengan pemindai, perangkat toko,
profil dan satu penulis.               restart paksa, memori penuh, pemulihan dan
penutupan shift.

Akses dan UI               Sesi dan persetujuan sintetis. Layar   Hubungkan Better Auth dan izin per peran.
uji berisi keranjang tetap.            Terapkan Design System Rekavell saat aset
dapat diakses.

Cakupan implementasi
Node 24.24.0, Next.js 16.5.3, NestJS 11.2.15, Drizzle 0.45.4 dan PostgreSQL 17.9. Migrasi DDS asli
menerapkan RLS paksa di 142 tabel. Sembilan dari 100 operasi RC1 terhubung ke PoC. Validasi kontrak
statis tidak menyatakan semua rute berfungsi.

Rujukan proyek / PRD V1 bab 28–30 dan 36, SDD Master M07–M12, SDD V1 V22–V30 dan V42, DDS V1 D22–D24,
OpenAPI 3.1.1 versi 1.0.0-rc.1. Lihat folder evidence untuk bukti per pengujian.

28 Desember 2026    /   PoC 0.2.0   /   Data sintetis                                        REKAVELL   /   03   —   03

---


---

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


---

# Pengingat status 29 Desember 2026

G01 masih tertahan pada INI-02, INI-03, INI-04 dan INI-10. PR-04 masih contoh. Tahap 05 belum dimulai.