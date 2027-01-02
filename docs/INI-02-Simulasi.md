# INI-02 · Profil sintetis dari literatur

2 Januari 2027. **Ini bukan wawancara.** Ketiga usaha, narasumber, angka, tanggal dan kutipannya fiktif. Pemilik produk menyusunnya dari gabungan publikasi dan memutuskan memakainya sebagai dasar pengembangan INI-02.

Kajian yang tersimpan di repositori adalah [VAL-001](sources/00-reference/Rekavell_POS_VAL-001-009_Complete_Research_Validation_v1.0.pdf), berisi 27 publikasi (S01 sampai S27). Hubungan tiap angka di bawah dengan publikasi tertentu belum dicatat, jadi jangan mengutipnya sebagai temuan penelitian.

## Boleh dan tidak boleh

| Dipakai untuk | Tidak dipakai untuk |
|---|---|
| Profil, alur dan batas saat pengembangan | Menyatakan merchant sudah diwawancarai atau setuju |
| Skenario dan data uji | Menyatakan alat sudah kompatibel |
| Pertanyaan saat bertemu merchant | Membuka pilot atau mode offline |

## Keputusan

| Hal | Nilai | Dasar |
|---|---|---|
| Profil ritel, pertama | PR-03 Toko kelontong | Barang campuran, dijual per kotak dan satuan. PR-04 tetap dipakai sebagai contoh data uji |
| Profil F&B | PR-17 Coffee shop | Sesuai usulan awal |
| Profil jasa | PR-32 Salon | Menggantikan usulan PR-31 Barbershop |
| Offline ritel | 120 menit, 100 struk atau Rp3.000.000 per shift, mana yang lebih dulu | Lebih ketat dari plafon Rp5.000.000 yang disetujui 31 Desember 2026 |
| Nota offline ritel | Di atas Rp300.000 perlu izin pemilik usaha. Paling banyak Rp500.000 | Plafon 31 Desember 2026 tetap berlaku |
| Jatah per SKU | Total semua terminal paling banyak 70% stok bebas. Barang sisa satu: jatah 0 | Disetujui 31 Desember 2026, ditambah batas barang sisa |
| Transaksi offline | Tunai saja. QRIS baru ditolak | PRD FR-OFF |
| Offline F&B dan jasa | Tetap ditutup | Di luar pilot ritel |
| PIC penghentian | Pemilik usaha atau kepala toko | Disetujui 31 Desember 2026 |
| PIC rekonsiliasi | Keuangan. Di toko tanpa staf keuangan, orang yang berbeda dari PIC penghentian | SDD V43 meminta dua pihak |
| Metode pembayaran | Aturan V1, tanpa alur koreksi khusus | Pemilik produk, 2 Januari 2027 |
| Utang pelanggan | Di luar V1 | Pemilik produk, 2 Januari 2027 |

Cara memberi izin nota di atas Rp300.000 saat koneksi putus belum ditentukan. Putuskan sebelum FR-OFF. Sampai saat itu, nota tersebut ditolak.

## Profil

| | R-SIM · Ritel | F-SIM · F&B | J-SIM · Jasa |
|---|---|---|---|
| Outlet dan kasir | 2 outlet, masing-masing 2 kasir | 2 outlet: 2 dan 1 kasir | 2 outlet, masing-masing 1 kasir |
| Transaksi per hari | 290 (180 dan 110) | 250 (160 dan 90) | 30 (18 dan 12) |
| Jam ramai | 16.00–20.00 | 07.00–09.00 dan 19.00–21.00 | Sabtu dan Minggu, 10.00–15.00 |
| Selisih terakhir | Kas kurang Rp48.000: QRIS tercatat tunai | Susu kurang 3 liter: tumpah dan dibuat ulang | Kas lebih Rp100.000: uang muka tanpa nota |
| Internet putus | 45 menit, nota tangan | 70 menit, pindah ke hotspot | 3 jam, listrik ikut padam |
| Batas yang disebut | 60 menit, Rp300.000 per nota, Rp3.000.000 per shift | 120 menit, Rp250.000, Rp4.000.000 | 240 menit, Rp750.000, Rp3.000.000 |
| Sikap terhadap uji coba | Bersedia dengan perubahan batas | Bersedia dengan perubahan batas | Menolak |

### Buka dan tutup kas

| Rupiah | R-SIM | F-SIM | J-SIM |
|---|---|---|---|
| Modal awal | 500.000 | 300.000 | 200.000 |
| Penjualan tunai | 4.215.000 | 1.460.000 | 1.000.000 |
| Uang muka tunai | 0 | 0 | 150.000 |
| Pengeluaran dari laci | 85.000 | 60.000 | 0 |
| Kas seharusnya | 4.630.000 | 1.700.000 | 1.350.000 |
| Kas fisik | 4.628.000 | 1.700.000 | 1.350.000 |
| Selisih | −2.000 | 0 | 0 |

### Alat

| Kasir | Terminal | Struk | Pemindai | Laci | Dibanding [standar](Perangkat.md) |
|---|---|---|---|---|---|
| R-SIM 1 dan 2 | PC Windows 10, Chrome | 80 mm USB | USB | Terhubung printer | Sesuai jenis |
| R-SIM 3 | Laptop Windows 7, Chrome 109 | 58 mm USB | USB | Manual | Tidak didukung, ganti OS |
| R-SIM 4 | Laptop Windows 11, Edge | 58 mm USB | USB | Manual | Sesuai jenis |
| F-SIM 1 | Tablet Android 13, Chrome | 80 mm LAN | Tidak ada | Terhubung printer | Sesuai jenis |
| F-SIM 2 | Tablet Android 13, Chrome | 58 mm Bluetooth | Tidak ada | Berbagi dengan F-SIM 1 | Perlu laci sendiri |
| F-SIM 3 | iPad, Safari | 58 mm Bluetooth | Tidak ada | Manual | Bukan terminal kasir utama |
| J-SIM 1 | Laptop Windows 11, Chrome | 58 mm Bluetooth | Tidak ada | Manual | Sesuai jenis |
| J-SIM 2 | Ponsel Android 12, Chrome | Tidak ada | Tidak ada | Kotak tanpa kunci | Bukan terminal kasir utama |

## Dipakai di fitur

| Kejadian | Fitur |
|---|---|
| Satu kotak isi 40 dan dua satuan harus mengurangi 42 satuan | FR-PRC |
| Dua kasir menjual unit terakhir | FR-SAL, UAT-49 |
| Laci tidak dihitung saat ganti shift | FR-SHF, FR-CLS |
| Pesanan berubah dan tiket dapur keluar dua kali | FR-KIT |
| Bahan tumpah tanpa pesanan | Belum jelas masuk ke mana. Periksa saat FR-PRD |
| Dua pelanggan meminta jam dan penata yang sama | FR-BKG |
| Uang muka Rp150.000 dari Rp450.000 | FR-DEP |
| Staf berganti di tengah pekerjaan | FR-JOB |

## Tetap wajib sebelum pilot

- Merchant ritel nyata dengan dua outlet, yang menyetujui batas dan menunjuk PIC.
- UAT-16 dan UAT-44 pada alat fisik di INT-04, UAT-49 pada dua terminal di INT-08.
- Status INI-02 di `G01.json` tetap `Tertahan`, sehingga `scripts/gate.py` tetap menahan pilot.
