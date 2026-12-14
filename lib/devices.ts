"use client";
import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { getFirebase } from "./firebase";

export type Device = { name?: string; active?: boolean; mainAuthUid?: string };

/** Nilai realtime sebuah path. undefined = memuat, null = kosong. */
export function useValue<T>(path: string) {
  const [data, setData] = useState<T | null | undefined>(undefined);
  const [error, setError] = useState("");
  useEffect(() => {
    const fb = getFirebase();
    setData(undefined); setError("");
    if (!fb) { setData(null); return; }
    return onValue(ref(fb.db, path), (s) => setData(s.val()), (e) => { setError(e.message); setData(null); });
  }, [path]);
  return { data, error };
}
export const relayOn = (v: unknown) => v === true || v === "ON" || v === 1;

/** "UNKNOWN" atau kosong berarti belum ada laporan. */
export const relayText = (v: unknown) => (v === undefined || v === null || v === "UNKNOWN" ? "Belum ada laporan" : relayOn(v) ? "Menyala" : "Mati");

/** connected=false selalu offline; bila ada waktu data, harus masih baru. */
export const isOnline = (connected: boolean | undefined, ts: number | undefined, now: number, limitSec: number) =>
  connected !== false && (ts ? now - ts < limitSec * 1000 : connected === true);
