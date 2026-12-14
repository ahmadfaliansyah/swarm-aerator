# SWARM-Aerator — Frontend Source

Paket ini berisi **kode frontend saja** untuk ditempatkan ke proyek Next.js yang sudah ada.
Tidak ada folder proyek Next.js baru dan tidak ada `package.json` agar konfigurasi proyek lama tidak tertimpa.

## Asumsi
- Next.js App Router
- TypeScript
- Folder route menggunakan `app/`
- Tidak membutuhkan library chart/icon eksternal; grafik dan ikon dibuat dengan SVG/CSS.

Jika proyek menggunakan `src/app/`, pindahkan isi folder `app/` ke `src/app/`.
Jika proyek sudah memiliki `app/layout.tsx` atau `app/globals.css`, gabungkan bagian yang diperlukan; jangan langsung menimpa sebelum memeriksa isi file.

## Struktur
- `app/` — halaman dan layout Next.js
- `components/` — komponen UI yang dapat digunakan ulang
- `lib/` — data simulasi dan helper

## Cara memasang
1. Cadangkan proyek yang sudah ada.
2. Salin folder `app`, `components`, dan `lib` ke root proyek Next.js.
3. Jika proyek memakai `src/app`, letakkan `components` dan `lib` di dalam `src/` juga, atau sesuaikan alias/import.
4. Jalankan `npm run dev`.
5. Buka `/login` untuk halaman login. Halaman utama `/` adalah dashboard.

## Akun demo
- Username: `admin`
- Password: `admin123`

Login ini hanya simulasi frontend. Jangan gunakan sebagai autentikasi produksi.

## Catatan fungsional
- Data sensor, grafik, status node, aktivitas, dan kontrol aerator adalah data simulasi.
- Kontrol Manual/Automatic hanya mengubah state di browser, tidak mengirim perintah ke perangkat.
- Nilai kategori kualitas air adalah contoh tampilan. Hubungkan ke hasil algoritma Fuzzy Logic yang telah disepakati tim.
- Pengaturan ambang dan notifikasi belum disimpan ke server.
- Prediksi DO sengaja belum dibuat.
