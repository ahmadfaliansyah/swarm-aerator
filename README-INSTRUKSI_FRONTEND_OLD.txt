PAKET SOURCE CODE FRONTEND SWARM-AERATOR
========================================

Paket ini berisi source code frontend saja. Tidak ada folder proyek Next.js baru,
node_modules, .next, atau konfigurasi package.json.

TEKNOLOGI YANG DIGUNAKAN
- Next.js App Router
- React + TypeScript
- Tailwind CSS 4 (global stylesheet juga memakai CSS khusus)
- Recharts
- lucide-react

DEPENDENSI
Proyek asal sudah menggunakan Recharts dan lucide-react, sehingga tidak perlu
menambah library baru untuk source code ini.

CARA MEMASUKKAN FILE
Salin isi folder sesuai direktori proyek Next.js yang sudah ada:

1. Isi folder app/       -> direktori app/ proyek
2. Isi folder components/ -> direktori components/ proyek
3. Isi folder data/      -> buat direktori data/ di root proyek
4. Isi folder types/     -> buat direktori types/ di root proyek

File app/layout.tsx dan app/globals.css dalam paket ini merupakan versi yang
perlu menggantikan file lama agar judul proyek dan styling baru diterapkan.
File app/page.tsx menggantikan dashboard lama.
File app/login/page.tsx menggantikan login lama.
Buat folder app/history dan app/control untuk halaman baru.

FILE LAMA YANG TIDAK DIPAKAI LAGI
Komponen khusus CAPSAI-QUEEN BOX seperti StatCard.tsx, HistoryChart.tsx, dan
hook useCapsaiData.ts tidak digunakan oleh halaman baru. Jangan hapus dahulu;
setelah semua halaman berjalan, file lama boleh dibersihkan.

HALAMAN
- /         Dashboard
- /login    Login simulasi
- /history  Riwayat pengukuran dan aktivitas
- /control  Kontrol aerator dan konfigurasi

CATATAN PENTING
- Semua data saat ini adalah data dummy/simulasi.
- Login menerima input apa pun yang tidak kosong.
- Tombol ON/OFF, mode operasi, pengaturan ambang batas, dan opsi peringatan
  hanya mengubah state lokal frontend.
- Belum ada koneksi Firebase, API backend, ESP32, gamepad, atau ML.
- Nilai ambang batas adalah contoh tampilan, bukan rekomendasi teknis final.
- Kualitas air "Baik" adalah contoh output evaluasi, bukan hasil Fuzzy Logic
  yang dihitung oleh aplikasi.

MENJALANKAN
Setelah file disalin, jalankan dari terminal proyek:
  npm run dev
Lalu buka http://localhost:3000

Jika terjadi error, kirimkan pesan error terminal atau screenshot browser agar
bisa diperbaiki berdasarkan struktur proyek yang sebenarnya.
