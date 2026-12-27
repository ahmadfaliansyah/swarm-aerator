// =========================================================
// ATUR UKURAN TAMPILAN DI SINI (cukup ubah angka ini saja)
// 1.0 = normal | 0.85 = lebih ringkas | 1.15 = lebih besar
// =========================================================
"use client";

const UI_SCALE_MOBILE = 0.9;   // Skala di layar HP
const UI_SCALE_DESKTOP = 1.0; // Skala di layar Laptop/PC

import { useEffect, useRef, useState } from "react";
import { get, ref, set } from "firebase/database";
import { getFirebase, DEVICE_ID } from "@/lib/firebase";

type Command = "FORWARD" | "BACKWARD" | "LEFT" | "RIGHT" | "STOP";

type SpeedLevel = 1 | 2 | 3;

const SPEED_CONFIG: Record<
  SpeedLevel,
  {
    label: string;
    subtitle: string;
    scale: number;
    basePower: number;
    turnLow: number;
    pulseRange: string;
  }
> = {
  1: {
    label: "Speed 1 • Lambat",
    subtitle: "Manuver halus & hemat daya",
    scale: 0.2,
    basePower: 20,
    turnLow: 10,
    pulseRange: "1400–1600 µs",
  },
  2: {
    label: "Speed 2 • Sedang",
    subtitle: "Kecepatan jelajah normal",
    scale: 0.4,
    basePower: 40,
    turnLow: 20,
    pulseRange: "1300–1700 µs",
  },
  3: {
    label: "Speed 3 • Kencang",
    subtitle: "Batas aman maks (+300 µs)",
    scale: 0.6,
    basePower: 60,
    turnLow: 30,
    pulseRange: "1200–1800 µs",
  },
};

function computeThrusterPowers(command: Command, speed: SpeedLevel) {
  const cfg = SPEED_CONFIG[speed];
  switch (command) {
    case "FORWARD":
      return { leftPower: cfg.basePower, rightPower: cfg.basePower };
    case "BACKWARD":
      return { leftPower: -cfg.basePower, rightPower: -cfg.basePower };
    case "RIGHT":
      return { leftPower: cfg.basePower, rightPower: cfg.turnLow };
    case "LEFT":
      return { leftPower: cfg.turnLow, rightPower: cfg.basePower };
    default:
      return { leftPower: 0, rightPower: 0 };
  }
}

export default function NavigationControlPage() {
  const [command, setCommand] = useState<Command>("STOP");
  const [speedLevel, setSpeedLevel] = useState<SpeedLevel>(2);
  const [message, setMessage] = useState("Belum mengirim perintah");
  const [status, setStatus] = useState<any>(null);

  const activeCommand = useRef<Command>("STOP");
  const activeSpeed = useRef<SpeedLevel>(2);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const firebase = getFirebase();

  const commandRef = firebase
    ? ref(firebase.db, `devices/${DEVICE_ID}/control/navigation`)
    : null;

  const statusRef = firebase
    ? ref(firebase.db, `devices/${DEVICE_ID}/status/navigation`)
    : null;

  async function sendCommand(next: Command, speed: SpeedLevel = activeSpeed.current) {
    if (!firebase || !commandRef) {
      setMessage("Firebase belum dikonfigurasi.");
      return;
    }

    if (!firebase.auth.currentUser) {
      setMessage("Silakan login terlebih dahulu.");
      return;
    }

    activeCommand.current = next;
    setCommand(next);

    const { leftPower, rightPower } = computeThrusterPowers(next, speed);
    const cfg = SPEED_CONFIG[speed];

    try {
      await set(commandRef, {
        command: next,
        speedLevel: speed,
        speedScale: cfg.scale,
        leftPower,
        rightPower,
        commandId: crypto.randomUUID(),
        updatedAt: Date.now(),
        expiresAt: Date.now() + 1500,
      });

      setMessage(
        next === "STOP"
          ? "Perintah STOP dikirim (thruster netral)."
          : `Perintah ${next} (Speed ${speed} • ${leftPower}% / ${rightPower}%) dikirim.`
      );
    } catch {
      activeCommand.current = "STOP";
      setCommand("STOP");
      setMessage("Gagal mengirim perintah. Periksa koneksi dan izin Firebase.");
    }
  }

  function handleSelectSpeed(level: SpeedLevel) {
    activeSpeed.current = level;
    setSpeedLevel(level);
    setMessage(`Level kecepatan diatur ke Speed ${level} (${SPEED_CONFIG[level].pulseRange}).`);

    if (activeCommand.current !== "STOP") {
      sendCommand(activeCommand.current, level);
    }
  }

  function startCommand(next: Command) {
    if (timer.current) clearInterval(timer.current);

    sendCommand(next, activeSpeed.current);

    timer.current = setInterval(() => {
      if (activeCommand.current === next) {
        sendCommand(next, activeSpeed.current);
      }
    }, 500);
  }

  function stopCommand() {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }

    sendCommand("STOP", activeSpeed.current);
  }

  useEffect(() => {
    if (!firebase || !statusRef) return;

    let active = true;

    const updateStatus = async () => {
      try {
        const snapshot = await get(statusRef);
        if (active && snapshot.exists()) {
          setStatus(snapshot.val());
        }
      } catch {
        if (active) setMessage("Gagal membaca status ESP32.");
      }
    };

    updateStatus();
    const interval = setInterval(updateStatus, 1000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [firebase, statusRef]);

  useEffect(() => {
    const stopOnLeave = () => {
      if (timer.current) clearInterval(timer.current);
    };

    window.addEventListener("blur", stopOnLeave);

    return () => {
      window.removeEventListener("blur", stopOnLeave);
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const previewPowers = computeThrusterPowers(command, speedLevel);

  const scaleCss = `
    .nav-responsive { --s: ${UI_SCALE_MOBILE}; }
    @media (min-width: 1024px) {
      .nav-responsive { --s: ${UI_SCALE_DESKTOP}; }
    }
  `;

  const controlButton = (label: string, value: Command, icon: string) => (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        startCommand(value);
      }}
      onPointerUp={stopCommand}
      onPointerLeave={() => {
        if (activeCommand.current === value) stopCommand();
      }}
      onPointerCancel={stopCommand}
      style={{
        padding: "calc(18px * var(--s))",
        fontSize: "calc(14px * var(--s))",
      }}
      className="rounded-xl border text-center font-semibold
                 bg-blue-600 text-white active:bg-blue-800
                 select-none touch-none"
    >
      <div style={{ fontSize: "calc(28px * var(--s))", lineHeight: 1.1 }}>
        {icon}
      </div>
      {label}
    </button>
  );

  return (
    <main
      className="nav-responsive mx-auto max-w-xl lg:max-w-5xl"
      style={{ padding: "calc(20px * var(--s))" }}
    >
      <style>{scaleCss}</style>

      {/* HEADER */}
      <div style={{ marginBottom: "calc(20px * var(--s))" }}>
        <h1
          className="font-bold"
          style={{ fontSize: "calc(24px * var(--s))" }}
        >
          USV Navigation Control
        </h1>
        <p
          className="text-gray-500"
          style={{ fontSize: "calc(13px * var(--s))" }}
        >
          Perangkat: {DEVICE_ID}
        </p>
      </div>

      {/* GRID RESPONSIVE: 1 kolom di HP, 2 kolom di Laptop (lg:) */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 items-start"
        style={{ gap: "calc(20px * var(--s))" }}
      >
        {/* KOLOM KIRI: SPEED & D-PAD */}
        <div
          className="lg:col-span-7 flex flex-col"
          style={{ gap: "calc(18px * var(--s))" }}
        >
          <section
            className="rounded-xl border bg-white"
            style={{ padding: "calc(16px * var(--s))" }}
          >
            <div
              className="flex items-center justify-between"
              style={{ marginBottom: "calc(10px * var(--s))" }}
            >
              <h2
                className="font-bold"
                style={{ fontSize: "calc(16px * var(--s))" }}
              >
                Kecepatan Thruster
              </h2>
              <span
                className="font-medium text-gray-500"
                style={{ fontSize: "calc(12px * var(--s))" }}
              >
                {SPEED_CONFIG[speedLevel].pulseRange}
              </span>
            </div>

            <div
              className="grid grid-cols-3"
              style={{ gap: "calc(8px * var(--s))" }}
            >
              {([1, 2, 3] as SpeedLevel[]).map((level) => {
                const active = speedLevel === level;
                const cfg = SPEED_CONFIG[level];
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleSelectSpeed(level)}
                    style={{ padding: "calc(12px * var(--s))" }}
                    className={`rounded-xl border text-left transition ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 bg-white text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <div
                      className="font-bold"
                      style={{ fontSize: "calc(15px * var(--s))" }}
                    >
                      Speed {level}
                    </div>
                    <div
                      className={active ? "text-blue-100" : "text-gray-500"}
                      style={{ fontSize: "calc(11px * var(--s))" }}
                    >
                      {cfg.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <p
              className="text-gray-500"
              style={{
                fontSize: "calc(12px * var(--s))",
                marginTop: "calc(10px * var(--s))",
              }}
            >
              Target daya saat ini — Kiri: {previewPowers.leftPower}% • Kanan:{" "}
              {previewPowers.rightPower}%
            </p>
          </section>

          <div
            className="grid grid-cols-3"
            style={{ gap: "calc(12px * var(--s))" }}
          >
            <div />
            {controlButton("MAJU", "FORWARD", "↑")}
            <div />

            {controlButton("KIRI", "LEFT", "←")}

            <button
              onPointerDown={(e) => {
                e.preventDefault();
                stopCommand();
              }}
              style={{
                padding: "calc(18px * var(--s))",
                fontSize: "calc(16px * var(--s))",
              }}
              className="rounded-xl bg-red-600 font-bold text-white select-none touch-none"
            >
              STOP
            </button>

            {controlButton("KANAN", "RIGHT", "→")}

            <div />
            {controlButton("MUNDUR", "BACKWARD", "↓")}
            <div />
          </div>
        </div>

        {/* KOLOM KANAN: OUTPUT ESP32 & STATUS PERINTAH */}
        <div
          className="lg:col-span-5 lg:sticky lg:top-5 flex flex-col"
          style={{ gap: "calc(16px * var(--s))" }}
        >
          <section
            className="rounded-xl border bg-white space-y-2"
            style={{
              padding: "calc(16px * var(--s))",
              fontSize: "calc(14px * var(--s))",
            }}
          >
            <h2
              className="font-bold"
              style={{ fontSize: "calc(16px * var(--s))" }}
            >
              Output ESP32
            </h2>

            {status ? (
              <>
                <p>Perintah: {status.command}</p>
                <p>Thruster kiri: {status.leftPower}%</p>
                <p>Thruster kanan: {status.rightPower}%</p>
                <p>ESC kiri: {status.leftPulse} µs</p>
                <p>ESC kanan: {status.rightPulse} µs</p>
                <p>Failsafe: {String(status.failsafe)}</p>
              </>
            ) : (
              <p className="text-gray-500">Belum menerima status ESP32.</p>
            )}
          </section>

          <section
            className="rounded-xl border bg-white space-y-2"
            style={{
              padding: "calc(16px * var(--s))",
              fontSize: "calc(14px * var(--s))",
            }}
          >
            <h2
              className="font-bold"
              style={{ fontSize: "calc(16px * var(--s))" }}
            >
              Status Perintah
            </h2>
            <p>Perintah aktif: {command}</p>
            <p>
              Level kecepatan: Speed {speedLevel} (
              {SPEED_CONFIG[speedLevel].label})
            </p>
            <p
              className="text-gray-500"
              style={{ fontSize: "calc(13px * var(--s))" }}
            >
              {message}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
