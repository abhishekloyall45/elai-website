'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function UsersTable({ rows }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  async function remove(id) {
    if (!confirm('Delete this user account? They will not be able to log in any more.')) return;
    setBusyId(id);
    setError('');
    try {
      const res = await fetch('/api/content/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!data.ok) setError(data.error || 'Delete failed.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  }

  async function resetPassword(id) {
    const password = prompt('Enter a new password for this user (min 8 characters):');
    if (password === null) return;
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusyId(id);
    setError('');
    try {
      const res = await fetch('/api/content/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password }),
      });
      const data = await res.json();
      if (!data.ok) setError(data.error || 'Password reset failed.');
      else alert('Password updated.');
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return <div className="admin-card"><p style={{ color: 'var(--text-dim)' }}>No registered users yet. Accounts created from the public website (/account) will appear here.</p></div>;
  }

  return (
    <div className="admin-card">
      <h3>Registered users ({rows.length})</h3>
      {error && <div className="form-msg err" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
      <table className="admin-table">
        <thead><tr><th>ID</th><th>Registered</th><th>Name</th><th>Email</th><th>Actions</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={{ color: 'var(--text-faint)' }}>{r.id}</td>
              <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(r.created_at || '').slice(0, 16)}</td>
              <td><b>{r.name || '—'}</b></td>
              <td><a href={`mailto:${r.email}`} style={{ color: 'var(--green)' }}>{r.email}</a></td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <button className="btn btn-sm" style={{ marginRight: 8 }} disabled={busyId === r.id} onClick={() => resetPassword(r.id)}>
                  Reset password
                </button>
                <button className="btn btn-danger btn-sm" disabled={busyId === r.id} onClick={() => remove(r.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}