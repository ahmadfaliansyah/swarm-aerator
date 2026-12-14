"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, LayoutDashboard, LogOut, Waves } from "lucide-react";

export const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/riwayat", label: "Riwayat", icon: History },
];

export default function Sidebar({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex-col justify-between hidden md:flex z-10 shadow-sm shrink-0">
      <div>
        <div className="h-20 flex items-center px-8 border-b border-slate-100">
          <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
            <Waves className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
            SWARM<span className="text-cyan-600">Aerator</span>
          </h1>
        </div>
        <nav className="p-4 mt-4 space-y-2">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center w-full px-4 py-3 rounded-xl font-semibold transition-colors ${
                  active ? "bg-cyan-50 text-cyan-700" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={onLogout}
          className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-100 hover:cursor-pointer rounded-xl font-medium transition-colors group"
        >
          <LogOut className="w-5 h-5 mr-3 group-hover:-translate-x-1 transition-transform" />
          Logout
        </button>
      </div>
    </aside>
  );
}
