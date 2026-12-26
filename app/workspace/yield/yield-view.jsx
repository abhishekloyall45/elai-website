'use client';
import { useEffect, useMemo, useState } from 'react';

const CONFIDENCES = ['low', 'medium', 'high'];

export default function YieldView() {
  const [forecasts, setForecasts] = useState(null);
  const [farms, setFarms] = useState([]);
  const [form, setForm] = useState({ farm_id: '', season_name: '', crop: '', forecast_yield: '', unit: 't/ha', quality_risk: '', harvest_window: '', confidence: 'medium' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [actualEdits, setActualEdits] = useState({});

  const load = async () => {
    try {
      const [f, y] = await Promise.all([
        fetch('/api/v1/farms').then((r) => r.json()),
        fetch('/api/v1/yields').then((r) => r.json()),
      ]);
      setFarms(f.ok ? f.farms : []);
      setForecasts(y.ok ? y.forecasts : []);
    } catch {
      setForecasts([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/v1/yields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, forecast_yield: Number(form.forecast_yield) || 0 }),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg('✓ Forecast recorded.');
        setForm({ farm_id: '', season_name: '', crop: '', forecast_yield: '', unit: 't/ha', quality_risk: '', harvest_window: '', confidence: 'medium' });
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

  async function recordActual(id) {
    const value = actualEdits[id];
    if (value === undefined || value === '') return;
    await fetch('/api/v1/yields', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, actual_yield: Number(value) }),
    });
    setActualEdits((a) => { const n = { ...a }; delete n[id]; return n; });
    load();
  }

  async function remove(id) {
    if (!confirm('Delete this forecast record?')) return;
    await fetch(`/api/v1/yields?id=${id}`, { method: 'DELETE' });
    load();
  }

  const totals = useMemo(() => {
    if (!forecasts) return null;
    const withActual = forecasts.filter((f) => f.actual_yield !== null && f.actual_yield !== undefined);
    const avgForecast = forecasts.length ? forecasts.reduce((s, f) => s + (Number(f.forecast_yield) || 0), 0) / forecasts.length : 0;
    const avgActual = withActual.length ? withActual.reduce((s, f) => s + (Number(f.actual_yield) || 0), 0) / withActual.length : null;
    return { avgForecast, avgActual, count: forecasts.length, withActual: withActual.length };
  }, [forecasts]);

  const farmName = (id) => {
    const f = farms.find((x) => x.id === Number(id));
    return f ? f.name : id && Number(id) ? `Farm #${id}` : '—';
  };

  if (forecasts === null) return <p className="sub">Loading yield forecasts…</p>;

  return (
    <>
      <h1>Yield Prediction</h1>
      <p className="sub">
        Record forecast yield per farm, track quality risk and the expected harvest window, and enter actual
        yields after harvest to compare against the forecast.
      </p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      {totals && totals.count > 0 && (
        <div className="stats-grid" style={{ marginTop: 0, marginBottom: 24 }}>
          <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
            <div className="stat-value">{totals.count}</div>
            <div className="stat-label">Forecast records</div>
          </div>
          <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
            <div className="stat-value">{totals.avgForecast ? totals.avgForecast.toFixed(2) : '—'}</div>
            <div className="stat-label">Avg forecast (t/ha)</div>
          </div>
          <div className="admin-card stat-card" style={{ marginBottom: 0 }}>
            <div className="stat-value">{totals.avgActual !== null ? totals.avgActual.toFixed(2) : '—'}</div>
            <div className="stat-label">Avg actual ({totals.withActual} recorded)</div>
          </div>
        </div>
      )}

      <div className="admin-card">
        <h3>Record a forecast</h3>
        <form className="form" onSubmit={save}>
          <div className="form-grid">
            <div>
              <label htmlFor="y-farm">Farm</label>
              <select id="y-farm" value={form.farm_id} onChange={(e) => setForm((f) => ({ ...f, farm_id: e.target.value }))}>
                <option value="">— No specific farm —</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="y-crop">Crop</label>
              <input id="y-crop" value={form.crop} onChange={(e) => setForm((f) => ({ ...f, crop: e.target.value }))} placeholder="e.g. Potato" />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="y-season">Season</label>
              <input id="y-season" value={form.season_name} onChange={(e) => setForm((f) => ({ ...f, season_name: e.target.value }))} placeholder="e.g. Rabi 2026" />
            </div>
            <div>
              <label htmlFor="y-forecast">Forecast yield (t/ha)</label>
              <input id="y-forecast" type="number" min="0" step="0.01" value={form.forecast_yield} onChange={(e) => setForm((f) => ({ ...f, forecast_yield: e.target.value }))} required />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="y-risk">Quality risk</label>
              <input id="y-risk" value={form.quality_risk} onChange={(e) => setForm((f) => ({ ...f, quality_risk: e.target.value }))} placeholder="e.g. chip colour risk in sandy soils" />
            </div>
            <div>
              <label htmlFor="y-window">Expected harvest window</label>
              <input id="y-window" value={form.harvest_window} onChange={(e) => setForm((f) => ({ ...f, harvest_window: e.target.value }))} placeholder="e.g. mid-March to early April" />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="y-conf">Confidence</label>
              <select id="y-conf" value={form.confidence} onChange={(e) => setForm((f) => ({ ...f, confidence: e.target.value }))}>
                {CONFIDENCES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div />
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Record forecast'}</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>Forecasts ({forecasts.length})</h3>
        {forecasts.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No forecasts recorded yet. Add one above to start tracking season output.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr><th>Farm</th><th>Crop</th><th>Season</th><th>Forecast</th><th>Actual</th><th>Quality risk</th><th>Harvest window</th><th>Confidence</th><th></th></tr>
              </thead>
              <tbody>
                {forecasts.map((f) => (
                  <tr key={f.id}>
                    <td><b>{farmName(f.farm_id)}</b></td>
                    <td>{f.crop || '—'}</td>
                    <td>{f.season_name || '—'}</td>
                    <td>{Number(f.forecast_yield).toFixed(2)} {f.unit}</td>
                    <td>
                      {f.actual_yield !== null && f.actual_yield !== undefined ? (
                        <b style={{ color: 'var(--green)' }}>{Number(f.actual_yield).toFixed(2)}</b>
                      ) : (
                        <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="actual"
                            aria-label={`Actual yield for forecast ${f.id}`}
                            value={actualEdits[f.id] ?? ''}
                            onChange={(e) => setActualEdits((a) => ({ ...a, [f.id]: e.target.value }))}
                            style={{ maxWidth: 90, padding: '6px 8px' }}
                          />
                          <button className="btn btn-sm" onClick={() => recordActual(f.id)}>Save</button>
                        </span>
                      )}
                    </td>
                    <td style={{ maxWidth: 200, color: 'var(--text-dim)' }}>{f.quality_risk || '—'}</td>
                    <td style={{ color: 'var(--text-dim)' }}>{f.harvest_window || '—'}</td>
                    <td><span className={`badge ${f.confidence === 'high' ? 'on' : f.confidence === 'low' ? 'off' : ''}`}>{f.confidence}</span></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(f.id)}>Delete</button>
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