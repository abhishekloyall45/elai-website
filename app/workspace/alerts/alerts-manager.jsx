'use client';
import { useEffect, useState } from 'react';

export default function AlertsManager() {
  const [alerts, setAlerts] = useState(null);
  const [farms, setFarms] = useState([]);
  const [filter, setFilter] = useState('open');
  const [notes, setNotes] = useState({}); // alertId -> { text, hours }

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

  // Response window: hours since detection vs the alert's response window.
  const windowState = (a) => {
    const hours = Number(a.response_hours) || 48;
    if (!a.detected_at) return null;
    const elapsed = (Date.now() - new Date(String(a.detected_at).replace(' ', 'T') + 'Z').getTime()) / 3600000;
    if (['resolved', 'dismissed'].includes(a.status)) return { label: 'closed', cls: 'on' };
    if (elapsed > hours) return { label: `overdue (${Math.floor(elapsed)}h)`, cls: 'off' };
    return { label: `${Math.max(0, Math.ceil(hours - elapsed))}h left`, cls: elapsed > hours * 0.75 ? '' : 'on' };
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
                <tr><th>Severity</th><th>Category</th><th>Farm</th><th>Detected</th><th>Response</th><th>Message</th><th>Recommended action</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {shown.map((a) => {
                  const win = windowState(a);
                  const note = notes[a.id] ?? { text: a.field_notes || '', hours: a.response_hours || 48 };
                  return (
                    <tr key={a.id}>
                      <td><span className={`badge ${['critical', 'high'].includes(a.severity) ? 'off' : 'on'}`}>{a.severity}</span></td>
                      <td>{a.category || '—'}</td>
                      <td>{farmName(a.farm_id)}</td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(a.detected_at || '').slice(0, 16)}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {win && <span className={`badge ${win.cls}`}>{win.label}</span>}
                      </td>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <h3>Field notes &amp; response windows</h3>
        <p className="sub" style={{ marginBottom: 16 }}>
          Record what you found on the ground and set how quickly each alert type should be actioned.
          Notes are saved against the alert.
        </p>
        {shown.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No alerts to annotate in this view.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {shown.slice(0, 20).map((a) => {
              const note = notes[a.id] ?? { text: a.field_notes || '', hours: a.response_hours || 48 };
              return (
                <div key={a.id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', background: 'var(--surface-2)' }}>
                  <p style={{ margin: '0 0 8px', fontSize: '0.85rem', color: 'var(--text-faint)' }}>
                    Alert #{a.id} — {farmName(a.farm_id)} — {a.category || 'alert'} ({a.severity})
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <label htmlFor={`note-${a.id}`} style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>Field note</label>
                      <input
                        id={`note-${a.id}`}
                        value={note.text}
                        onChange={(e) => setNotes((n) => ({ ...n, [a.id]: { ...note, text: e.target.value } }))}
                        placeholder="e.g. Scouted block 3 — pest pressure confirmed, sprayed 22 Dec"
                        maxLength={2000}
                      />
                    </div>
                    <div>
                      <label htmlFor={`hrs-${a.id}`} style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>Response window (hours)</label>
                      <input
                        id={`hrs-${a.id}`}
                        type="number"
                        min="1"
                        max="8760"
                        value={note.hours}
                        onChange={(e) => setNotes((n) => ({ ...n, [a.id]: { ...note, hours: e.target.value } }))}
                        style={{ maxWidth: 110 }}
                      />
                    </div>
                    <button
                      className="btn btn-sm"
                      onClick={() => patch(a.id, { field_notes: note.text, response_hours: note.hours })}
                    >
                      Save note
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}