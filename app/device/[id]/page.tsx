"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  useValue,
  relayText,
  isOnline,
} from "@/lib/devices";
import {
  classify,
  computeIndex,
  normalizeThresholds,
} from "@/lib/fis";
import {
  ONLINE_THRESHOLD_SEC,
  isFirebaseConfigured,
} from "@/lib/firebase";
import { useNow } from "@/hooks/useNow";
import {
  MiniParamChart,
  type HistoryItem,
  type ParamKey,
} from "@/components/MiniParamChart";
import { Download } from "lucide-react";

type Row = {
  do?: number;
  temp?: number;
  ph?: number;
  index?: number;
  class?: string;
  ts?: number;
};

type Data = {
  profile?: {
    name?: string;
    description?: string;
  };
  latest?: Row;
  history?: Record<string, Row>;
  config?: {
    displayThresholds?: {
      buruk?: number;
      kurang?: number;
      baik?: number;
    };
  };
  status?: {
    last_seen?: number;
    mainConnected?: boolean;
    aeratorConnected?: boolean;
    relayState?: unknown;
    deployment?: {
      state?: "UNKNOWN" | "IN_WATER" | "OUT_OF_WATER";
      active?: boolean;
      startedAt?: number;
      endedAt?: number;
      updatedAt?: number;
    };
  };
  prediction?: {
    do_next?: number;
    horizon_min?: number;
  };
};

type Tab = "monitor" | "history";

const score = (r?: Row) => {
  if (!r) return undefined;

  if (typeof r.index === "number") return r.index;

  if (
    typeof r.do === "number" &&
    typeof r.temp === "number" &&
    typeof r.ph === "number"
  ) {
    return computeIndex(r.do, r.temp, r.ph);
  }

  return undefined;
};

const formatTime = (ts?: number) => {
  if (!ts) return "-";

  return new Date(ts).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const parameters: ParamKey[] = [
  "index",
  "do",
  "temp",
  "ph",
];

export default function DevicePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data, error } = useValue<Data>(
    `publicDevices/${id}`
  );

  const [tab, setTab] = useState<Tab>("monitor");

  const now = useNow(1000);

  if (data === undefined) {
    return (
      <main className="public-loading">
        Memuat data kapal...
      </main>
    );
  }

  const latest = data?.latest;

  const seen =
    data?.status?.last_seen ?? latest?.ts;

  const online = isOnline(
    data?.status?.mainConnected,
    seen,
    now,
    ONLINE_THRESHOLD_SEC
  );

  const index = score(latest);

  const thresholds = normalizeThresholds(data?.config?.displayThresholds);

  const quality =
    index != null
      ? classify(index, thresholds)
      : (latest?.class ?? "-");

  const relay = data?.status?.relayState;

  const deploymentState = data?.status?.deployment?.state ?? "UNKNOWN";
  const isInWater = deploymentState === "IN_WATER";
  const isOutOfWater = deploymentState === "OUT_OF_WATER";

  const deploymentBadge = isInWater
    ? { label: "Sedang di Air", className: "deploy-badge deploy-in-water" }
    : isOutOfWater
    ? { label: "Tidak di Air", className: "deploy-badge deploy-out-water" }
    : { label: "Status Belum Diatur", className: "deploy-badge deploy-unknown" };

  const rows = Object.values(
    data?.history ?? {}
  )
    .filter((r) => r.ts != null)
    .sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0))
    .slice(0, 100);

  const ascending = [...rows].reverse();

  const chartData: HistoryItem[] = ascending
    .filter(
      (r) =>
        typeof r.do === "number" &&
        typeof r.temp === "number" &&
        typeof r.ph === "number"
    )
    .map((r) => ({
      ts: r.ts ?? 0,
      do: r.do!,
      temp: r.temp!,
      ph: r.ph!,
      index: score(r) ?? 0,
    }));

  const chartLatest =
    chartData[chartData.length - 1];

  function exportCsv() {
    const header =
      "waktu_wib,do_mgL,suhu_C,ph,indeks,kategori_asli,kategori_tampilan,ts_ms";

    const lines = ascending.map((r) => {
      const idx = score(r);
      const originalClass = r.class ?? (idx != null ? classify(idx) : "");
      const displayClass = idx != null ? classify(idx, thresholds) : originalClass;

      return [
        formatTime(r.ts),
        r.do ?? "",
        r.temp ?? "",
        r.ph ?? "",
        idx?.toFixed(1) ?? "",
        originalClass,
        displayClass,
        r.ts ?? "",
      ].join(",");
    });

    const csv = "\uFEFF" + [
      header,
      ...lines,
    ].join("\n");

    const href = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      })
    );

    const a = document.createElement("a");

    a.href = href;
    a.download = `riwayat-${id}.csv`;
    a.click();

    URL.revokeObjectURL(href);
  }

  const name =
    data?.profile?.name ?? id;

  const description =
    data?.profile?.description ??
    "Monitoring kualitas air";

  const qLower = quality.toLowerCase();
  const qualityClass =
    qLower === "sangat baik" || qLower === "baik" || qLower === "optimal"
      ? "good"
      : qLower === "buruk" || qLower === "kritis"
        ? "critical"
        : "warning";

  const card = "public-info-card";

  return (
    <main className="public-page">

      {/* HEADER */}
      <header className="public-hero">

        <div className="public-hero-top">
          <div>
            <div className="public-eyebrow">
              SWARM AERATOR · PUBLIC DEVICE VIEW
            </div>

            <h1>{name}</h1>

            <div className="public-subtitle">
              {description}

              <span
                className={`public-status ${
                  online ? "online" : "offline"
                }`}
              >
                <span />
                {online ? "Online" : "Offline"}
              </span>

              <span className={deploymentBadge.className}>
                <i className="deploy-dot" />
                {deploymentBadge.label}
              </span>
            </div>
          </div>
        </div>

        <div className="public-score">
          <strong>
            {index != null ? index.toFixed(1) : "-"}
          </strong>

          <div>
            <span>/ 100</span>
            <span className={`quality-text ${qualityClass}`}>
              · {quality}
            </span>
          </div>
        </div>
      </header>

      {error && (
        <div className="public-error">
          Gagal membaca data: {error}
        </div>
      )}

      {!isFirebaseConfigured && (
        <div className="public-error">
          Firebase belum dikonfigurasi.
        </div>
      )}

      {/* NAVIGATION */}
      <nav className="public-tabs">
        <button
          className={tab === "monitor" ? "active" : ""}
          onClick={() => setTab("monitor")}
        >
          Monitoring
        </button>

        <button
          className={tab === "history" ? "active" : ""}
          onClick={() => setTab("history")}
        >
          Riwayat
        </button>
      </nav>

      {/* MONITORING */}
      {tab === "monitor" && (
        <div className="public-content">

          {!isInWater && (
            <div className="public-deploy-notice">
              {isOutOfWater
                ? `Kapal sedang tidak berada di air. Nilai yang ditampilkan merupakan data terakhir yang valid (${formatTime(latest?.ts)} WIB).`
                : "Status operasional kapal belum diatur oleh admin."}
            </div>
          )}

          <div className="public-metric-grid">

            <MetricCard
              label="DO"
              value={latest?.do}
              unit="mg/L"
              decimals={2}
            />

            <MetricCard
              label="Suhu air"
              value={latest?.temp}
              unit="°C"
              decimals={1}
            />

            <MetricCard
              label="pH air"
              value={latest?.ph}
              unit="pH"
              decimals={2}
            />

          </div>

          <div className="public-info-grid">

            <section className={card}>
              <h3>Status Aerator</h3>

              <p>
                <strong>
                  {relayText(relay)}
                </strong>
                {" · "}
                {data?.status?.aeratorConnected
                  ? "Perangkat terpantau"
                  : "Perangkat belum terhubung"}
              </p>
            </section>

            <section className={card}>
              <h3>Prediksi DO</h3>

              <p>
                {data?.prediction?.do_next != null
                  ? `${data.prediction.do_next} mg/L dalam ${
                      data.prediction.horizon_min ?? "?"
                    } menit`
                  : "Prediksi belum tersedia"}
              </p>
            </section>

          </div>

          <div className="public-footer">
            SWARM Aerator · Public Device Monitoring
          </div>

        </div>
      )}

      {/* HISTORY */}
      {tab === "history" && (
        <div className="public-content">

          <section className="public-history-panel">

            <div className="public-history-heading">
              <div>
                <h2>Visualisasi Riwayat Sensor</h2>

                <p>
                  {chartData.length} pembacaan tersedia
                </p>
              </div>

              <button
                className="public-export-button"
                onClick={exportCsv}
                disabled={!rows.length}
              >
                <Download size={15} />
                Ekspor CSV
              </button>
            </div>

            {chartData.length > 0 && chartLatest ? (
              <div className="public-chart-grid">
                {parameters.map((param) => (
                  <MiniParamChart
                    key={param}
                    param={param}
                    data={chartData}
                    currentVal={chartLatest[param]}
                  />
                ))}
              </div>
            ) : (
              <div className="public-empty">
                Belum ada pembacaan untuk ditampilkan.
              </div>
            )}

          </section>

          <section className="public-history-panel">

            <div className="public-history-heading">
              <div>
                <h2>Data Pengukuran</h2>
                <p>
                  {rows.length} catatan · Urut dari pembacaan terbaru
                </p>
              </div>
            </div>

            {rows.length > 0 ? (
              <div className="public-table-scroll">
                <table className="public-table">
                  <thead>
                    <tr>
                      <th>Waktu</th>
                      <th>DO</th>
                      <th>Suhu</th>
                      <th>pH</th>
                      <th>Indeks Kualitas</th>
                      <th>Kualitas Air</th>
                      <th>Status Data</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rows.map((r, i) => {
                      const idx = score(r);

                      const cls =
                        idx != null
                          ? classify(idx, thresholds)
                          : (r.class ?? "-");

                      return (
                        <tr key={`${r.ts}-${i}`}>
                          <td>
                            {formatTime(r.ts)} WIB
                          </td>

                          <td>
                            {r.do?.toFixed(2) ?? "-"}
                            <small> mg/L</small>
                          </td>

                          <td>
                            {r.temp?.toFixed(1) ?? "-"}
                            <small> °C</small>
                          </td>

                          <td>
                            {r.ph?.toFixed(2) ?? "-"}
                          </td>

                          <td>
                            {idx?.toFixed(1) ?? "-"}
                            <small> /100</small>
                          </td>

                          <td>
                            <span className="public-quality-tag">
                              {cls}
                            </span>
                          </td>

                          <td>
                            <span className="public-valid">
                              <span />
                              Valid
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="public-empty">
                Belum ada riwayat pembacaan.
              </div>
            )}

            <div className="public-table-footer">
              Menampilkan maksimum 100 pembacaan terbaru.
            </div>

          </section>

        </div>
      )}

    </main>
  );
}


/* METRIC CARD */

function MetricCard({
  label,
  value,
  unit,
  decimals,
}: {
  label: string;
  value?: number;
  unit: string;
  decimals: number;
}) {
  return (
    <section className="public-metric-card">
      <span>{label}</span>

      <strong>
        {value != null
          ? value.toFixed(decimals)
          : "-"}
      </strong>

      <small>{unit}</small>
    </section>
  );
}