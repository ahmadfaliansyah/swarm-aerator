"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { useValue, relayText, isOnline } from "@/lib/devices";
import { classify, computeIndex } from "@/lib/fis";
import { ONLINE_THRESHOLD_SEC, isFirebaseConfigured } from "@/lib/firebase";
import { useNow } from "@/hooks/useNow";

type Row = { do?: number; temp?: number; ph?: number; index?: number; class?: string; ts?: number };
type Data = {
  profile?: { name?: string; description?: string };
  latest?: Row;
  history?: Record<string, Row>;
  status?: { last_seen?: number; mainConnected?: boolean; aeratorConnected?: boolean; relayState?: unknown };
  prediction?: { do_next?: number; horizon_min?: number };
};
const time = (t?: number) => (t ? new Date(t).toLocaleString("id-ID") : "-");
const score = (r: Row) => r.index ?? (r.do != null && r.temp != null && r.ph != null ? computeIndex(r.do, r.temp, r.ph) : undefined);

export default function DevicePage() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useValue<Data>(`publicDevices/${id}`);
  const [tab, setTab] = useState<"monitor" | "history">("monitor");
  const now = useNow(1000);

  if (data === undefined) return <p className="p-8 text-center">Memuat data kapal…</p>;
  const latest = data?.latest;
  const seen = data?.status?.last_seen ?? latest?.ts;
  const online = isOnline(data?.status?.mainConnected, seen, now, ONLINE_THRESHOLD_SEC);
  const index = latest ? score(latest) : undefined;
  const relay = data?.status?.relayState;
  const rows = Object.values(data?.history ?? {}).sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0)).slice(0, 100);
  const asc = [...rows].reverse();
  function exportCsv() {
    const csv = ["waktu,do,suhu,ph,indeks", ...asc.map((r) => [r.ts ? new Date(r.ts).toISOString() : "", r.do, r.temp, r.ph, score(r)?.toFixed(1)].join(","))].join("\n");
    const href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href, download: `riwayat-${id}.csv` }).click();
    URL.revokeObjectURL(href);
  }
  const card = "rounded-2xl border border-slate-200 bg-white p-4";

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-6">
      <header className="rounded-3xl bg-[#102c4e] p-6 text-white">
        <h1 className="text-2xl font-bold">{data?.profile?.name ?? id}</h1>
        <p>{data?.profile?.description}</p>
        <p className="text-sm opacity-80">{online ? "Online" : "Offline"}, data terakhir {time(seen)}</p>
        <p className="mt-6 text-6xl font-extrabold">{index?.toFixed(0) ?? "-"}<span className="text-lg font-medium"> / 100</span></p>
        <p>{index != null ? `Kualitas air: ${latest?.class ?? classify(index)}` : "Data sensor belum tersedia"}</p>
      </header>
      {error && <p className="mt-3 text-red-700">Gagal membaca data: {error}</p>}
      {!isFirebaseConfigured && <p className="mt-3 text-amber-700">Firebase belum dikonfigurasi (.env.local).</p>}
      <nav className="my-4 grid grid-cols-2 gap-2">
        {([["monitor", "Monitoring"], ["history", "Riwayat"]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-xl py-3 font-semibold ${tab === k ? "bg-[#1677e8] text-white" : "bg-white"}`}>{label}</button>
        ))}
      </nav>
      {tab === "monitor" ? (
        <div className="grid grid-cols-3 gap-3">
          {[["DO", latest?.do, "mg/L"], ["Suhu", latest?.temp, "°C"], ["pH", latest?.ph, ""]].map(([l, v, u]) => (
            <div key={String(l)} className={card}><small>{l}</small><p className="text-2xl font-bold">{v ?? "-"}</p><small>{u}</small></div>
          ))}
          <div className={`${card} col-span-3`}>Aerator: <strong>{relayText(relay)}</strong> ({data?.status?.aeratorConnected ? "terhubung" : "tidak terhubung"})</div>
          <div className={`${card} col-span-3`}>Prediksi DO: <strong>{data?.prediction?.do_next != null ? `${data.prediction.do_next} mg/L dalam ${data.prediction.horizon_min ?? "?"} menit` : "Belum tersedia"}</strong></div>
        </div>
      ) : rows.length === 0 ? (
        <p className={card}>Belum ada riwayat. Data muncul setelah perangkat mengirim pembacaan.</p>
      ) : (
        <div className={card}>
          {([["do", "DO (mg/L)"], ["temp", "Suhu (°C)"], ["ph", "pH"]] as const).map(([k, label]) => <Trend key={k} label={label} values={asc.flatMap((r) => (r[k] != null ? [r[k]!] : []))} />)}
          <button onClick={exportCsv} className="my-3 rounded-lg border border-slate-300 px-3 py-2 text-sm">Unduh CSV</button>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th>Waktu</th><th>DO</th><th>Suhu</th><th>pH</th><th>Indeks</th></tr></thead>
              <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-slate-100"><td className="py-2">{time(r.ts)}</td><td>{r.do}</td><td>{r.temp}</td><td>{r.ph}</td><td>{score(r)?.toFixed(0)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}

function Trend({ label, values }: { label: string; values: number[] }) {
  if (values.length < 2) return null;
  const min = Math.min(...values), span = Math.max(...values) - min || 1;
  return (
    <figure className="mb-3">
      <figcaption className="text-sm">{label}: {min} sampai {Math.max(...values)}</figcaption>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ width: "100%", height: 80, color: "#1677e8" }}>
        <polyline vectorEffect="non-scaling-stroke" points={values.map((v, i) => `${(i / (values.length - 1)) * 100},${38 - ((v - min) / span) * 36}`).join(" ")} />
      </svg>
    </figure>
  );
}
