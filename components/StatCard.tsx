import type { ElementType } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  hint?: string;
  icon: ElementType;
  iconBgClass: string;
  iconTextClass: string;
  highlight?: boolean; // kartu kondisi: nilai berwarna sesuai kelas
}

export default function StatCard({ title, value, unit, hint, icon: Icon, iconBgClass, iconTextClass, highlight }: StatCardProps) {
  return (
    <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
      <div className="flex justify-between items-start mb-4 relative">
        <div className={`p-3 rounded-xl group-hover:scale-110 transition-transform ${iconBgClass} ${iconTextClass}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <p className="text-slate-500 text-sm font-medium relative">{title}</p>
      <p className={`text-3xl font-bold mt-1 relative ${highlight ? iconTextClass : "text-slate-800"}`}>
        {value}
        {unit && <span className="text-lg text-slate-400 ml-1">{unit}</span>}
      </p>
      {hint && <p className="text-xs text-slate-400 mt-2 relative">{hint}</p>}
    </div>
  );
}
