"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { onValue, ref } from "firebase/database";
import { getFirebase, ONLINE_THRESHOLD_SEC } from "@/lib/firebase";
import { isOnline, relayText } from "@/lib/devices";
import { useNow } from "@/hooks/useNow";
import { useSwarm } from "./SwarmDataProvider";

type Info = {
  latest?: { do?: number; temp?: number; ph?: number; ts?: number };
  status?: { last_seen?: number; main?: { connected?: boolean }; aerators?: { aerator01?: { relayState?: unknown } } };
};

export function Overview() {
  const { devices, deviceId, setDeviceId } = useSwarm();
  const [info, setInfo] = useState<Record<string, Info>>({});
  const now = useNow(1000);
  const ids = Object.keys(devices);
  const key = ids.join(",");
  useEffect(() => {
    const fb = getFirebase();
    if (!fb || !key) return;
    const stops = key.split(",").flatMap((id) =>
      (["latest", "status"] as const).map((part) =>
        onValue(ref(fb.db, `devices/${id}/${part}`), (s) => setInfo((all) => ({ ...all, [id]: { ...all[id], [part]: s.val() } }))),
      ),
    );
    return () => stops.forEach((stop) => stop());
  }, [key]);
  const online = (id: string) =>
    isOnline(info[id]?.status?.main?.connected, info[id]?.status?.last_seen ?? info[id]?.latest?.ts, now, ONLINE_THRESHOLD_SEC);
  const up = ids.filter(online).length;

  return (
    <section className="panel" style={{ marginBottom: 16 }}>
      <h2>Semua kapal</h2>
      <p>Total {ids.length}, online {up}, offline {ids.length - up}</p>
      {ids.length === 0 && <p>Belum ada kapal. <Link href="/qr" className="underline">Daftarkan di Perangkat & QR</Link>.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr><th>Kapal</th><th>Koneksi</th><th>DO</th><th>Suhu</th><th>pH</th><th>Aerator</th><th>Aksi</th></tr></thead>
          <tbody>
            {ids.map((id) => {
              const l = info[id]?.latest;
              const relay = info[id]?.status?.aerators?.aerator01?.relayState;
              return (
                <tr key={id} className={`border-t border-slate-100 ${id === deviceId ? "bg-teal-50" : ""}`}>
                  <td className="py-2">{devices[id].name ?? id}</td>
                  <td>{online(id) ? "Online" : "Offline"}</td>
                  <td>{l?.do ?? "-"}</td><td>{l?.temp ?? "-"}</td><td>{l?.ph ?? "-"}</td>
                  <td>{relayText(relay)}</td>
                  <td className="whitespace-nowrap">
                    <button className="underline mr-3" onClick={() => setDeviceId(id)}>Pilih</button>
                    <Link className="underline" href={`/device/${id}`} target="_blank">Laman main</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
