
"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { get, ref, update } from "firebase/database";
import { Download, ExternalLink } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { getFirebase } from "@/lib/firebase";
import { useValue, type Device } from "@/lib/devices";

export default function QRPage() {
  const { data, error } = useValue<Record<string, Device>>("deviceRegistry");

  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [uid, setUid] = useState("");
  const [selected, setSelected] = useState("");
  const [msg, setMsg] = useState("");

  const url =
    typeof window !== "undefined" && selected
      ? `${window.location.origin}/device/${selected}`
      : "";

  async function save() {
    const key = id.trim().toLowerCase();

    if (!/^[a-z0-9_-]+$/.test(key) || !name.trim()) {
      return setMsg(
        "Isi nama kapal dan ID (huruf kecil, angka, - atau _)."
      );
    }

    const fb = getFirebase();

    if (!fb) return setMsg("Firebase belum dikonfigurasi.");

    try {
      if ((await get(ref(fb.db, `deviceRegistry/${key}`))).exists()) {
        return setMsg(`ID ${key} sudah terdaftar.`);
      }

      await update(ref(fb.db), {
        [`deviceRegistry/${key}`]: {
          name: name.trim(),
          active: true,
          ...(uid.trim() && { mainAuthUid: uid.trim() }),
          aerators: { aerator01: { active: true } },
        },
        [`publicDevices/${key}/profile`]: {
          name: name.trim(),
          description: "Monitoring kualitas air",
        },
        [`devices/${key}/control/mode`]: "AUTO",
      });

      setId("");
      setName("");
      setUid("");
      setSelected(key);
      setMsg(`Perangkat ${key} berhasil disimpan.`);
    } catch (e) {
      setMsg(
        /permission/i.test(String(e))
          ? "Ditolak Firebase: publish Rules web dan pastikan UID akunmu ada di adminUsers."
          : "Gagal menyimpan."
      );
    }
  }

  async function removeDevice(key: string) {
    if (
      !window.confirm(
        `Hapus perangkat "${key}" beserta QR dan datanya dari Firebase?`
      )
    ) {
      return;
    }

    const fb = getFirebase();

    if (!fb) return setMsg("Firebase belum dikonfigurasi.");

    try {
      await update(ref(fb.db), {
        [`deviceRegistry/${key}`]: null,
        [`publicDevices/${key}`]: null,
        [`devices/${key}`]: null,
      });

      if (selected === key) setSelected("");

      setMsg(`Perangkat ${key} berhasil dihapus.`);
    } catch (e) {
      setMsg(
        /permission/i.test(String(e))
          ? "Ditolak Firebase: pastikan Rules terbaru sudah di-Publish."
          : "Gagal menghapus perangkat."
      );
    }
  }

  function download() {
    const svg = document.querySelector(".qr-box svg");

    if (!svg) return;

    const href = URL.createObjectURL(
      new Blob(
        [new XMLSerializer().serializeToString(svg)],
        { type: "image/svg+xml" }
      )
    );

    const link = document.createElement("a");

    link.href = href;
    link.download = `QR-${selected}.svg`;
    link.click();

    URL.revokeObjectURL(href);
  }

  function preview() {
    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  const input =
    "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <AppShell
      active="qr"
      title="Perangkat & QR"
      subtitle="Daftarkan kapal dan unduh QR Code"
    >
      <div className="grid gap-4 md:grid-cols-2">

        {/* FORM PENDAFTARAN PERANGKAT */}
        <section className="panel grid gap-3 content-start">
          <input
            className={input}
            placeholder="Nama kapal (contoh: SWARM Aerator 02)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            className={input}
            placeholder="ID kapal (contoh: swarm02)"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />

          <input
            className={input}
            placeholder="UID akun ESP32 Main (opsional)"
            value={uid}
            onChange={(e) => setUid(e.target.value)}
          />

          <button
            className="button button-primary"
            onClick={save}
          >
            Simpan & buat QR Code
          </button>

          <p className="text-sm text-slate-600">
            {msg ||
              (error &&
                "Daftar perangkat ditolak Firebase. Periksa Rules di Console.")}
          </p>

          <h2 className="mt-2 font-semibold">
            Perangkat terdaftar ({Object.keys(data ?? {}).length})
          </h2>

          <div className="grid gap-2">
            {Object.entries(data ?? {}).map(([key, d]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-2"
              >
                <button
                  type="button"
                  className="flex-1 text-left text-sm font-medium hover:text-blue-600"
                  onClick={() => setSelected(key)}
                >
                  {d.name ?? key}{" "}
                  <span className="text-slate-400">({key})</span>
                </button>

                <button
                  type="button"
                  onClick={() => removeDevice(key)}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* QR CODE DAN AKSI */}
        <section className="panel">
          {url ? (
            <div className="qr-preview-container">
              <h2 className="qr-device-title">
                {data?.[selected]?.name ?? selected}
              </h2>

              <p className="qr-device-description">
                QR Code mengarahkan pengguna ke halaman
                monitoring perangkat ini.
              </p>

              <div className="qr-box">
                <QRCodeSVG
                  value={url}
                  size={240}
                  level="H"
                  marginSize={4}
                />
              </div>

              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="qr-device-url"
              >
                {url}
              </a>

              <div className="qr-actions">
                <button
                  className="button button-primary"
                  onClick={download}
                >
                  <Download size={16} />
                  Unduh SVG
                </button>

                <button
                  className="button button-secondary"
                  onClick={preview}
                >
                  <ExternalLink size={16} />
                  Pratinjau Halaman Perangkat
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Pilih atau daftarkan perangkat untuk menampilkan QR.
            </p>
          )}
        </section>

      </div>
    </AppShell>
  );
}
