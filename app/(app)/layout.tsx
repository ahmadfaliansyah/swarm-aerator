"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useValue } from "@/lib/devices";
import { isFirebaseConfigured } from "@/lib/firebase";
import { SwarmDataProvider } from "@/components/SwarmDataProvider";
export default function AppLayout({children}:{children:React.ReactNode}) {
 const {user,loading,logout}=useAuth(); const router=useRouter();
 useEffect(()=>{if(!loading&&!user) router.replace("/login")},[loading,user,router]);
 const admin=useValue<unknown>(`adminUsers/${user?.uid??"_"}`).data;
 if(user&&isFirebaseConfigured&&admin===null) return <p className="p-8 text-center">Akun ini belum terdaftar di adminUsers. <button className="underline" onClick={logout}>Keluar</button></p>;
 if(loading||!user||(isFirebaseConfigured&&!admin)) return <div className="min-h-screen flex items-center justify-center text-slate-500">Memuat…</div>;
 return <SwarmDataProvider>{children}</SwarmDataProvider>;
}
