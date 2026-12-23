"use client";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSwarm } from "@/components/SwarmDataProvider";
import { HistoryCharts } from "@/components/HistoryCharts";
import { classify } from "@/lib/fis";
import { fmtFull, styleFor } from "@/lib/quality";
import { Download, Search } from "lucide-react";

export default function HistoryPage() {
  const { history, ready, error, displayThresholds } = useSwarm();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"measurement" | "activity">("measurement");
  const [timeRange, setTimeRange] = useState("24h");

  const rows = useMemo(() => {
    const now = Date.now();

    const rangeMs: Record<string, number> = {
      "1h": 60 * 60 * 1000,
      "6h": 6 * 60 * 60 * 1000,
      "24h": 24 * 60 * 60 * 1000,
      "7d": 7 * 24 * 60 * 60 * 1000,
    };

    return [...history]
      .reverse()
      .map((r) => ({
        ...r,
        displayClass: classify(r.index, displayThresholds),
      }))
      .filter((r) => {
        const withinTime =
          now - r.ts <= rangeMs[timeRange] && r.ts <= now;

        const searchable = `
          ${fmtFull(r.ts)}
          ${r.do}
          ${r.temp}
          ${r.ph}
          ${r.index}
          ${r.class}
          ${r.displayClass}
        `.toLowerCase();

        return withinTime && searchable.includes(query.toLowerCase());
      });
  }, [history, query, timeRange, displayThresholds]);

  function exportCsv() {
    const header =
      "waktu_wib,do_mgL,suhu_C,ph,indeks,kategori_asli,kategori_tampilan,ts_ms";
    const lines = rows.map((r) =>
      [
        fmtFull(r.ts),
        r.do,
        r.temp,
        r.ph,
        r.index,
        r.class,
        r.displayClass,
        r.ts,
      ].join(",")
    );
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + [header, ...lines].join("\n")], {
        type: "text/csv;charset=utf-8",
      })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "riwayat_swarm_aerator.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell
      active="history"
      title="Riwayat"
      subtitle="Telusuri rekaman pengukuran dan aktivitas sistem"
    >
      <div className="history-toolbar">
        <div className="tabs">
          <button
            className={tab === "measurement" ? "active" : ""}
            onClick={() => setTab("measurement")}
          >
            Riwayat Pengukuran
          </button>
          <button
            className={tab === "activity" ? "active" : ""}
            onClick={() => setTab("activity")}
          >
            Aktivitas Sistem
          </button>
        </div>
        {tab === "measurement" && (
          <button
            className="button button-secondary"
            onClick={exportCsv}
            disabled={!rows.length}
          >
            <Download /> Ekspor CSV
          </button>
        )}
      </div>

      {error && (
        <div className="panel" style={{ marginBottom: 14, color: "#b94d4d" }}>
          {error}
        </div>
      )}

      {tab === "measurement" && <HistoryCharts history={history} />}

      <div className="panel history-panel">
        <div className="table-toolbar">
          <div>
            <h2>
              {tab === "measurement" ? "Data Pengukuran" : "Aktivitas Sistem"}
            </h2>

            <p>
              {tab === "measurement"
                ? ready
                  ? `${rows.length} catatan ditampilkan · Data realtime`
                  : "Memuat data…"
                : "Log aktivitas belum tersedia pada kontrak Firebase saat ini."}
            </p>
          </div>

          {tab === "measurement" && (
            <div className="table-tools">
              <div className="search-box">
                <Search />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari waktu atau nilai..."
                />
              </div>

              <select
                className="filter-select"
                aria-label="Rentang waktu riwayat"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <option value="1h">1 Jam</option>
                <option value="6h">6 Jam</option>
                <option value="24h">24 Jam</option>
                <option value="7d">7 Hari</option>
              </select>
            </div>
          )}
        </div>

        {tab === "measurement" ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>WAKTU</th>
                    <th>DO</th>
                    <th>SUHU</th>
                    <th>PH</th>
                    <th>INDEKS KUALITAS</th>
                    <th>KUALITAS AIR</th>
                    <th>STATUS DATA</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((r, i) => (
                    <tr key={`${r.ts}-${i}`}>
                      <td className="time-cell">{fmtFull(r.ts)} WIB</td>

                      <td>
                        <strong>{r.do.toFixed(2)}</strong> <small>mg/L</small>
                      </td>

                      <td>
                        <strong>{r.temp.toFixed(1)}</strong> <small>°C</small>
                      </td>

                      <td>
                        <strong>{r.ph.toFixed(2)}</strong>
                      </td>

                      <td>
                        <strong>{r.index.toFixed(1)}</strong> <small>/100</small>
                      </td>

                      <td>
                        <span
                          className={`quality-tag ${styleFor(r.displayClass).badge}`}
                        >
                          {r.displayClass}
                        </span>
                      </td>

                      <td>
                        <span className="status-pill status-ok">
                          <span />
                          Valid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!rows.length && (
              <div className="empty-state">
                {ready
                  ? "Belum ada catatan yang cocok atau data riwayat masih kosong."
                  : "Memuat riwayat..."}
              </div>
            )}

            <div className="table-footer">
              <span>Data diambil dari Firebase Realtime Database.</span>

              <span>
                Menampilkan maksimum 100 pembacaan terbaru pada aplikasi.
              </span>
            </div>
          </>
        ) : (
          <div className="empty-state">
            Belum ada node log aktivitas pada struktur Firebase yang digunakan.
            Halaman ini siap menampilkan log setelah event koneksi, kontrol
            aerator, dan perubahan mode disimpan ke database.
          </div>
        )}
      </div>
    </AppShell>
  );
}