
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { onValue, ref } from "firebase/database";

import { getFirebase, ONLINE_THRESHOLD_SEC } from "@/lib/firebase";
import { isOnline, relayText } from "@/lib/devices";
import { useNow } from "@/hooks/useNow";

import { useSwarm } from "./SwarmDataProvider";

type Info = {
  latest?: {
    do?: number;
    temp?: number;
    ph?: number;
    index?: number;
    ts?: number;
  };
  status?: {
    last_seen?: number;
    main?: {
      connected?: boolean;
    };
    // aerators?: {
    //   aerator01?: {
    //     relayState?: unknown;
    //   };
    // };
  };
};

export function Overview() {
  const { devices } = useSwarm();

  const [info, setInfo] = useState<Record<string, Info>>({});
  const now = useNow(1000);

  const ids = Object.keys(devices);
  const key = ids.join(",");

  useEffect(() => {
    const fb = getFirebase();

    if (!fb || !key) return;

    const stops = key.split(",").flatMap((id) =>
      (["latest", "status"] as const).map((part) =>
        onValue(
          ref(fb.db, `devices/${id}/${part}`),
          (snapshot) =>
            setInfo((all) => ({
              ...all,
              [id]: {
                ...all[id],
                [part]: snapshot.val(),
              },
            })),
        ),
      ),
    );

    return () => stops.forEach((stop) => stop());
  }, [key]);

  const online = (id: string) =>
    isOnline(
      info[id]?.status?.main?.connected,
      info[id]?.status?.last_seen ?? info[id]?.latest?.ts,
      now,
      ONLINE_THRESHOLD_SEC,
    );

  const up = ids.filter(online).length;

  return (
    <section className="panel fleet-panel">
      <div className="table-toolbar">
        <div>
          <h2>Semua Kapal</h2>

          <p>
            Total {ids.length} perangkat terdaftar · {up} online,{" "}
            {ids.length - up} offline
          </p>
        </div>

        <span className="quality-tag quality-info">
          {up} online
        </span>
      </div>

      {ids.length === 0 ? (
        <div className="empty-state">
          Belum ada kapal terdaftar.{" "}
          <Link
            href="/qr"
            style={{ color: "var(--blue)", fontWeight: 700 }}
          >
            Daftarkan di Perangkat & QR
          </Link>
        </div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Perangkat</th>
                <th>Status</th>
                <th>DO</th>
                <th>Suhu</th>
                <th>pH</th>
                <th>Indeks Kualitas</th>
                {/* <th>Aerator</th> */}
                <th></th>
              </tr>
            </thead>

            <tbody>
              {ids.map((id) => {
                const latest = info[id]?.latest;
                // const relay =
                //   info[id]?.status?.aerators?.aerator01?.relayState;

                const isUp = online(id);

                return (
                  <tr key={id}>
                    <td>
                      <strong>{devices[id]?.name ?? id}</strong>
                      <small className="fleet-id">{id}</small>
                    </td>

                    <td>
                      <span
                        className={`status-pill ${
                          isUp ? "status-ok" : "status-warning"
                        }`}
                      >
                        <span />
                        {isUp ? "Online" : "Offline"}
                      </span>
                    </td>

                    <td>
                      {typeof latest?.do === "number" ? (
                        <>
                          {latest.do.toFixed(1)} <small>mg/L</small>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>
                      {typeof latest?.temp === "number" ? (
                        <>
                          {latest.temp.toFixed(1)} <small>°C</small>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>
                      {typeof latest?.ph === "number"
                        ? latest.ph.toFixed(2)
                        : "—"}
                    </td>

                    <td>
                      <strong>
                        {typeof latest?.index === "number"
                          ? latest.index.toFixed(1)
                          : "—"}
                      </strong>
                    </td>

                    {/* <td>
                      {relayText(relay)}
                    </td> */}

                    <td>
                      <Link
                        className="button button-secondary button-small"
                        href={`/device/${id}`}
                        target="_blank"
                      >
                        Lihat
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
