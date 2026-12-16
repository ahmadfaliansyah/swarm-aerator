
type ParamKey = "index" | "do" | "temp" | "ph";

const CHART_META: Record<
  ParamKey,
  {
    label: string;
    unit: string;
    color: string;
    decimals: number;
  }
> = {
  index: {
    label: "Indeks Kualitas Air",
    unit: "/100",
    color: "#16845b",
    decimals: 1,
  },
  do: {
    label: "Dissolved Oxygen (DO)",
    unit: "mg/L",
    color: "#1677e8",
    decimals: 1,
  },
  temp: {
    label: "Suhu Air",
    unit: "°C",
    color: "#d99042",
    decimals: 1,
  },
  ph: {
    label: "pH Air",
    unit: "pH",
    color: "#0c8992",
    decimals: 2,
  },
};

type HistoryItem = {
  ts: number;
  index: number;
  do: number;
  temp: number;
  ph: number;
};

export function MiniParamChart({
  param,
  data,
  currentVal,
}: {
  param: ParamKey;
  data: HistoryItem[];
  currentVal: number;
}) {
  const meta = CHART_META[param];

  const values = data
    .filter((item) => typeof item[param] === "number")
    .map((item) => item[param]);

  const chartValues = values.length > 0 ? values : [currentVal];

  const w = 900;
  const h = 220;
  const left = 62;
  const right = 20;
  const top = 12;
  const bottom = 32;

  const plotW = w - left - right;
  const plotH = h - top - bottom;

  let min = Math.min(...chartValues);
  let max = Math.max(...chartValues);

  const span = max - min || 1;

  min -= span * 0.24;
  max += span * 0.24;

  const getY = (value: number) =>
    top + ((max - value) / (max - min)) * plotH;

  const getX = (index: number) =>
    chartValues.length === 1
      ? left + plotW / 2
      : left + (index / (chartValues.length - 1)) * plotW;

  const points = chartValues.map((value, index) => [
    getX(index),
    getY(value),
  ] as const);

  const lineD = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`,
    )
    .join(" ");

  const areaD =
    points.length > 1
      ? `${lineD} L ${points[points.length - 1][0]} ${top + plotH} L ${points[0][0]} ${top + plotH} Z`
      : "";

  const average =
    chartValues.reduce((total, value) => total + value, 0) /
    chartValues.length;

  const low = Math.min(...chartValues);
  const high = Math.max(...chartValues);

  const gradId = `grad-dash-${param}`;

  return (
    <article className="mini-chart-card">
      <div className="mini-chart-top">
        <div className="mini-chart-name">{meta.label}</div>

        <div className="mini-chart-current">
          <strong>{currentVal.toFixed(meta.decimals)}</strong>
          <small>{meta.unit}</small>
        </div>
      </div>

      <div className="mini-chart-wrap">
        <svg
          viewBox="0 0 900 220"
          role="img"
          aria-label={`Grafik ${meta.label}`}
        >
          <defs>
            <linearGradient
              id={gradId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={meta.color}
                stopOpacity="0.20"
              />
              <stop
                offset="100%"
                stopColor={meta.color}
                stopOpacity="0.015"
              />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((i) => {
            const y = top + (i * plotH) / 4;
            const value = max - (i * (max - min)) / 4;

            return (
              <g key={i}>
                <line
                  className="chart-gridline"
                  x1={left}
                  x2={w - right}
                  y1={y}
                  y2={y}
                />

                <text
                  className="chart-axis-label"
                  x={left - 13}
                  y={y + 4}
                  textAnchor="end"
                >
                  {value.toFixed(meta.decimals)}
                </text>
              </g>
            );
          })}

          {areaD && (
            <path
              d={areaD}
              fill={`url(#${gradId})`}
            />
          )}

          {points.length > 1 && (
            <path
              d={lineD}
              className="chart-series"
              stroke={meta.color}
            />
          )}

          {points.map((point, index) => (
            <circle
              key={index}
              className="chart-point"
              cx={point[0]}
              cy={point[1]}
              r={index === points.length - 1 ? 5 : 3.5}
              fill={meta.color}
            >
              <title>
                {chartValues[index].toFixed(meta.decimals)} {meta.unit}
              </title>
            </circle>
          ))}
        </svg>
      </div>

      <div className="mini-chart-stats">
        <span>
          Rata-rata{" "}
          <b>
            {average.toFixed(meta.decimals)} {meta.unit}
          </b>
        </span>

        <span>
          Min. <b>{low.toFixed(meta.decimals)}</b>
        </span>

        <span>
          Max. <b>{high.toFixed(meta.decimals)}</b>
        </span>
      </div>
    </article>
  );
}

export type { ParamKey, HistoryItem };
