"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Waves, Wifi, WifiOff } from "lucide-react";
import { ONLINE_THRESHOLD_SEC } from "@/lib/firebase";
import { fmtAgo } from "@/lib/quality";
import { useNow } from "@/hooks/useNow";
import { useSwarm } from "./SwarmDataProvider";
import { NAV } from "./Sidebar";

const TITLES: Record<string, string> = { "/": "Monitoring Kondisi", "/riwayat": "Riwayat Data" };

export default function Header({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();
  const { status, ready } = useSwarm();
  const now = useNow(1000);

  const lastSeen = status?.last_seen;
  const online = typeof lastSeen === "number" && now - lastSeen < ONLINE_THRESHOLD_SEC * 1000;

  return (
    <header className="h-16 md:h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-20">
      <div className="flex items-center md:hidden">
        <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center mr-2 shadow-md">
          <Waves className="w-5 h-5 text-white" />
        </div>
        <nav className="flex gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              className={`p-2 rounded-lg ${pathname === href ? "bg-cyan-50 text-cyan-700" : "text-slate-500"}`}
            >
              <Icon className="w-5 h-5" />
            </Link>
          ))}
        </nav>
      </div>
      <div className="hidden md:block py-2">
        <h2 className="text-2xl font-bold text-slate-800">{TITLES[pathname] ?? "SWARM Aerator"}</h2>
      </div>
      <div className="flex items-center space-x-3">
        {ready && (
          <div
            className={`flex items-center px-3 sm:px-4 py-2 rounded-full text-sm font-semibold border ${
              online ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-100 text-slate-500 border-slate-200"
            }`}
            title={lastSeen ? `Terakhir terlihat ${fmtAgo(now - lastSeen)}` : "Belum ada sinyal dari controller"}
          >
            {online ? <Wifi className="w-4 h-4 sm:mr-2" /> : <WifiOff className="w-4 h-4 sm:mr-2" />}
            <span className="hidden sm:inline">
              {online ? "Controller Terhubung" : lastSeen ? `Offline · ${fmtAgo(now - lastSeen)}` : "Controller Offline"}
            </span>
          </div>
        )}
        <button onClick={onLogout} className="md:hidden p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" aria-label="Logout">
          <LogOut className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}
