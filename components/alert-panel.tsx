const alerts = [
  { title: "Node Sensor terhubung", detail: "Seluruh parameter berhasil diterima.", time: "08:42", kind: "success" },
  { title: "Pembaruan data diterima", detail: "Data sensor berhasil diperbarui.", time: "08:40", kind: "info" },
  { title: "Aerator dalam keadaan mati", detail: "Status aktuator terakhir terdeteksi mati.", time: "08:35", kind: "neutral" },
];

export function AlertPanel() {
  return <section className="panel alert-panel">
    <div className="section-heading"><div><h2>Notifikasi Sistem</h2><p>Informasi dan peringatan terbaru</p></div><span className="notification-count">3</span></div>
    <div className="alert-list">{alerts.map((alert, index) => <div className="alert-item" key={index}><span className={`alert-symbol alert-${alert.kind}`}>{alert.kind === "success" ? "✓" : alert.kind === "info" ? "i" : "•"}</span><div><strong>{alert.title}</strong><p>{alert.detail}</p></div><time>{alert.time}</time></div>)}</div>
  </section>;
}
