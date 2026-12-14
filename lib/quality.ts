import type { QualityClass } from "./fis";

export const CLASS_STYLE: Record<QualityClass, { bg: string; text: string; badge: string }> = {
  Buruk: { bg: "bg-red-50", text: "text-red-600", badge: "bg-red-100 text-red-700" },
  Kurang: { bg: "bg-amber-50", text: "text-amber-600", badge: "bg-amber-100 text-amber-700" },
  Baik: { bg: "bg-sky-50", text: "text-sky-600", badge: "bg-sky-100 text-sky-700" },
  "Sangat Baik": { bg: "bg-emerald-50", text: "text-emerald-600", badge: "bg-emerald-100 text-emerald-700" },
};

export function styleFor(c: string) {
  return CLASS_STYLE[c as QualityClass] ?? { bg: "bg-slate-50", text: "text-slate-500", badge: "bg-slate-100 text-slate-600" };
}

const TZ = "Asia/Jakarta";

export function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TZ, hour12: false });
}

export function fmtFull(ts?: number) {
  if (!ts) return "-";
  return new Date(ts).toLocaleString("id-ID", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: TZ, hour12: false,
  });
}

export function fmtAgo(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s} dtk lalu`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} jam lalu`;
  return `${Math.round(h / 24)} hari lalu`;
}
