"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { limitToLast, onValue, orderByChild, query, ref, serverTimestamp, set, update, type DataSnapshot } from "firebase/database";
import { relayOn, useValue, type Device } from "@/lib/devices";
import { DEVICE_ID, getFirebase } from "@/lib/firebase";
import {
  classify,
  computeIndex,
  DEFAULT_DISPLAY_THRESHOLDS,
  normalizeThresholds,
  type DisplayThresholds,
} from "@/lib/fis";
import { useAuth } from "./AuthProvider";

export type DeploymentState = "UNKNOWN" | "IN_WATER" | "OUT_OF_WATER";

export interface DeploymentStatus {
  state: DeploymentState;
  active: boolean;
  startedAt?: number;
  endedAt?: number;
  updatedAt?: number;
  updatedBy?: string;
}

export interface Reading {
  do: number;
  temp: number;
  ph: number;
  index: number;
  class: string;
  ts: number;
}
export interface Control {
  aerator: boolean;
  by?: string;
  ts?: number;
}
export interface DeviceStatus {
  aerator_state?: boolean;
  last_seen?: number;
  deployment?: DeploymentStatus;
}
export interface Prediction {
  do_next?: number;
  ph_next?: number;
  temp_next?: number;
  water_quality?: "Optimal" | "Waspada" | "Kritis";
  alerts?: string[];
  target_ts?: number;
  horizon_min?: number;
  model?: string;
  ts?: number;
}

interface SwarmCtx {
  deviceId: string;
  setDeviceId: (id: string) => void;
  devices: Record<string, Device>;
  mode: "AUTO" | "MANUAL";
  setMode: (m: "AUTO" | "MANUAL") => Promise<void>;
  latest: Reading | null;
  history: Reading[];
  control: Control | null;
  status: DeviceStatus | null;
  deployment: DeploymentStatus;
  setDeployment: (nextState: "IN_WATER" | "OUT_OF_WATER") => Promise<void>;
  displayThresholds: DisplayThresholds;
  setDisplayThresholds: (next: Pick<DisplayThresholds, "buruk" | "kurang" | "baik">) => Promise<void>;
  prediction: Prediction | null;
  ready: boolean;
  error: string | null;
  demo: boolean;
  setAerator: (on: boolean) => Promise<void>;
}

const Ctx = createContext<SwarmCtx | null>(null);
const HISTORY_LIMIT = 100;
const DEFAULT_DEPLOYMENT: DeploymentStatus = { state: "UNKNOWN", active: false };

function normalizeDeployment(raw: unknown): DeploymentStatus {
  if (!raw || typeof raw !== "object") return DEFAULT_DEPLOYMENT;
  const obj = raw as Record<string, unknown>;
  const state: DeploymentState =
    obj.state === "IN_WATER" || obj.state === "OUT_OF_WATER" ? obj.state : "UNKNOWN";
  return {
    state,
    active: state === "IN_WATER",
    startedAt: typeof obj.startedAt === "number" ? obj.startedAt : undefined,
    endedAt: typeof obj.endedAt === "number" ? obj.endedAt : undefined,
    updatedAt: typeof obj.updatedAt === "number" ? obj.updatedAt : undefined,
    updatedBy: typeof obj.updatedBy === "string" ? obj.updatedBy : undefined,
  };
}

// Mengubah data mentah dari Firebase menjadi Reading. Jika ESP32 hanya mengirim do/temp/ph,
// indeks dan kelas dihitung di sini memakai FIS (lib/fis.ts).
function normalize(raw: Record<string, unknown> | null | undefined): Reading | null {
  if (!raw) return null;
  const d = Number(raw.do);
  const t = Number(raw.temp);
  const p = Number(raw.ph);
  if (![d, t, p].every(Number.isFinite)) return null;
  const idxRaw = Number(raw.index);
  const index = Number.isFinite(idxRaw) && raw.index !== null && raw.index !== undefined ? idxRaw : computeIndex(d, t, p);
  const cls = typeof raw.class === "string" && raw.class ? raw.class : classify(index);
  return { do: d, temp: t, ph: p, index, class: cls, ts: Number(raw.ts) || 0 };
}

export function SwarmDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const fb = getFirebase();
  const demo = !fb;

  const [latest, setLatest] = useState<Reading | null>(null);
  const [history, setHistory] = useState<Reading[]>([]);
  const [control, setControl] = useState<Control | null>(null);
  const [status, setStatus] = useState<DeviceStatus | null>(null);
  const [displayThresholds, setDisplayThresholdsState] = useState<DisplayThresholds>(DEFAULT_DISPLAY_THRESHOLDS);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [deviceId, setDeviceId] = useState(DEVICE_ID);
  const devices = useValue<Record<string, Device>>("deviceRegistry").data ?? {};
  const [mode, setModeState] = useState<"AUTO" | "MANUAL">("MANUAL");
  const setMode = useCallback(async (m: "AUTO" | "MANUAL") => {
    if (!fb) return setModeState(m);
    await set(ref(fb.db, `devices/${deviceId}/control/mode`), m);
  }, [fb, deviceId]);

  // ---------- MODE FIREBASE ----------
  useEffect(() => {
    if (!fb || !user) return;
    const base = `devices/${deviceId}`;
    setLatest(null);
    setHistory([]);
    setControl(null);
    setStatus(null);
    setDisplayThresholdsState(DEFAULT_DISPLAY_THRESHOLDS);
    setPrediction(null);
    setError(null);
    const onErr = (e: Error) => setError(e.message);
    const unsubs = [
      onValue(ref(fb.db, `${base}/latest`), (s) => { setLatest(normalize(s.val())); setReady(true); setError(null); }, onErr),
      onValue(
        query(ref(fb.db, `${base}/history`), orderByChild("ts"), limitToLast(HISTORY_LIMIT)),
        (s: DataSnapshot) => {
          const rows: Reading[] = [];
          s.forEach((c) => {
            const r = normalize(c.val());
            if (r) rows.push(r);
          });
          setHistory(rows.sort((a, b) => a.ts - b.ts));
        },
        onErr,
      ),
      onValue(ref(fb.db, `${base}/control`), (s) => { const c = s.val(); setModeState(c?.mode === "AUTO" ? "AUTO" : "MANUAL"); setControl({ aerator: c?.aerators?.aerator01?.command === "ON" }); }, onErr),
      onValue(ref(fb.db, `${base}/status`), (s) => {
        const v = s.val();
        const r = v?.aerators?.aerator01?.relayState;
        setStatus(
          v && {
            ...v,
            aerator_state: r === undefined || r === "UNKNOWN" ? undefined : relayOn(r),
            last_seen: v.main?.connected === false ? undefined : v.last_seen ?? (v.main?.connected ? Number.MAX_SAFE_INTEGER : undefined),
            deployment: normalizeDeployment(v.deployment),
          },
        );
      }, onErr),
      onValue(ref(fb.db, `${base}/config/displayThresholds`), (s) => {
        setDisplayThresholdsState(normalizeThresholds(s.val()));
      }, onErr),
      onValue(ref(fb.db, `${base}/prediction`), (s) => setPrediction(s.val() as Prediction | null), onErr),
    ];
    return () => unsubs.forEach((u) => u());
  }, [fb, user, deviceId]);

  // ---------- MODE DEMO (data simulasi) ----------
  const tick = useRef(0);
  useEffect(() => {
    if (fb) return;
    const make = (ts: number, k: number): Reading => {
      const d = 5 + 1.6 * Math.sin(k / 6) + (Math.random() - 0.5) * 0.4;
      const t = 29 + 1.8 * Math.sin(k / 10 + 1) + (Math.random() - 0.5) * 0.3;
      const p = 7.5 + 0.35 * Math.sin(k / 8 + 2) + (Math.random() - 0.5) * 0.1;
      const r = { do: +d.toFixed(2), temp: +t.toFixed(1), ph: +p.toFixed(2) };
      const index = +computeIndex(r.do, r.temp, r.ph).toFixed(1);
      return { ...r, index, class: classify(index), ts };
    };
    const now = Date.now();
    const seed: Reading[] = [];
    for (let i = 40; i >= 1; i--) seed.push(make(now - i * 5 * 60_000, tick.current++));
    const first = make(now, tick.current++);
    setHistory([...seed, first]);
    setLatest(first);
    setStatus({ aerator_state: false, last_seen: now, deployment: { state: "OUT_OF_WATER", active: false, updatedAt: now } });
    setControl({ aerator: false, by: "demo", ts: now });
    setReady(true);

    const id = setInterval(() => {
      const r = make(Date.now(), tick.current++);
      setLatest(r);
      setHistory((h) => [...h, r].slice(-HISTORY_LIMIT));
      setStatus((s) => ({ ...(s ?? {}), last_seen: r.ts }));
    }, 4000);
    return () => clearInterval(id);
  }, [fb]);

  const deployment = useMemo<DeploymentStatus>(
    () => status?.deployment ?? DEFAULT_DEPLOYMENT,
    [status?.deployment],
  );

  const setDeployment = useCallback(
    async (nextState: "IN_WATER" | "OUT_OF_WATER") => {
      const now = Date.now();
      const payload: DeploymentStatus =
        nextState === "IN_WATER"
          ? {
              state: "IN_WATER",
              active: true,
              startedAt: now,
              updatedAt: now,
              updatedBy: user?.uid ?? "admin",
            }
          : {
              state: "OUT_OF_WATER",
              active: false,
              ...(deployment.startedAt ? { startedAt: deployment.startedAt } : {}),
              endedAt: now,
              updatedAt: now,
              updatedBy: user?.uid ?? "admin",
            };

      if (!fb) {
        setStatus((s) => ({ ...(s ?? {}), deployment: payload }));
        return;
      }

      await update(ref(fb.db), {
        [`devices/${deviceId}/status/deployment`]: payload,
        [`publicDevices/${deviceId}/status/deployment`]: payload,
      });
    },
    [fb, deviceId, user?.uid, deployment.startedAt],
  );

  const setDisplayThresholds = useCallback(
    async (next: Pick<DisplayThresholds, "buruk" | "kurang" | "baik">) => {
      const payload: DisplayThresholds = {
        buruk: next.buruk,
        kurang: next.kurang,
        baik: next.baik,
        updatedAt: Date.now(),
        updatedBy: user?.uid ?? "admin",
      };

      if (!fb) {
        setDisplayThresholdsState(payload);
        return;
      }

      await update(ref(fb.db), {
        [`devices/${deviceId}/config/displayThresholds`]: payload,
        [`publicDevices/${deviceId}/config/displayThresholds`]: payload,
      });
    },
    [fb, deviceId, user?.uid],
  );

  const setAerator = useCallback(
    async (on: boolean) => {
      if (!fb) {
        setControl({ aerator: on, by: "demo", ts: Date.now() });
        setTimeout(() => setStatus((s) => ({ ...(s ?? {}), aerator_state: on })), 1200);
        return;
      }
      await update(ref(fb.db, `devices/${deviceId}/control/aerators/aerator01`), {
        command: on ? "ON" : "OFF",
        commandId: crypto.randomUUID(),
        updatedAt: serverTimestamp(),
      });
    },
    [fb, deviceId],
  );

  const value = useMemo(
    () => ({
      deviceId,
      setDeviceId,
      devices,
      mode,
      setMode,
      latest,
      history,
      control,
      status,
      deployment,
      setDeployment,
      displayThresholds,
      setDisplayThresholds,
      prediction,
      ready,
      error,
      demo,
      setAerator,
    }),
    [
      deviceId,
      devices,
      mode,
      setMode,
      latest,
      history,
      control,
      status,
      deployment,
      setDeployment,
      displayThresholds,
      setDisplayThresholds,
      prediction,
      ready,
      error,
      demo,
      setAerator,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSwarm() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSwarm harus dipakai di dalam <SwarmDataProvider>");
  return c;
}