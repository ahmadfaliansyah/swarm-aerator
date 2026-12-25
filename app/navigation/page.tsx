"use client";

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
    scale: 0.4,
    basePower: 40,
    turnLow: 20,
    pulseRange: "1300–1700 µs",
  },
  2: {
    label: "Speed 2 • Sedang",
    subtitle: "Kecepatan jelajah normal",
    scale: 0.7,
    basePower: 70,
    turnLow: 35,
    pulseRange: "1150–1850 µs",
  },
  3: {
    label: "Speed 3 • Kencang",
    subtitle: "Dorongan penuh (maksimal)",
    scale: 1.0,
    basePower: 100,
    turnLow: 50,
    pulseRange: "1000–2000 µs",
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
      className="rounded-xl border p-5 text-center font-semibold
                 bg-blue-600 text-white active:bg-blue-800
                 select-none touch-none"
    >
      <div className="text-3xl">{icon}</div>
      {label}
    </button>
  );

  return (
    <main className="mx-auto max-w-xl space-y-6 p-5">
      <div>
        <h1 className="text-2xl font-bold">USV Navigation Control</h1>
        <p className="text-sm text-gray-500">Perangkat: {DEVICE_ID}</p>
      </div>

      <section className="rounded-xl border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Kecepatan Thruster</h2>
          <span className="text-xs font-medium text-gray-500">
            {SPEED_CONFIG[speedLevel].pulseRange}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([1, 2, 3] as SpeedLevel[]).map((level) => {
            const active = speedLevel === level;
            const cfg = SPEED_CONFIG[level];
            return (
              <button
                key={level}
                type="button"
                onClick={() => handleSelectSpeed(level)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 bg-white text-gray-900 hover:bg-gray-50"
                }`}
              >
                <div className="text-base font-bold">Speed {level}</div>
                <div className={`text-xs ${active ? "text-blue-100" : "text-gray-500"}`}>
                  {cfg.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-gray-500">
          Target daya saat ini — Kiri: {previewPowers.leftPower}% • Kanan: {previewPowers.rightPower}%
        </p>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <div />
        {controlButton("MAJU", "FORWARD", "↑")}
        <div />

        {controlButton("KIRI", "LEFT", "←")}

        <button
          onPointerDown={(e) => {
            e.preventDefault();
            stopCommand();
          }}
          className="rounded-xl bg-red-600 p-5 font-bold text-white"
        >
          STOP
        </button>

        {controlButton("KANAN", "RIGHT", "→")}

        <div />
        {controlButton("MUNDUR", "BACKWARD", "↓")}
        <div />
      </div>

      <section className="rounded-xl border p-4 space-y-2">
        <h2 className="font-bold">Status Perintah</h2>
        <p>Perintah aktif: {command}</p>
        <p>Level kecepatan: Speed {speedLevel} ({SPEED_CONFIG[speedLevel].label})</p>
        <p className="text-sm text-gray-500">{message}</p>
      </section>

      <section className="rounded-xl border p-4 space-y-2">
        <h2 className="font-bold">Output ESP32</h2>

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
    </main>
  );
}
