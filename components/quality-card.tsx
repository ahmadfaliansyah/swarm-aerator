export function QualityCard() {
  return <article className="quality-card">
    <div className="quality-card-header"><div><span className="eyebrow">FUZZY LOGIC · PENILAIAN KUALITAS AIR</span><h2>Kualitas Air</h2></div><span className="quality-tag quality-info">Placeholder</span></div>
    <div className="quality-result">
      <div className="quality-score-ring quality-ring-pending"><div><span>—</span><small>Belum terhubung</small></div></div>
      <div className="quality-copy"><h3>Hasil evaluasi belum tersedia</h3><p>Komponen ini disiapkan untuk menampilkan kategori keluaran Fuzzy Logic berdasarkan DO, suhu, dan pH setelah algoritma final dikonfirmasi.</p></div>
    </div>
    <div className="quality-card-footer"><span><i className="legend-dot" /> Evaluasi berdasarkan DO, suhu, dan pH</span><span className="updated-label">Menunggu integrasi data</span></div>
  </article>;
}
