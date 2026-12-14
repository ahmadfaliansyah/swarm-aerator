"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { useSwarm } from "./SwarmDataProvider";
import { LayoutDashboard, History, SlidersHorizontal, LogOut, QrCode } from "lucide-react";

const navItems = [
  { href: "/", key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/riwayat", key: "history", label: "Riwayat", icon: History },
  { href: "/control", key: "control", label: "Kontrol & Pengaturan", icon: SlidersHorizontal },
  { href: "/qr", key: "qr", label: "Perangkat & QR", icon: QrCode },
] as const;

export function AppShell({ children, active, title, subtitle }: { children: React.ReactNode; active: "dashboard"|"history"|"control"|"qr"; title: string; subtitle: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, demo, logout } = useAuth();
  const { deviceId, setDeviceId, devices } = useSwarm();
  async function signOut() { await logout(); window.location.href = "/login"; }
  return <div className="app-layout">
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Tutup menu" />}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark">S</div><div><strong>SWARM<span>-</span>Aerator</strong><small>MONITORING SYSTEM</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}>×</button></div>
      <div className="workspace-label">MENU UTAMA</div>
      <nav className="side-nav">{navItems.map(item => { const Icon=item.icon; return <Link key={item.key} href={item.href} onClick={()=>setMobileOpen(false)} className={`nav-link ${active===item.key?"nav-active":""}`}><Icon className="nav-icon"/><span>{item.label}</span>{active===item.key&&<i/>}</Link>})}</nav>
      <div className="sidebar-bottom"><div className="system-mini-card"><span className="pulse-dot"/><div><strong>Sistem aktif</strong><small>{demo?"Mode demo":"Mode monitoring"}</small></div></div>
        <div className="profile-row"><div className="avatar">{(user?.email||"A").charAt(0).toUpperCase()}</div><div><strong>{user?.email||"Administrator"}</strong><small>{demo?"Pengguna demo":"Pengguna terautentikasi"}</small></div><button className="logout-link" onClick={signOut} title="Keluar"><LogOut size={16}/></button></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Buka menu"><span/><span/><span/></button><div className="breadcrumb">SWARM-Aerator <span>/</span> <strong>{title}</strong></div><div className="topbar-right"><select aria-label="Pilih kapal" value={deviceId} onChange={e=>setDeviceId(e.target.value)}>{Array.from(new Set([deviceId,...Object.keys(devices)])).map(k=><option key={k} value={k}>{devices[k]?.name??k}</option>)}</select><span className="environment-tag">{demo?"DEMO ENVIRONMENT":"LIVE ENVIRONMENT"}</span><div className="top-avatar">{(user?.email||"A").charAt(0).toUpperCase()}</div></div></header>
      <div className="page-content"><div className="page-heading"><div><span className="eyebrow">MONITORING SYSTEM</span><h1>{title}</h1><p>{subtitle}</p></div><div className="heading-date"><span>LOKASI OPERASI</span><strong>Area Budidaya</strong></div></div>
        {children}<footer className="app-footer"><span>© 2026 SWARM-Aerator</span><span>{demo?"Data simulasi":"Realtime Firebase"}</span></footer>
      </div>
    </main>
  </div>;
}
