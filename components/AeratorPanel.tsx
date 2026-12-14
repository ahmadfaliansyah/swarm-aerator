"use client";
import { useState } from "react";
import { Fan, Power } from "lucide-react";
import { useSwarm } from "./SwarmDataProvider";
import { ONLINE_THRESHOLD_SEC } from "@/lib/firebase";
import { useNow } from "@/hooks/useNow";

export default function AeratorPanel() {
  const { control, status, setAerator } = useSwarm();
  const now = useNow(1000);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const commanded = control?.aerator ?? false;
  const actual = status?.aerator_state;
  const confirmed = actual === undefined ? null : actual === commanded;
  const online = typeof status?.last_seen === "number" && now - status.last_seen < ONLINE_THRESHOLD_SEC * 1000;

  const toggle = async () => {
    setBusy(true);
    setErr(null);
    try {
      await setAerator(!commanded);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal mengirim perintah.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col gap-5">
      <div className="flex items-center">
        <div className="p-2 bg-slate-100 rounded-lg mr-3">
          <Fan className={`w-5 h-5 ${actual ? "text-cyan-600 animate-spin" : "text-slate-400"}`} />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Kontrol Aerator</h3>
      </div>
      <p className="text-slate-500 text-sm">
        Nyalakan atau matikan aerator secara manual. Perintah dikirim ke Firebase dan dijalankan oleh controller.
      </p>

      <dl className="text-sm space-y-2">
        <div className="flex justify-between">
          <dt className="text-slate-500">Perintah terakhir</dt>
          <dd className={`font-bold ${commanded ? "text-cyan-700" : "text-slate-600"}`}>{commanded ? "ON" : "OFF"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Kondisi aktual (dari perangkat)</dt>
          <dd className="font-bold text-slate-700">{actual === undefined ? "Belum ada laporan" : actual ? "ON" : "OFF"}</dd>
        </div>
      </dl>

      {!online && (
        <p className="text-xs bg-amber-50 text-amber-700 border border-amber-100 rounded-lg p-3">
          Controller sedang offline. Perintah tetap tersimpan dan baru dijalankan saat controller terhubung kembali.
        </p>
      )}
      {confirmed === false && online && (
        <p className="text-xs bg-sky-50 text-sky-700 border border-sky-100 rounded-lg p-3 animate-pulse">Menunggu konfirmasi dari perangkat…</p>
      )}
      {err && <p className="text-xs bg-red-50 text-red-600 border border-red-100 rounded-lg p-3">{err}</p>}

      <button
        onClick={toggle}
        disabled={busy}
        className={`relative w-full py-4 rounded-xl font-bold flex justify-center items-center transition-all duration-300 disabled:opacity-60 ${
          commanded ? "bg-slate-800 hover:bg-slate-900 text-white" : "bg-cyan-600 hover:bg-cyan-700 text-white shadow-lg shadow-cyan-600/20"
        }`}
      >
        <Power className={`w-5 h-5 mr-2 ${commanded ? "text-red-400" : "text-white"}`} />
        {busy ? "Mengirim…" : commanded ? "Matikan Aerator" : "Nyalakan Aerator"}
      </button>
    </div>
  );
}
