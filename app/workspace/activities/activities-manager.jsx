'use client';
import { useEffect, useState } from 'react';

const TYPES = ['irrigation', 'fertilisation', 'spraying', 'scouting', 'harvest', 'other'];

export default function ActivitiesManager() {
  const [activities, setActivities] = useState(null);
  const [farms, setFarms] = useState([]);
  const [form, setForm] = useState({ farm_id: '', activity_type: 'scouting', notes: '', activity_date: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [a, f] = await Promise.all([
        fetch('/api/v1/activities').then((r) => r.json()),
        fetch('/api/v1/farms').then((r) => r.json()),
      ]);
      setActivities(a.ok ? a.activities : []);
      setFarms(f.ok ? f.farms : []);
    } catch {
      setActivities([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/v1/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg('✓ Activity recorded.');
        setForm({ farm_id: '', activity_type: 'scouting', notes: '', activity_date: '' });
        load();
      } else {
        setMsg(data.error || 'Save failed.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  if (activities === null) return <p className="sub">Loading activities…</p>;

  const farmName = (id) => {
    const f = farms.find((x) => x.id === Number(id));
    return f ? f.name : id && Number(id) ? `Farm #${id}` : '—';
  };

  return (
    <>
      <h1>Field Activities</h1>
      <p className="sub">Log irrigation, fertilisation, spraying, scouting and harvest operations against your farms.</p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="admin-card">
        <h3>Record an activity</h3>
        <form className="form" onSubmit={save}>
          <div className="form-grid">
            <div>
              <label htmlFor="a-farm">Farm</label>
              <select id="a-farm" value={form.farm_id} onChange={(e) => setForm((f) => ({ ...f, farm_id: e.target.value }))}>
                <option value="">— No specific farm —</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="a-type">Activity type</label>
              <select id="a-type" value={form.activity_type} onChange={(e) => setForm((f) => ({ ...f, activity_type: e.target.value }))}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="a-date">Date</label>
              <input id="a-date" type="date" value={form.activity_date} onChange={(e) => setForm((f) => ({ ...f, activity_date: e.target.value }))} />
            </div>
            <div />
          </div>
          <div>
            <label htmlFor="a-notes">Notes</label>
            <textarea id="a-notes" rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Record activity'}</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>Activity log ({activities.length})</h3>
        {activities.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No activities recorded yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Farm</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {activities.map((a) => (
                  <tr key={a.id}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{a.activity_date}</td>
                    <td>{a.activity_type}</td>
                    <td>{farmName(a.farm_id)}</td>
                    <td style={{ color: 'var(--text-dim)' }}>{a.notes || '—'}</td>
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