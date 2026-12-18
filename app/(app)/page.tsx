 "use client";
import { Overview } from "@/components/Overview";
import { PredictionCard } from "@/components/PredictionCard";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSwarm } from "@/components/SwarmDataProvider";
import { fmtFull, fmtTime, styleFor } from "@/lib/quality";
import { Activity, Thermometer, Droplets, RefreshCw, Wind } from "lucide-react";
import { DashboardCharts } from "@/components/DashboardCharts";
function getQualityTheme(cls?: string) {
  const q = cls?.toLowerCase().trim() ?? "";

  if (q === "sangat baik" || q === "baik" || q === "optimal") {
    return { color: "#16845b", track: "#e7f3ef" }; // Hijau
  }
  if (q === "cukup" || q === "sedang" || q === "kurang baik" || q === "waspada") {
    return { color: "#d97706", track: "#fef3c7" }; // Kuning / Amber
  }
  if (q === "buruk" || q === "kritis" || q === "bahaya") {
    return { color: "#dc2626", track: "#fee2e2" }; // Merah
  }
  return { color: "#64748b", track: "#f1f5f9" }; // Abu-abu (fallback)
}

export default function Dashboard() {
 const { latest, history, ready, error, demo, status, deviceId, devices } = useSwarm();
 const qualityTheme = getQualityTheme(latest?.class);
 const activeDeviceName = devices[deviceId]?.name ?? deviceId;
 const ring=latest?styleFor(latest.class):null;
 return <AppShell active="dashboard" title="Dashboard Monitoring" subtitle="Ringkasan kondisi perairan dan perangkat USV"><Overview />

  <div className="dashboard-device-context">
  <div className="dashboard-context-label">DASHBOARD PERANGKAT TERPILIH</div>
  <strong>{activeDeviceName}</strong>
  <span className="context-dot" />
  <span className="live-indicator">
    <span className="pulse-dot" />
    <b>{demo ? "Data simulasi" : "Data Firebase"}</b>
  </span>
  <span className="context-updated">
    {error
      ? `Koneksi: ${error}`
      : `Pembaruan terakhir ${latest ? fmtTime(latest.ts) : "—"}`}
  </span>
</div>
  {demo&&<div className="disclaimer"><span className="info-icon">i</span> Mode demo aktif. Hubungkan konfigurasi Firebase melalui .env.local untuk menggunakan data perangkat.</div>}
  {error&&<div className="panel" style={{color:"#b94d4d",marginBottom:14}}>Gagal membaca Firebase: {error}</div>}
  {!ready?<div className="panel">Memuat data sensor…</div>:!latest?<><div className="panel">Belum ada data sensor pada perangkat ini.</div><PredictionCard/></>:<>
   <section className="dashboard-grid dashboard-top-grid">
    <article className="quality-card">
      <div className="quality-card-header">
        <div>
          <span className="eyebrow">FUZZY LOGIC · PENILAIAN KUALITAS AIR</span>
          <h2>Kualitas Air</h2>
        </div>
        <span className="quality-tag quality-info">FIS Mamdani</span>
      </div>

      <div className="quality-result">
        <div
          className="quality-score-ring"
          style={{
            background: `conic-gradient(${qualityTheme.color} 0 ${latest.index}%, ${qualityTheme.track} ${latest.index}% 100%)`,
          }}
        >
          <div>
            <span>{latest.index.toFixed(1)}</span>
            <small>Indeks / 100</small>
          </div>
        </div>

        <div className="quality-copy">
          <h3 style={{ color: qualityTheme.color }}>{latest.class}</h3>
          <p>
            Hasil evaluasi kualitas air berdasarkan parameter DO, suhu, dan pH
            menggunakan Fuzzy Inference System Mamdani.
          </p>
        </div>
      </div>

      <div className="quality-card-footer">
        <span>
          <i className="legend-dot" /> Evaluasi berdasarkan DO, suhu, dan pH
        </span>
        <span className="updated-label">Diperbarui {fmtTime(latest.ts)}</span>
      </div>
    </article>
    <div className="metric-grid">
     <Metric label="Dissolved Oxygen (DO)" value={latest.do.toFixed(1)} unit="mg/L" icon={<Droplets/>} detail="Oksigen terlarut"/>
     <Metric label="Suhu Air" value={latest.temp.toFixed(1)} unit="°C" icon={<Thermometer/>} detail="Temperatur perairan"/>
     <Metric label="pH Air" value={latest.ph.toFixed(1)} unit="pH" icon={<Activity/>} detail="Derajat keasaman"/>
    </div>
   </section>
   <PredictionCard />
   <DashboardCharts
    history={history}
    latest={latest}
   />
   
<div className="panel">
  <div className="section-heading">
    <div>
      <h2>Ringkasan Pembacaan</h2>
      <p>Informasi data terakhir</p>
    </div>
  </div>

  <div className="summary-list">
    <div className="summary-item">
      <span>Waktu pembaruan terakhir</span>
      <strong>{fmtFull(latest.ts)} WIB</strong>
    </div>

    <div className="summary-item">
      <span>Jumlah riwayat tersedia</span>
      <strong>{history.length} pembacaan</strong>
    </div>
  </div>
</div>

  </>}
 </AppShell>;
}
function Metric({label,value,unit,icon,detail}:{label:string,value:string,unit:string,icon:React.ReactNode,detail:string}){return <article className="metric-card"><div className="metric-card-top"><span className="metric-icon metric-activity">{icon}</span><span className="quality-tag quality-good">Data</span></div><p className="metric-label">{label}</p><div className="metric-value">{value}<small>{unit}</small></div><p className="metric-detail">{detail}</p></article>}
function Device({name,desc,state}:{name:string,desc:string,state:string}){return <div className="device-row"><div className="device-icon"><Wind/></div><div className="device-copy"><strong>{name}</strong><small>{desc}</small></div><div className="device-state"><span className="status-pill status-ok"><span/>{state}</span></div></div>}
