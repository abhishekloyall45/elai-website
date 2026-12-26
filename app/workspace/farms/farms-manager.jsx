'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = { name: '', farm_code: '', crop: '', variety: '', season_name: '', sowing_date: '', irrigation_type: '', region: '', area_hectares: '', boundary_geojson: '' };

export default function FarmsManager() {
  const router = useRouter();
  const [farms, setFarms] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const load = async () => {
    try {
      const res = await fetch('/api/v1/farms');
      const data = await res.json();
      setFarms(data.ok ? data.farms : []);
    } catch {
      setFarms([]);
    }
  };

  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) { setMsg('Farm name is required.'); return; }
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch(editing ? `/api/v1/farms/${editing}` : '/api/v1/farms', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, area_hectares: Number(form.area_hectares) || 0 }),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg(editing ? '✓ Farm updated.' : '✓ Farm created.');
        setForm(EMPTY);
        setEditing(null);
        load();
        router.refresh();
      } else {
        setMsg(data.error || 'Save failed.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this farm? Its activities and alerts remain in your account history.')) return;
    await fetch(`/api/v1/farms/${id}`, { method: 'DELETE' });
    load();
    router.refresh();
  }

  function startEdit(f) {
    setEditing(f.id);
    setForm({
      name: f.name, farm_code: f.farm_code || '', crop: f.crop || '', variety: f.variety || '',
      season_name: f.season_name || '', sowing_date: f.sowing_date || '', irrigation_type: f.irrigation_type || '',
      region: f.region || '', area_hectares: f.area_hectares ?? '', boundary_geojson: f.boundary_geojson || '',
    });
    window.scrollTo({ top: 0 });
  }

  const filtered = (farms || []).filter((f) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return [f.name, f.crop, f.region, f.farm_code].some((v) => String(v || '').toLowerCase().includes(q));
  });

  if (farms === null) return <p className="sub">Loading farms…</p>;

  return (
    <>
      <h1>Farms</h1>
      <p className="sub">Create, edit and organise your farms. Boundary GeoJSON is validated on save.</p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="admin-card">
        <h3>{editing ? `Edit farm #${editing}` : 'Add a farm'}</h3>
        <form className="form" onSubmit={save}>
          <div className="form-grid">
            <div>
              <label htmlFor="f-name">Farm name *</label>
              <input id="f-name" value={form.name} onChange={set('name')} required />
            </div>
            <div>
              <label htmlFor="f-code">Farm / parcel code</label>
              <input id="f-code" value={form.farm_code} onChange={set('farm_code')} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="f-crop">Crop</label>
              <input id="f-crop" value={form.crop} onChange={set('crop')} placeholder="e.g. Potato" />
            </div>
            <div>
              <label htmlFor="f-variety">Variety</label>
              <input id="f-variety" value={form.variety} onChange={set('variety')} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="f-season">Season</label>
              <input id="f-season" value={form.season_name} onChange={set('season_name')} placeholder="e.g. Rabi 2026" />
            </div>
            <div>
              <label htmlFor="f-sow">Sowing date</label>
              <input id="f-sow" type="date" value={form.sowing_date} onChange={set('sowing_date')} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="f-irr">Irrigation type</label>
              <input id="f-irr" value={form.irrigation_type} onChange={set('irrigation_type')} placeholder="e.g. Drip" />
            </div>
            <div>
              <label htmlFor="f-region">Region / location</label>
              <input id="f-region" value={form.region} onChange={set('region')} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="f-area">Area (hectares)</label>
              <input id="f-area" type="number" min="0" step="0.01" value={form.area_hectares} onChange={set('area_hectares')} />
            </div>
            <div />
          </div>
          <div>
            <label htmlFor="f-boundary">Boundary GeoJSON (Polygon)</label>
            <textarea id="f-boundary" rows={3} value={form.boundary_geojson} onChange={set('boundary_geojson')}
              placeholder='{"type":"Polygon","coordinates":[[[lng,lat],...]]}' />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create farm'}</button>
            {editing && (
              <button type="button" className="btn btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Your farms ({filtered.length})</h3>
          <input
            type="search"
            placeholder="Search by name, crop, region…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search farms"
            style={{ maxWidth: 280 }}
          />
        </div>
        {filtered.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>
            {farms.length === 0
              ? "You haven't added a farm yet. Add a farm boundary to start monitoring crop conditions."
              : 'No farms match your search.'}
          </p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr><th>Name</th><th>Crop</th><th>Season</th><th>Region</th><th>Area (ha)</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {filtered.map((f) => (
                  <tr key={f.id}>
                    <td><b>{f.name}</b></td>
                    <td>{f.crop || '—'}</td>
                    <td>{f.season_name || '—'}</td>
                    <td>{f.region || '—'}</td>
                    <td>{Number(f.area_hectares) ? Number(f.area_hectares).toFixed(2) : '—'}</td>
                    <td><span className={`badge ${f.status === 'active' ? 'on' : 'off'}`}>{f.status}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-sm" onClick={() => startEdit(f)}>Edit</button>{' '}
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