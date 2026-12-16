 "use client";
import { useEffect,useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSwarm } from "@/components/SwarmDataProvider";
import { ONLINE_THRESHOLD_SEC } from "@/lib/firebase";
import { useNow } from "@/hooks/useNow";
import { Fan, Radio, Cpu, Gamepad2 } from "lucide-react";
export default function ControlPage(){
 const {deviceId,mode,setMode,control,status,setAerator,latest}=useSwarm(); const now=useNow(1000);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const [thresholds,setThresholds]=useState({do:"5.0",temperature:"32",phMin:"6.5",phMax:"8.5"});
 const [saved,setSaved]=useState(false);
 const online=typeof status?.last_seen==="number"&&now-status.last_seen<ONLINE_THRESHOLD_SEC*1000;
 const on=control?.aerator??false; const actual=status?.aerator_state;
 async function toggle(){setBusy(true);setError("");try{await setAerator(!on)}catch(e){setError(e instanceof Error?e.message:"Gagal mengirim perintah.")}finally{setBusy(false)}}
 const update=(k:keyof typeof thresholds,v:string)=>{setThresholds(s=>({...s,[k]:v}));setSaved(false)};
 return <AppShell active="control" title="Kontrol & Pengaturan" subtitle="Pantau perangkat dan kelola pengaturan sistem">
  <div className="control-grid">
   <section className="panel control-main-panel"><div className="section-heading"><div><h2>Kontrol Aerator</h2><p>Pengoperasian aktuator melalui Firebase</p></div><span className={`status-pill ${on?"status-ok":"status-neutral"}`}><span/>{on?"Aerator aktif":"Aerator mati"}</span></div>
    <div className="mode-switch"><div><strong>Mode Operasi</strong><p>Pengoperasian aerator manual</p></div><div className="segmented-control">{(["MANUAL","AUTO"] as const).map(m=><button key={m} className={mode===m?"selected":""} onClick={()=>setMode(m).catch(e=>setError(e.message))}>{m==="AUTO"?"Automatic":"Manual"}</button>)}</div></div>
    <div className={`aerator-control-visual ${on?"is-on":""}`}><div className="fan-symbol"><Fan/></div><span className="eyebrow">STATUS AERATOR</span><h3>{on?"Sedang Beroperasi":"Tidak Beroperasi"}</h3><p>{actual===undefined?"Menunggu laporan status perangkat":actual===on?"Status perangkat terkonfirmasi":"Menunggu konfirmasi perangkat"}</p>
     <button className={`button ${on?"button-danger":"button-primary"} aerator-toggle`} onClick={toggle} disabled={busy||mode==="AUTO"}>{busy?"Mengirim…":on?"Matikan Aerator":"Nyalakan Aerator"}</button>
    </div>
    {error&&<p className="form-error">{error}</p>}
    {!online&&<p className="small-note" style={{marginTop:10,color:"#a66b15"}}>Controller offline atau belum mengirim heartbeat. Perintah disimpan di Firebase dan akan diproses saat controller membaca perintah.</p>}
    <p className="disclaimer"><span className="info-icon">i</span> Perintah ditulis ke devices/{deviceId}/control. Pastikan firmware controller membaca path tersebut.</p>
   </section>
   <section className="panel"><div className="section-heading"><div><h2>Status Koneksi</h2><p>Kondisi komunikasi perangkat</p></div></div>
    <Device icon={<Radio/>} name="Node Sensor" desc="Sensor DO, suhu, dan pH" state={online?"Terhubung":"Offline"} detail={online?"Online":"Tidak ada heartbeat terbaru"}/>
    <Device icon={<Cpu/>} name="Node Aerator" desc="Pengendali aktuator" state={actual===undefined?"Belum ada laporan":actual?"Terhubung":"Standby"} detail={actual===undefined?"Menunggu status":"Status perangkat"}/>
    <Device icon={<Gamepad2/>} name="Gamepad" desc="Kontrol gerak USV" state="Belum diverifikasi" detail="Tidak terintegrasi pada web"/>
    <p className="small-note">Pembacaan sensor terakhir: {latest?new Date(latest.ts).toLocaleString("id-ID"):"Belum tersedia"}.</p>
   </section>
   </div>
 </AppShell>
}
function Device({icon,name,desc,state,detail}:{icon:React.ReactNode,name:string,desc:string,state:string,detail:string}){return <div className="device-row"><div className="device-icon">{icon}</div><div className="device-copy"><strong>{name}</strong><small>{desc}</small></div><div className="device-state"><span className={`status-pill ${state==="Terhubung"?"status-ok":"status-neutral"}`}><span/>{state}</span><small>{detail}</small></div></div>}
