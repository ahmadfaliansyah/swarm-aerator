 "use client";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSwarm } from "@/components/SwarmDataProvider";
import { fmtFull, styleFor } from "@/lib/quality";
import { Download, Search } from "lucide-react";
export default function HistoryPage(){
 const {history,ready,error}=useSwarm(); const [query,setQuery]=useState(""); const [tab,setTab]=useState<"measurement"|"activity">("measurement");
 const rows=useMemo(()=>[...history].reverse().filter(r=>`${fmtFull(r.ts)} ${r.do} ${r.temp} ${r.ph} ${r.index} ${r.class}`.toLowerCase().includes(query.toLowerCase())),[history,query]);
 function exportCsv(){const header="waktu_wib,do_mgL,suhu_C,ph,indeks,kelas,ts_ms";const lines=rows.map(r=>[fmtFull(r.ts),r.do,r.temp,r.ph,r.index,r.class,r.ts].join(","));const url=URL.createObjectURL(new Blob(["\\uFEFF"+[header,...lines].join("\\n")],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="riwayat_swarm_aerator.csv";a.click();URL.revokeObjectURL(url)}
 return <AppShell active="history" title="Riwayat" subtitle="Telusuri rekaman pengukuran dan aktivitas sistem">
  <div className="history-toolbar"><div className="tabs"><button className={tab==="measurement"?"active":""} onClick={()=>setTab("measurement")}>Riwayat Pengukuran</button><button className={tab==="activity"?"active":""} onClick={()=>setTab("activity")}>Aktivitas Sistem</button></div>{tab==="measurement"&&<button className="button button-secondary" onClick={exportCsv} disabled={!rows.length}><Download/> Ekspor CSV</button>}</div>
  {error&&<div className="panel" style={{marginBottom:14,color:"#b94d4d"}}>{error}</div>}
  <div className="panel history-panel"><div className="table-toolbar"><div><h2>{tab==="measurement"?"Data Pengukuran":"Aktivitas Sistem"}</h2><p>{tab==="measurement"?(ready?`${rows.length} catatan ditampilkan · Data realtime`:"Memuat data…"):"Log aktivitas belum tersedia pada kontrak Firebase saat ini."}</p></div>{tab==="measurement"&&<div className="search-box"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari catatan..."/></div>}</div>
   {tab==="measurement"?<>
    <div className="table-scroll"><table><thead><tr><th>Waktu</th><th>DO</th><th>Suhu</th><th>pH</th><th>Kualitas Air</th><th>Status</th></tr></thead><tbody>{rows.map((r,i)=><tr key={`${r.ts}-${i}`}><td className="time-cell">{fmtFull(r.ts)} WIB</td><td>{r.do.toFixed(2)} <small>mg/L</small></td><td>{r.temp.toFixed(1)} <small>°C</small></td><td>{r.ph.toFixed(2)}</td><td><span className={`quality-tag ${styleFor(r.class).badge}`}>{r.class}</span></td><td><span className="status-pill status-ok"><span/> Valid</span></td></tr>)}</tbody></table></div>
    {!rows.length&&<div className="empty-state">{ready?"Belum ada catatan yang cocok atau data riwayat masih kosong.":"Memuat riwayat…"}</div>}
    <div className="table-footer">Data diambil dari Firebase Realtime Database. Menampilkan maksimum 100 pembacaan terbaru.</div>
   </>:<div className="empty-state">Belum ada node log aktivitas pada struktur Firebase yang digunakan. Halaman ini siap menampilkan log setelah event koneksi, kontrol aerator, dan perubahan mode disimpan ke database.</div>}
  </div>
 </AppShell>
}
