// Mamdani FIS v0.3 — DO, suhu, pH → indeks kualitas air (0–100).
// Mengikuti dokumen "SWARM Aerator Fuzzy Mamdani": 27 aturan, operator min–max,
// implikasi min, agregasi max, defuzzifikasi centroid diskret pada 101 titik.
// Indeks ini adalah penilaian internal, BUKAN perintah aerator.

type Trap = readonly [number, number, number, number];

const DO_MF = { L: [0, 0, 2, 4], M: [2, 4, 4, 6], A: [4, 6, 12, 12] } as const satisfies Record<string, Trap>;
const T_MF = { C: [15, 15, 22, 28], N: [22, 28, 30, 34], H: [30, 34, 40, 40] } as const satisfies Record<string, Trap>;
const PH_MF = { A: [4, 4, 6, 7], N: [6, 7, 8, 9], B: [8, 9, 11, 11] } as const satisfies Record<string, Trap>;
const OUT_MF = {
  Buruk: [0, 0, 10, 30],
  Kurang: [10, 30, 40, 60],
  Baik: [40, 60, 70, 90],
  SangatBaik: [70, 90, 100, 100],
} as const satisfies Record<string, Trap>;

// Penalti: DO Rendah 3, DO Sedang 1,5, suhu/pH menyimpang masing-masing 1,5.
const DO_PEN = { L: 3, M: 1.5, A: 0 } as const;

type OutName = keyof typeof OUT_MF;

export function trapmf(x: number, [a, b, c, d]: Trap): number {
  if (x >= b && x <= c) return 1;
  if (x > a && x < b) return (x - a) / (b - a);
  if (x > c && x < d) return (d - x) / (d - c);
  return 0;
}

function consequent(penalty: number): OutName {
  if (penalty === 0) return "SangatBaik";
  if (penalty < 3) return "Kurang";
  return "Buruk";
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Menghitung indeks 0–100. Masukan di luar semesta dibatasi ke batas semesta. */
export function computeIndex(doVal: number, temp: number, ph: number): number {
  const d = clamp(doVal, 0, 12);
  const t = clamp(temp, 15, 40);
  const p = clamp(ph, 4, 11);

  const mDO = { L: trapmf(d, DO_MF.L), M: trapmf(d, DO_MF.M), A: trapmf(d, DO_MF.A) };
  const mT = { C: trapmf(t, T_MF.C), N: trapmf(t, T_MF.N), H: trapmf(t, T_MF.H) };
  const mP = { A: trapmf(p, PH_MF.A), N: trapmf(p, PH_MF.N), B: trapmf(p, PH_MF.B) };

  const height: Record<OutName, number> = { Buruk: 0, Kurang: 0, Baik: 0, SangatBaik: 0 };
  for (const dk of ["L", "M", "A"] as const) {
    for (const tk of ["C", "N", "H"] as const) {
      for (const pk of ["A", "N", "B"] as const) {
        const alpha = Math.min(mDO[dk], mT[tk], mP[pk]);
        if (alpha <= 0) continue;
        const pen = DO_PEN[dk] + (tk === "N" ? 0 : 1.5) + (pk === "N" ? 0 : 1.5);
        const out = consequent(pen);
        height[out] = Math.max(height[out], alpha);
      }
    }
  }

  let sum = 0;
  let sumY = 0;
  for (let y = 0; y <= 100; y++) {
    let mu = 0;
    for (const name of Object.keys(OUT_MF) as OutName[]) {
      mu = Math.max(mu, Math.min(height[name], trapmf(y, OUT_MF[name])));
    }
    sum += mu;
    sumY += y * mu;
  }
  return sum === 0 ? 0 : sumY / sum;
}

export type QualityClass = "Buruk" | "Kurang" | "Baik" | "Sangat Baik";

export interface DisplayThresholds {
  buruk: number;
  kurang: number;
  baik: number;
  updatedAt?: number;
  updatedBy?: string;
}

export const DEFAULT_DISPLAY_THRESHOLDS: DisplayThresholds = {
  buruk: 20,
  kurang: 50,
  baik: 80,
};

export function normalizeThresholds(raw: unknown): DisplayThresholds {
  if (!raw || typeof raw !== "object") return DEFAULT_DISPLAY_THRESHOLDS;
  const obj = raw as Record<string, unknown>;
  const buruk = Number(obj.buruk);
  const kurang = Number(obj.kurang);
  const baik = Number(obj.baik);

  if (
    ![buruk, kurang, baik].every(Number.isFinite) ||
    buruk <= 0 ||
    baik >= 100 ||
    !(buruk < kurang && kurang < baik)
  ) {
    return DEFAULT_DISPLAY_THRESHOLDS;
  }

  return {
    buruk,
    kurang,
    baik,
    updatedAt: typeof obj.updatedAt === "number" ? obj.updatedAt : undefined,
    updatedBy: typeof obj.updatedBy === "string" ? obj.updatedBy : undefined,
  };
}

/** Batas kelas default FIS v0.3: ≤20 Buruk; >20–50 Kurang; >50–80 Baik; >80 Sangat Baik. */
export function classify(
  index: number,
  thresholds: Pick<DisplayThresholds, "buruk" | "kurang" | "baik"> = DEFAULT_DISPLAY_THRESHOLDS,
): QualityClass {
  if (index <= thresholds.buruk) return "Buruk";
  if (index <= thresholds.kurang) return "Kurang";
  if (index <= thresholds.baik) return "Baik";
  return "Sangat Baik";
}