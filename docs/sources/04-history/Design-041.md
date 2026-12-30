# Rekavell Studio 1.9 · Integrasi POS 0.4.1

Sumber dari 17_Desain Sistem Rekavell Template.zip. Nomor versi dan tanggal 27 Desember 2026 mengikuti CARA-PAKAI.md. Lihat blok bmasuk pertama pada Library.dc.html untuk referensi bentuk.

## Aset dan pemakaian

- apps/web/public/rekavell memuat rv.css dan icons.css utuh serta mark.png dari 395a7c2823d8b7ad2780c8e4d2b382f5.png. Verifikasi dari root dengan sha256sum -c docs/Design.sha256. Jika memperbarui ekspor, cocokkan kembali visual dan versi sebelum mengganti checksum.
- apps/web/app/layout.tsx memasang kedua stylesheet lokal pada seluruh halaman. Body memakai kelas rv tanpa varian industri. data-theme system mengikuti perangkat. Untuk memaksa satu mode saat QA, pilih light atau dark.
- controls.tsx membungkus tombol dan ikon. page.tsx mengimplementasikan kartu masuk, label, field, kelompok sandi, pesan gagal dan kontrol sesi. Gunakan token semantik di styles.css. Target sentuh minimum 44 px. Kartu mengikuti lebar acuan 380 px dan menyusut pada layar sempit.
- Interaksi memakai React, React Hook Form, Zod, TanStack Query dan Better Auth. Portal contoh dan runtime ekspor tidak dijalankan. Tidak ada tombol Google karena provider belum tersedia.
- CSS untuk komponen lain tersedia. Implementasi React dan verifikasi alur saat ini terbatas pada akses akun. Belum ada pilihan outlet, draf kasir, atau perubahan izin antarusaha.

## Uji

tests/browser.ts memeriksa login salah dan benar, reload serta logout pada 360 px. Empat lebar menguji fokus, validasi, visibilitas sandi, simulasi kegagalan sesi 503 dan pemulihan. Atur SHOTS ke direktori absolut yang sudah ada saat menjalankan tes untuk menyimpan delapan tampilan awal tanpa data akun.
