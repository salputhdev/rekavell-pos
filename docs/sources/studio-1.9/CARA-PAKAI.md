# Cara pakai Rekavell Studio Design System

Panduan memakai Rekavell (versi 1.9, 27 Des 2026) di proyek apa pun: HTML biasa, Laravel, Laravel Rust, React, Next.js, Vue, Nuxt, Svelte, Angular, Astro, WordPress, Django, Rails.

Rekavell adalah HTML, CSS, dan JavaScript biasa tanpa pustaka tambahan. Isinya 95 komponen dan pola, sekitar 2.000 variasi, 144 blok halaman, dan 16 tema jenis website.

- Portal dokumentasi: buka `Main.dc.html` di folder ini (bisa offline).
- Sumber resmi: https://claude.ai/artifact/3hzWg7np2emBBjuQrtQ21r
- Skill Claude Code (global): `~/.claude/skills/rekavell-design-system/`

---

## 1. Isi paket

Paket siap pakai ada di `~/.claude/skills/rekavell-design-system/assets/`:

| Berkas | Wajib | Isi |
|---|---|---|
| `rv.css` | Ya | Token, tema gelap, 16 tema jenis website, semua komponen dan blok |
| `icons.css` | Ya | 246 ikon Lucide (`.ic .ic-<nama>`) |
| `komponen.js` | Bila perlu | Dialog, select, combobox, datepicker, menu, tab, toast, tooltip, tabel |
| `ui.js` | Bila perlu | Akordeon, sidebar, navbar, OTP, range, kontrol HTML biasa |
| `drawer.js`, `carousel.js` | Bila perlu | Drawer/lembar bawah, carousel |
| `motion.js` | Opsional | Animasi saat elemen hilang dan penanda tab bergeser |
| `kerja.js` | Bila perlu | Halaman kerja jadi: penawaran sampai pembayaran, stok, pelanggan, SDM, klinik, persetujuan, hak akses, riwayat, notifikasi, akun |
| `esm/*.js` | | Skrip yang sama dengan `export default` dan deklarasi tipe `.d.ts`, untuk Vite/webpack/Next/Nuxt |

CSS tidak memerlukan berkas lain: ikon dan gambar kontrol sudah tertanam. JS diekstrak apa adanya dari portal (sama dengan tombol "Salin komponen.js" / "Salin kerja.js").

Salin ke proyek:

```bash
bash ~/.claude/skills/rekavell-design-system/scripts/install.sh public/rekavell          # skrip biasa
bash ~/.claude/skills/rekavell-design-system/scripts/install.sh src/rekavell --esm      # proyek bundler
bash ~/.claude/skills/rekavell-design-system/scripts/install.sh public/rekavell --with all   # semua skrip
```

---

## 2. Tiga hal yang perlu diingat

1. **Kelas `rv`** di pembungkus halaman (biasanya `<body>`). Komponen hanya bekerja di dalamnya, jadi tidak mengganggu gaya lain.
2. **Atribut, bukan kelas panjang.** `data-v` untuk tampilan, `data-s` untuk ukuran, `data-t` untuk nada, `data-tone` untuk warna tombol.
3. **Token, bukan warna langsung.** Tulis `var(--accent)`, bukan kode warna. Tema dan mode gelap akan mengikuti.

```html
<body class="rv" data-brand="saas" data-theme="light">
```

- `data-theme`: `light`, `dark`, `system`
- `data-brand`: `peluncuran`, `saas`, `erp`, `crm`, `toko`, `klinik`, `keuangan`, `sekolah`, `restoran`, `properti`, `agro`, `kreatif`, `pemerintah`, `media`, `wisata`, `undangan` (tanpa atribut = tema dasar navy)
- `data-density="compact"`: tombol, isian dan baris tabel lebih rapat

`data-brand` dan `data-theme` harus di elemen yang sama dengan kelas `rv`.

---

## 3. Memasang per stack

### HTML biasa

```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="rekavell/rv.css">
  <link rel="stylesheet" href="rekavell/icons.css">
</head>
<body class="rv" data-brand="saas" data-theme="light">
  <section class="vxb">
    <h1 class="bk-1">Stok dan kasir dalam satu layar</h1>
    <p class="bk-p">Catat penjualan, dan stok berkurang sendiri.</p>
    <button class="btn" data-v="primary" data-s="lg"><span>Coba gratis</span></button>
  </section>
  <script src="rekavell/komponen.js" defer></script>
  <script src="rekavell/ui.js" defer></script>
  <script>addEventListener('DOMContentLoaded', () => RvUI.listen(document));</script>
</body>
</html>
```

### Laravel

Tanpa build: salin paket ke `public/rekavell/`, lalu di layout Blade:

```blade
<link rel="stylesheet" href="{{ asset('rekavell/rv.css') }}">
<link rel="stylesheet" href="{{ asset('rekavell/icons.css') }}">
…
<body class="rv" data-brand="erp" data-theme="light">
  @yield('content')
  <script src="{{ asset('rekavell/komponen.js') }}" defer></script>
</body>
```

Dengan Vite: salin CSS ke `resources/css/rekavell/` dan `esm/*.js` ke `resources/js/rekavell/`.

```css
/* resources/css/app.css */
@import "./rekavell/rv.css";
@import "./rekavell/icons.css";
```
```js
// resources/js/app.js
import './rekavell/komponen.js';
import RvUI from './rekavell/ui.js';
RvUI.listen(document);
```

Livewire: setelah DOM berubah, panggil `RvKomponen.init(el)` (lihat `references/stack.md` di skill).

### Laravel Rust

Laravel versi Rust (beta sejak 1 Des 2026), dibangun di atas Axum dan Tokio. Starter [`laravel/rust`](https://github.com/laravel/rust) memakai React, Inertia, Vite, dan Tailwind v4. Diuji 27 Des 2026 dengan `laravel-rust` 0.7.0: build, `npm run check`, render, pindah halaman, select, datepicker, dan toast. SSR belum diuji. Karena masih beta, cocokkan dulu dengan struktur proyek.

Kenali proyeknya dari `Cargo.toml` yang memuat `laravel-rust` (bukan `artisan`/`composer.json`).

```bash
bash ~/.claude/skills/rekavell-design-system/scripts/install.sh resources/js/rekavell --esm
```

`resources/js/app.tsx`:

```tsx
import '../css/app.css';
import './rekavell/rv.css';
import './rekavell/icons.css';
import { createInertiaApp, router } from '@inertiajs/react';
// … createInertiaApp bawaan starter tetap …

if (typeof window !== 'undefined') {
    // komponen.js membaca document saat dimuat, jadi tidak boleh ikut SSR.
    void import('./rekavell/komponen.js');
    void import('./rekavell/ui.js').then((m) => m.default.listen(document));
    router.on('navigate', () => requestAnimationFrame(() => (window as any).RvKomponen?.init(document)));
}
```

`resources/views/app.html` (template bawaan, bukan Blade):

```html
<html lang="id">
…
<body class="rv" data-brand="saas" data-theme="light">
```

`vite.config.ts`: tambahkan `'resources/js/rekavell/**'` ke `ignorePatterns` di `lint` dan `fmt`, supaya `npm run check` tidak memformat berkas Rekavell.

Halaman di `resources/js/pages/*.tsx`:

```tsx
<div className="fld">
    <label htmlFor="status">Status</label>
    <select id="status" className="inp" data-rv-select="" defaultValue="Todo">
        <option>Todo</option>
        <option>Selesai</option>
    </select>
</div>
```

Komponen Button, Field, dan Select sama dengan contoh React di `references/stack.md`. Gaya Rekavell mengalahkan utilitas Tailwind pada elemen yang sama.

Template tanpa Inertia, atau Axum/Actix/Loco biasa: salin tanpa `--esm` ke folder statis (`public/rekavell/` atau `static/rekavell/`) dan tautkan dengan `<link>`/`<script>` seperti HTML biasa.

### React (Vite)

```js
// src/main.jsx
import './rekavell/rv.css';
import './rekavell/icons.css';
import './rekavell/komponen.js';
```
Di JSX: `class` → `className`, `for` → `htmlFor`. Pasang `class="rv" data-brand="…" data-theme="light"` pada `<body>` di `index.html`.

```jsx
<button type="button" className="btn" data-v="primary"><i className="ic ic-plus" aria-hidden="true" /><span>Tambah task</span></button>
```

### Next.js

CSS diimpor di `app/layout.jsx`. `komponen.js` hanya boleh dimuat di klien:

```js
'use client';
import { useEffect } from 'react';
export default function RekavellClient() {
  useEffect(() => { import('./rekavell/komponen.js'); }, []);
  return null;
}
```

### Vue / Nuxt

Vue: impor CSS dan `komponen.js` di `main.js`. Nuxt: CSS lewat `css: [...]` di `nuxt.config.ts`, JS lewat plugin `plugins/rekavell.client.ts`. Atribut `body` lewat `app.head.bodyAttrs`.

### Svelte, Angular, Astro, WordPress, Django, Rails

Semua mengikuti pola yang sama: muat dua CSS, muat skrip yang dipakai, pasang `class="rv"` di `<body>`. Contoh lengkap tiap stack ada di `~/.claude/skills/rekavell-design-system/references/stack.md`.

---

## 4. Komponen dasar

### Tombol

```html
<button type="button" class="btn" data-v="primary"><span>Simpan</span></button>
<button type="button" class="btn" data-v="outline"><span>Batal</span></button>
<button type="button" class="btn sq" data-v="ghost" aria-label="Tutup"><i class="ic ic-x" aria-hidden="true"></i></button>
<button type="button" class="btn" data-v="primary" data-tone="green"><span>Chat WhatsApp</span></button>
```

- `data-v`: `primary`, `secondary`, `outline`, `ghost`, `link`, `danger`
- `data-s`: `sm` (32px), kosong (36px), `lg` (44px, untuk aksi utama di ponsel)
- `data-tone`: navy, gray, blue, cyan, teal, green, lime, amber, orange, red, pink, violet

Satu Primary per area. Label menyebut aksinya ("Hapus 3 task", bukan "OK"). Pindah halaman pakai `<a class="btn">`.

### Isian

```html
<div class="fld">
  <label for="nama">Nama task</label>
  <input id="nama" class="inp" placeholder="Misalnya: Desain hero">
  <p class="help">Satu pekerjaan yang selesai dalam sehari.</p>
</div>
<select class="inp" data-rv-select>…</select>           <!-- daftar pilihan Rekavell (komponen.js) -->
<input class="inp" data-rv-date value="2026-12-29">     <!-- datepicker -->
```

### Status, kartu, tabel

```html
<span class="bdg" data-t="success">Lunas</span>
<span class="bdg" data-st="In Progress">In Progress</span>
<div class="alr" data-t="warning"><i class="ic ic-triangle-alert" aria-hidden="true"></i><div>Kuota hampir habis.</div></div>
<section class="card"><div class="phd"><h2 class="t-h3">Penjualan</h2></div>…</section>
<div class="scx"><table class="tbl">…<td class="n">Rp4.500.000</td>…</table></div>
```

### Dialog dan toast

```html
<button type="button" class="btn" data-v="primary" data-dialog-open="#ubah"><span>Ubah project</span></button>
<dialog class="dlg" id="ubah" data-rv-dialog aria-labelledby="ubah-t">
  <form method="dialog">
    <header><strong class="t-h3" id="ubah-t">Ubah project</strong></header>
    <div class="bd">…</div>
    <footer>
      <button type="button" class="btn" data-v="outline" data-dialog-close><span>Batal</span></button>
      <button type="submit" class="btn" data-v="primary"><span>Simpan</span></button>
    </footer>
  </form>
</dialog>
```
```js
const ok = await RvDialog.confirm({ title: 'Hapus 3 task?', text: 'Tidak bisa dikembalikan.', ok: 'Hapus 3 task', danger: true });
RvToast.show({ title: 'Task diarsipkan', action: { label: 'Urungkan', run: pulihkan } });
```

Referensi lengkap: `references/kelas-css.md` dan `references/js-api.md` di skill.

---

## 5. Mencari dan menyalin variasi

Semua contoh dari portal sudah diekstrak ke `~/.claude/skills/rekavell-design-system/references/variasi/`:

- `INDEX.md`: daftar 129 kelompok beserta alias (Indonesia dan Inggris) dan kegunaannya.
- `<id>.md`: semua variasi satu komponen, lengkap dengan nama, kegunaan, jenis website, dan HTML.

```bash
cd ~/.claude/skills/rekavell-design-system/references/variasi
grep -i "pricing\|harga" INDEX.md      # cari kelompok
open bharga.md                          # salin variasi yang cocok
```

Awalan id: `b…` blok halaman (hero, fitur, harga, testimoni, kaki, dasbor, toko, ERP, CRM, login), `h…` halaman kerja (`kerja.js`), `k_…` contoh hidup `komponen.js`. Ganti isi demo (nama, angka, gambar) sebelum dipakai.

Bisa juga dari portal: buka `Main.dc.html`, pilih komponen, tekan ikon kode di contoh, lalu Salin. `⌘K` mencari komponen, variasi, dan token.

---

## 6. Aturan

- **Jangan membuat nilai baru** (warna, spacing, radius, ukuran font) di luar token `rv.css`. Warna lewat token semantik: `--text-primary`, `--text-secondary`, `--surface-app`, `--surface-default`, `--border-default`, `--accent`, `--success-foreground`, dst. Jangan memakai primitif warna (`--navy-900`) atau hex.
- Jarak, sudut, ukuran huruf boleh memakai token primitif: `--space-1` … `--space-12`, `--radius-sm` … `--radius-xl`, `--text-xs` … `--text-3xl`.
- Nama kelas dan token mengikuti `rv.css`. Jangan menyunting `rv.css`/JS Rekavell; CSS khusus proyek ditaruh di berkas sendiri.
- Bahasa UI Indonesia.
- Aksesibilitas: kontras minimal 4.5:1, target sentuh 44px, elemen interaktif harus elemen asli (`button`, `a`, `input` + `label`).

```css
/* Benar */
.ringkasan { background: var(--surface-default); color: var(--text-primary); border: 1px solid var(--border-default);
  border-radius: var(--card-radius); padding: var(--space-4); }
/* Salah */
.ringkasan { background: #fff; color: #0F1D38; border-radius: 9px; padding: 15px; }
```

### Format Indonesia

| Jenis | Tulisan |
|---|---|
| Rupiah | `Rp1.698.200` (tanpa spasi, tanpa desimal); ringkas `Rp1,7 jt` hanya di sumbu/kartu sempit |
| Negatif | `−Rp75.000` |
| Tanggal | `29 Des`, `29 Desember 2026` |
| Durasi | `1j 30m` · Timer `01.24.08` |
| Persen | `32,2%` · selisih `35,5 poin persentase` |
| Kosong | `Belum ada` · tidak bisa dihitung `n/a` |
| Zona waktu | `Asia/Jakarta (WIB)` |

Redaksi: "Milestone ditambahkan." (bukan "Sukses!"), "Task gagal dimuat. Data Anda tidak berubah." (bukan "Terjadi kesalahan").

### Dukungan browser

Chrome/Edge 117+, Safari Mac 17+, Safari iOS 18.3+, Firefox 125+ (memakai `:has()`, container query, `color-mix()`, subgrid, popover).

---

## 7. Memakai skill di Claude Code

Skill `rekavell-design-system` terpasang global di `~/.claude/skills/`, jadi tersedia di semua proyek. Claude akan memakainya saat Anda meminta, misalnya:

- "Pasang design system Rekavell di proyek Laravel ini."
- "Buat landing page klinik pakai Rekavell, tema klinik."
- "Buat komponen Select dan Dialog Rekavell untuk React."
- "Periksa apakah halaman ini sudah mengikuti token Rekavell."

Atau panggil langsung dengan `/rekavell-design-system`.

### Memperbarui setelah artifact berubah

Ekspor ulang artifact ke folder ini (ganti seluruh isinya), lalu jalankan:

```bash
S=~/.claude/skills/rekavell-design-system
E="$HOME/Documents/01_Proyek/17_Desain Sistem Rekavell Template"
python3 -I "$S/scripts/sync.py" "$E" && python3 -I "$S/scripts/build_catalog.py" "$E"
```

`sync.py` menyalin CSS dan mengekstrak JS resmi; `build_catalog.py` membangun ulang katalog variasi.
