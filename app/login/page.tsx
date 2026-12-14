"use client";
import { FormEvent,useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Waves,ArrowRight,Lock,Mail } from "lucide-react";
function friendlyError(code:string){if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-email"].includes(code))return "Email atau kata sandi salah. Silakan periksa kembali.";if(code==="auth/too-many-requests")return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";if(code==="auth/network-request-failed")return "Tidak ada koneksi internet.";return "Gagal masuk. Periksa konfigurasi Firebase dan coba lagi."}
export default function LoginPage(){
 const {user,loading:authLoading,demo,login}=useAuth();const router=useRouter();
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{if(!authLoading&&user)router.replace("/")},[authLoading,user,router]);
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError("");try{await login(email.trim(),password);router.replace("/")}catch(err){const code=typeof err==="object"&&err&&"code"in err?String((err as {code:unknown}).code):"";setError(friendlyError(code))}finally{setBusy(false)}}
 return <main className="login-page"><div className="login-decoration decoration-one"/><div className="login-decoration decoration-two"/>
  <section className="login-card"><div className="brand-mark large-mark">S</div><p className="eyebrow">SWARM-AERATOR SYSTEM</p><h1>Selamat datang</h1><p className="login-description">Masuk untuk memantau kondisi perairan dan perangkat USV.</p>
   {demo&&<div className="reference-note" style={{marginBottom:14}}><strong>Mode demo aktif</strong><p>Firebase belum dikonfigurasi. Email dan kata sandi apa pun dapat digunakan untuk masuk ke data simulasi.</p></div>}
   {error&&<p className="form-error">{error}</p>}
   <form onSubmit={submit} className="login-form"><label htmlFor="email">Alamat Email</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@gmail.com" autoComplete="email" required/><label htmlFor="password">Kata Sandi</label><input id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan kata sandi" autoComplete="current-password" required/><button className="button button-primary login-submit" type="submit" disabled={busy}>{busy?"Memproses…":"Masuk ke Dashboard"} <ArrowRight/></button></form>
   <p className="login-footnote">{demo?"Autentikasi demo disimpan pada sesi browser.":"Autentikasi menggunakan Firebase Authentication."}</p>
  </section><p className="login-copyright">SWARM-Aerator · Sistem Monitoring USV</p>
 </main>
}
