'use client';
import { useEffect, useMemo, useState } from 'react';

export default function DashboardView() {
  const [farms, setFarms] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [forecasts, setForecasts] = useState([]);
  const [error, setError] = useState('');
  const [cropFilter, setCropFilter] = useState('');
  const [seasonFilter, setSeasonFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [f, a, act, y] = await Promise.all([
          fetch('/api/v1/farms').then((r) => r.json()),
          fetch('/api/v1/alerts').then((r) => r.json()),
          fetch('/api/v1/activities').then((r) => r.json()),
          fetch('/api/v1/yields').then((r) => r.json()),
        ]);
        if (cancelled) return;
        if (!f.ok) throw new Error(f.error || 'Failed to load farms');
        setFarms(f.farms || []);
        setAlerts(a.alerts || []);
        setActivities(act.activities || []);
        setForecasts(y.ok ? y.forecasts : []);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const crops = useMemo(() => [...new Set((farms || []).map((f) => f.crop).filter(Boolean))].sort(), [farms]);
  const seasons = useMemo(() => [...new Set((farms || []).map((f) => f.season_name).filter(Boolean))].sort(), [farms]);
  const regions = useMemo(() => [...new Set((farms || []).map((f) => f.region).filter(Boolean))].sort(), [farms]);

  if (error) return <div className="form-msg err" role="alert">{error}</div>;
  if (farms === null) return <p className="sub">Loading your workspace…</p>;

  const filteredFarms = farms.filter((f) =>
    (!cropFilter || f.crop === cropFilter) &&
    (!seasonFilter || f.season_name === seasonFilter) &&
    (!regionFilter || f.region === regionFilter)
  );
  const filteredIds = new Set(filteredFarms.map((f) => f.id));
  const filteredAlerts = alerts.filter((a) => !a.farm_id || filteredIds.has(a.farm_id));
  const filteredActs = activities.filter((a) => !a.farm_id || filteredIds.has(a.farm_id));

  const totalArea = filteredFarms.reduce((s, f) => s + (Number(f.area_hectares) || 0), 0);
  const openAlerts = filteredAlerts.filter((a) => a.status === 'open');
  const cropsTracked = [...new Set(filteredFarms.map((f) => f.crop).filter(Boolean))];

  // Yield trend: latest forecast per (farm, crop) with an actual recorded.
  const yieldTrend = useMemo(() => {
    const byKey = new Map();
    for (const y of forecasts) {
      const key = `${y.farm_id}|${y.crop}`;
      const prev = byKey.get(key);
      if (!prev || new Date(y.recorded_at) > new Date(prev.recorded_at)) byKey.set(key, y);
    }
    return [...byKey.values()]
      .filter((y) => y.actual_yield !== null && y.actual_yield !== undefined)
      .sort((a, b) => String(a.recorded_at).localeCompare(String(b.recorded_at)))
      .slice(-8);
  }, [forecasts]);

  return (
    <>
      <h1>Dashboard</h1>
      <p className="sub">
        Your crop intelligence workspace. Add a farm to start monitoring.
        {' '}<a href="/workspace/ranking" style={{ color: 'var(--green)' }}>View field ranking →</a>
      </p>

      {farms.length > 0 && (
        <div className="admin-card" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <label htmlFor="d-crop" style={{ margin: 0 }}>Crop</label>
          <select id="d-crop" value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All crops</option>
            {crops.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label htmlFor="d-season" style={{ margin: 0 }}>Season</label>
          <select id="d-season" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All seasons</option>
            {seasons.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label htmlFor="d-region" style={{ margin: 0 }}>Region</label>
          <select id="d-region" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="">All regions</option>
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          {(cropFilter || seasonFilter || regionFilter) && (
            <button className="btn btn-sm" onClick={() => { setCropFilter(''); setSeasonFilter(''); setRegionFilter(''); }}>Clear filters</button>
          )}
        </div>
      )}

      <div className="stats-grid" style={{ marginTop: farms.length > 0 ? 16 : 8 }}>
        <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
          <div className="stat-value">{filteredFarms.length}</div>
          <div className="stat-label">Farms</div>
        </div>
        <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
          <div className="stat-value">{totalArea.toFixed(1)}</div>
          <div className="stat-label">Hectares monitored</div>
        </div>
        <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
          <div className="stat-value">{openAlerts.length}</div>
          <div className="stat-label">Open alerts</div>
        </div>
        <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
          <div className="stat-value">{cropsTracked.length || '—'}</div>
          <div className="stat-label">Crops tracked</div>
        </div>
      </div>

      {farms.length === 0 ? (
        <div className="admin-card" style={{ marginTop: 24 }}>
          <h3>You haven&apos;t added a farm yet</h3>
          <p className="sub" style={{ marginBottom: 16 }}>
            Add a farm boundary to start monitoring crop conditions.
          </p>
          <a href="/workspace/farms" className="btn btn-primary btn-sm">Add your first farm</a>
        </div>
      ) : (
        <div className="admin-card" style={{ marginTop: 24 }}>
          <h3>Your farms ({filteredFarms.length})</h3>
          {filteredFarms.length === 0 ? (
            <p style={{ color: 'var(--text-dim)' }}>No farms match the current filters.</p>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr><th>Name</th><th>Crop</th><th>Season</th><th>Region</th><th>Area (ha)</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {filteredFarms.map((f) => (
                    <tr key={f.id}>
                      <td><b>{f.name}</b></td>
                      <td>{f.crop || '—'}</td>
                      <td>{f.season_name || '—'}</td>
                      <td>{f.region || '—'}</td>
                      <td>{Number(f.area_hectares) ? Number(f.area_hectares).toFixed(1) : '—'}</td>
                      <td><span className={`badge ${f.status === 'active' ? 'on' : 'off'}`}>{f.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {yieldTrend.length > 0 && (
        <div className="admin-card">
          <h3>Yield trend — latest actuals per crop</h3>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Recorded</th><th>Crop</th><th>Forecast</th><th>Actual</th><th>Variance</th></tr>
              </thead>
              <tbody>
                {yieldTrend.map((y) => {
                  const fc = Number(y.forecast_yield) || 0;
                  const ac = Number(y.actual_yield) || 0;
                  const diff = fc ? ((ac - fc) / fc) * 100 : 0;
                  return (
                    <tr key={y.id}>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(y.recorded_at || '').slice(0, 10)}</td>
                      <td>{y.crop || '—'}</td>
                      <td>{fc.toFixed(2)} {y.unit}</td>
                      <td><b style={{ color: 'var(--green)' }}>{ac.toFixed(2)}</b></td>
                      <td>
                        <span className={`badge ${diff >= 0 ? 'on' : 'off'}`}>
                          {diff >= 0 ? '+' : ''}{diff.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <a href="/workspace/yield" className="btn btn-sm" style={{ marginTop: 12 }}>Manage yield forecasts</a>
        </div>
      )}

      {openAlerts.length > 0 && (
        <div className="admin-card">
          <h3>Priority alerts</h3>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Severity</th><th>Category</th><th>Detected</th><th>Message</th></tr>
              </thead>
              <tbody>
                {openAlerts.slice(0, 8).map((a) => (
                  <tr key={a.id}>
                    <td><span className={`badge ${a.severity === 'critical' || a.severity === 'high' ? 'off' : 'on'}`}>{a.severity}</span></td>
                    <td>{a.category || '—'}</td>
                    <td>{(a.detected_at || '').slice(0, 16)}</td>
                    <td>{a.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <a href="/workspace/alerts" className="btn btn-sm" style={{ marginTop: 12 }}>Review all alerts</a>
        </div>
      )}

      {filteredActs.length > 0 && (
        <div className="admin-card">
          <h3>Recent activity</h3>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {filteredActs.slice(0, 8).map((a) => (
                  <tr key={a.id}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{a.activity_date}</td>
                    <td>{a.activity_type}</td>
                    <td style={{ color: 'var(--text-dim)' }}>{a.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}