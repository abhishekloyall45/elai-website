'use client';
import { useEffect, useMemo, useState } from 'react';

// Field ranking (spec §3.4): rank the customer's farms by crop health,
// area and alert pressure, with filters and a downloadable CSV report.

const COLUMNS = [
  { key: 'health', label: 'Crop health score' },
  { key: 'area', label: 'Area (ha)' },
  { key: 'alerts', label: 'Open alerts' },
  { key: 'name', label: 'Name' },
  { key: 'crop', label: 'Crop' },
  { key: 'region', label: 'Region' },
];

export default function RankingView() {
  const [farms, setFarms] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [cropFilter, setCropFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [varietyFilter, setVarietyFilter] = useState('');
  const [seasonFilter, setSeasonFilter] = useState('');
  const [compare, setCompare] = useState([]); // selected farm ids for side-by-side
  const [sortBy, setSortBy] = useState('health');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [f, a] = await Promise.all([
          fetch('/api/v1/farms').then((r) => r.json()),
          fetch('/api/v1/alerts').then((r) => r.json()),
        ]);
        if (cancelled) return;
        setFarms(f.ok ? f.farms : []);
        setAlerts(a.ok ? a.alerts : []);
      } catch {
        if (!cancelled) { setFarms([]); setAlerts([]); }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const crops = useMemo(() => [...new Set((farms || []).map((f) => f.crop).filter(Boolean))].sort(), [farms]);
  const regions = useMemo(() => [...new Set((farms || []).map((f) => f.region).filter(Boolean))].sort(), [farms]);
  const varieties = useMemo(() => [...new Set((farms || []).map((f) => f.variety).filter(Boolean))].sort(), [farms]);
  const seasons = useMemo(() => [...new Set((farms || []).map((f) => f.season_name).filter(Boolean))].sort(), [farms]);

  const ranked = useMemo(() => {
    if (!farms) return [];
    const openByFarm = {};
    for (const a of alerts) {
      if (a.status === 'open') openByFarm[a.farm_id] = (openByFarm[a.farm_id] || 0) + 1;
    }
    const rows = farms.map((f) => {
      const area = Number(f.area_hectares) || 0;
      const openAlerts = openByFarm[f.id] || 0;
      // Crop health score: starts at 100, each open alert costs 12 points,
      // capped at 0. A deterministic, explainable proxy until the satellite
      // model scores are wired in.
      const health = Math.max(0, 100 - openAlerts * 12);
      return { ...f, area, openAlerts, health };
    });
    const filtered = rows.filter((r) =>
      (!cropFilter || r.crop === cropFilter) &&
      (!regionFilter || r.region === regionFilter) &&
      (!varietyFilter || r.variety === varietyFilter) &&
      (!seasonFilter || r.season_name === seasonFilter)
    );
    const dir = sortDir === 'asc' ? 1 : -1;
    return filtered.sort((a, b) => {
      const av = a[sortBy], bv = b[sortBy];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av || '').localeCompare(String(bv || '')) * dir;
    });
  }, [farms, alerts, cropFilter, regionFilter, varietyFilter, seasonFilter, sortBy, sortDir]);

  function toggleSort(key) {
    if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortDir(key === 'name' || key === 'crop' || key === 'region' ? 'asc' : 'desc'); }
  }

  function downloadCsv() {
    const header = ['Rank', 'Name', 'Crop', 'Region', 'Area (ha)', 'Open alerts', 'Crop health score', 'Season'];
    const lines = [header.join(',')];
    ranked.forEach((r, i) => {
      lines.push([
        i + 1,
        `"${String(r.name || '').replace(/"/g, '""')}"`,
        `"${String(r.crop || '').replace(/"/g, '""')}"`,
        `"${String(r.region || '').replace(/"/g, '""')}"`,
        r.area,
        r.openAlerts,
        r.health,
        `"${String(r.season_name || '').replace(/"/g, '""')}"`,
      ].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elai-field-ranking-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  if (farms === null) return <p className="sub">Loading field ranking…</p>;

  return (
    <>
      <h1>Field Ranking</h1>
      <p className="sub">
        Your farms ranked by crop health score (100 minus 12 per open alert), area and alert pressure.
        Filter by crop or region, sort by any column, and download the report as CSV.
      </p>

      <div className="admin-card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          <label htmlFor="rk-crop" style={{ margin: 0, alignSelf: 'center' }}>Crop</label>
          <select id="rk-crop" value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All crops</option>
            {crops.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label htmlFor="rk-variety" style={{ margin: 0, alignSelf: 'center' }}>Variety</label>
          <select id="rk-variety" value={varietyFilter} onChange={(e) => setVarietyFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All varieties</option>
            {varieties.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          <label htmlFor="rk-season" style={{ margin: 0, alignSelf: 'center' }}>Season</label>
          <select id="rk-season" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All seasons</option>
            {seasons.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label htmlFor="rk-region" style={{ margin: 0, alignSelf: 'center' }}>Region</label>
          <select id="rk-region" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All regions</option>
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button className="btn btn-sm" onClick={downloadCsv} disabled={ranked.length === 0}>⬇ Download CSV report</button>
        </div>

        {ranked.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>
            {farms.length === 0
              ? "You haven't added a farm yet. Add a farm to start ranking your fields."
              : 'No farms match the current filters.'}
          </p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th aria-label="Compare" />
                  {COLUMNS.map((c) => (
                    <th key={c.key}>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => toggleSort(c.key)}
                        aria-label={`Sort by ${c.label}`}
                      >
                        {c.label}{sortBy === c.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ranked.map((r, i) => (
                  <tr key={r.id}>
                    <td><b>#{i + 1}</b></td>
                    <td>
                      <input
                        type="checkbox"
                        checked={compare.includes(r.id)}
                        onChange={(e) => setCompare((c) =>
                          e.target.checked ? [...c, r.id].slice(-4) : c.filter((id) => id !== r.id)
                        )}
                        aria-label={`Compare ${r.name}`}
                      />
                    </td>
                    <td><b>{r.name}</b></td>
                    <td>{r.crop || '—'}</td>
                    <td>{r.region || '—'}</td>
                    <td>{r.area ? r.area.toFixed(2) : '—'}</td>
                    <td>
                      {r.openAlerts > 0
                        ? <span className="badge off">{r.openAlerts} open</span>
                        : <span className="badge on">0</span>}
                    </td>
                    <td>
                      <span className={`badge ${r.health >= 80 ? 'on' : r.health >= 50 ? '' : 'off'}`}>{r.health}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {compare.length >= 2 && (
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Side-by-side comparison ({compare.length} fields)</h3>
            <button className="btn btn-sm" onClick={() => setCompare([])}>Clear</button>
          </div>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  {compare.map((id) => {
                    const r = ranked.find((x) => x.id === id) || (farms || []).find((x) => x.id === id);
                    return <th key={id}>{r ? r.name : `Farm #${id}`}</th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {[
                  ['Crop', (r) => r.crop || '—'],
                  ['Variety', (r) => r.variety || '—'],
                  ['Season', (r) => r.season_name || '—'],
                  ['Region', (r) => r.region || '—'],
                  ['Area (ha)', (r) => (r.area ? r.area.toFixed(2) : '—')],
                  ['Open alerts', (r) => r.openAlerts],
                  ['Crop health score', (r) => r.health],
                ].map(([label, get]) => (
                  <tr key={label}>
                    <td><b>{label}</b></td>
                    {compare.map((id) => {
                      const r = ranked.find((x) => x.id === id) || (farms || []).find((x) => x.id === id);
                      return <td key={id}>{r ? get(r) : '—'}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sub" style={{ margin: '12px 0 0' }}>
          Tick up to 4 fields in the ranking table above to compare them here.
        </p>
        </div>
      )}
    </>
  );
}