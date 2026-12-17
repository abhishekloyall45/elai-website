'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = { slug: '', title: '', eyebrow: '', intro: '', body: '', seo_title: '', seo_description: '', published: 1 };

export default function PagesManager({ rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/content/pages', {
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
    if (!confirm('Delete this page?')) return;
    await fetch('/api/content/pages', {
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
        <h3>{editing ? `Edit page /${editing.slug}` : 'New page'}</h3>
        <form className="form" onSubmit={save}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <div>
              <label>Title</label>
              <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div>
              <label>Slug (URL: /slug)</label>
              <input value={form.slug} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} required placeholder="e.g. my-page" />
            </div>
          </div>
          <div>
            <label>Eyebrow (small label above the title)</label>
            <input value={form.eyebrow} onChange={(e) => set('eyebrow', e.target.value)} />
          </div>
          <div>
            <label>Intro (lede paragraph)</label>
            <textarea value={form.intro} onChange={(e) => set('intro', e.target.value)} style={{ minHeight: 70 }} />
          </div>
          <div>
            <label>Body (blank lines = paragraphs)</label>
            <textarea value={form.body} onChange={(e) => set('body', e.target.value)} style={{ minHeight: 200 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label>SEO title (defaults to page title)</label>
              <input value={form.seo_title} onChange={(e) => set('seo_title', e.target.value)} />
            </div>
            <div>
              <label>SEO description</label>
              <input value={form.seo_description} onChange={(e) => set('seo_description', e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={!!form.published} onChange={(e) => set('published', e.target.checked ? 1 : 0)} />
              Published
            </label>
            <button className="btn btn-primary btn-sm">{editing ? 'Update' : 'Create page'}</button>
            {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>All pages ({rows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Title</th><th>Slug</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.title}</b></td>
                <td><a href={`/${r.slug}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--green)' }}>/{r.slug} ↗</a></td>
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
