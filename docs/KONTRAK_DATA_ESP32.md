# Kontrak data Firebase untuk ESP32

Ganti `swarm01` dengan `NEXT_PUBLIC_DEVICE_ID`. Waktu (`ts`, `last_seen`) = epoch **milidetik**.

| Path | Ditulis oleh | Isi | Frekuensi disarankan |
|---|---|---|---|
| `devices/swarm01/latest` | ESP32 | `{ do, temp, ph, ts }` (+ `index`, `class` opsional) | 5–10 detik |
| `devices/swarm01/history/<push-id>` | ESP32 | `{ do, temp, ph, ts }` (+ `index`, `class` opsional) | 1–5 menit |
| `devices/swarm01/status` | ESP32 | `{ last_seen, aerator_state }` | `last_seen` tiap 10–30 detik |
| `devices/swarm01/control` | Dasbor | `{ aerator: true/false, by, ts }` | saat tombol ditekan |
| `devices/swarm01/prediction` | Layanan ML (nanti) | `{ do_next, horizon_min, model, ts }` | bebas |

Satuan: `do` mg/L, `temp` °C, `ph` tanpa satuan. `class` ∈ Buruk, Kurang, Baik, Sangat Baik.

Alur aerator di firmware:
1. Pantau `control/aerator` (stream/polling).
2. Nyalakan atau matikan aerator.
3. Tulis hasilnya ke `status/aerator_state`.

Alur status online: perbarui `status/last_seen` secara berkala. Dasbor menganggap controller offline bila
`sekarang − last_seen` melebihi `NEXT_PUBLIC_ONLINE_THRESHOLD_SEC`.

Tulis `latest` lebih sering daripada `history` agar biaya baca/tulis Firebase tidak membengkak.
