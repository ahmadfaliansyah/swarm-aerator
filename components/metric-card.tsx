export function MetricCard({ label, value, unit, status, icon, detail }: { label: string; value: string; unit: string; status: string; icon: string; detail: string }) {
  return <article className="metric-card">
    <div className="metric-card-top"><span className={`metric-icon metric-${icon}`}><MetricIcon name={icon} /></span><span className="quality-tag quality-good">{status}</span></div>
    <p className="metric-label">{label}</p>
    <div className="metric-value">{value}<small>{unit}</small></div>
    <p className="metric-detail">{detail}</p>
  </article>;
}

function MetricIcon({ name }: { name: string }) {
  if (name === "droplet") return <svg viewBox="0 0 24 24"><path d="M12 3S5 11 5 15a7 7 0 0 0 14 0c0-4-7-12-7-12Z" /><path d="M9 16a3 3 0 0 0 3 3" /></svg>;
  if (name === "thermometer") return <svg viewBox="0 0 24 24"><path d="M14 14.8V5a3 3 0 0 0-6 0v9.8a5 5 0 1 0 6 0Z" /><path d="M11 12v6" /></svg>;
  return <svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4" /></svg>;
}
