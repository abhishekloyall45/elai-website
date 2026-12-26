'use client';
import { useRouter } from 'next/navigation';

export default function LeadsTable({ rows }) {
  const router = useRouter();

  async function remove(id) {
    if (!confirm('Delete this lead?')) return;
    await fetch('/api/content/leads', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  if (rows.length === 0) {
    return <div className="admin-card"><p style={{ color: 'var(--text-dim)' }}>No leads yet. Submissions from the contact form will appear here.</p></div>;
  }

  return (
    <div className="admin-card">
      <h3>All leads ({rows.length})</h3>
      <div className="table-scroll"><table className="admin-table wide">
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Phone</th><th>Org</th><th>Message</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(r.created_at || '').slice(0, 16)}</td>
              <td><b>{r.name}</b></td>
              <td><a href={`mailto:${r.email}`} style={{ color: 'var(--green)' }}>{r.email}</a></td>
              <td>{r.phone || '—'}</td>
              <td>{r.org || '—'}</td>
              <td style={{ maxWidth: 320, color: 'var(--text-dim)' }}>{r.message || '—'}</td>
              <td><button className="btn btn-danger btn-sm" onClick={() => remove(r.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}