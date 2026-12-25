"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { useSwarm } from "@/components/SwarmDataProvider";
import { ONLINE_THRESHOLD_SEC } from "@/lib/firebase";
import { useNow } from "@/hooks/useNow";
import {
  Fan,
  Radio,
  Cpu,
  AlertTriangle,
  Info,
  Clock3,
  SlidersHorizontal,
  RotateCcw,
  Save,
  CheckCircle2,
} from "lucide-react";

const DEFAULT_THRESHOLDS = { buruk: 20, kurang: 50, baik: 80 };

export default function ControlPage() {
  const { deviceId, mode, setMode, control, status, setAerator, latest, displayThresholds, setDisplayThresholds } = useSwarm();
  const now = useNow(1000);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [savingThresholds, setSavingThresholds] = useState(false);

    useEffect(() => {
    setThresholds({
        buruk: String(displayThresholds.buruk),
        kurang: String(displayThresholds.kurang),
        baik: String(displayThresholds.baik),
    });
    }, [displayThresholds.buruk, displayThresholds.kurang, displayThresholds.baik]);

  // State lokal sementara untuk preview UI Revisi 2 (nanti disambungkan ke Firebase)
  const [thresholds, setThresholds] = useState({
    buruk: String(DEFAULT_THRESHOLDS.buruk),
    kurang: String(DEFAULT_THRESHOLDS.kurang),
    baik: String(DEFAULT_THRESHOLDS.baik),
  });
  const [savedMsg, setSavedMsg] = useState("");

  const online =
    typeof status?.last_seen === "number" &&
    now - status.last_seen < ONLINE_THRESHOLD_SEC * 1000;
  const on = control?.aerator ?? false;
  const actual = status?.aerator_state;

  async function toggle() {
    setBusy(true);
    setError("");
    try {
      await setAerator(!on);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengirim perintah.");
    } finally {
      setBusy(false);
    }
  }

  // Validasi angka threshold (harus berurutan: 0 < buruk < kurang < baik < 100)
  const numBuruk = Number(thresholds.buruk);
  const numKurang = Number(thresholds.kurang);
  const numBaik = Number(thresholds.baik);

  const thresholdError = (() => {
    if (
      thresholds.buruk.trim() === "" ||
      thresholds.kurang.trim() === "" ||
      thresholds.baik.trim() === ""
    ) {
      return "Semua kolom batas kategori wajib diisi.";
    }
    if (![numBuruk, numKurang, numBaik].every(Number.isFinite)) {
      return "Nilai ambang batas harus berupa angka yang valid.";
    }
    if (numBuruk <= 0 || numBaik >= 100) {
      return "Nilai batas harus berada di antara 1 sampai 99.";
    }
    if (!(numBuruk < numKurang && numKurang < numBaik)) {
      return "Urutan batas harus meningkat: Buruk < Kurang < Baik.";
    }
    return "";
  })();

  const handleThresholdChange = (key: "buruk" | "kurang" | "baik", value: string) => {
    setThresholds((prev) => ({ ...prev, [key]: value }));
    setSavedMsg("");
  };

  const handleSaveThresholds = async () => {
  if (thresholdError) return;
  try {
    setSavingThresholds(true);
    await setDisplayThresholds({
      buruk: numBuruk,
      kurang: numKurang,
      baik: numBaik,
    });
    setSavedMsg("Pengaturan ambang batas berhasil disimpan ke Firebase.");
  } catch (e) {
    setSavedMsg("");
    setError(e instanceof Error ? e.message : "Gagal menyimpan ambang batas.");
  } finally {
    setSavingThresholds(false);
  }
};

const handleResetDefault = async () => {
  try {
    setSavingThresholds(true);
    await setDisplayThresholds(DEFAULT_THRESHOLDS);
    setSavedMsg("Dikembalikan ke nilai default FIS v0.3 (20, 50, 80).");
  } catch (e) {
    setSavedMsg("");
    setError(e instanceof Error ? e.message : "Gagal mengembalikan nilai default.");
  } finally {
    setSavingThresholds(false);
  }
};

  return (
    <AppShell
      active="control"
      title="Kontrol & Pengaturan"
      subtitle="Pantau perangkat dan kelola pengaturan sistem"
    >
      <section className="panel" style={{ marginBottom: 20 }}>
        <div className="section-heading">
          <div>
            <h2>Remote Control USV</h2>
            <p>Kontrol pergerakan USV langsung dari halaman web melalui Firebase.</p>
          </div>
          <Link href="/navigation" className="button button-primary">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              Buka Remote Control <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>
        <p style={{ color: "var(--muted, #64748b)", fontSize: 13, marginTop: 8 }}>
          Gunakan halaman ini untuk pengujian navigasi maju, mundur, kiri, kanan, dan STOP.
          Pastikan perangkat uji yang dipilih benar sebelum mengirim perintah.
        </p>
      </section>

      <div className="control-grid">
        {/* KOLOM KIRI: Kontrol Aerator */}
        <section className="panel control-main-panel">
          <div className="section-heading">
            <div>
              <h2>Kontrol Aerator</h2>
              <p>Pengoperasian aktuator melalui Firebase</p>
            </div>
            <span className={`status-pill ${on ? "status-ok" : "status-neutral"}`}>
              <span />
              {on ? "Aerator aktif" : "Aerator mati"}
            </span>
          </div>

          <div className="mode-switch">
            <div>
              <strong>Mode Operasi</strong>
              <p>Pengoperasian aerator manual</p>
            </div>
            <div className="segmented-control">
              {(["MANUAL", "AUTO"] as const).map((m) => (
                <button
                  key={m}
                  className={mode === m ? "selected" : ""}
                  onClick={() => setMode(m).catch((e) => setError(e.message))}
                >
                  {m === "AUTO" ? "Automatic" : "Manual"}
                </button>
              ))}
            </div>
          </div>

          <div className={`aerator-control-visual ${on ? "is-on" : ""}`}>
            <div className="fan-symbol">
              <Fan />
            </div>
            <span className="eyebrow">STATUS AERATOR</span>
            <h3>{on ? "Sedang Beroperasi" : "Tidak Beroperasi"}</h3>
            <p>
              {actual === undefined
                ? "Menunggu laporan status perangkat"
                : actual === on
                ? "Status perangkat terkonfirmasi"
                : "Menunggu konfirmasi perangkat"}
            </p>
            <button
              className={`button ${on ? "button-danger" : "button-primary"} aerator-toggle`}
              onClick={toggle}
              disabled={busy || mode === "AUTO"}
            >
              {busy ? "Mengirim…" : on ? "Matikan Aerator" : "Nyalakan Aerator"}
            </button>
          </div>

          {error && <p className="form-error">{error}</p>}

          {!online && (
            <div className="controller-warning">
              <div className="controller-warning-icon">
                <AlertTriangle size={19} />
              </div>

              <div className="controller-warning-content">
                <strong>Controller Offline</strong>
                <p>
                  Controller belum mengirim heartbeat terbaru. Perintah aerator tetap
                  disimpan di Firebase dan akan diproses ketika controller kembali
                  terhubung.
                </p>
              </div>
            </div>
          )}

          <div className="controller-info">
            <Info size={16} />
            <p>
              Perintah kontrol dikirim melalui Firebase pada path:{" "}
              <code>devices/{deviceId}/control</code>. Pastikan firmware controller
              membaca path tersebut.
            </p>
          </div>
        </section>

        {/* KOLOM KANAN: Status Koneksi + Ambang Batas Kategori */}
        <div className="control-side-stack">
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2>Status Koneksi</h2>
                <p>Kondisi komunikasi perangkat</p>
              </div>
            </div>

            <Device
              icon={<Radio />}
              name="Node Sensor"
              desc="Sensor DO, suhu, dan pH"
              state={online ? "Terhubung" : "Offline"}
              detail={online ? "Online" : "Tidak ada heartbeat terbaru"}
            />
            <Device
              icon={<Cpu />}
              name="Node Aerator"
              desc="Pengendali aktuator"
              state={
                actual === undefined
                  ? "Belum ada laporan"
                  : actual
                  ? "Terhubung"
                  : "Standby"
              }
              detail={actual === undefined ? "Menunggu status" : "Status perangkat"}
            />
            <div className="last-reading-info">
              <div className="last-reading-icon">
                <Clock3 size={18} />
              </div>

              <div className="last-reading-content">
                <span>Pembacaan Sensor Terakhir</span>
                <strong>
                  {latest
                    ? new Date(latest.ts).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      }) + " WIB"
                    : "Belum tersedia"}
                </strong>
              </div>
            </div>
          </section>

          {/* PANEL REVISI 2: AMBANG BATAS KATEGORI */}
          <section className="panel threshold-panel">
            <div className="section-heading">
              <div>
                <h2>Ambang Batas Kategori</h2>
                <p>
                  Atur rentang indeks kualitas air (0–100) untuk menentukan kategori yang
                  ditampilkan pada website
                </p>
              </div>
              <span className="quality-tag quality-info">
                <SlidersHorizontal size={13} style={{ marginRight: 5, display: "inline" }} />
                Konfigurasi Admin
              </span>
            </div>

            <div className="threshold-inputs-grid">
              <div className="threshold-field">
                <label htmlFor="th-buruk">Batas Atas Buruk</label>
                <input
                  id="th-buruk"
                  type="number"
                  min={1}
                  max={97}
                  value={thresholds.buruk}
                  onChange={(e) => handleThresholdChange("buruk", e.target.value)}
                />
                <small>Indeks 0 sampai batas pertama</small>
              </div>

              <div className="threshold-field">
                <label htmlFor="th-kurang">Batas Atas Kurang</label>
                <input
                  id="th-kurang"
                  type="number"
                  min={2}
                  max={98}
                  value={thresholds.kurang}
                  onChange={(e) => handleThresholdChange("kurang", e.target.value)}
                />
                <small>Di atas batas pertama sampai batas kedua</small>
              </div>

              <div className="threshold-field">
                <label htmlFor="th-baik">Batas Atas Baik</label>
                <input
                  id="th-baik"
                  type="number"
                  min={3}
                  max={99}
                  value={thresholds.baik}
                  onChange={(e) => handleThresholdChange("baik", e.target.value)}
                />
                <small>Di atas batas kedua sampai batas ketiga</small>
              </div>
            </div>

            {/* Pratinjau Rentang */}
            <div className="threshold-preview-box">
              <span className="threshold-preview-title">Pratinjau Rentang Kategori</span>
              <div className="threshold-preview-grid">
                <div className="threshold-chip chip-buruk">
                  <strong>Buruk</strong>
                  <span>0 – {Number.isFinite(numBuruk) ? numBuruk : "?"}</span>
                </div>
                <div className="threshold-chip chip-kurang">
                  <strong>Kurang</strong>
                  <span>
                    &gt;{Number.isFinite(numBuruk) ? numBuruk : "?"} –{" "}
                    {Number.isFinite(numKurang) ? numKurang : "?"}
                  </span>
                </div>
                <div className="threshold-chip chip-baik">
                  <strong>Baik</strong>
                  <span>
                    &gt;{Number.isFinite(numKurang) ? numKurang : "?"} –{" "}
                    {Number.isFinite(numBaik) ? numBaik : "?"}
                  </span>
                </div>
                <div className="threshold-chip chip-sangat-baik">
                  <strong>Sangat Baik</strong>
                  <span>&gt;{Number.isFinite(numBaik) ? numBaik : "?"} – 100</span>
                </div>
              </div>
            </div>

            {thresholdError && <p className="form-error">{thresholdError}</p>}

            {savedMsg && !thresholdError && (
              <div className="threshold-saved-msg">
                <CheckCircle2 size={16} />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="threshold-actions">
              <button
                type="button"
                className="button button-primary"
                disabled={Boolean(thresholdError) || savingThresholds}
                onClick={handleSaveThresholds}
              >
                <Save size={15} />
                {savingThresholds ? "Menyimpan..." : "Simpan Pengaturan"}
              </button>

              <button
                type="button"
                className="button button-secondary"
                disabled={savingThresholds}
                onClick={handleResetDefault}
              >
                <RotateCcw size={15} />
                Kembalikan Default (20, 50, 80)
              </button>
            </div>

            <div className="controller-info" style={{ marginTop: 14 }}>
              <Info size={16} />
              <p>
                Pengaturan ambang batas ini hanya memengaruhi interpretasi kategori pada
                website. Nilai indeks dan proses perhitungan Fuzzy Mamdani pada perangkat
                ESP32 tidak berubah.
              </p>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Device({
  icon,
  name,
  desc,
  state,
  detail,
}: {
  icon: React.ReactNode;
  name: string;
  desc: string;
  state: string;
  detail: string;
}) {
  return (
    <div className="device-row">
      <div className="device-icon">{icon}</div>
      <div className="device-copy">
        <strong>{name}</strong>
        <small>{desc}</small>
      </div>
      <div className="device-state">
        <span className={`status-pill ${state === "Terhubung" ? "status-ok" : "status-neutral"}`}>
          <span />
          {state}
        </span>
        <small>{detail}</small>
      </div>
    </div>
  );
}