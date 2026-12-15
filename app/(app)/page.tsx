 "use client";
import { Overview } from "@/components/Overview";
import { PredictionCard } from "@/components/PredictionCard";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSwarm } from "@/components/SwarmDataProvider";
import { fmtFull, fmtTime, styleFor } from "@/lib/quality";
import { Activity, Thermometer, Droplets, RefreshCw, Wind } from "lucide-react";

export default function Dashboard() {
 const {latest,history,ready,error,demo,status}=useSwarm();
 const [parameter,setParameter]=useState<"do"|"temp"|"ph">("do");
 const data=useMemo(()=>history.slice(-12),[history]);
 const labels={do:{title:"Dissolved Oxygen (DO)",unit:"mg/L"},temp:{title:"Suhu Air",unit:"°C"},ph:{title:"pH Air",unit:"pH"}};
 const values=data.map(r=>r[parameter]); const min=Math.min(...values,0), max=Math.max(...values,1);
 const points=values.map((v,i)=>`${38+i/Math.max(values.length-1,1)*690},${22+(max-v)/(max-min||1)*150}`).join(" ");
 const ring=latest?styleFor(latest.class):null;
 return <AppShell active="dashboard" title="Dashboard Monitoring" subtitle="Ringkasan kondisi perairan dan perangkat USV"><Overview />
  <div className="dashboard-toolbar"><div className="live-indicator"><span className="pulse-dot"/>{demo?"Data simulasi":"Data Firebase"} <span className="muted">• Pembaruan terakhir {latest?fmtTime(latest.ts):"—"}</span></div><span className="small-note">{error?`Koneksi: ${error}`:status?.last_seen?`Controller aktifitas terakhir tercatat`:"Menunggu data perangkat"}</span></div>
  {demo&&<div className="disclaimer"><span className="info-icon">i</span> Mode demo aktif. Hubungkan konfigurasi Firebase melalui .env.local untuk menggunakan data perangkat.</div>}
  {error&&<div className="panel" style={{color:"#b94d4d",marginBottom:14}}>Gagal membaca Firebase: {error}</div>}
  {!ready?<div className="panel">Memuat data sensor…</div>:!latest?<><div className="panel">Belum ada data sensor pada perangkat ini.</div><PredictionCard/></>:<>
   <section className="dashboard-grid dashboard-top-grid">
    <article className="quality-card"><div className="quality-card-header"><div><span className="eyebrow">FUZZY LOGIC · PENILAIAN KUALITAS AIR</span><h2>Kualitas Air</h2></div><span className="quality-tag quality-info">FIS Mamdani</span></div>
     <div className="quality-result"><div className="quality-score-ring" style={{background:`conic-gradient(#16845b 0 ${latest.index}%,#e7f3ef ${latest.index}% 100%)`}}><div><span>{latest.index.toFixed(1)}</span><small>Indeks / 100</small></div></div><div className="quality-copy"><h3>{latest.class}</h3><p>Hasil evaluasi kualitas air berdasarkan parameter DO, suhu, dan pH menggunakan Fuzzy Inference System Mamdani.</p></div></div>
     <div className="quality-card-footer"><span><i className="legend-dot"/> Evaluasi berdasarkan DO, suhu, dan pH</span><span className="updated-label">Diperbarui {fmtTime(latest.ts)}</span></div>
    </article>
    <div className="metric-grid">
     <Metric label="Dissolved Oxygen (DO)" value={latest.do.toFixed(1)} unit="mg/L" icon={<Droplets/>} detail="Oksigen terlarut"/>
     <Metric label="Suhu Air" value={latest.temp.toFixed(1)} unit="°C" icon={<Thermometer/>} detail="Temperatur perairan"/>
     <Metric label="pH Air" value={latest.ph.toFixed(1)} unit="pH" icon={<Activity/>} detail="Derajat keasaman"/>
    </div>
   </section>
   <PredictionCard />
   <section className="panel chart-panel"><div className="section-heading"><div><h2>Tren Parameter Air</h2><p>Perubahan pembacaan sensor dalam periode terakhir</p></div><div className="segmented-control">{(["do","temp","ph"] as const).map(p=><button key={p} className={parameter===p?"selected":""} onClick={()=>setParameter(p)}>{p==="do"?"DO":p==="temp"?"Suhu":"pH"}</button>)}</div></div>
    <div className="chart-wrap"><div className="chart-summary"><div><span>PARAMETER TERPILIH</span><strong>{labels[parameter].title}</strong></div><div className="chart-current"><strong>{latest[parameter].toFixed(1)}</strong><small>{labels[parameter].unit}</small></div></div>
    <svg className="sensor-chart" viewBox="0 0 760 205"><defs><linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0c8992" stopOpacity=".16"/><stop offset="100%" stopColor="#0c8992" stopOpacity="0"/></linearGradient></defs>{[22,72,122,172].map(y=><line key={y} x1="38" x2="728" y1={y} y2={y} className="chart-gridline"/>)}{points&&<><polygon points={`38,172 ${points} 728,172`} fill="url(#trend-fill)"/><polyline points={points} className="chart-line"/>{values.map((v,i)=><circle key={i} cx={38+i/Math.max(values.length-1,1)*690} cy={22+(max-v)/(max-min||1)*150} r="3.5" className="chart-point"><title>{v}</title></circle>)}</>}</svg></div>
   </section>
   <section className="lower-grid dashboard-grid"><div className="panel"><div className="section-heading"><div><h2>Status Perangkat</h2><p>Kondisi koneksi node pada sistem</p></div><span className="status-pill status-ok"><span/> Sistem aktif</span></div><Device name="Node Sensor" desc="Sensor DO, suhu, dan pH" state={status?.last_seen?"Terpantau":"Menunggu data"}/><Device name="Node Aerator" desc="Pengendali aktuator" state={status?.aerator_state===undefined?"Belum ada laporan":status.aerator_state?"Beroperasi":"Standby"}/></div>
    <div className="panel"><div className="section-heading"><div><h2>Ringkasan Pembacaan</h2><p>Data terakhir dari perangkat</p></div></div><p className="small-note">Waktu pembaruan terakhir</p><strong>{fmtFull(latest.ts)} WIB</strong><p className="small-note" style={{marginTop:12}}>Jumlah riwayat tersedia: {history.length} pembacaan</p></div></section>
  </>}
 </AppShell>;
}
function Metric({label,value,unit,icon,detail}:{label:string,value:string,unit:string,icon:React.ReactNode,detail:string}){return <article className="metric-card"><div className="metric-card-top"><span className="metric-icon metric-activity">{icon}</span><span className="quality-tag quality-good">Data</span></div><p className="metric-label">{label}</p><div className="metric-value">{value}<small>{unit}</small></div><p className="metric-detail">{detail}</p></article>}
function Device({name,desc,state}:{name:string,desc:string,state:string}){return <div className="device-row"><div className="device-icon"><Wind/></div><div className="device-copy"><strong>{name}</strong><small>{desc}</small></div><div className="device-state"><span className="status-pill status-ok"><span/>{state}</span></div></div>}
