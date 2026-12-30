export interface paths {
    "/tenants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pendaftaran usaha
         * @description Aktor acuan — Pemilik. Klaim operasi berdasarkan akun terverifikasi sebelum tenant ada. Buat pemilik dan outlet pertama satu commit. Data latihan memakai lingkungan terpisah. Ulangi dari step tersimpan. EMAIL_UNVERIFIED menahan aktivasi. Perangkat tidak boleh menerima pembayaran produksi di mode latihan.
         */
        post: operations["createTenant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/memberships/{id}/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Akses dan identitas
         * @description Aktor acuan — Pemilik. Kunci keanggotaan dan periksa pemberi hak. Larang menghapus pemilik aktif terakhir. Naikkan authz_version dan jadwalkan pencabutan sesi, socket serta ekspor. LAST_OWNER atau SCOPE_DENIED. Undangan satu kali dibatalkan setelah dipakai. Tolak PIN tanpa otorisasi perangkat.
         */
        post: operations["changeRoles"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/outlets/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Outlet dan lokasi stok
         * @description Aktor acuan — Pemilik. Kunci outlet agar shift baru tidak berlomba. Cari shift, pesanan, jatah, stok dan transfer aktif. Setelah semua selesai, tandai archived_at. Pertahankan referensi lama. OUTLET_BUSY menyertakan jumlah penghalang per jenis. Tenant berbeda menerima 404.
         */
        post: operations["archiveOutlet"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/registers/{id}/pair": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Registrasi terminal
         * @description Aktor acuan — Kepala toko. Konsumsi token satu kali dengan kedaluwarsa. Kunci kapasitas paket. Kaitkan satu binding aktif dan epoch baru. Wajib uji cetak dan sinkron awal sebelum offline. DEVICE_QUARANTINED bila mesin lama memiliki antrean atau jatah. Pemulihan diputuskan kepala toko.
         */
        post: operations["pairRegister"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/imports/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Katalog dan impor
         * @description Aktor acuan — Admin katalog. Normalisasi tanpa menghapus nol awal. Validasi SKU, faktor, referensi dan barcode unik. Siapkan versi pasif, alihkan pointer setelah semua baris sah. Saldo awal lewat mutasi unik terpisah. IMPORT_INVALID mengembalikan daftar baris. Jika versi sumber berubah, wajib pratinjau ulang.
         */
        post: operations["publishCatalog"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/prices/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Satuan dan harga bertingkat
         * @description Aktor acuan — Admin katalog. Ubah jumlah ke unit dasar. Cegah interval waktu dan rentang jumlah tumpang tindih pada cakupan sama. Pilih aturan outlet lalu tenant. Kunci faktor dan biaya pada baris jual. PRICE_CONFLICT menahan penerbitan. PRICE_CHANGED meminta konfirmasi sebelum pembayaran online.
         */
        post: operations["publishPrice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/purchase-orders/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pemasok dan pesanan beli
         * @description Aktor acuan — Pembelian. Cek pemasok aktif dan baris positif. Simpan unit asli dan dasar. Persetujuan mengikuti versi biaya. Hitung jumlah terbuka dari baris pesanan dikurangi penerimaan dan sisa ditutup. PO_REVISION_REQUIRED untuk perubahan setelah setuju. Tidak ada mutasi barang atau laci saat memesan.
         */
        post: operations["submitPO"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/purchase-orders/{id}/receipts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Penerimaan dan klaim
         * @description Aktor acuan — Petugas stok. Kunci PO dan baris menurut ID. Tolak referensi kirim ganda. Pisahkan baik, rusak dan klaim. Tambah biaya teralokasi dan saldo dalam tx. Penggantian menaikkan jumlah baik hanya ketika tiba. OVER_RECEIPT memerlukan approval. Klaim kredit menutup sisa berdasarkan keputusan tertaut, tanpa menambah unit.
         */
        post: operations["receivePO"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/lots/{id}/hold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Lot, masa simpan dan nomor seri
         * @description Aktor acuan — Petugas stok. Pilih FEFO pada alokasi, simpan hubungan unit dan struk. Lock serial saat keluar atau masuk. Saat recall, bekukan penjualan dan tampilkan histori terdampak. Kecualikan lot berisiko dari offline. LOT_BLOCKED atau SERIAL_USED mencegah finalisasi. Uji penarikan lot saat order masih terbuka.
         */
        post: operations["holdLot"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/counts/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Kartu stok dan opname
         * @description Aktor acuan — Petugas stok. Bekukan ruang hitung dan selesaikan jatah. Bandingkan watermark per SKU. Null berarti belum dihitung, nol berarti kosong. Posting delta sebagai sumber count_line tepat sekali. COUNT_STALE memaksa hitung ulang. Cegah penelaah yang sama dengan pembuat.
         */
        post: operations["approveCount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transfers/{id}/receive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Transfer antarlokasi
         * @description Aktor acuan — Petugas stok. Kunci transfer. Kirim memindahkan nilai ke transit. Penerimaan hanya mengeluarkan unit terbukti dari transit dan menambah lokasi tujuan pada biaya asal. Pertahankan sisa sebagai selisih terbuka. TRANSFER_EXCESS jika melebihi sisa. Percobaan ulang mengembalikan dokumen terima pertama.
         */
        post: operations["receiveTransfer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shifts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Buka shift dan laci
         * @description Aktor acuan — Kasir. Periksa binding, tanggal lokal dan nilai pecahan. Kunci laci dan register. Indeks unik M06 menjadi pengaman akhir. Simpan modal sekali, di luar penjualan. SHIFT_ACTIVE menampilkan status pemegang yang berhak dilihat. Permintaan kedua pada laci berbeda boleh berhasil.
         */
        post: operations["openShift"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Keranjang dan pemindaian
         * @description Aktor acuan — Kasir. Validasi unit, katalog dan scope. Simpan salinan harga serta faktor. Tahan ritel tanpa reservasi. Resume lewat versi terbaru dan beri selisih. Bekukan isi saat ada upaya aktif. ORDER_LOCKED ketika pembayaran berlangsung. STOCK_CONFLICT bila jumlah bebas berubah sebelum finalisasi.
         */
        post: operations["createOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/discounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Diskon, voucher dan paket
         * @description Aktor acuan — Kepala toko. Evaluasi jendela waktu, kelompok eksklusif dan kuota. Kunci voucher global saat digunakan. Ikat approval ke jumlah final dan pecahan per baris. Perubahan apa pun membatalkan approval. APPROVAL_STALE memerlukan persetujuan kembali. Promo global belum tervalidasi dilarang saat offline. Satu jalur diskon per permintaan. Promo dan potongan manual saling eksklusif.
         */
        post: operations["applyDiscount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tax-profiles/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pajak, biaya layanan dan struk
         * @description Aktor acuan — Keuangan. Uji profil pada contoh tetap dan kunci interval efektif per outlet. Simpan versi dasar, urutan, tarif dan nilai bulat pada baris. Cetak ulang dari snapshot sumber. TAX_PROFILE_MISSING memblokir aktivasi. Perubahan tarif tidak menghitung ulang transaksi historis.
         */
        post: operations["publishTax"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/pay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bayar bagian pesanan
         * @description Aktor acuan — Kasir. Kunci shift dan order, hitung sisa, validasi uang diterima, tetapkan kembalian. Jika alokasi lengkap, finalisasi hanya efek yang belum terjadi. Cetak sesudah commit. TENDER_TOO_LOW tidak menulis pembayaran. PRINT_FAILED hanya membuat tugas cetak ulang, tanpa debit atau laci baru. Buat satu referensi provider per upaya. Commit niat sebelum akses penyedia. Periksa status lewat GET /payments/{id}. Proses event masuk terverifikasi melalui POST /hooks/midtrans. PAYMENT_UNKNOWN tetap menahan bagian. Penerimaan kedua yang berbeda direkam terpisah untuk ditinjau. Hitung saldo per bagian di bawah lock. Kunci referensi EDC per merchant dan terminal sesuai bukti. Pertahankan pembayaran sah jika kanal kedua gagal. Rekap semua bagian pada order. PART_ALREADY_PAID atau EDC_REF_USED. Periksa penyesuaian kredit bila nilai melebihi saldo.
         */
        post: operations["payOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/returns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retur, penukaran dan refund
         * @description Aktor acuan — Kepala toko. Kunci baris asal dan penerimaan. Reservasikan unit dan nilai tertunda. Rekam inspeksi dan tujuan stok sekali. Gunakan nilai neto alokasi asli. Refund tunai memakai shift yang membayar. RETURN_LIMIT atau REFUND_PENDING. Jika kanal gagal, perbaiki refund lama tanpa mengulang pemeriksaan barang.
         */
        post: operations["requestReturn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shifts/{id}/movements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Kas masuk dan keluar
         * @description Aktor acuan — Kasir. Nilai positif dengan arah eksplisit. Kunci shift aktif, verifikasi penerima dan bukti lalu konsumsi approval. Koreksi melalui baris lawan yang menautkan gerakan asli. DRAWER_SHORT mencegah kas keluar melebihi saldo yang boleh dikeluarkan. Supervisor meninjau selisih.
         */
        post: operations["moveCash"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shifts/{id}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tutup shift dan tanggal usaha
         * @description Aktor acuan — Kepala toko. Masuk counting untuk menolak transaksi baru. Simpan hitung buta sebelum menampilkan nilai sistem. Tuntaskan antrean lalu terbitkan satu laporan terkunci. Tutup outlet memeriksa seluruh register. SYNC_GAP atau REVIEW_REQUIRED memberi daftar masalah. Tidak ada penutupan final lokal.
         */
        post: operations["closeShift"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/settlements/{id}/match": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rekonsiliasi pencairan
         * @description Aktor acuan — Keuangan. Pisahkan merchant dan periode. Dedup berkas dan baris. Kunci saldo pencocokan sebelum alokasi. Hitung ekspektasi per transaksi dan simpan biaya provider aktual. Perubahan aturan tidak berlaku surut. PAYOUT_DIFFERENCE membuka kasus bank. Selisih tetap terpisah dari kas shift dan penjualan.
         */
        post: operations["matchPayout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sync/batches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Penjualan offline terbatas
         * @description Aktor acuan — Kasir. Proses urut, satu transaksi per operasi. Cek identitas, versi, kuota dan saldo jatah. ACK untuk urutan berkesinambungan saja. Kirim hasil dan referensi bukti per ID. SEQ_GAP menghentikan operasi berikut. OP_CONFLICT mengarantina identitas ganda dengan isi berbeda.
         */
        post: operations["syncBatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/members/{id}/redemptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pelanggan dan program loyalitas
         * @description Aktor acuan — Kasir. Kunci saldo dan gunakan hak aktif sesuai urutan kedaluwarsa. Kaitkan setiap gerakan dengan order. Balikkan poin sesuai porsi refund. Belanja tamu tidak membutuhkan profil. POINTS_INSUFFICIENT saat penukaran kedua. Pencabutan izin memblokir pesan promosi yang masih mengantre.
         */
        post: operations["redeemPoints"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/reports/exports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Dasbor dan laporan operasional
         * @description Aktor acuan — Pemilik. Bekukan parameter dan high-watermark. Ulangi filter izin saat eksekusi dan sebelum akses berkas. Sajikan hasil sementara ketika ada register tertinggal. Header ekspor menyertakan waktu data. EXPORT_SCOPE_REVOKED menghentikan akses baru. MARGIN_UNKNOWN jika biaya belum sah.
         */
        post: operations["buildExport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/audit-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Audit dan pemberitahuan
         * @description Aktor acuan — Pemilik. Audit ditulis satu tx oleh use case sumber. Samarkan PII, simpan aktor, penelaah dan nilai relevan. Dispatcher dedup per kejadian, kanal dan penerima. Catat akses audit sensitif. NOTIFY_RETRYABLE masuk antrean. Kegagalan menyimpan audit kritis membatalkan perubahan bisnis internal.
         */
        get: operations["readAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions/{id}/change": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Langganan platform
         * @description Aktor acuan — Pemilik. Kunci subscription dan kuota. Upgrade memakai satu invoice platform yang terverifikasi. Jadwalkan downgrade setelah pemilihan cabang. Pisahkan sumber callback SaaS dari QRIS toko. PLAN_CAP atau DOWNGRADE_BLOCKED. Tetap izinkan unggah transaksi lama, penutupan dan ekspor sah.
         */
        post: operations["changePlan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support-grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pengelolaan SaaS dan bantuan
         * @description Aktor acuan — Admin platform. Periksa tiket, alasan dan otorisasi pemilik. Pakai ruang data terbatas waktu. Dasbor umum memakai agregat MRR dan error tanpa dokumen pelanggan. GRANT_EXPIRED membatalkan akses, job serta unduhan baru. Larang izin refund dan perubahan rekening.
         */
        post: operations["grantSupport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/preorders/{id}/handover": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Label, garansi dan pesanan khusus
         * @description Aktor acuan — Staf ritel. Validasi barang tersedia dan nomor seri sesuai. Kurangi DP sah, serahkan unit dan aktifkan garansi berdasarkan waktu serah. Trade-in melalui nilai terpisah yang disetujui. Label dari identitas varian. SERIAL_MISMATCH menahan serah. Pembatalan mengembalikan reservasi dan membuka penanganan DP.
         */
        post: operations["fulfillPreorder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recipes/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Menu, resep dan pilihan
         * @description Aktor acuan — Manajer F&B. Telusuri graf resep untuk menolak siklus. Validasi unit, batas pilihan dan hasil positif. Bekukan versi resep, opsi dan komposisi pada tiket. Cek bahan sebelum mengirim. RECIPE_CYCLE atau OPTION_REQUIRED mencegah publikasi atau kirim tiket yang tidak lengkap.
         */
        post: operations["publishRecipe"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tickets/{id}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tiket dapur, bar dan antrean
         * @description Aktor acuan — Petugas dapur. Periksa stasiun dan revisi. Kunci baris lalu tandai mulai dan konsumsi bahan sekali. Pembatalan setelah mulai mengubah klasifikasi pemakaian menjadi waste, tanpa debit fisik kedua. STALE_TICKET memaksa refresh. Cetak atau pengiriman ulang memakai ID lama, tanpa produksi baru.
         */
        post: operations["startTicket"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bills/{id}/split": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Meja, reservasi dan open bill
         * @description Aktor acuan — Pramusaji. Kunci meja menurut ID saat pindah atau gabung. Bagi unit, diskon, biaya dan pajak sesuai sisa. Tagihan anak mempertahankan tiket sumber. Tutup jika seluruh saldo sah dan layanan selesai. BILL_IN_PAYMENT menolak perubahan saat pembayaran aktif. Tolak total anak yang tidak cocok.
         */
        post: operations["splitBill"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/fulfillments/{id}/handover": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Kanal dan pemenuhan pesanan
         * @description Aktor acuan — Pramusaji. Validasi prabayar atau layanan meja. Kendalikan status ready, assigned dan delivered. Simpan kurir minimum serta bukti. Kirim delta status ke antrean dapur dan layar pelanggan. COURIER_REJECTED mengembalikan status siap. Serah ganda tidak mengurangi stok atau menambah penjualan.
         */
        post: operations["handover"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/production-batches/{id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Produksi batch dan limbah
         * @description Aktor acuan — Petugas produksi. Validasi hasil terhadap satuan dan toleransi. Kurangi bahan yang belum dipakai, buat output layak dan lot serta limbah. Bedakan konsumsi batch dari perakitan menu. ZERO_YIELD perlu klasifikasi kerugian dan keputusan biaya sebelum penutupan. Tidak ada pembagian dengan nol.
         */
        post: operations["completeBatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Jadwal, reservasi dan antrean
         * @description Aktor acuan — Resepsionis. Transaksikan seluruh petugas, kursi dan ruang pada interval setengah terbuka termasuk jeda. Satu konflik membatalkan semua. Hapus hold lewat perubahan status terverifikasi. SLOT_TAKEN mengembalikan alternatif sah per outlet. No-show tidak menyita DP otomatis.
         */
        post: operations["reserveSlot"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/handover": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Penerimaan dan perintah kerja
         * @description Aktor acuan — Petugas jasa. Pastikan QC lulus, saldo nol dan bukti pengambilan sekali pakai. Konsumsi hak, catat identitas petugas dan waktu serah satu tx. Histori revisi harga harus disetujui. QC_INCOMPLETE atau JOB_BALANCE_DUE memblokir serah. Kode lama tidak dapat dipakai pada pekerjaan lain.
         */
        post: operations["handoverJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/deposits": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Uang muka dan paket layanan
         * @description Aktor acuan — Kasir. Tautkan dana terverifikasi pada order. Pemakaian saldo DP mengurangi tagihan tanpa membuka laci lagi. Kunci hak paket per sesi dan catat pengurangan saat sesi selesai. DEPOSIT_OVERFLOW meminta keputusan pengembalian. SESSION_USED menolak pemakaian kedua dengan ID berbeda.
         */
        post: operations["applyDeposit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/commission-runs/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Komisi dan kinerja staf
         * @description Aktor acuan — Kepala toko. Kunci layanan lengkap dan dasar neto. Cek jumlah bobot 100%. Bagikan rupiah sisa deterministik. Finalisasi sekali per petugas, baris, versi dan jenis. Catat koreksi periode berikut. WEIGHT_INVALID atau RATE_MISSING menahan komisi saja. Pembayaran pelanggan tetap sah.
         */
        post: operations["approveCommission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Periksa status upaya QRIS
         * @description Aktor acuan — Kasir. Baca status terverifikasi berdasarkan ID upaya. Status unknown tetap mengunci bagian.
         */
        get: operations["getPayment"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/hooks/midtrans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Terima notifikasi Midtrans
         * @description Aktor acuan — Midtrans. Simpan notifikasi terverifikasi ke inbox sebelum 200. Abaikan field tambahan. Tolak bukti palsu. Tubuh 200 hanya menandai penerimaan.
         */
        post: operations["receiveMidtrans"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/operations/{operation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Pulihkan hasil setelah koneksi terputus
         * @description Aktor acuan — Pemilik operasi. Kembalikan hasil dengan pemeriksaan ulang hak. Hasil 404 setelah timeout tidak membuktikan tidak ada efek.
         */
        get: operations["getOperation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca identitas dan cakupan aktif
         * @description Aktor acuan — Pengguna terverifikasi. Izin kosong sebelum keanggotaan. Muat ulang setiap perubahan hak. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getSession"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/session/scope": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pilih keanggotaan dan outlet
         * @description Aktor acuan — Anggota. Hanya pasangan anggota dan outlet aktif. Kunci terikat sesi. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["selectScope"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Undang staf ke outlet
         * @description Aktor acuan — Pemilik. Pemilik dengan MFA mengundang kasir atau manajer untuk satu outlet aktif. Kode berlaku 24 jam, sekali pakai, hanya untuk email terverifikasi yang dituju. Pengiriman ulang membatalkan kode lama. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["inviteStaff"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sessions/{id}/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cabut sesi dengan audit
         * @description Aktor acuan — Pemilik. Pemilik dengan MFA mencabut sesi target di usaha aktif dan mencatat alasan. Putus akses berkas dan kanal langsung. Keluar sendiri memakai alur logout. Kuota offline tetap dicadangkan. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["revokeSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/outlets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Daftar outlet yang boleh diakses
         * @description Aktor acuan — Pemilik. Saring outlet aktif sesuai peran, termasuk staf lintas cabang. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["listOutlets"];
        put?: never;
        /**
         * Daftarkan outlet dan lokasi utama
         * @description Aktor acuan — Pemilik. Kunci kuota usaha sebelum membuat outlet dan lokasi utama dalam satu transaksi. Batalkan keduanya jika salah satu gagal. Pengulangan identik mengembalikan ID yang sama. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["createOutlet"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/registers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Daftarkan terminal dan laci
         * @description Aktor acuan — Kepala toko. Kunci kuota register dan pastikan outlet aktif. Buat register dan laci dengan ID terpisah dalam satu transaksi. Terminal baru terhubung setelah pemasangan tunggal berhasil. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["createRegister"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/registers/{id}/pair-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Terbitkan token pemasangan sekali pakai
         * @description Aktor acuan — Kepala toko. Periksa hak atas register dan laci. Token rahasia berlaku sekali hingga expires_at, maksimal lima menit. Simpan hanya digest. Jangan mencatat token di log atau cache. Penerbitan baru mencabut token lama. Periksa izin dan konteks aktif. Jangan terbitkan token tambahan saat permintaan diulang.
         */
        post: operations["issuePairToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/block": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bekukan perangkat beserta jatahnya
         * @description Aktor acuan — Kepala toko. Periksa versi dan alasan. Cabut akses daring mulai blocked_at. Karantina kiriman tertunda untuk rekonsiliasi. Kuota tetap terikat sampai urutan sinkronisasi terbukti lengkap. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["blockDevice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/imports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tinjau file katalog sebelum publikasi
         * @description Aktor acuan — Admin katalog. Validasi berkas terisolasi sebelum publikasi, jaga nol awal. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["previewImport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Cari barang atau pindai barcode
         * @description Aktor acuan — Kasir. Pisahkan pencarian teks dan kode kemasan persis. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["listProducts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/prices/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca harga varian berdasarkan satuan
         * @description Aktor acuan — Kasir. Gunakan satuan, versi harga dan waktu berlaku dari server. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getPrice"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/suppliers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tambah pemasok
         * @description Aktor acuan — Pembelian. Deduplikasi kode pemasok dalam satu usaha. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["createSupplier"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/purchase-orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Buat draf pembelian
         * @description Aktor acuan — Pembelian. Draf dapat diubah tanpa menggerakkan stok. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["createPO"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/purchase-orders/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Setujui pembelian sebagai penelaah
         * @description Aktor acuan — Kepala toko. Kunci pesanan pembelian dan cocokkan persetujuan dengan dokumen, versi, nilai serta usaha. Pemohon tidak boleh menyetujui permintaannya sendiri. Gunakan satu persetujuan sekali. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["approvePO"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/goods-receipts/{id}/claims": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ajukan klaim barang rusak
         * @description Aktor acuan — Petugas stok. Tautkan setiap baris ke penerimaan, baris PO, lot atau nomor seri terkait serta bukti milik usaha. Akumulasi klaim tidak boleh melebihi kuantitas rusak yang tercatat. Klaim tidak menambah stok. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["claimDamage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stock-movements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Telusuri kartu stok
         * @description Aktor acuan — Petugas stok. Kartu stok memerlukan urutan posting stabil. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["listMovements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/counts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bekukan titik awal opname
         * @description Aktor acuan — Petugas stok. Sinkronkan kuota terkait sebelum mengunci lokasi dan varian. Catat urutan terakhir sebagai cutoff_seq. Tahan mutasi pada cakupan hitung. Jika ada mutasi susulan, batalkan hasil dan hitung ulang. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["beginCount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Buat transfer antarlokasi
         * @description Aktor acuan — Petugas stok. Pisahkan lokasi asal dan tujuan sebelum kirim. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["createTransfer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transfers/{id}/dispatch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Kirim ke lokasi transit setelah persetujuan
         * @description Aktor acuan — Petugas stok. Cocokkan versi dan persetujuan independen. Dalam satu transaksi, kurangi stok bebas di asal dan tambah jumlah yang sama di transit. Tujuan baru menerima stok saat penerimaan. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["dispatchTransfer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shifts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Periksa shift tanpa membuka saldo ekspektasi
         * @description Aktor acuan — Kasir. Saldo harapan disembunyikan untuk hitung buta. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getShift"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca ulang pesanan dan versi
         * @description Aktor acuan — Kasir. Versi pesanan perlu dibaca sesudah respons hilang. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/lines": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ganti isi dan batalkan persetujuan lama
         * @description Aktor acuan — Kasir. Kunci versi pesanan dan harga. Hitung ulang seluruh baris di server. Setiap perubahan menaikkan versi dan membatalkan persetujuan diskon lama sebelum pembayaran. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["updateCart"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/hold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tahan keranjang tanpa reservasi
         * @description Aktor acuan — Kasir. Penahanan tidak menjanjikan stok. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["holdOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Periksa ulang harga dan stok
         * @description Aktor acuan — Kasir. Harga dan stok diperiksa lagi sebelum pembayaran. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["resumeOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/discount-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Minta persetujuan diskon
         * @description Aktor acuan — Kasir. Ikat permintaan ke pemohon, outlet, versi pesanan, rincian alokasi dan nominal rupiah positif. Diskon tidak boleh melampaui nilai yang memenuhi syarat. Saat diterapkan pilih promo atau persetujuan manual. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["requestDiscount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/approvals/{id}/decisions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Putuskan permintaan oleh penelaah berbeda
         * @description Aktor acuan — Kepala toko. Hanya pemeriksa berwenang yang berbeda dari pemohon boleh memutuskan. Kunci revisi, cocokkan isi permintaan dan masa berlaku. Catat satu keputusan akhir. Konsumsi persetujuan tepat sekali. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["decideApproval"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/receipt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca snapshot struk untuk cetak
         * @description Aktor acuan — Kasir. Struk harus berasal dari snapshot lunas. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getReceipt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{id}/receipt/copies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Catat salinan tanpa membuka laci
         * @description Aktor acuan — Kasir. Gunakan snapshot transaksi lunas. Cetak label SALINAN, nomor salinan dan alasan di audit. Tandai is_copy benar dan open_drawer salah. Jangan mengubah kas, penjualan maupun persediaan. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["reprintReceipt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ajukan pembatalan dan tunggu verifikasi
         * @description Aktor acuan — Kasir. HTTP 202 hanya mencatat permintaan. Periksa status penyedia melalui notifikasi terverifikasi atau kueri status. Tahan pembayaran pengganti selama hasil belum pasti. Jika sudah lunas, gunakan refund bila didukung. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["cancelAttempt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/returns/{id}/inspect": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Periksa kondisi fisik
         * @description Aktor acuan — Kepala toko. Pemeriksaan barang terpisah dari perintah refund. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["inspectReturn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/returns/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Setujui disposisi dan batas dana
         * @description Aktor acuan — Kepala toko. Kunci transaksi asal dan alokasikan sisa per baris. Batasi kuantitas serta nilai bersih setelah diskon, retur sebelumnya dan reservasi aktif. Hitung setiap alokasi sekali. Persetujuan tidak memindahkan dana. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["approveReturn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/returns/{id}/dispose": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Catat disposisi akhir barang
         * @description Aktor acuan — Kepala toko. Periksa versi dan hasil inspeksi per baris. Pindahkan dari karantina hanya sekali sesuai keputusan. Hanya barang layak jual masuk stok bebas. Simpan referensi jurnal per baris. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["disposeReturn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/returns/{id}/refunds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Proses pengembalian ke penerimaan asal
         * @description Aktor acuan — Keuangan. Kunci versi retur dan pembayaran asal. Reservasi maksimal sebesar sisa retur dan dana bersih yang belum dikembalikan atau dicadangkan. HTTP 202 belum final. Gunakan refund_key tetap saat mengulang ke Midtrans. Rekonsiliasi hasil tidak pasti sebelum melepas dana. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["createRefund"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/refunds/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Periksa pengembalian dana
         * @description Aktor acuan — Keuangan. Pisahkan pembacaan status dari pengiriman dana. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getRefund"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/shifts/{id}/counting": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bekukan penjualan sebelum hitung kas
         * @description Aktor acuan — Kasir. Tutup akses penjualan baru sebelum perhitungan. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["beginClosing"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/day-closures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Kunci rekap tanggal usaha
         * @description Aktor acuan — Kepala toko. Gunakan tanggal bisnis outlet. Wajib ada bukti sinkron tanpa celah dari semua terminal, shift tertutup, pembayaran pasti dan selisih diselesaikan dengan persetujuan. Kunci satu penutupan per outlet dan tanggal. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["closeDay"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offline-grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sisihkan jatah terminal sesuai kebijakan
         * @description Aktor acuan — Kasir. Ikat kuota ke outlet, perangkat, shift, epoch dan versi aturan. Cadangkan dari stok bebas secara atomik. Server menentukan masa berlaku, batas nilai dan struk berdasarkan kebijakan merchant. Tanpa kebijakan, tolak penerbitan. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["issueGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/sync-cursor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca urutan terakhir yang berkesinambungan
         * @description Aktor acuan — Kasir. Kembalikan urutan terakhir tanpa celah. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getCursor"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offline-grants/{id}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tutup jatah setelah rekonsiliasi
         * @description Aktor acuan — Kasir. Bekukan penerbitan lokal. Cocokkan epoch serta bukti ACK berurutan sampai last_seq tanpa konflik tersisa. Lepas hanya sisa yang belum dipakai, sekali. Kedaluwarsa saja tidak cukup. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["releaseGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sync/conflicts/{id}/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tautkan bukti manual yang telah dicatat
         * @description Aktor acuan — Kepala toko. Gunakan source untuk membedakan sinkronisasi dan nota darurat. Untuk nota, tautkan bukti yang sudah dicatat ke konflik terbuka melalui document_id dan nomor unik per outlet. Wajib ada persetujuan dan alasan. Jangan cocokkan hanya berdasarkan nominal. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["resolveConflict"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/reports/exports/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Periksa ekspor dan izin unduh
         * @description Aktor acuan — Pemilik. Hanya status ready boleh memuat jalur unduh internal dengan masa berlaku maksimal lima menit. Periksa ulang sesi, usaha, outlet, kepemilikan dan versi hak saat meminta dan mengunduh. Simpan objek secara privat. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getExport"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/reports/sales": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca penjualan sesuai waktu proyeksi
         * @description Aktor acuan — Pemilik. Nyatakan batas waktu data proyeksi. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["salesSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baca hak layanan dan kuota
         * @description Aktor acuan — Pemilik. Tampilkan kuota yang terhitung tanpa mutasi layanan. Periksa izin dan konteks aktif. Saring hasil sebelum mengembalikan data.
         */
        get: operations["getPlan"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support-grants/{id}/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cabut akses bantuan
         * @description Aktor acuan — Admin platform. Cabut izin bantuan dan sesi terkait secara atomik. Catat pelaku dan alasan. Putus kanal aktif, batalkan akses unduh, periksa ulang pekerjaan tertunda dan tolak setiap akses berikutnya. Kuota jual offline tidak berubah. Periksa izin dan konteks aktif. Gunakan kunci yang sama untuk mencoba kembali operasi identik.
         */
        post: operations["revokeGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * Format: uuid
         * @description UUID objek. Identitas numerik lokal tidak berlaku lintas usaha.
         * @example 167c453e-76df-55f4-9bb6-60f274f2ceb3
         */
        Id: string;
        /** @example Contoh */
        Text: string;
        /**
         * @description Rupiah bulat tanpa pemisah. Batas server 9223372036854775807.
         * @example 42000
         */
        Money: string;
        /**
         * @description Rupiah positif, maksimum BIGINT bertanda.
         * @example 42000
         */
        PositiveMoney: string;
        /** @example 0 */
        Delta: string;
        /** @example 1.000000 */
        Qty: string;
        /** @example 0.000000 */
        Decimal: string;
        /** @example 1 */
        Version: string;
        /** @example 0 */
        Seq: string;
        /**
         * Format: date-time
         * @example 2026-12-28T09:00:00+07:00
         */
        Time: string;
        /**
         * Format: date
         * @example 2026-12-28
         */
        Day: string;
        /**
         * @example IDR
         * @constant
         */
        Currency: "IDR";
        /** @example true */
        Flag: boolean;
        /** @example 1 */
        Count: number;
        /**
         * @description Nama zona IANA yang didukung.
         * @example Asia/Jakarta
         */
        Zone: string;
        /**
         * Format: uri-reference
         * @example /api/v1/operations/b9093de9-a04c-5026-8dcf-05e7ca7bf6b2
         */
        Link: string;
        /**
         * @example retail
         * @enum {string}
         */
        Profile: "retail" | "food_beverage" | "services";
        /** @example null */
        Cursor: string | null;
        /** @example A-A1-03-00017 */
        ReceiptNo: string;
        /**
         * @example cash
         * @enum {string}
         */
        Channel: "cash" | "qris" | "edc" | "transfer";
        /**
         * @example pending
         * @enum {string}
         */
        Attempt: "pending" | "created" | "unknown" | "succeeded" | "failed" | "expired" | "cancelled";
        /**
         * @example open
         * @enum {string}
         */
        OrderState: "open" | "draft" | "confirmed" | "held" | "completed" | "cancelled";
        /**
         * @example requested
         * @enum {string}
         */
        RefundState: "requested" | "approved" | "submitted" | "pending" | "succeeded" | "failed" | "rejected";
        /**
         * @example open
         * @enum {string}
         */
        ShiftState: "open" | "counting" | "review" | "closed";
        Line: {
            variant_id: components["schemas"]["Id"];
            unit_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            lot_id?: components["schemas"]["Id"];
            serial_ids?: components["schemas"]["Id"][];
            modifiers?: components["schemas"]["Id"][];
        };
        SaleLine: {
            sale_line_id: components["schemas"]["Id"];
            variant_id: components["schemas"]["Id"];
            unit_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            unit_price: components["schemas"]["Money"];
            net: components["schemas"]["Money"];
        } & {
            [key: string]: unknown;
        };
        /** @description Rentang waktu dan jumlah setengah terbuka. Akhir harus lebih besar daripada awal. */
        PriceWindow: {
            starts_at: components["schemas"]["Time"];
            /** @example 2027-01-01T00:00:00+07:00 */
            ends_at?: components["schemas"]["Time"];
            min_qty?: components["schemas"]["Decimal"];
            max_qty?: components["schemas"]["Qty"];
        };
        BuyLine: {
            variant_id: components["schemas"]["Id"];
            unit_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            unit_cost: components["schemas"]["Decimal"];
        };
        ReceiptLine: {
            po_line_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            lot_id?: components["schemas"]["Id"];
            serial_ids?: components["schemas"]["Id"][];
        };
        Cost: {
            freight: components["schemas"]["Money"];
            adjustment: components["schemas"]["Delta"];
        };
        CountLine: {
            variant_id: components["schemas"]["Id"];
            lot_id?: components["schemas"]["Id"];
            qty: components["schemas"]["Decimal"];
        };
        TransferLine: {
            transfer_line_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
        };
        Rate: {
            label: components["schemas"]["Text"];
            rate: components["schemas"]["Decimal"];
        };
        CashCount: {
            denomination: components["schemas"]["PositiveMoney"];
            count: components["schemas"]["Count"];
        };
        Filter: {
            outlet_id?: components["schemas"]["Id"];
            cashier_id?: components["schemas"]["Id"];
            sku?: components["schemas"]["Text"];
            channel?: components["schemas"]["Channel"];
        };
        Ingredient: {
            variant_id: components["schemas"]["Id"];
            unit_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
        };
        Modifier: {
            option_id: components["schemas"]["Id"];
            variant_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
        };
        SplitPart: {
            part_id: components["schemas"]["Id"];
            amount: components["schemas"]["PositiveMoney"];
            items?: components["schemas"]["ItemShare"][];
        };
        ItemShare: {
            sale_line_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
        };
        LotUse: {
            lot_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
        };
        Period: {
            start: components["schemas"]["Day"];
            end: components["schemas"]["Day"];
        };
        Share: {
            staff_id: components["schemas"]["Id"];
            weight: components["schemas"]["Qty"];
        };
        Contribution: {
            service_line_id: components["schemas"]["Id"];
            shares: components["schemas"]["Share"][];
        };
        AuditItem: {
            audit_id: components["schemas"]["Id"];
            occurred_at: components["schemas"]["Time"];
            actor_id: components["schemas"]["Id"];
            aggregate_id: components["schemas"]["Id"];
            action: components["schemas"]["Text"];
            request_id: components["schemas"]["Text"];
        } & {
            [key: string]: unknown;
        };
        CatalogItem: {
            variant_id: components["schemas"]["Id"];
            unit_id: components["schemas"]["Id"];
            sku: components["schemas"]["Text"];
            barcode: components["schemas"]["Text"];
            name: components["schemas"]["Text"];
            price: components["schemas"]["Money"];
            currency: components["schemas"]["Currency"];
            price_version: components["schemas"]["Version"];
            available: components["schemas"]["Decimal"];
        } & {
            [key: string]: unknown;
        };
        /** @description part_id menunjuk bagian default sebelum pemisahan. Gunakan parts sesudah pemisahan. */
        OrderSummary: {
            order_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            state: components["schemas"]["OrderState"];
            currency: components["schemas"]["Currency"];
            total: components["schemas"]["Money"];
            balance_due: components["schemas"]["Money"];
            part_id: components["schemas"]["Id"];
            /** @description Nilai neto sesudah alokasi potongan. Total tagihan dapat mencakup pajak dan biaya. */
            lines: components["schemas"]["SaleLine"][];
            parts?: components["schemas"]["SplitPart"][];
            warnings?: components["schemas"]["Text"][];
        } & {
            [key: string]: unknown;
        };
        OfflineLine: {
            variant_id: components["schemas"]["Id"];
            unit_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            unit_price: components["schemas"]["Money"];
            discount: components["schemas"]["Money"];
            tax: components["schemas"]["Money"];
            net: components["schemas"]["Money"];
            lot_id?: components["schemas"]["Id"];
        };
        OfflineSale: {
            seq: components["schemas"]["Version"];
            operation_id: components["schemas"]["Id"];
            rule_version: components["schemas"]["Version"];
            price_version: components["schemas"]["Version"];
            /** @description Waktu perangkat, perlu diverifikasi terhadap jatah. */
            occurred_at: components["schemas"]["Time"];
            receipt_no: components["schemas"]["ReceiptNo"];
            lines: components["schemas"]["OfflineLine"][];
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["PositiveMoney"];
            tendered: components["schemas"]["PositiveMoney"];
            change: components["schemas"]["Money"];
            /**
             * @example cash
             * @constant
             */
            channel: "cash";
        };
        AckApplied: {
            operation_id: components["schemas"]["Id"];
            seq: components["schemas"]["Version"];
            /**
             * @example applied
             * @enum {string}
             */
            status: "applied" | "duplicate";
            receipt_no: components["schemas"]["ReceiptNo"];
        } & {
            [key: string]: unknown;
        };
        AckGap: {
            operation_id: components["schemas"]["Id"];
            seq: components["schemas"]["Version"];
            /**
             * @example gap
             * @constant
             */
            status: "gap";
            expected_seq: components["schemas"]["Version"];
            /**
             * @example SEQ_GAP
             * @constant
             */
            code: "SEQ_GAP";
        } & {
            [key: string]: unknown;
        };
        AckConflict: {
            operation_id: components["schemas"]["Id"];
            seq: components["schemas"]["Version"];
            /**
             * @example conflict
             * @constant
             */
            status: "conflict";
            code: components["schemas"]["Text"];
            conflict_id: components["schemas"]["Id"];
        } & {
            [key: string]: unknown;
        };
        GrantLine: {
            variant_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            lot_id?: components["schemas"]["Id"];
        };
        /** @description Tautan diberi usia terbatas dan memerlukan otorisasi ulang. */
        ExportRow: {
            job_id: components["schemas"]["Id"];
            /**
             * @example queued
             * @enum {string}
             */
            status: "queued" | "running" | "ready" | "failed";
            as_of: components["schemas"]["Time"];
            download_path?: components["schemas"]["Link"];
            expires_at?: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        ImportIssue: {
            row: components["schemas"]["Count"];
            field: components["schemas"]["Text"];
            code: components["schemas"]["Text"];
        };
        PaymentCash: {
            operation_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
            part_id: components["schemas"]["Id"];
            currency: components["schemas"]["Currency"];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            channel: "cash";
            amount: components["schemas"]["PositiveMoney"];
            /** @example 50000 */
            tendered: components["schemas"]["Money"];
        };
        PaymentQris: {
            operation_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
            part_id: components["schemas"]["Id"];
            currency: components["schemas"]["Currency"];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            channel: "qris";
            amount: components["schemas"]["PositiveMoney"];
        };
        PaymentManual: {
            operation_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
            part_id: components["schemas"]["Id"];
            currency: components["schemas"]["Currency"];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            channel: "edc" | "transfer";
            amount: components["schemas"]["PositiveMoney"];
            /** @description Referensi unik dari terminal EDC atau bukti bank transfer. Dilarang mengirim nomor kartu dan PIN. */
            terminal_ref: components["schemas"]["Text"];
            proof_id: components["schemas"]["Id"];
        };
        Paid: {
            order_id: components["schemas"]["Id"];
            payment_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /** @description Nomor struk publik sesuai SDD V25, dipetakan ke receipt.receipt_no. */
            receipt_id: components["schemas"]["ReceiptNo"];
            /**
             * @example paid
             * @constant
             */
            status: "paid";
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["PositiveMoney"];
            change: components["schemas"]["Money"];
            /**
             * @example 0
             * @constant
             */
            balance_due: "0";
            /**
             * @example not_requested
             * @enum {string}
             */
            print_state: "not_requested" | "queued" | "printed" | "failed";
        } & {
            [key: string]: unknown;
        };
        Partial: {
            order_id: components["schemas"]["Id"];
            payment_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example partial
             * @constant
             */
            status: "partial";
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["PositiveMoney"];
            change: components["schemas"]["Money"];
            balance_due: components["schemas"]["PositiveMoney"];
        } & {
            [key: string]: unknown;
        };
        Pending: {
            order_id: components["schemas"]["Id"];
            attempt_id: components["schemas"]["Id"];
            /**
             * @example pending
             * @enum {string}
             */
            status: "pending" | "unknown" | "created";
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["PositiveMoney"];
            status_url: components["schemas"]["Link"];
            expires_at?: components["schemas"]["Time"];
            /** @description Hanya bila QR sudah tersedia. Ambil perkembangan di status_url. */
            qr_payload?: components["schemas"]["Text"];
        } & {
            [key: string]: unknown;
        };
        Movement: {
            movement_id: components["schemas"]["Id"];
            variant_id: components["schemas"]["Id"];
            /**
             * @example in
             * @enum {string}
             */
            direction: "in" | "out";
            qty: components["schemas"]["Qty"];
            posting_seq: components["schemas"]["Version"];
            occurred_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        Receipt: {
            receipt_id: components["schemas"]["ReceiptNo"];
            order_id: components["schemas"]["Id"];
            currency: components["schemas"]["Currency"];
            total: components["schemas"]["Money"];
            lines: components["schemas"]["SaleLine"][];
            issued_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        PaymentInput: components["schemas"]["PaymentCash"] | components["schemas"]["PaymentQris"] | components["schemas"]["PaymentManual"];
        /** @description Lunas setelah alokasi lengkap. partial masih menyisakan kewajiban. */
        PaymentResult: components["schemas"]["Paid"] | components["schemas"]["Partial"];
        Ack: components["schemas"]["AckApplied"] | components["schemas"]["AckGap"] | components["schemas"]["AckConflict"];
        MidtransNotice: {
            order_id: components["schemas"]["Text"];
            transaction_id: components["schemas"]["Text"];
            /** @example settlement */
            transaction_status: string;
            /** @example 200 */
            status_code: string;
            /** @example 42000.00 */
            gross_amount: string;
            /**
             * @description Contoh sengaja tidak sah. Verifikasi server dan cocokkan identitas merchant, upaya, mata uang serta jumlah.
             * @example dummy-invalid-test
             */
            signature_key: string;
            /** @example qris */
            payment_type: string;
            currency?: components["schemas"]["Currency"];
            merchant_id?: components["schemas"]["Text"];
            fraud_status?: components["schemas"]["Text"];
        } & {
            [key: string]: unknown;
        };
        AckList: {
            device_id: components["schemas"]["Id"];
            epoch: components["schemas"]["Version"];
            ack_through: components["schemas"]["Seq"];
            results: components["schemas"]["Ack"][];
        } & {
            [key: string]: unknown;
        };
        Error: {
            /** @example VERSION_STALE */
            code: string;
            message: components["schemas"]["Text"];
            request_id: components["schemas"]["Text"];
            operation_id?: components["schemas"]["Id"];
            retryable: components["schemas"]["Flag"];
            details?: components["schemas"]["Details"];
        } & {
            [key: string]: unknown;
        };
        Details: {
            shortfall?: components["schemas"]["Money"];
            currency?: components["schemas"]["Currency"];
            expected_seq?: components["schemas"]["Version"];
            field?: components["schemas"]["Text"];
            current_version?: components["schemas"]["Version"];
            available?: components["schemas"]["Decimal"];
            blockers?: components["schemas"]["Text"][];
        } & {
            [key: string]: unknown;
        };
        /**
         * @example tenant.created
         * @enum {string}
         */
        EventName: "tenant.created" | "membership.changed" | "outlet.archived" | "register.paired" | "catalog.published" | "price.published" | "po.submitted" | "goods.received" | "lot.held" | "count.posted" | "transfer.received" | "shift.opened" | "order.created" | "discount.applied" | "tax.published" | "cash.accepted" | "payment.updated" | "tender.allocated" | "return.accepted" | "cash.moved" | "shift.closed" | "payout.matched" | "sync.applied" | "points.redeemed" | "export.ready" | "audit.recorded" | "entitlement.changed" | "support.granted" | "preorder.handed_over" | "recipe.published" | "ticket.started" | "bill.split" | "fulfillment.delivered" | "production.completed" | "booking.held" | "job.handed_over" | "deposit.applied" | "commission.approved";
        EventPayload: {
            /**
             * @example true
             * @constant
             */
            reload: "true";
        };
        /** @description Envelope outbox. Hanya proyeksi berizin yang dikirim ke ruang Socket.IO. */
        Event: {
            event_id: components["schemas"]["Id"];
            tenant_id: components["schemas"]["Id"];
            outlet_id?: components["schemas"]["Id"];
            aggregate_id: components["schemas"]["Id"];
            aggregate_version: components["schemas"]["Version"];
            type: components["schemas"]["EventName"];
            schema_version: components["schemas"]["Version"];
            occurred_at: components["schemas"]["Time"];
            correlation_id: components["schemas"]["Text"];
            payload: components["schemas"]["EventPayload"];
        };
        /** @description Proyeksi API dari hasil operasi. Status committed memastikan penulisan perintah, status pembayaran dibaca terpisah. */
        OperationResult: {
            operation_id: components["schemas"]["Id"];
            /**
             * @example committed
             * @enum {string}
             */
            state: "committed" | "running" | "conflict";
            /** @description Rujukan hasil untuk pemulihan. Ulangi pemeriksaan akses saat mengikuti tautan. */
            resource_url?: components["schemas"]["Link"];
            receipt_id?: components["schemas"]["ReceiptNo"];
            code?: components["schemas"]["Text"];
        } & {
            [key: string]: unknown;
        };
        /**
         * @description Usulan hak sementara baca terbatas. Tidak ada kewenangan memindahkan dana.
         * @example diagnostics
         * @enum {string}
         */
        SupportScope: "diagnostics" | "masked_logs" | "configuration_read";
        CreateTenantInput: {
            name: components["schemas"]["Text"];
            profiles: components["schemas"]["Profile"][];
            timezone: components["schemas"]["Zone"];
            /** @example id-ID */
            locale: string;
        };
        CreateTenantResult: {
            tenant_id: components["schemas"]["Id"];
            membership_id: components["schemas"]["Id"];
            outlet_id: components["schemas"]["Id"];
            onboarding_step: components["schemas"]["Text"];
        } & {
            [key: string]: unknown;
        };
        ChangeRolesInput: {
            roles: components["schemas"]["Text"][];
            outlets: components["schemas"]["Id"][];
            expected_version: components["schemas"]["Version"];
        };
        ChangeRolesResult: {
            membership_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            authz_version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        ArchiveOutletInput: {
            expected_version: components["schemas"]["Version"];
            reason: components["schemas"]["Text"];
        };
        ArchiveOutletResult: {
            outlet_id: components["schemas"]["Id"];
            archived_at: components["schemas"]["Time"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        PairRegisterInput: {
            token: components["schemas"]["Text"];
            drawer_id: components["schemas"]["Id"];
            device_key_id: components["schemas"]["Id"];
        };
        PairRegisterResult: {
            register_id: components["schemas"]["Id"];
            device_id: components["schemas"]["Id"];
            epoch: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        PublishCatalogInput: {
            preview_version: components["schemas"]["Version"];
            file_id: components["schemas"]["Id"];
            /**
             * @example merge
             * @enum {string}
             */
            mode: "merge" | "create";
        };
        PublishCatalogResult: {
            catalog_version: components["schemas"]["Version"];
            imported: components["schemas"]["Count"];
        } & {
            [key: string]: unknown;
        };
        PublishPriceInput: {
            /** @description UUID varian. */
            variant: components["schemas"]["Id"];
            unit: components["schemas"]["Id"];
            /** @example retail */
            tier: components["schemas"]["Text"];
            window: components["schemas"]["PriceWindow"];
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["Money"];
        };
        PublishPriceResult: {
            price_version: components["schemas"]["Version"];
            valid_from: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        SubmitPOInput: {
            supplier_id: components["schemas"]["Id"];
            lines: components["schemas"]["BuyLine"][];
            expected_version: components["schemas"]["Version"];
            currency: components["schemas"]["Currency"];
        };
        SubmitPOResult: {
            purchase_order_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example submitted
             * @constant
             */
            state: "submitted";
        } & {
            [key: string]: unknown;
        };
        /** @description Setidaknya satu baris barang layak atau rusak. Verifikasi biaya ke dokumen pembelian. */
        ReceivePOInput: {
            delivery_ref: components["schemas"]["Text"];
            good: components["schemas"]["ReceiptLine"][];
            damaged: components["schemas"]["ReceiptLine"][];
            costs: components["schemas"]["Cost"];
            currency: components["schemas"]["Currency"];
            approval_id?: components["schemas"]["Id"];
        } | {
            good?: unknown;
        } | {
            damaged?: unknown;
        };
        ReceivePOResult: {
            goods_receipt_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            received: components["schemas"]["Decimal"];
            damaged: components["schemas"]["Decimal"];
            outstanding: components["schemas"]["Decimal"];
        } & {
            [key: string]: unknown;
        };
        HoldLotInput: {
            reason: components["schemas"]["Text"];
            expected_version: components["schemas"]["Version"];
            /**
             * @example outlet
             * @enum {string}
             */
            scope: "outlet" | "tenant";
        };
        HoldLotResult: {
            lot_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            held: components["schemas"]["Flag"];
        } & {
            [key: string]: unknown;
        };
        ApproveCountInput: {
            cutoff_seq: components["schemas"]["Seq"];
            counted: components["schemas"]["CountLine"][];
            approval_id: components["schemas"]["Id"];
        };
        ApproveCountResult: {
            count_id: components["schemas"]["Id"];
            document_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            posted_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        ReceiveTransferInput: {
            lines: components["schemas"]["TransferLine"][];
            receipt_ref: components["schemas"]["Text"];
            expected_version: components["schemas"]["Version"];
        };
        ReceiveTransferResult: {
            transfer_id: components["schemas"]["Id"];
            transfer_receipt_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example received
             * @enum {string}
             */
            state: "received" | "partial" | "disputed";
        } & {
            [key: string]: unknown;
        };
        OpenShiftInput: {
            register_id: components["schemas"]["Id"];
            /** @example 200000 */
            opening_cash: components["schemas"]["Money"];
            currency: components["schemas"]["Currency"];
            business_date: components["schemas"]["Day"];
        };
        OpenShiftResult: {
            shift_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example open
             * @constant
             */
            state: "open";
        } & {
            [key: string]: unknown;
        };
        CreateOrderInput: {
            /** @description UUID keranjang yang dibuat terminal. Pisahkan dari pelanggan dan kunci operasi. */
            client_id: components["schemas"]["Id"];
            shift_id: components["schemas"]["Id"];
            lines: components["schemas"]["Line"][];
            price_version: components["schemas"]["Version"];
        };
        /** @description Satu jalur diskon per permintaan. Promo dan potongan manual saling eksklusif. */
        ApplyDiscountInput: {
            expected_version: components["schemas"]["Version"];
            currency: components["schemas"]["Currency"];
            promo_id: components["schemas"]["Id"];
        } | {
            expected_version: components["schemas"]["Version"];
            currency: components["schemas"]["Currency"];
            /** @description Wajib untuk potongan manual bersama amount. */
            approval_id: components["schemas"]["Id"];
            /** @example 1000 */
            amount: components["schemas"]["PositiveMoney"];
        };
        PublishTaxInput: {
            /**
             * @example inclusive
             * @enum {string}
             */
            basis: "inclusive" | "exclusive";
            rates: components["schemas"]["Rate"][];
            /**
             * @example half_up
             * @constant
             */
            rounding: "half_up";
            valid_from: components["schemas"]["Time"];
        };
        PublishTaxResult: {
            tax_version: components["schemas"]["Version"];
            valid_from: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        RequestReturnInput: {
            sale_line_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            /**
             * @example restock
             * @enum {string}
             */
            disposition: "restock" | "quarantine" | "discard";
            reason: components["schemas"]["Text"];
            approval_id: components["schemas"]["Id"];
        };
        RequestReturnResult: {
            return_id: components["schemas"]["Id"];
            /**
             * @example requested
             * @constant
             */
            state: "requested";
            refund_state?: components["schemas"]["RefundState"];
        } & {
            [key: string]: unknown;
        };
        MoveCashInput: {
            /**
             * @example in
             * @enum {string}
             */
            direction: "in" | "out";
            category: components["schemas"]["Text"];
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["PositiveMoney"];
            proof_id: components["schemas"]["Id"];
            approval_id: components["schemas"]["Id"];
            reason?: components["schemas"]["Text"];
        };
        MoveCashResult: {
            cash_move_id: components["schemas"]["Id"];
            shift_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        CloseShiftInput: {
            counts: components["schemas"]["CashCount"][];
            currency: components["schemas"]["Currency"];
            /** @description Wajib bila ada selisih. Alasan kosong tidak diterima. */
            reason?: components["schemas"]["Text"];
            last_seq: components["schemas"]["Seq"];
            expected_version: components["schemas"]["Version"];
        };
        CloseShiftResult: {
            shift_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example closed
             * @enum {string}
             */
            state: "closed" | "review";
            discrepancy: components["schemas"]["Delta"];
            currency: components["schemas"]["Currency"];
        } & {
            [key: string]: unknown;
        };
        MatchPayoutInput: {
            batch_ref: components["schemas"]["Text"];
            payment_refs: components["schemas"]["Text"][];
            bank_line_id: components["schemas"]["Id"];
        };
        MatchPayoutResult: {
            batch_id: components["schemas"]["Id"];
            /**
             * @example matched
             * @enum {string}
             */
            state: "matched" | "review";
            difference: components["schemas"]["Delta"];
            currency: components["schemas"]["Currency"];
        } & {
            [key: string]: unknown;
        };
        SyncBatchInput: {
            device_id: components["schemas"]["Id"];
            grant_id: components["schemas"]["Id"];
            epoch: components["schemas"]["Version"];
            operations: components["schemas"]["OfflineSale"][];
        };
        RedeemPointsInput: {
            order_id: components["schemas"]["Id"];
            points: components["schemas"]["Version"];
            expected_version: components["schemas"]["Version"];
        };
        RedeemPointsResult: {
            redemption_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            remaining: components["schemas"]["Seq"];
        } & {
            [key: string]: unknown;
        };
        BuildExportInput: {
            report_key: components["schemas"]["Text"];
            filters: components["schemas"]["Filter"];
            business_date: components["schemas"]["Day"];
            as_of: components["schemas"]["Time"];
        };
        BuildExportResult: {
            job_id: components["schemas"]["Id"];
            /**
             * @example queued
             * @constant
             */
            status: "queued";
            status_url: components["schemas"]["Link"];
        } & {
            [key: string]: unknown;
        };
        /** @description Proyeksi minimum audit tanpa rahasia pengguna. */
        ReadAuditResult: {
            items: components["schemas"]["AuditItem"][];
            next_cursor: components["schemas"]["Cursor"];
        } & {
            [key: string]: unknown;
        };
        ChangePlanInput: {
            /** @example professional */
            target_plan: components["schemas"]["Text"];
            effective_date: components["schemas"]["Day"];
            invoice_ref: components["schemas"]["Text"];
        };
        ChangePlanResult: {
            subscription_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            effective_date: components["schemas"]["Day"];
        } & {
            [key: string]: unknown;
        };
        GrantSupportInput: {
            ticket_id: components["schemas"]["Id"];
            scope: components["schemas"]["SupportScope"][];
            expires_at: components["schemas"]["Time"];
            approver: components["schemas"]["Id"];
        };
        GrantSupportResult: {
            grant_id: components["schemas"]["Id"];
            expires_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        FulfillPreorderInput: {
            serial_ids: components["schemas"]["Id"][];
            deposit_id?: components["schemas"]["Id"];
            proof_id: components["schemas"]["Id"];
        };
        FulfillPreorderResult: {
            preorder_id: components["schemas"]["Id"];
            delivered_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        PublishRecipeInput: {
            yield_qty: components["schemas"]["Qty"];
            components: components["schemas"]["Ingredient"][];
            modifiers: components["schemas"]["Modifier"][];
        };
        PublishRecipeResult: {
            recipe_id: components["schemas"]["Id"];
            recipe_version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        StartTicketInput: {
            station_id: components["schemas"]["Id"];
            revision: components["schemas"]["Version"];
            ticket_line_ids: components["schemas"]["Id"][];
        };
        StartTicketResult: {
            ticket_id: components["schemas"]["Id"];
            revision: components["schemas"]["Version"];
            /**
             * @example preparing
             * @constant
             */
            state: "preparing";
        } & {
            [key: string]: unknown;
        };
        SplitBillInput: {
            parts: components["schemas"]["SplitPart"][];
            /**
             * @example item
             * @enum {string}
             */
            allocation_mode: "item" | "amount";
            expected_version: components["schemas"]["Version"];
            currency: components["schemas"]["Currency"];
        };
        SplitBillResult: {
            bill_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            parts: components["schemas"]["SplitPart"][];
            currency: components["schemas"]["Currency"];
        } & {
            [key: string]: unknown;
        };
        HandoverInput: {
            /**
             * @example pickup
             * @enum {string}
             */
            channel: "pickup" | "delivery" | "dine_in";
            courier_ref?: components["schemas"]["Text"];
            proof_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
        };
        HandoverResult: {
            fulfillment_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example delivered
             * @constant
             */
            state: "delivered";
        } & {
            [key: string]: unknown;
        };
        CompleteBatchInput: {
            input_lots: components["schemas"]["LotUse"][];
            output_qty: components["schemas"]["Decimal"];
            waste_qty: components["schemas"]["Decimal"];
        };
        CompleteBatchResult: {
            batch_id: components["schemas"]["Id"];
            output_lot_id?: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        ReserveSlotInput: {
            service_id: components["schemas"]["Id"];
            starts_at: components["schemas"]["BookingTime"];
            resources: components["schemas"]["Id"][];
            hold_until: components["schemas"]["Time"];
        };
        ReserveSlotResult: {
            booking_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example held
             * @constant
             */
            state: "held";
            hold_until: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        HandoverJobInput: {
            proof_id: components["schemas"]["Id"];
            claim_code: components["schemas"]["Text"];
            expected_version: components["schemas"]["Version"];
        };
        HandoverJobResult: {
            job_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example delivered
             * @constant
             */
            state: "delivered";
        } & {
            [key: string]: unknown;
        };
        ApplyDepositInput: {
            payment_id: components["schemas"]["Id"];
            amount: components["schemas"]["PositiveMoney"];
            currency: components["schemas"]["Currency"];
            job_version: components["schemas"]["Version"];
        };
        ApplyDepositResult: {
            allocation_id: components["schemas"]["Id"];
            job_version: components["schemas"]["Version"];
            balance_due: components["schemas"]["Money"];
            currency: components["schemas"]["Currency"];
        } & {
            [key: string]: unknown;
        };
        ApproveCommissionInput: {
            period: components["schemas"]["Period"];
            rule_version: components["schemas"]["Version"];
            /** @description Bobot per baris wajib berjumlah 1. */
            service_lines: components["schemas"]["Contribution"][];
        };
        ApproveCommissionResult: {
            run_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example approved
             * @constant
             */
            state: "approved";
        } & {
            [key: string]: unknown;
        };
        /**
         * Format: email
         * @example kasir@example.invalid
         */
        Email: string;
        Outlet: {
            outlet_id: components["schemas"]["Id"];
            name: components["schemas"]["Text"];
            timezone: components["schemas"]["Zone"];
        } & {
            [key: string]: unknown;
        };
        ReceiveMidtransResult: {
            accepted: components["schemas"]["Flag"];
        } & {
            [key: string]: unknown;
        };
        GetSessionResult: {
            /** @description Identitas dari Better Auth. Tenant diturunkan dari keanggotaan yang sah. */
            subject_id: components["schemas"]["Text"];
            membership_id?: components["schemas"]["Id"];
            outlet_id?: components["schemas"]["Id"];
            authz_version?: components["schemas"]["Version"];
            permissions: components["schemas"]["Text"][];
        } & {
            [key: string]: unknown;
        };
        SelectScopeInput: {
            membership_id: components["schemas"]["Id"];
            outlet_id: components["schemas"]["Id"];
        };
        SelectScopeResult: {
            membership_id: components["schemas"]["Id"];
            outlet_id: components["schemas"]["Id"];
            authz_version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        InviteStaffInput: {
            email: components["schemas"]["Email"];
            /** @enum {string} */
            role: "cashier" | "manager";
            outlet_id: components["schemas"]["Id"];
        };
        InviteStaffResult: {
            invitation_id: components["schemas"]["Id"];
            expires_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        RevokeSessionInput: {
            reason: components["schemas"]["Text"];
        };
        RevokeSessionResult: {
            revoked_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        CreateOutletInput: {
            name: components["schemas"]["Text"];
            timezone: components["schemas"]["Zone"];
        };
        CreateOutletResult: {
            outlet_id: components["schemas"]["Id"];
            location_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        ListOutletsResult: {
            items: components["schemas"]["Outlet"][];
            next_cursor: components["schemas"]["Cursor"];
        } & {
            [key: string]: unknown;
        };
        CreateRegisterInput: {
            outlet_id: components["schemas"]["Id"];
            name: components["schemas"]["Text"];
            drawer_name: components["schemas"]["Text"];
        };
        CreateRegisterResult: {
            register_id: components["schemas"]["Id"];
            drawer_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        IssuePairTokenInput: {
            drawer_id: components["schemas"]["Id"];
        };
        IssuePairTokenResult: {
            /** @description Token acak rahasia sekali pakai. Redaksi wajib di log. */
            token: components["schemas"]["Text"];
            expires_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        BlockDeviceInput: {
            reason: components["schemas"]["Text"];
            expected_version: components["schemas"]["Version"];
        };
        BlockDeviceResult: {
            device_id: components["schemas"]["Id"];
            blocked_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        PreviewImportInput: {
            file_id: components["schemas"]["Id"];
        };
        PreviewImportResult: {
            import_id: components["schemas"]["Id"];
            preview_version: components["schemas"]["Version"];
            issues: components["schemas"]["ImportIssue"][];
        } & {
            [key: string]: unknown;
        };
        ListProductsResult: {
            items: components["schemas"]["CatalogItem"][];
            next_cursor: components["schemas"]["Cursor"];
        } & {
            [key: string]: unknown;
        };
        CreateSupplierInput: {
            name: components["schemas"]["Text"];
        };
        CreateSupplierResult: {
            supplier_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        CreatePOInput: {
            supplier_id: components["schemas"]["Id"];
            location_id: components["schemas"]["Id"];
        };
        CreatePOResult: {
            purchase_order_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        ApprovePOInput: {
            expected_version: components["schemas"]["Version"];
            approval_id: components["schemas"]["Id"];
        };
        ApprovePOResult: {
            purchase_order_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example approved
             * @constant
             */
            state: "approved";
        } & {
            [key: string]: unknown;
        };
        ClaimDamageInput: {
            lines: components["schemas"]["DamageLine"][];
            reason: components["schemas"]["Text"];
            evidence_ids: components["schemas"]["Id"][];
        };
        ClaimDamageResult: {
            claim_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        ListMovementsResult: {
            items: components["schemas"]["Movement"][];
            next_cursor: components["schemas"]["Cursor"];
        } & {
            [key: string]: unknown;
        };
        BeginCountInput: {
            location_id: components["schemas"]["Id"];
            variant_ids: components["schemas"]["Id"][];
        };
        BeginCountResult: {
            count_id: components["schemas"]["Id"];
            cutoff_seq: components["schemas"]["Seq"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        CreateTransferInput: {
            origin_id: components["schemas"]["Id"];
            destination_id: components["schemas"]["Id"];
            lines: components["schemas"]["Line"][];
        };
        CreateTransferResult: {
            transfer_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            line_ids: components["schemas"]["Id"][];
        } & {
            [key: string]: unknown;
        };
        DispatchTransferInput: {
            approval_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
        };
        DispatchTransferResult: {
            transfer_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example in_transit
             * @constant
             */
            state: "in_transit";
        } & {
            [key: string]: unknown;
        };
        GetShiftResult: {
            shift_id: components["schemas"]["Id"];
            state: components["schemas"]["ShiftState"];
            version: components["schemas"]["Version"];
            business_date: components["schemas"]["Day"];
        } & {
            [key: string]: unknown;
        };
        /** @description Perubahan isi membatalkan setiap persetujuan lama. */
        UpdateCartInput: {
            lines: components["schemas"]["Line"][];
            expected_version: components["schemas"]["Version"];
            price_version: components["schemas"]["Version"];
        };
        HoldOrderInput: {
            expected_version: components["schemas"]["Version"];
        };
        HoldOrderResult: {
            order_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example held
             * @constant
             */
            state: "held";
        } & {
            [key: string]: unknown;
        };
        ResumeOrderInput: {
            expected_version: components["schemas"]["Version"];
        };
        RequestDiscountInput: {
            amount: components["schemas"]["PositiveMoney"];
            currency: components["schemas"]["Currency"];
            reason: components["schemas"]["Text"];
            expected_version: components["schemas"]["Version"];
        };
        RequestDiscountResult: {
            approval_id: components["schemas"]["Id"];
            revision: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        DecideApprovalInput: {
            /**
             * @example approved
             * @enum {string}
             */
            decision: "approved" | "rejected";
            revision: components["schemas"]["Version"];
            reason: components["schemas"]["Text"];
        };
        DecideApprovalResult: {
            approval_id: components["schemas"]["Id"];
            /**
             * @example approved
             * @enum {string}
             */
            decision: "approved" | "rejected";
        } & {
            [key: string]: unknown;
        };
        ReprintReceiptInput: {
            reason: components["schemas"]["Text"];
        };
        ReprintReceiptResult: {
            receipt_id: components["schemas"]["ReceiptNo"];
            copy_no: components["schemas"]["Version"];
            /**
             * @example false
             * @constant
             */
            open_drawer: false;
            /** @constant */
            is_copy: true;
        } & {
            [key: string]: unknown;
        };
        CancelAttemptInput: {
            reason: components["schemas"]["Text"];
        };
        CancelAttemptResult: {
            attempt_id: components["schemas"]["Id"];
            status_url: components["schemas"]["Link"];
            /** @constant */
            request_state: "cancel_requested";
        } & {
            [key: string]: unknown;
        };
        InspectReturnInput: {
            condition: components["schemas"]["Text"];
            proof_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
        };
        InspectReturnResult: {
            return_id: components["schemas"]["Id"];
            /**
             * @example inspected
             * @constant
             */
            state: "inspected";
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        ApproveReturnInput: {
            approval_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
        };
        ApproveReturnResult: {
            return_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example approved
             * @constant
             */
            state: "approved";
        } & {
            [key: string]: unknown;
        };
        DisposeReturnInput: {
            expected_version: components["schemas"]["Version"];
        };
        DisposeReturnResult: {
            return_id: components["schemas"]["Id"];
            /**
             * @example disposed
             * @constant
             */
            state: "disposed";
        } & {
            [key: string]: unknown;
        };
        CreateRefundInput: {
            payment_id: components["schemas"]["Id"];
            amount: components["schemas"]["PositiveMoney"];
            currency: components["schemas"]["Currency"];
            approval_id: components["schemas"]["Id"];
            expected_version: components["schemas"]["Version"];
        };
        CreateRefundResult: {
            refund_id: components["schemas"]["Id"];
            status_url: components["schemas"]["Link"];
            /** @constant */
            request_state: "requested";
        } & {
            [key: string]: unknown;
        };
        GetRefundResult: {
            refund_id: components["schemas"]["Id"];
            state: components["schemas"]["RefundState"];
            amount: components["schemas"]["PositiveMoney"];
            currency: components["schemas"]["Currency"];
        } & {
            [key: string]: unknown;
        };
        BeginClosingInput: {
            expected_version: components["schemas"]["Version"];
        };
        BeginClosingResult: {
            shift_id: components["schemas"]["Id"];
            version: components["schemas"]["Version"];
            /**
             * @example counting
             * @constant
             */
            state: "counting";
        } & {
            [key: string]: unknown;
        };
        CloseDayInput: {
            outlet_id: components["schemas"]["Id"];
            business_date: components["schemas"]["Day"];
            approval_id: components["schemas"]["Id"];
        };
        CloseDayResult: {
            day_close_id: components["schemas"]["Id"];
            closed_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        IssueGrantInput: {
            device_id: components["schemas"]["Id"];
            shift_id: components["schemas"]["Id"];
            epoch: components["schemas"]["Version"];
            /** @description Usulan operator. Server memutuskan alokasi final. */
            lines: components["schemas"]["GrantLine"][];
        };
        IssueGrantResult: {
            grant_id: components["schemas"]["Id"];
            lines: components["schemas"]["GrantLine"][];
            expires_at: components["schemas"]["Time"];
            /** @example 100 */
            receipt_limit: components["schemas"]["Count"];
            amount_limit: components["schemas"]["PositiveMoney"];
            currency: components["schemas"]["Currency"];
            rule_version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        GetCursorResult: {
            device_id: components["schemas"]["Id"];
            epoch: components["schemas"]["Version"];
            ack_through: components["schemas"]["Seq"];
        } & {
            [key: string]: unknown;
        };
        ReleaseGrantInput: {
            last_seq: components["schemas"]["Seq"];
            epoch: components["schemas"]["Version"];
        };
        ReleaseGrantResult: {
            grant_id: components["schemas"]["Id"];
            released_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        ResolveConflictInput: {
            document_id: components["schemas"]["Id"];
            approval_id: components["schemas"]["Id"];
            reason: components["schemas"]["Text"];
            /** @enum {string} */
            source: "sync" | "emergency_receipt";
            emergency_receipt_no?: components["schemas"]["Text"];
        };
        ResolveConflictResult: {
            conflict_id: components["schemas"]["Id"];
            resolved_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        SalesSummaryResult: {
            as_of: components["schemas"]["Time"];
            currency: components["schemas"]["Currency"];
            gross: components["schemas"]["Money"];
            net: components["schemas"]["Money"];
            receipts: components["schemas"]["Count"];
        } & {
            [key: string]: unknown;
        };
        GetPlanResult: {
            subscription_id: components["schemas"]["Id"];
            plan: components["schemas"]["Text"];
            register_limit: components["schemas"]["Count"];
            version: components["schemas"]["Version"];
        } & {
            [key: string]: unknown;
        };
        RevokeGrantInput: {
            reason: components["schemas"]["Text"];
        };
        RevokeGrantResult: {
            grant_id: components["schemas"]["Id"];
            revoked_at: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        /**
         * Format: date-time
         * @example 2026-12-29T13:00:00+07:00
         */
        BookingTime: string;
        PaymentStatus: {
            attempt_id: components["schemas"]["Id"];
            order_id: components["schemas"]["Id"];
            /** @description Sumber kebenaran status upaya QRIS. unknown menahan bagian sampai terverifikasi. */
            status: components["schemas"]["Attempt"];
            checked_at: components["schemas"]["Time"];
            currency: components["schemas"]["Currency"];
            amount: components["schemas"]["PositiveMoney"];
            payment_id?: components["schemas"]["Id"];
            receipt_id?: components["schemas"]["ReceiptNo"];
            qr_payload?: components["schemas"]["Text"];
            expires_at?: components["schemas"]["Time"];
        } & {
            [key: string]: unknown;
        };
        DamageLine: {
            po_line_id: components["schemas"]["Id"];
            qty: components["schemas"]["Qty"];
            lot_id?: components["schemas"]["Id"];
            serial_ids?: components["schemas"]["Id"][];
            receipt_line_id: components["schemas"]["Id"];
        };
    };
    responses: {
        /** @description Periksa sintaks JSON dan header. */
        400: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Sesi tidak sah atau identitas penyedia gagal diverifikasi. */
        401: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Izin aksi atau bukti asal tidak sesuai. */
        403: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Objek tidak ditemukan dalam cakupan aktif. */
        404: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Muat ulang data sebelum mengonfirmasi. */
        409: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Perbaiki isian atau aturan bisnis. */
        422: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Tunggu sebelum mencoba kembali. */
        429: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                /** @description Jeda dalam detik jika disertakan. */
                "Retry-After"?: number;
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Periksa status operasi sebelum mengulang. */
        503: {
            headers: {
                /** @description ID korelasi server. */
                "X-Request-Id": components["schemas"]["Text"];
                /** @description Jeda dalam detik jika disertakan. */
                "Retry-After"?: number;
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
    };
    parameters: {
        /** @description Korelasi permintaan, tanpa identitas pribadi. */
        Correlation: components["schemas"]["Text"];
        /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
        Key: components["schemas"]["Id"];
        /** @description Token terikat sesi. Periksa juga Origin. */
        Csrf: components["schemas"]["Text"];
        /** @description Cursor buram dari halaman sebelumnya, terikat filter dan izin. */
        Cursor: components["schemas"]["Text"];
        /** @description Jumlah maksimum per halaman. */
        Limit: number;
        /** @description Urutan waktu, lalu ID searah. */
        Sort: "created_at" | "-created_at";
        /** @description Saring outlet di dalam izin aktif. */
        Outlet: components["schemas"]["Id"];
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    createTenant: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTenantInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateTenantResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    changeRoles: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeRolesInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRolesResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    archiveOutlet: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ArchiveOutletInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ArchiveOutletResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    pairRegister: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PairRegisterInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PairRegisterResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    publishCatalog: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishCatalogInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublishCatalogResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    publishPrice: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishPriceInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublishPriceResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    submitPO: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubmitPOInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubmitPOResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    receivePO: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReceivePOInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReceivePOResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    holdLot: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HoldLotInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HoldLotResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    approveCount: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApproveCountInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApproveCountResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    receiveTransfer: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReceiveTransferInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReceiveTransferResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    openShift: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpenShiftInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpenShiftResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrderInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    applyDiscount: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplyDiscountInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    publishTax: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishTaxInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublishTaxResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    payOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PaymentInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentResult"];
                };
            };
            /** @description Diterima, periksa status sebelum melanjutkan. */
            202: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    /** @description Sama dengan status_url. */
                    Location: components["schemas"]["Link"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Pending"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    requestReturn: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestReturnInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RequestReturnResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    moveCash: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MoveCashInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MoveCashResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    closeShift: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseShiftInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CloseShiftResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    matchPayout: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MatchPayoutInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchPayoutResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    syncBatch: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SyncBatchInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AckList"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    redeemPoints: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RedeemPointsInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RedeemPointsResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    buildExport: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BuildExportInput"];
            };
        };
        responses: {
            /** @description Diterima, periksa status sebelum melanjutkan. */
            202: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    /** @description Sama dengan status_url. */
                    Location: components["schemas"]["Link"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuildExportResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    readAudit: {
        parameters: {
            query?: {
                /** @description Cursor buram dari halaman sebelumnya, terikat filter dan izin. */
                cursor?: components["parameters"]["Cursor"];
                /** @description Jumlah maksimum per halaman. */
                limit?: components["parameters"]["Limit"];
                /** @description Urutan waktu, lalu ID searah. */
                sort?: components["parameters"]["Sort"];
                /** @description Saring outlet di dalam izin aktif. */
                outlet_id?: components["parameters"]["Outlet"];
                /** @description Saring sumber audit. */
                aggregate_id?: components["schemas"]["Id"];
            };
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReadAuditResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    changePlan: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangePlanInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangePlanResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    grantSupport: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrantSupportInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrantSupportResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    fulfillPreorder: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FulfillPreorderInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FulfillPreorderResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    publishRecipe: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishRecipeInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublishRecipeResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    startTicket: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartTicketInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartTicketResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    splitBill: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SplitBillInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SplitBillResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    handover: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HandoverInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HandoverResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    completeBatch: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompleteBatchInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompleteBatchResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    reserveSlot: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReserveSlotInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReserveSlotResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    handoverJob: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HandoverJobInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HandoverJobResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    applyDeposit: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplyDepositInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplyDepositResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    approveCommission: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApproveCommissionInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApproveCommissionResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getPayment: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID payment_attempt, bukan ID pembayaran final. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentStatus"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    receiveMidtrans: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MidtransNotice"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReceiveMidtransResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getOperation: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description Kunci operasi asal. */
                operation_id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OperationResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getSession: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    /** @description Kirim ulang untuk perintah pada sesi browser ini. Jangan catat nilainya. */
                    "X-CSRF-Token": string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetSessionResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    selectScope: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelectScopeInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SelectScopeResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    inviteStaff: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InviteStaffInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InviteStaffResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            /** @description Perbaiki isian atau aturan bisnis. */
            422: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    revokeSession: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevokeSessionInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevokeSessionResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            /** @description Izin aksi atau bukti asal tidak sesuai. */
            403: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    listOutlets: {
        parameters: {
            query?: {
                /** @description Cursor buram dari halaman sebelumnya, terikat filter dan izin. */
                cursor?: components["parameters"]["Cursor"];
                /** @description Jumlah maksimum per halaman. */
                limit?: components["parameters"]["Limit"];
                /** @description Urutan waktu, lalu ID searah. */
                sort?: components["parameters"]["Sort"];
                /** @description Saring outlet di dalam izin aktif. */
                outlet_id?: components["parameters"]["Outlet"];
            };
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListOutletsResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createOutlet: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOutletInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateOutletResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createRegister: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRegisterInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateRegisterResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    issuePairToken: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssuePairTokenInput"];
            };
        };
        responses: {
            /** @description Tampilkan token sekali. Simpan metadata tanpa rahasia. Pengulangan dengan kunci yang sama tidak menerbitkan token lain dan mendapat 409 TOKEN_ALREADY_ISSUED. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    "Cache-Control": "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IssuePairTokenResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    blockDevice: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BlockDeviceInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockDeviceResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    previewImport: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreviewImportInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PreviewImportResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    listProducts: {
        parameters: {
            query?: {
                /** @description Cursor buram dari halaman sebelumnya, terikat filter dan izin. */
                cursor?: components["parameters"]["Cursor"];
                /** @description Jumlah maksimum per halaman. */
                limit?: components["parameters"]["Limit"];
                /** @description Urutan waktu, lalu ID searah. */
                sort?: components["parameters"]["Sort"];
                /** @description Saring outlet di dalam izin aktif. */
                outlet_id?: components["parameters"]["Outlet"];
                /** @description Cari nama atau SKU. */
                q?: components["schemas"]["Text"];
                /** @description Kode pindai persis. */
                barcode?: components["schemas"]["Text"];
            };
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListProductsResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getPrice: {
        parameters: {
            query: {
                /** @description Satuan jual. */
                unit_id: components["schemas"]["Id"];
            };
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID varian. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogItem"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createSupplier: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSupplierInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateSupplierResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createPO: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePOInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatePOResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    approvePO: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApprovePOInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApprovePOResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            /** @description Izin aksi atau bukti asal tidak sesuai. */
            403: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    claimDamage: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClaimDamageInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClaimDamageResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            /** @description Perbaiki isian atau aturan bisnis. */
            422: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    listMovements: {
        parameters: {
            query?: {
                /** @description Cursor buram dari halaman sebelumnya, terikat filter dan izin. */
                cursor?: components["parameters"]["Cursor"];
                /** @description Jumlah maksimum per halaman. */
                limit?: components["parameters"]["Limit"];
                /** @description Urutan waktu, lalu ID searah. */
                sort?: components["parameters"]["Sort"];
                /** @description Saring outlet di dalam izin aktif. */
                outlet_id?: components["parameters"]["Outlet"];
                /** @description Saring varian. */
                variant_id?: components["schemas"]["Id"];
            };
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListMovementsResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    beginCount: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BeginCountInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BeginCountResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createTransfer: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTransferInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateTransferResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    dispatchTransfer: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DispatchTransferInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DispatchTransferResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getShift: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetShiftResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getOrder: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    updateCart: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateCartInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    holdOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HoldOrderInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HoldOrderResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    resumeOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResumeOrderInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    requestDiscount: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestDiscountInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RequestDiscountResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            /** @description Perbaiki isian atau aturan bisnis. */
            422: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    decideApproval: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideApprovalInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DecideApprovalResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            /** @description Izin aksi atau bukti asal tidak sesuai. */
            403: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getReceipt: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Receipt"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    reprintReceipt: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReprintReceiptInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReprintReceiptResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    cancelAttempt: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelAttemptInput"];
            };
        };
        responses: {
            /** @description Permintaan dicatat. Pantau status_url sampai hasil akhir terverifikasi. */
            202: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    /** @description Sama dengan status_url. */
                    Location: components["schemas"]["Link"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CancelAttemptResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    inspectReturn: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InspectReturnInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InspectReturnResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    approveReturn: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApproveReturnInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApproveReturnResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            /** @description Perbaiki isian atau aturan bisnis. */
            422: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    disposeReturn: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DisposeReturnInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisposeReturnResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    createRefund: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRefundInput"];
            };
        };
        responses: {
            /** @description Permintaan dicatat. Pantau status_url sampai hasil akhir terverifikasi. */
            202: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    /** @description Sama dengan status_url. */
                    Location: components["schemas"]["Link"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateRefundResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            /** @description Perbaiki isian atau aturan bisnis. */
            422: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getRefund: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetRefundResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    beginClosing: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BeginClosingInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BeginClosingResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    closeDay: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseDayInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CloseDayResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    issueGrant: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssueGrantInput"];
            };
        };
        responses: {
            /** @description Dokumen baru. Pengulangan identik mengembalikan hasil tersimpan. */
            201: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IssueGrantResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getCursor: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetCursorResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    releaseGrant: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReleaseGrantInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReleaseGrantResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    resolveConflict: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveConflictInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResolveConflictResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            /** @description Muat ulang data sebelum mengonfirmasi. */
            409: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getExport: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    "Cache-Control": "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExportRow"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            /** @description Izin aksi atau bukti asal tidak sesuai. */
            403: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    salesSummary: {
        parameters: {
            query: {
                /** @description Saring outlet di dalam izin aktif. */
                outlet_id?: components["parameters"]["Outlet"];
                /** @description Tanggal setempat. */
                business_date: components["schemas"]["Day"];
            };
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SalesSummaryResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    getPlan: {
        parameters: {
            query?: never;
            header?: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetPlanResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            403: components["responses"]["403"];
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
    revokeGrant: {
        parameters: {
            query?: never;
            header: {
                /** @description Korelasi permintaan, tanpa identitas pribadi. */
                "X-Request-Id"?: components["parameters"]["Correlation"];
                /** @description UUID stabil per aksi. Sama dengan operation_id di tingkat teratas jika tersedia. */
                "Idempotency-Key": components["parameters"]["Key"];
                /** @description Token terikat sesi. Periksa juga Origin. */
                "X-CSRF-Token": components["parameters"]["Csrf"];
            };
            path: {
                /** @description UUID objek sumber di cakupan aktif. */
                id: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevokeGrantInput"];
            };
        };
        responses: {
            /** @description Hasil tersedia. */
            200: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevokeGrantResult"];
                };
            };
            400: components["responses"]["400"];
            401: components["responses"]["401"];
            /** @description Izin aksi atau bukti asal tidak sesuai. */
            403: {
                headers: {
                    /** @description ID korelasi server. */
                    "X-Request-Id": components["schemas"]["Text"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["404"];
            409: components["responses"]["409"];
            422: components["responses"]["422"];
            429: components["responses"]["429"];
            503: components["responses"]["503"];
        };
    };
}
