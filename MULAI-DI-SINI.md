# Menjalankan SWARM-Aerator

1. Firebase Console > Realtime Database > Rules: cadangkan rules lama, tempel `firebase/database.rules.json`, Publish.
2. Data > `adminUsers/<UID akunmu>` = `true` (boolean).
3. Salin `.env.local` lamamu ke folder ini (contoh isian: `.env.example`).
4. `npm install`, lalu `npm run dev`.
5. Buka http://localhost:3000/login > Perangkat & QR > daftarkan `swarm01`.

Laman admin: `/`. Laman QR publik: `/device/swarm01`.
Ponsel tidak bisa membuka QR berisi `localhost`: deploy dulu, lalu unduh QR dari alamat hasil deploy.
