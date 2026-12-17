'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = { question: '', answer: '', category: '', sort_order: 0, published: 1 };

export default function FaqsManager({ rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/content/faqs', {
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
    if (!confirm('Delete this FAQ?')) return;
    await fetch('/api/content/faqs', {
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
        <h3>{editing ? 'Edit FAQ' : 'New FAQ'}</h3>
        <form className="form" onSubmit={save}>
          <div>
            <label>Question</label>
            <input value={form.question} onChange={(e) => set('question', e.target.value)} required />
          </div>
          <div>
            <label>Answer</label>
            <textarea value={form.answer} onChange={(e) => set('answer', e.target.value)} style={{ minHeight: 110 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <div>
              <label>Category (e.g. General, Crops, Pricing)</label>
              <input value={form.category} onChange={(e) => set('category', e.target.value)} />
            </div>
            <div>
              <label>Sort order</label>
              <input type="number" value={form.sort_order} onChange={(e) => set('sort_order', +e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={!!form.published} onChange={(e) => set('published', e.target.checked ? 1 : 0)} />
              Published
            </label>
            <button className="btn btn-primary btn-sm">{editing ? 'Update' : 'Add FAQ'}</button>
            {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>All FAQs ({rows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Question</th><th>Category</th><th>Order</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.question}</b></td>
                <td>{r.category || '—'}</td>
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
