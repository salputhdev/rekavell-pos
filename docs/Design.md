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
| Sesi tak dapat diperiksa | Layar Akses terkunci. Isian disembunyikan tanpa dihapus, lalu tampil lagi saat sesi terverifikasi. Sesi berakhir atau peran dicabut tetap menghapus isian |
| Ikon | icons.css, ic-eye, ic-eye-off, ic-arrow-right, ic-log-out, ic-refresh-cw |

TanStack Query memisahkan cache dengan subjek, keanggotaan, outlet, versi dan daftar izin terurut. Cache cakupan lama dihapus. Catatan Zustand hanya berada di memori selama akses bersangkutan masih aktif. React Hook Form dan Zod menangani formulir masuk. Tailwind mendukung layout. Belum ada draf penjualan atau data offline pelanggan.

Empat lebar diuji pada tinggi 740 px, terang dan gelap. Pada setiap lebar, tes memeriksa fokus awal, validasi sandi, pemulihan 503, sentuhan pada tindakan utama, pilihan A lalu B lewat keyboard dan penghapusan catatan. Pencabutan akses dan sesi juga diuji pada 1440 px. Bukti ada di evidence/042/shots dan clean.log. Sentuhan diemulasi Chromium. Printer, laci, HID dan perangkat merchant belum diuji.

tests/design.test.ts menolak token, kelas dan ikon yang tidak ada di Studio serta warna di luar token semantik. tests/axe.ts memeriksa WCAG 2.1 A dan AA serta sasaran sentuh 44 px pada layar masuk, akses, pendaftaran dan tim. Pemeriksaan otomatis tidak menggantikan uji pembaca layar.
