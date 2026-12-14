export type WaterParameter = "do" | "temperature" | "ph";

export type Measurement = {
  id: string;
  timestamp: string;
  do: number;
  temperature: number;
  ph: number;
  waterQuality: string;
  validity: "Valid" | "Perlu diperiksa";
};

export type SystemActivity = {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  category: "Aerator" | "Sistem" | "Sensor" | "Konfigurasi";
  status: "Berhasil" | "Peringatan" | "Informasi";
};

export type ThresholdSettings = {
  doMin: number;
  temperatureMin: number;
  temperatureMax: number;
  phMin: number;
  phMax: number;
};
