
"use client";

import {
  MiniParamChart,
  type HistoryItem,
  type ParamKey,
} from "./MiniParamChart";

type DashboardChartsProps = {
  history: HistoryItem[];
  latest: Pick<HistoryItem, ParamKey>;
};

const parameters: ParamKey[] = ["index", "do", "temp", "ph"];

export function DashboardCharts({
  history,
  latest,
}: DashboardChartsProps) {
  // Mengambil 12 pembacaan terakhir
  const chartData = history.slice(-12);

  return (
    <section className="panel multi-chart-panel">
      <div className="multi-chart-header">
        <div>
          <h2>Tren Parameter Air</h2>
          <p>
            Perubahan seluruh parameter kualitas air
            pada perangkat terpilih.
          </p>
        </div>
      </div>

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
        Menampilkan 12 pembacaan terakhir dari perangkat terpilih.
      </div>
    </section>
  );
}
