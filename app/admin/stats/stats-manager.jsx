'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = { value: '', label: '', description: '', sort_order: 0, published: 1 };

export default function StatsManager({ rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null); // null | row object
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/content/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.ok) {
      setMsg('✓ Saved');
      setEditing(null);
      setForm(EMPTY);
      router.refresh();
      setTimeout(() => setMsg(''), 2500);
    } else setMsg(data.error || 'Failed');
  }

  async function remove(id) {
    if (!confirm('Delete this stat?')) return;
    await fetch('/api/content/stats', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  return (
    <>
      {msg && <div className="form-msg ok" style={{ marginBottom: 16 }}>{msg}</div>}
      <div className="admin-card">
        <h3>{editing ? `Edit stat #${editing.id || 'new'}` : 'Add new stat'}</h3>
        <form className="form" onSubmit={save}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
            <div>
              <label>Value (e.g. 1,000+)</label>
              <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
            </div>
            <div>
              <label>Label</label>
              <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} required />
            </div>
          </div>
          <div>
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'end' }}>
            <div style={{ width: 120 }}>
              <label>Sort order</label>
              <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} />
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', paddingBottom: 10 }}>
              <input type="checkbox" checked={!!form.published} onChange={(e) => setForm({ ...form, published: e.target.checked ? 1 : 0 })} />
              Published
            </label>
            <button className="btn btn-primary btn-sm">{editing ? 'Update' : 'Add stat'}</button>
            {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>All stats ({rows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Value</th><th>Label</th><th>Description</th><th>Order</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b style={{ color: 'var(--green)' }}>{r.value}</b></td>
                <td>{r.label}</td>
                <td style={{ maxWidth: 340, color: 'var(--text-dim)' }}>{r.description}</td>
                <td>{r.sort_order}</td>
                <td><span className={`badge ${r.published ? 'on' : 'off'}`}>{r.published ? 'Live' : 'Hidden'}</span></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(r); setForm({ ...r, published: r.published ? 1 : 0 }); }}>Edit</button>{' '}
                  <button className="btn btn-danger btn-sm" onClick={() => remove(r.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}