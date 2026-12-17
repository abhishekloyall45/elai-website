'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = { slug: '', title: '', excerpt: '', body: '', category: '', image_url: '', published: 1 };

export default function PostsManager({ rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/content/posts', {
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
    if (!confirm('Delete this post?')) return;
    await fetch('/api/content/posts', {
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
        <h3>{editing ? 'Edit post' : 'New post'}</h3>
        <form className="form" onSubmit={save}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <div>
              <label>Title</label>
              <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div>
              <label>Category</label>
              <input value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="e.g. Announcement" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label>Slug (auto from title if blank)</label>
              <input value={form.slug} onChange={(e) => set('slug', e.target.value)} />
            </div>
            <div>
              <label>Image URL (optional)</label>
              <input value={form.image_url} onChange={(e) => set('image_url', e.target.value)} />
            </div>
          </div>
          <div>
            <label>Excerpt</label>
            <textarea value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
          </div>
          <div>
            <label>Body</label>
            <textarea value={form.body} onChange={(e) => set('body', e.target.value)} style={{ minHeight: 180 }} />
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={!!form.published} onChange={(e) => set('published', e.target.checked ? 1 : 0)} />
              Published
            </label>
            <button className="btn btn-primary btn-sm">{editing ? 'Update' : 'Publish post'}</button>
            {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>All posts ({rows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.title}</b><br /><span style={{ color: 'var(--text-faint)', fontSize: '0.8rem' }}>/{r.slug}</span></td>
                <td>{r.category || '—'}</td>
                <td>{(r.published_at || '').slice(0, 10)}</td>
                <td><span className={`badge ${r.published ? 'on' : 'off'}`}>{r.published ? 'Live' : 'Draft'}</span></td>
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