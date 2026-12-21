'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function UsersTable({ rows }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', name: '', password: '' });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      String(r.email || '').toLowerCase().includes(q) ||
      String(r.name || '').toLowerCase().includes(q)
    );
  }, [rows, query]);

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

  async function rename(id, currentName) {
    const name = prompt('Enter the display name for this user:', currentName || '');
    if (name === null) return;
    setBusyId(id);
    setError('');
    try {
      const res = await fetch('/api/content/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name: name.trim() }),
      });
      const data = await res.json();
      if (!data.ok) setError(data.error || 'Update failed.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActive(id, currentlyActive) {
    setBusyId(id);
    setError('');
    try {
      const res = await fetch('/api/content/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, active: !currentlyActive }),
      });
      const data = await res.json();
      if (!data.ok) setError(data.error || 'Update failed.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  }

  async function createUser(e) {
    e.preventDefault();
    setError('');
    const email = newUser.email.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (newUser.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/content/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', email, name: newUser.name.trim(), password: newUser.password }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || 'Create failed.');
      } else {
        setNewUser({ email: '', name: '', password: '' });
        router.refresh();
      }
    } catch {
      setError('Network error.');
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <div className="admin-card">
        <h3>Create a user</h3>
        <p className="sub" style={{ marginBottom: 16 }}>Create a customer account on their behalf. They can log in at /account with these credentials.</p>
        <form className="form" onSubmit={createUser} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label htmlFor="new-email">Email</label>
              <input
                id="new-email"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <label htmlFor="new-name">Full name (optional)</label>
              <input
                id="new-name"
                type="text"
                value={newUser.name}
                onChange={(e) => setNewUser((u) => ({ ...u, name: e.target.value }))}
                autoComplete="off"
              />
            </div>
          </div>
          <div>
            <label htmlFor="new-password">Password (min 8 characters)</label>
            <input
              id="new-password"
              type="text"
              value={newUser.password}
              onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
              autoComplete="off"
              required
            />
          </div>
          {error && <div className="form-msg err" role="alert">{error}</div>}
          <div>
            <button className="btn btn-primary btn-sm" type="submit" disabled={creating}>
              {creating ? 'Creating…' : 'Create user'}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Registered users ({rows.length})</h3>
          <input
            type="search"
            placeholder="Search by name or email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search users"
            style={{ maxWidth: 280 }}
          />
        </div>
        {rows.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No registered users yet. Accounts created from the public website (/account) or via the form above will appear here.</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No users match your search.</p>
        ) : (
          <table className="admin-table">
            <thead><tr><th>ID</th><th>Registered</th><th>Name</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--text-faint)' }}>{r.id}</td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(r.created_at || '').slice(0, 16)}</td>
                  <td><b>{r.name || '—'}</b></td>
                  <td><a href={`mailto:${r.email}`} style={{ color: 'var(--green)' }}>{r.email}</a></td>
                  <td>
                    {r.active === 0
                      ? <span className="badge off">Disabled</span>
                      : <span className="badge on">Active</span>}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-sm" style={{ marginRight: 8 }} disabled={busyId === r.id} onClick={() => rename(r.id, r.name)}>
                      Rename
                    </button>
                    <button className="btn btn-sm" style={{ marginRight: 8 }} disabled={busyId === r.id} onClick={() => resetPassword(r.id)}>
                      Reset password
                    </button>
                    <button className="btn btn-sm" style={{ marginRight: 8 }} disabled={busyId === r.id} onClick={() => toggleActive(r.id, r.active !== 0)}>
                      {r.active === 0 ? 'Enable' : 'Disable'}
                    </button>
                    <button className="btn btn-danger btn-sm" disabled={busyId === r.id} onClick={() => remove(r.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}