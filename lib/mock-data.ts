export const initialReadings = {
  do: 6.2,
  temperature: 28.5,
  ph: 7.2,
};

export const sensorHistory = [
  { time: "08:00", do: 5.8, temperature: 28.1, ph: 7.0 },
  { time: "08:05", do: 5.9, temperature: 28.2, ph: 7.1 },
  { time: "08:10", do: 6.1, temperature: 28.3, ph: 7.1 },
  { time: "08:15", do: 6.0, temperature: 28.4, ph: 7.2 },
  { time: "08:20", do: 6.3, temperature: 28.6, ph: 7.2 },
  { time: "08:25", do: 6.2, temperature: 28.5, ph: 7.2 },
  { time: "08:30", do: 6.4, temperature: 28.7, ph: 7.3 },
  { time: "08:35", do: 6.1, temperature: 28.6, ph: 7.2 },
  { time: "08:40", do: 6.2, temperature: 28.5, ph: 7.2 },
];

export const measurementHistory = [
  { id: "m-01", time: "11 Des 2026, 08:40", do: "6.2", temperature: "28.5", ph: "7.2", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-02", time: "11 Des 2026, 08:35", do: "6.1", temperature: "28.6", ph: "7.2", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-03", time: "11 Des 2026, 08:30", do: "6.4", temperature: "28.7", ph: "7.3", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-04", time: "11 Des 2026, 08:25", do: "6.3", temperature: "28.6", ph: "7.2", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-05", time: "11 Des 2026, 08:20", do: "6.3", temperature: "28.6", ph: "7.2", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-06", time: "11 Des 2026, 08:15", do: "6.0", temperature: "28.4", ph: "7.2", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-07", time: "11 Des 2026, 08:10", do: "6.1", temperature: "28.3", ph: "7.1", quality: "Belum tersedia", qualityClass: "quality-info" },
  { id: "m-08", time: "11 Des 2026, 08:05", do: "5.9", temperature: "28.2", ph: "7.1", quality: "Belum tersedia", qualityClass: "quality-info" },
];

export const activityHistory = [
  { id: "a-01", time: "11 Des 2026, 08:42", type: "Koneksi", device: "Node Sensor", description: "Node sensor terhubung ke sistem.", state: "Berhasil", stateClass: "quality-good" },
  { id: "a-02", time: "11 Des 2026, 08:40", type: "Pembaruan Data", device: "Node Sensor", description: "Data DO, suhu, dan pH diterima.", state: "Berhasil", stateClass: "quality-good" },
  { id: "a-03", time: "11 Des 2026, 08:35", type: "Status Aerator", device: "Node Aerator", description: "Status aerator terdeteksi mati.", state: "Informasi", stateClass: "quality-info" },
  { id: "a-04", time: "11 Des 2026, 08:20", type: "Mode Operasi", device: "Sistem", description: "Mode operasi berada pada Manual.", state: "Informasi", stateClass: "quality-info" },
  { id: "a-05", time: "11 Des 2026, 08:10", type: "Koneksi", device: "Node Aerator", description: "Node aerator terhubung ke sistem.", state: "Berhasil", stateClass: "quality-good" },
];
