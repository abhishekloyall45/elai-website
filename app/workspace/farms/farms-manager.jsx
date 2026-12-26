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
  const [showArchived, setShowArchived] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkCrop, setBulkCrop] = useState('');
  const [bulkSeason, setBulkSeason] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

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

  async function toggleArchive(f) {
    const next = f.status === 'archived' ? 'active' : 'archived';
    await fetch(`/api/v1/farms/${f.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...f, status: next }),
    });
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
    if (!showArchived && f.status === 'archived') return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return [f.name, f.crop, f.region, f.farm_code].some((v) => String(v || '').toLowerCase().includes(q));
  });

  async function bulkEnrol() {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { setMsg('Paste at least one farm name to enrol.'); return; }
    if (lines.length > 200) { setMsg('Bulk enrol is limited to 200 farms per batch.'); return; }
    setBulkBusy(true);
    setMsg('');
    let ok = 0;
    let fail = 0;
    for (const line of lines) {
      // Accept "name" or "name,region" or "name,region,area" per line.
      const [name, region, area] = line.split(',').map((s) => s.trim());
      if (!name) { fail++; continue; }
      const res = await fetch('/api/v1/farms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, region: region || '', crop: bulkCrop, season_name: bulkSeason, area_hectares: Number(area) || 0 }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) ok++; else fail++;
    }
    setBulkBusy(false);
    setMsg(`✓ Bulk enrol complete: ${ok} farm${ok === 1 ? '' : 's'} created${fail ? `, ${fail} failed` : ''}.`);
    if (ok) { setBulkText(''); load(); router.refresh(); }
  }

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
        <h3>Bulk enrol farms</h3>
        <p className="sub" style={{ marginBottom: 12 }}>
          Paste one farm per line — <code style={{ fontSize: '0.85em' }}>name</code>,{' '}
          <code style={{ fontSize: '0.85em' }}>name, region</code> or <code style={{ fontSize: '0.85em' }}>name, region, area_ha</code>.
          KML/shapefile boundaries can be attached later via the API or your account team.
        </p>
        <div className="form-grid">
          <div>
            <label htmlFor="bulk-crop">Crop for all rows</label>
            <input id="bulk-crop" value={bulkCrop} onChange={(e) => setBulkCrop(e.target.value)} placeholder="e.g. Onion" />
          </div>
          <div>
            <label htmlFor="bulk-season">Season for all rows</label>
            <input id="bulk-season" value={bulkSeason} onChange={(e) => setBulkSeason(e.target.value)} placeholder="e.g. Rabi 2026" />
          </div>
        </div>
        <div>
          <label htmlFor="bulk-text">Farms (one per line)</label>
          <textarea id="bulk-text" rows={5} value={bulkText} onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Block A, Jaipur, 12.5\nBlock B, Jaipur, 8\nBlock C, Indore'} />
        </div>
        <button className="btn btn-primary btn-sm" onClick={bulkEnrol} disabled={bulkBusy}>
          {bulkBusy ? 'Enrolling…' : 'Enrol farms'}
        </button>
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Your farms ({filtered.length})</h3>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-dim)', cursor: 'pointer' }}>
              <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
              Show archived
            </label>
            <input
              type="search"
              placeholder="Search by name, crop, region…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search farms"
              style={{ maxWidth: 280 }}
            />
          </div>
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
                      <button className="btn btn-sm" onClick={() => toggleArchive(f)}>{f.status === 'archived' ? 'Restore' : 'Archive'}</button>{' '}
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