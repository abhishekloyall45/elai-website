'use client';
import { useEffect, useState } from 'react';

export default function DashboardView() {
  const [farms, setFarms] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [f, a, act] = await Promise.all([
          fetch('/api/v1/farms').then((r) => r.json()),
          fetch('/api/v1/alerts').then((r) => r.json()),
          fetch('/api/v1/activities').then((r) => r.json()),
        ]);
        if (cancelled) return;
        if (!f.ok) throw new Error(f.error || 'Failed to load farms');
        setFarms(f.farms || []);
        setAlerts(a.alerts || []);
        setActivities(act.activities || []);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (error) return <div className="form-msg err" role="alert">{error}</div>;
  if (farms === null) return <p className="sub">Loading your workspace…</p>;

  const totalArea = farms.reduce((s, f) => s + (Number(f.area_hectares) || 0), 0);
  const openAlerts = alerts.filter((a) => a.status === 'open');
  const crops = [...new Set(farms.map((f) => f.crop).filter(Boolean))];

  return (
    <>
      <h1>Dashboard</h1>
      <p className="sub">
        Your crop intelligence workspace. Add a farm to start monitoring.
        {' '}<a href="/workspace/ranking" style={{ color: 'var(--green)' }}>View field ranking →</a>
      </p>

      <div className="stats-grid" style={{ marginTop: 8 }}>
        <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
          <div className="stat-value">{farms.length}</div>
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
          <div className="stat-value">{crops.length || '—'}</div>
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
          <h3>Your farms</h3>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Crop</th><th>Season</th><th>Region</th><th>Area (ha)</th><th>Status</th></tr>
              </thead>
              <tbody>
                {farms.map((f) => (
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

      {activities.length > 0 && (
        <div className="admin-card">
          <h3>Recent activity</h3>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {activities.slice(0, 8).map((a) => (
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