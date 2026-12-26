'use client';
import { useEffect, useState } from 'react';

const SEVERITIES = ['informational', 'low', 'moderate', 'high', 'critical'];

export default function AlertsManager() {
  const [alerts, setAlerts] = useState(null);
  const [farms, setFarms] = useState([]);
  const [filter, setFilter] = useState('open');

  const load = async () => {
    try {
      const [a, f] = await Promise.all([
        fetch('/api/v1/alerts').then((r) => r.json()),
        fetch('/api/v1/farms').then((r) => r.json()),
      ]);
      setAlerts(a.ok ? a.alerts : []);
      setFarms(f.ok ? f.farms : []);
    } catch {
      setAlerts([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function patch(id, body) {
    await fetch('/api/v1/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...body }),
    });
    load();
  }

  if (alerts === null) return <p className="sub">Loading alerts…</p>;

  const shown = filter === 'all' ? alerts : alerts.filter((a) => a.status === filter);
  const farmName = (id) => {
    const f = farms.find((x) => x.id === id);
    return f ? f.name : id ? `Farm #${id}` : '—';
  };

  return (
    <>
      <h1>Alerts &amp; Actions</h1>
      <p className="sub">Every alert answers: what was detected, where, when, how severe, and what to do next.</p>

      <div className="admin-card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {['open', 'in_review', 'resolved', 'dismissed', 'all'].map((s) => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s === 'all' ? `All (${alerts.length})` : `${s.replace('_', ' ')} (${alerts.filter((a) => a.status === s).length})`}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No alerts in this view. A change detected in a field will appear here.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr><th>Severity</th><th>Category</th><th>Farm</th><th>Detected</th><th>Message</th><th>Recommended action</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {shown.map((a) => (
                  <tr key={a.id}>
                    <td><span className={`badge ${['critical', 'high'].includes(a.severity) ? 'off' : 'on'}`}>{a.severity}</span></td>
                    <td>{a.category || '—'}</td>
                    <td>{farmName(a.farm_id)}</td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(a.detected_at || '').slice(0, 16)}</td>
                    <td style={{ maxWidth: 260, color: 'var(--text-dim)' }}>{a.message}</td>
                    <td style={{ maxWidth: 220, color: 'var(--text-dim)' }}>{a.recommended_action || '—'}</td>
                    <td><span className="badge on">{a.status}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {a.status === 'open' && (
                        <button className="btn btn-sm" onClick={() => patch(a.id, { status: 'in_review' })}>Review</button>
                      )}
                      {['open', 'in_review'].includes(a.status) && (
                        <>
                          {' '}<button className="btn btn-sm" onClick={() => patch(a.id, { status: 'resolved' })}>Resolve</button>{' '}
                          <button className="btn btn-danger btn-sm" onClick={() => patch(a.id, { status: 'dismissed' })}>Dismiss</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}