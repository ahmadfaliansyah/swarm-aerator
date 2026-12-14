# SWARM-Aerator — Firebase + UI Monitoring

Aplikasi Next.js untuk monitoring kualitas air, riwayat pengukuran, login, dan kontrol aerator. Antarmuka telah disesuaikan dengan referensi screenshot (sidebar kiri, dashboard monitoring, riwayat, kontrol & pengaturan).

## Menjalankan
Butuh Node.js 20.9+.

```bash
npm install
npm run dev
```
Buka http://localhost:3000. Tanpa konfigurasi Firebase aplikasi berjalan dalam mode demo (data simulasi dan login demo).

## Menghubungkan Firebase
1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_DATABASE_URL`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, dan `NEXT_PUBLIC_FIREBASE_APP_ID` dari Firebase Web App.
3. Atur `NEXT_PUBLIC_DEVICE_ID` agar sama dengan ID perangkat di Realtime Database (default `swarm01`).
4. Aktifkan Email/Password pada Firebase Authentication dan buat akun pengguna.
5. Terapkan `firebase/database.rules.json` pada Realtime Database.
6. Jalankan ulang `npm run dev`.

## Halaman
- `/login`: autentikasi Firebase Authentication (mode demo jika Firebase belum diatur).
- `/`: dashboard DO, suhu, pH, indeks/kategori FIS Mamdani, tren, dan status perangkat.
- `/riwayat`: tabel pengukuran dari Firebase dan ekspor CSV.
- `/control`: kontrol aerator yang menulis ke `devices/<ID>/control`, status koneksi, dan ambang parameter UI.

## Kontrak Firebase
Data dibaca dari `devices/<ID>/latest`, `history`, `status`, `control`, dan `prediction`. Struktur rinci ada di `docs/KONTRAK_DATA_ESP32.md`. Tombol aerator menulis `aerator`, `by`, dan `ts` pada `devices/<ID>/control`. Controller perlu membaca path ini dan mengirim balik `status/aerator_state` serta `status/last_seen`.

**Catatan:** Ambang parameter pada halaman Kontrol & Pengaturan saat ini hanya state antarmuka lokal (belum disimpan ke Firebase). Mode Automatic dan notifikasi juga belum diaktifkan sebagai fungsi backend; tombol aktuator tetap memakai alur kontrol manual Firebase yang sudah ada. Halaman gamepad hanya menampilkan status placeholder dan tidak mengendalikan USV.

## Pengujian FIS
```bash
npm run test:fis
```
