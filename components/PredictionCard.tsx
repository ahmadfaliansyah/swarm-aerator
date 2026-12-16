"use client";
import { useSwarm, type Prediction } from "@/components/SwarmDataProvider";
import { useNow } from "@/hooks/useNow";
import { fmtFull, fmtTime } from "@/lib/quality";

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

const QUALITY_BADGE: Record<NonNullable<Prediction["water_quality"]>, string> = {
  Optimal: "bg-emerald-100 text-emerald-700",
  Waspada: "bg-amber-100 text-amber-700",
  Kritis: "bg-red-100 text-red-700",
};

function fmtNum(v: number | undefined, digits: number) {
  return typeof v === "number" && Number.isFinite(v) ? v.toFixed(digits) : "—";
}

export function PredictionCard() {
  const { prediction } = useSwarm();
  const now = useNow();

  if (!prediction) {
    return (
      <section className="panel" style={{ marginTop: 16, marginBottom: 16 }}>
        <div className="section-heading" style={{ marginBottom: 6 }}>
          <div>
            <span className="eyebrow">MACHINE LEARNING · PREDIKSI</span>
            <h2>Prediksi 1 jam ke depan</h2>
          </div>
        </div>
        <p className="small-note">Belum ada prediksi</p>
      </section>
    );
  }

  const alerts = prediction.alerts ?? [];
  const isDummy = Boolean(prediction.model?.startsWith("v1.0-dummy"));
  const isExpired = typeof prediction.ts === "number" && now - prediction.ts > TWO_HOURS_MS;
  const badgeClass = prediction.water_quality
    ? (QUALITY_BADGE[prediction.water_quality] ?? "bg-slate-100 text-slate-600")
    : null;

  return (
    <section className="panel" style={{ marginTop: 16, marginBottom: 16 }}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">MACHINE LEARNING · PREDIKSI</span>
          <h2>Prediksi 1 jam ke depan</h2>
          {(prediction.ts || prediction.target_ts) && (
            <p>
              {prediction.ts ? `Diperbarui ${fmtFull(prediction.ts)} WIB` : ""}
              {prediction.ts && prediction.target_ts ? " • " : ""}
              {prediction.target_ts ? `Target ${fmtTime(prediction.target_ts)} WIB` : ""}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {isDummy && (
            <span className="quality-tag bg-slate-100 text-slate-600">Data simulasi</span>
          )}
          {isExpired && (
            <span className="quality-tag bg-slate-200 text-slate-700">Kedaluwarsa</span>
          )}
          {prediction.water_quality && badgeClass && (
            <span className={`quality-tag ${badgeClass}`}>{prediction.water_quality}</span>
          )}
        </div>
      </div>

      <div className="metric-grid">
        <div className="metric-card" style={{ boxShadow: "none" }}>
          <p className="metric-label" style={{ margin: "0 0 6px", minHeight: 0 }}>Prediksi DO</p>
          <div className="metric-value">{fmtNum(prediction.do_next, 2)}<small>mg/L</small></div>
        </div>
        <div className="metric-card" style={{ boxShadow: "none" }}>
          <p className="metric-label" style={{ margin: "0 0 6px", minHeight: 0 }}>Prediksi Suhu</p>
          <div className="metric-value">{fmtNum(prediction.temp_next, 1)}<small>°C</small></div>
        </div>
        <div className="metric-card" style={{ boxShadow: "none" }}>
          <p className="metric-label" style={{ margin: "0 0 6px", minHeight: 0 }}>Prediksi pH</p>
          <div className="metric-value">{fmtNum(prediction.ph_next, 2)}<small>pH</small></div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
          <strong className="block font-semibold">Peringatan prediksi</strong>
          <ul className="mt-1 list-disc pl-4 space-y-0.5">
            {alerts.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
