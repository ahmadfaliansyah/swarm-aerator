
"use client";

import { useMemo, useState } from "react";
import {
  MiniParamChart,
  type HistoryItem,
  type ParamKey,
} from "./MiniParamChart";

type HistoryChartsProps = {
  history: HistoryItem[];
};

type RangeKey = "1h" | "6h" | "24h" | "7d";

const ranges: { label: string; value: RangeKey; ms: number }[] = [
  { label: "1 Jam", value: "1h", ms: 60 * 60 * 1000 },
  { label: "6 Jam", value: "6h", ms: 6 * 60 * 60 * 1000 },
  { label: "24 Jam", value: "24h", ms: 24 * 60 * 60 * 1000 },
  { label: "7 Hari", value: "7d", ms: 7 * 24 * 60 * 60 * 1000 },
];

const parameters: ParamKey[] = ["index", "do", "temp", "ph"];

export function HistoryCharts({ history }: HistoryChartsProps) {
  const [range, setRange] = useState<RangeKey>("24h");

  const selectedRange = ranges.find((item) => item.value === range)!;

  const sortedHistory = useMemo(
    () => [...history].sort((a, b) => a.ts - b.ts),
    [history],
  );

  const chartData = useMemo(() => {
    const now = Date.now();
    const startTime = now - selectedRange.ms;

    return sortedHistory.filter(
      (item) => item.ts >= startTime && item.ts <= now,
    );
  }, [sortedHistory, selectedRange]);

  const latest = sortedHistory[sortedHistory.length - 1];

  return (
    <section className="panel multi-chart-panel history-charts-panel">
      <div className="multi-chart-header history-charts-header">
        <div>
          <h2>Visualisasi Riwayat Sensor</h2>
          <p>
            Analisis perubahan seluruh parameter kualitas air
            berdasarkan rentang waktu pembacaan.
          </p>
        </div>

        <div className="history-range-tabs">
          {ranges.map((item) => (
            <button
              key={item.value}
              type="button"
              className={range === item.value ? "active" : ""}
              onClick={() => setRange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {!latest ? (
        <div className="empty-state">
          Belum ada data pengukuran untuk divisualisasikan.
        </div>
      ) : (
        <>
          <div className="multi-chart-grid">
            {parameters.map((param) => (
              <MiniParamChart
                key={param}
                param={param}
                data={chartData}
                currentVal={latest[param]}
              />
            ))}
          </div>

          <div className="chart-caption">
            Menampilkan {chartData.length} pembacaan dalam rentang{" "}
            {selectedRange.label.toLowerCase()} terakhir.
            {" "}Data grafik diperbarui mengikuti riwayat Firebase.
          </div>

          {chartData.length === 0 && (
            <div className="empty-state">
              Belum ada pembacaan dalam rentang waktu ini.
            </div>
          )}

           {/* {chartData.length > 0 ? (
            <div className="multi-chart-grid">
            {parameters.map((param) => (
                <MiniParamChart
                key={param}
                param={param}
                data={chartData}
                currentVal={latest![param]}
                />
            ))}
            </div>
            ) : (
                <div className="empty-state">
                Belum ada pembacaan dalam rentang waktu ini.
                </div>
            )}

            <div className="chart-caption">
                Menampilkan {chartData.length} pembacaan dalam rentang{" "}
                {selectedRange.label.toLowerCase()} terakhir.
                Data grafik diperbarui mengikuti riwayat Firebase.
            </div> */}
        </>
      )}
    </section>
  );
}
