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
