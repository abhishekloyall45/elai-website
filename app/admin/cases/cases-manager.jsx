'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY = {
  slug: '', eyebrow: '', title: '', crop: '', region: '', status: 'proven',
  summary: '', quote: '', quote_author: '',
  metric_1_value: '', metric_1_label: '', metric_2_value: '', metric_2_label: '',
  metric_3_value: '', metric_3_label: '', image_url: '', sort_order: 0, published: 1,
};

export default function CasesManager({ rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/content/cases', {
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
    if (!confirm('Delete this case study?')) return;
    await fetch('/api/content/cases', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  const field = (k, label, type = 'text') => (
    <div>
      <label>{label}</label>
      {type === 'textarea'
        ? <textarea value={form[k]} onChange={(e) => set(k, e.target.value)} />
        : <input type={type} value={form[k]} onChange={(e) => set(k, e.target.value)} />}
    </div>
  );

  return (
    <>
      {msg && <div className="form-msg ok" style={{ marginBottom: 16 }}>{msg}</div>}
      <div className="admin-card">
        <h3>{editing ? `Edit: ${editing.title || 'new case'}` : 'Add new case study'}</h3>
        <form className="form" onSubmit={save}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {field('eyebrow', 'Eyebrow (e.g. Proven · Potato · Agroland Egypt)')}
            {field('slug', 'Slug (auto from title if blank)')}
          </div>
          {field('title', 'Title')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            {field('crop', 'Crop')}
            {field('region', 'Region')}
            <div>
              <label>Status</label>
              <select value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="proven">Proven</option>
                <option value="onboarding">Enrolment open</option>
              </select>
            </div>
          </div>
          {field('summary', 'Summary', 'textarea')}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            {field('quote', 'Testimonial quote', 'textarea')}
            {field('quote_author', 'Quote author')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr', gap: 14 }}>
            {field('metric_1_value', 'Metric 1 value')}
            {field('metric_1_label', 'Metric 1 label')}
            {field('metric_2_value', 'Metric 2 value')}
            {field('metric_2_label', 'Metric 2 label')}
            {field('metric_3_value', 'Metric 3 value')}
            {field('metric_3_label', 'Metric 3 label')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 14 }}>
            {field('image_url', 'Image URL (optional)')}
            <div>
              <label>Sort order</label>
              <input type="number" value={form.sort_order} onChange={(e) => set('sort_order', +e.target.value)} />
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', paddingBottom: 10 }}>
              <input type="checkbox" checked={!!form.published} onChange={(e) => set('published', e.target.checked ? 1 : 0)} />
              Published
            </label>
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            <button className="btn btn-primary btn-sm">{editing ? 'Update' : 'Add case study'}</button>
            {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h3>All case studies ({rows.length})</h3>
        <table className="admin-table">
          <thead><tr><th>Title</th><th>Crop / Region</th><th>Status</th><th>Order</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.title}</b><br /><span style={{ color: 'var(--text-faint)', fontSize: '0.8rem' }}>{r.eyebrow}</span></td>
                <td>{r.crop} · {r.region}</td>
                <td><span className={`badge ${r.published ? 'on' : 'off'}`}>{r.published ? 'Live' : 'Hidden'}</span></td>
                <td>{r.sort_order}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(r); setForm({ ...EMPTY, ...r, published: r.published ? 1 : 0 }); }}>Edit</button>{' '}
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