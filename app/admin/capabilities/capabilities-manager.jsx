'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = { icon: '', title: '', description: '', sort_order: 0, published: 1 };

export default function CapabilitiesManager({ rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/content/capabilities', {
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
    if (!confirm('Delete this capability?')) return;
    await fetch('/api/content/capabilities', {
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
        <h3>{editing ? 'Edit capability' : 'Add new capability'}</h3>
        <form className="form" onSubmit={save}>
          <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 120px', gap: 14 }}>
            <div>
              <label>Icon (emoji)</label>
              <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            </div>
            <div>
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label>Sort order</label>
              <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} />
            </div>
          </div>
          <div>
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={!!form.published} onChange={(e) => setForm({ ...form, published: e.target.checked ? 1 : 0 })} />
              Published
            </label>
            <button className="btn btn-primary btn-sm">{editing ? 'Update' : 'Add capability'}</button>
            {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>All capabilities ({rows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Icon</th><th>Title</th><th>Description</th><th>Order</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td style={{ fontSize: '1.4rem' }}>{r.icon}</td>
                <td><b>{r.title}</b></td>
                <td style={{ maxWidth: 380, color: 'var(--text-dim)' }}>{r.description}</td>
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