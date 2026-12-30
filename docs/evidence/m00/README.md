# Bukti M00 · Environment lokal · 30 Desember 2026

Diuji di macOS (Apple Silicon) dari folder bersih hasil ekstrak `Rekavell_POS_0.5.1_RC2_DevPlan.zip`.

| ID | Hasil | Bukti |
|---|---|---|
| ENV-01 | Alat tersedia | versi.txt |
| INI-01 | Manifest 496/496, BASELINE dan Design cocok. validate.py tidak menemukan penanda lab | checks.log |
| ENV-02 | Lockfile terpasang, venv Python 3.12 di `../venv-pos`, Chromium Playwright | checks.log |
| ENV-03 | Kontrak, validasi, generator, lint, probe TS2322, tes, build lulus. Generator tidak mengubah berkas | checks.log |
| ENV-04 | Jalur Docker dicoba di browser: pendaftaran, verifikasi, outlet, MFA, undangan, pencabutan. Regresi native exit 0, 38 pemeriksaan DDS | native.log, walk-*.png |

## Penyesuaian di mesin ini

- `scripts/runtime.sh` diberi izin eksekusi (`chmod +x`), isi tidak berubah. Tanpa izin ini `org init` gagal di Docker macOS dengan "bad interpreter: Permission denied".
- Port 8443 IPv6 dipakai proyek lain (retail-staging), sehingga percobaan native pertama gagal pada uji TLS. Putaran yang lulus memakai `CURL_HOME` berisi `.curlrc` dengan baris `ipv4`. Skrip tidak diubah.
- PATH memakai Homebrew `node@24` dan `postgresql@17`. Redis lokal versi 8.

Belum tercakup: GitHub CI, mesin kedua, staging, perangkat fisik.
