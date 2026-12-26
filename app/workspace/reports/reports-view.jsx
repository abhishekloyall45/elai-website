'use client';
import { useState } from 'react';

const EXPORTS = [
  { type: 'farms', label: 'Farm register', desc: 'Every farm with crop, season, region, area and status.' },
  { type: 'alerts', label: 'Alerts history', desc: 'All alerts with severity, status and recommended action.' },
  { type: 'activities', label: 'Activity log', desc: 'Irrigation, spraying, scouting and harvest operations.' },
  { type: 'yields', label: 'Yield forecasts', desc: 'Forecast vs actual yield, quality risk and confidence.' },
  { type: 'ranking', label: 'Field ranking', desc: 'Farms ranked by crop health score, area and alert pressure.' },
  { type: 'season-report', label: 'Season report', desc: 'One row per farm: alerts, activities and yield in a single file.' },
];

export default function ReportsView() {
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');

  async function download(type) {
    setBusy(type);
    setMsg('');
    try {
      const res = await fetch(`/api/v1/export?type=${type}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Export failed.');
      }
      const blob = await res.blob();
      const disposition = res.headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename="?([^"]+)"?/);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = match ? match[1] : `elai-export-${type}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMsg('✓ Download started. Open the file in Excel, Sheets or your BI tool.');
    } catch (e) {
      setMsg(e.message || 'Export failed.');
    } finally {
      setBusy('');
    }
  }

  return (
    <>
      <h1>Reports &amp; Exports</h1>
      <p className="sub">
        Turn your field data into files you can share. All exports are CSV (opens directly in Excel and Google
        Sheets). Scheduled email reports arrive with the notification service.
      </p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="stats-grid" style={{ marginTop: 0 }}>
        {EXPORTS.map((x) => (
          <div key={x.type} className="admin-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0 }}>{x.label}</h3>
            <p className="sub" style={{ margin: 0, flex: 1 }}>{x.desc}</p>
            <button className="btn btn-primary btn-sm" onClick={() => download(x.type)} disabled={busy === x.type}>
              {busy === x.type ? 'Preparing…' : '⬇ Download CSV'}
            </button>
          </div>
        ))}
      </div>

      <div className="admin-card" style={{ marginTop: 24 }}>
        <h3>Integrations &amp; API</h3>
        <p className="sub" style={{ marginBottom: 12 }}>
          For programmatic access to the same data (farms, alerts, activities, yields), use the customer API.
          Manage API keys on the <a href="/workspace/integrations" style={{ color: 'var(--green)' }}>Integrations</a> page,
          or read the full endpoint reference at <a href="/developers" style={{ color: 'var(--green)' }}>/developers</a>.
        </p>
        <a className="btn btn-sm" href="/workspace/integrations">Manage API keys</a>
      </div>
    </>
  );
}