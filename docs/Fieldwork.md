# INI-02 • Catatan persiapan wawancara

**2 Januari 2027.** Pemilik produk memakai [profil sintetis dari literatur](INI-02-Simulasi.md) sebagai dasar pengembangan. Profil itu bukan wawancara. Persetujuan merchant dan uji alat fisik tetap wajib sebelum pilot. Catatan di bawah adalah riwayat sebelum keputusan ini.

**29 Desember 2026.** Pengguna mengonfirmasi bahwa PR-04 Alat tulis masih contoh. Tidak ada persetujuan aktivasi. Ketiga profil tetap ditutup. Batas untuk pengujian internal adalah nol transaksi riil dan tanpa pemberian jatah offline untuk merchant. Jatah 4 dan 3 hanya dipakai dalam PoC terpisah.

## Kajian pendukung · 30 Desember 2026

[VAL-001 sampai VAL-009, versi 1.0](sources/00-reference/Rekavell_POS_VAL-001-009_Complete_Research_Validation_v1.0.pdf) merangkum penelitian terdahulu. Gunakan halaman 10–11 untuk persiapan wawancara, halaman 14–17 untuk metode dan kebutuhan, serta halaman 18–22 untuk perangkat, pilot dan penerimaan. Nomor halaman mengikuti urutan PDF gabungan.

Pemeriksaan rujukan pada halaman 8–9 menemukan 18 kelompok kebutuhan yang menyebut 37 kode fitur dan 53 nomor UAT berbeda. Seluruh kode tersebut ditemukan di PRD V1. Kecocokan nomor belum menjamin bahwa setiap skenario menguji kebutuhan terkait.

**Rujukan yang belum disebut dalam tabel.** FR-DSC (diskon, voucher dan paket) serta UAT-11 (persetujuan diskon), UAT-12 (tahan keranjang), UAT-17 (pembulatan), UAT-43 (pemulihan) dan UAT-58 (pencadangan) tetap mengikuti PRD V1. Operasi requestDiscount, decideApproval dan applyDiscount sudah ada di RC2.

**MV-017, halaman 9.** Hubungan UAT-31 dengan loyalitas di matriks RC2 bersifat tidak langsung. Skenario itu menguji retur melebihi sisa. Untuk penukaran poin bersamaan, gunakan AC-CRM dari PRD V1. Dengan saldo awal 100 dan dua permintaan masing-masing 80, hanya satu boleh berhasil dan saldo akhir harus 20. Untuk akurasi laporan dan akses margin, gunakan AC-REP. Belum ada hasil uji merchant yang dicatat di sini.

**Status INI-02 tetap tertahan.** Profil PR-04 dan batas offline pada halaman 11 tetap berupa contoh. Catat hasil wawancara, perangkat dua outlet, batas yang disetujui dan penanggung jawab penghentian pilot pada lembar yang tersedia. Kajian ini tidak mengubah kontrak RC2 atau persetujuan pilot.

**Usulan nilai** dan lembar wawancara tersedia di [INI-02-Usulan.md](INI-02-Usulan.md). Batas offline dan peran PIC pilot ritel disetujui pemilik produk pada 31 Desember 2026, belum oleh merchant. Sel berawalan `Usulan:` di Fieldwork.csv bukan hasil wawancara atau persetujuan. Sel berawalan `Standar:` di Device.csv mengikuti [Perangkat.md](Perangkat.md) dan belum diuji pada alat fisik.

## Agenda verifikasi

| Profil | Kasus yang perlu diperagakan | Bukti yang dicatat |
|---|---|---|
| Ritel, PR-04 sebagai contoh | Kasir mengulang selisih terakhir. Pindai PB12 dan dua PB1. Bandingkan dua register saat stok tersisa satu. | Urutan tindakan, sumber harga, selisih, otoritas koreksi dan dampak jaringan putus |
| F&B, belum dipilih | Ulangi perubahan pesanan setelah tiket ke dapur, lalu kondisi printer mati. | Stasiun, penanggung jawab, salinan tiket dan pencegahan produksi ganda |
| Jasa, belum dipilih | Ulangi pemindahan jadwal, penggunaan DP dan serah terima pada pergantian staf. | Identitas bukti, penanganan benturan dan siapa yang menyetujui pengecualian |

Lengkapi Fieldwork.csv untuk setiap wawancara nyata. Catat kode merchant dan peran narasumber yang menyetujui pencatatan (identitas asli disimpan di luar repositori publik ini), tanggal, dua outlet, terminal, laci, jaringan, skenario terakhir dan keputusan. Device.csv memisahkan alat simulasi dari alat sasaran. Satu usaha A memakai A1 dan A2 pada outlet A serta T1 pada outlet T. B1 milik usaha B. Alias A3 hanya berlaku pada log PoC lama.

## Pertanyaan keputusan

1. Saat koneksi putus, transaksi apa yang boleh diterima, oleh siapa, berapa menit, berapa rupiah per nota dan total per terminal, serta berapa unit per SKU? Jika tidak disetujui, mode offline tetap tertutup.
2. Siapa yang dapat menghentikan pilot, memeriksa selisih, merekonsiliasi jatah dan mengizinkan operasi kembali? Bagaimana bukti tindakan dan kontak pemulihannya?
3. Perangkat mana yang benar-benar digunakan? Rekam OS, browser, driver, ukuran struk, pemindai dan laci. Uji printer mati tanpa pembukaan laci kedua. Catat 100 waktu pemindaian dan ambil observasi urutan ke-95 sesudah pengurutan.
4. P1 apa yang diminta di luar contoh profil? Catat persetujuan atau penolakan, bukti dan konsekuensi pada peta tiket. Simpan keputusan rilis terpisah di Pilot.csv. Jangan mengisi hasil QA rilis berdasarkan pengujian fondasi.
