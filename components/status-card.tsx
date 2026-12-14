export function StatusCard({ name, description, status, updated, icon, neutral = false }: { name: string; description: string; status: string; updated: string; icon: string; neutral?: boolean }) {
  return <div className="device-row">
    <div className={`device-icon device-${icon}`}><DeviceIcon name={icon} /></div>
    <div className="device-copy"><strong>{name}</strong><small>{description}</small></div>
    <div className="device-state"><span className={`status-pill ${neutral ? "status-neutral" : "status-ok"}`}><span />{status}</span><small>{updated}</small></div>
  </div>;
}
function DeviceIcon({ name }: { name: string }) {
  const common = <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 9h8M8 13h5M9 19v2m6-2v2" /></>;
  if (name === "radio") return <svg viewBox="0 0 24 24"><path d="M12 12v8M8 20h8M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></svg>;
  if (name === "fan") return <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" /><path d="M12 10c-4-8-8-4-4 1m6 1c8-4 4-8-1-4m-1 6c4 8 8 4 4-1m-6-1c-8 4-4 8 1 4" /></svg>;
  if (name === "gamepad") return <svg viewBox="0 0 24 24"><path d="M7 9h10a4 4 0 0 1 3.8 5l-.7 2.5a2 2 0 0 1-3.3 1l-2-1.5h-5l-2 1.5a2 2 0 0 1-3.3-1L3.8 14A4 4 0 0 1 7 9Z" /><path d="M8 12v4m-2-2h4m6-1h.01m2 2h.01" /></svg>;
  return <svg viewBox="0 0 24 24">{common}</svg>;
}
