"use client";
import { Area, AreaChart, CartesianGrid, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Reading } from "./SwarmDataProvider";
import { fmtFull, fmtTime } from "@/lib/quality";

interface Props {
  title: string;
  subtitle?: string;
  data: Reading[];
  dataKey: "do" | "temp" | "ph" | "index";
  color: string;
  unit?: string;
  domain?: [number | "auto", number | "auto"];
  lines?: { y: number; label: string }[];
  band?: { y1: number; y2: number };
  height?: number;
}

export default function MetricChart({ title, subtitle, data, dataKey, color, unit, domain, lines, band, height = 260 }: Props) {
  const gid = `grad-${dataKey}`;
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col" style={{ height }}>
      <div className="mb-3">
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex-1 min-h-0">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 text-sm">Belum ada data riwayat.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="ts" tickFormatter={(v: number) => fmtTime(v)} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={32} />
              <YAxis domain={domain ?? ["auto", "auto"]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                labelFormatter={(v) => fmtFull(Number(v))}
                formatter={(v) => [`${v}${unit ? " " + unit : ""}`, title]}
              />
              {band && <ReferenceArea y1={band.y1} y2={band.y2} fill="#10b981" fillOpacity={0.07} />}
              {lines?.map((l) => (
                <ReferenceLine key={l.y} y={l.y} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: l.label, position: "insideTopRight", fontSize: 10, fill: "#94a3b8" }} />
              ))}
              <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} fill={`url(#${gid})`} fillOpacity={1} name={title} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
