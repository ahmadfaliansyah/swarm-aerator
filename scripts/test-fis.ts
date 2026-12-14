// Memastikan FIS di lib/fis.ts sama dengan hasil MATLAB R2025a (PDF Fuzzy Mamdani v0.3).
import { classify, computeIndex } from "../lib/fis";

const cases: [string, number, number, number, number, string][] = [
  ["Ideal", 6, 28, 7.5, 89.439, "Sangat Baik"],
  ["DO Sedang", 4, 28, 7.5, 35.0, "Kurang"],
  ["DO Rendah", 2.5, 28, 7.5, 20.828, "Kurang"],
  ["DO Batas Standar", 5, 29, 7.5, 55.473, "Baik"],
  ["Data Lapangan Nasir", 4.57, 26.2, 7.07, 42.828, "Kurang"],
  ["Suhu Panas", 6, 34, 7.5, 35.0, "Kurang"],
  ["pH Asam", 6, 28, 5.5, 35.0, "Kurang"],
  ["Kombinasi Buruk", 2.5, 34, 9.5, 11.406, "Buruk"],
];

let fail = 0;
for (const [name, d, t, p, expected, cls] of cases) {
  const z = computeIndex(d, t, p);
  const ok = Math.abs(z - expected) < 0.001 && classify(z) === cls;
  if (!ok) fail++;
  console.log(`${ok ? "OK   " : "GAGAL"} ${name.padEnd(20)} hitung=${z.toFixed(3)} matlab=${expected.toFixed(3)} kelas=${classify(z)}`);
}
if (fail) {
  console.error(`\n${fail} kasus tidak cocok dengan MATLAB.`);
  process.exit(1);
}
console.log("\nSemua kasus cocok dengan MATLAB.");
