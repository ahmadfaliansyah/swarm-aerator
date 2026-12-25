"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { useSwarm } from "./SwarmDataProvider";
import { LayoutDashboard, History, SlidersHorizontal, Navigation, LogOut, QrCode, Waves } from "lucide-react";

const navItems = [
  { href: "/", key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/riwayat", key: "history", label: "Riwayat", icon: History },
  { href: "/control", key: "control", label: "Kontrol", icon: SlidersHorizontal },
  { href: "/navigation", key: "navigation", label: "Navigasi", icon: Navigation },
  { href: "/qr", key: "qr", label: "Perangkat", icon: QrCode },
] as const;

export function AppShell({
  children,
  active,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  active: "dashboard" | "history" | "control" | "navigation" | "qr";
  title: string;
  subtitle: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, demo, logout } = useAuth();
  const { deviceId, setDeviceId, devices } = useSwarm();

  async function signOut() {
    await logout();
    window.location.href = "/login";
  }

  const activeDeviceName = (devices[deviceId]?.name ?? deviceId).toUpperCase();

  return (
    <div className="app-layout">
      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Waves size={22} />
          </div>
          <div>
            <strong>
              SWARM<span>-</span>Aerator
            </strong>
            <small>MONITORING SYSTEM</small>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
          >
            ×
          </button>
        </div>

        <div className="workspace-label">MENU UTAMA</div>
        <nav className="side-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`nav-link ${active === item.key ? "nav-active" : ""}`}
              >
                <Icon className="nav-icon" />
                <span>{item.label}</span>
                {active === item.key && <i />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-mini-card">
            <span className="pulse-dot" />
            <div>
              <strong>Sistem aktif</strong>
              <small>{demo ? "Mode demo" : "Mode monitoring"}</small>
            </div>
          </div>
          <div className="profile-row">
            <div className="avatar">
              {(user?.email || "A").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.email || "Administrator"}</strong>
              <small>{demo ? "Pengguna demo" : "Pengguna terautentikasi"}</small>
            </div>
            <button className="logout-link" onClick={signOut} title="Keluar">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu"
          >
            <span />
            <span />
            <span />
          </button>
          <div className="breadcrumb">
            SWARM-Aerator <span>/</span> <strong>{title}</strong>
          </div>
          <div className="topbar-right">
            <select
              aria-label="Pilih perangkat"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
            >
              {Array.from(new Set([deviceId, ...Object.keys(devices)])).map((k) => (
                <option key={k} value={k}>
                  {devices[k]?.name ?? k}
                </option>
              ))}
            </select>
            <div className="top-avatar">
              {(user?.email || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">MONITORING SYSTEM / {activeDeviceName}</div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
          </div>
          {children}
          <footer className="app-footer">
            <span>© 2026 SWARM-Aerator</span>
            <span>{demo ? "Data simulasi" : "Realtime Firebase"}</span>
          </footer>
        </div>
      </main>
    </div>
  );
}