"use client";

type Reading = { time: string; do: number; temperature: number; ph: number };
export function SensorChart({ data, parameter }: { data: Reading[]; parameter: "do" | "temperature" | "ph" }) {
  const values = data.map((item) => item[parameter]);
  const min = Math.min(...values) - (parameter === "ph" ? 0.2 : 0.7);
  const max = Math.max(...values) + (parameter === "ph" ? 0.2 : 0.7);
  const points = values.map((value, index) => ({
    x: 38 + (index / Math.max(values.length - 1, 1)) * 690,
    y: 22 + ((max - value) / (max - min || 1)) * 150,
    value,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `38,172 ${line} 728,172`;
  const labels: Record<string, { title: string; unit: string }> = {
    do: { title: "Dissolved Oxygen", unit: "mg/L" },
    temperature: { title: "Suhu Air", unit: "°C" },
    ph: { title: "pH Air", unit: "pH" },
  };
  const latest = values[values.length - 1];

  return <div className="chart-wrap">
    <div className="chart-summary"><div><span>PARAMETER TERPILIH</span><strong>{labels[parameter].title}</strong></div><div className="chart-current"><strong>{latest.toFixed(1)}</strong><small>{labels[parameter].unit}</small></div></div>
    <svg className="sensor-chart" viewBox="0 0 760 205" role="img" aria-label={`Grafik ${labels[parameter].title}`}>
      {[22, 72, 122, 172].map((y) => <line key={y} x1="38" x2="728" y1={y} y2={y} className="chart-gridline" />)}
      <polygon points={area} className="chart-area" />
      <polyline points={line} className="chart-line" />
      {points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="3.5" className="chart-point"><title>{point.value}</title></circle>)}
      <text x="38" y="195" className="chart-axis-label">{data[0]?.time}</text>
      <text x="383" y="195" textAnchor="middle" className="chart-axis-label">{data[Math.floor(data.length / 2)]?.time}</text>
      <text x="728" y="195" textAnchor="end" className="chart-axis-label">{data[data.length - 1]?.time}</text>
    </svg>
  </div>;
}
