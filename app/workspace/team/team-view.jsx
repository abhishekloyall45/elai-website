'use client';
import { useEffect, useState } from 'react';

const ROLE_LABELS = {
  owner: 'Owner — full access',
  manager: 'Manager — manage farms, alerts and team',
  field_officer: 'Field officer — act on assigned farms and alerts',
  viewer: 'Viewer — read-only access',
};

export default function TeamView() {
  const [members, setMembers] = useState(null);
  const [form, setForm] = useState({ email: '', name: '', role: 'viewer' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/v1/team');
      const data = await res.json();
      setMembers(data.ok ? data.members : []);
    } catch {
      setMembers([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function invite(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/v1/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg('✓ Invite recorded. The member is listed as pending until they accept.');
        setForm({ email: '', name: '', role: 'viewer' });
        load();
      } else {
        setMsg(data.error || 'Invite failed.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(id, role) {
    await fetch('/api/v1/team', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, role }),
    });
    load();
  }

  async function remove(id) {
    if (!confirm('Remove this team member? They will lose access to your workspace data.')) return;
    await fetch(`/api/v1/team?id=${id}`, { method: 'DELETE' });
    load();
  }

  if (members === null) return <p className="sub">Loading team…</p>;

  return (
    <>
      <h1>Team &amp; Roles</h1>
      <p className="sub">
        Invite colleagues to your workspace and control what they can see and change.
        Roles: {Object.values(ROLE_LABELS).map((r) => r.split(' — ')[0]).join(', ')}.
      </p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="admin-card">
        <h3>Invite a team member</h3>
        <form className="form" onSubmit={invite}>
          <div className="form-grid">
            <div>
              <label htmlFor="t-email">Email *</label>
              <input id="t-email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <label htmlFor="t-name">Name</label>
              <input id="t-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={200} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="t-role">Role</label>
              <select id="t-role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                {Object.entries(ROLE_LABELS).filter(([r]) => r !== 'owner').map(([role, label]) => (
                  <option key={role} value={role}>{label}</option>
                ))}
              </select>
            </div>
            <div />
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Inviting…' : 'Send invite'}</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>Team members ({members.length + 1})</h3>
        {members.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>
            You are the only member so far. Invite a manager or field officer to share monitoring duties.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr><th>Email</th><th>Name</th><th>Role</th><th>Status</th><th>Invited</th><th></th></tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td><b>{m.email}</b></td>
                    <td>{m.name || '—'}</td>
                    <td>
                      <select
                        value={m.role}
                        onChange={(e) => changeRole(m.id, e.target.value)}
                        aria-label={`Role for ${m.email}`}
                        style={{ maxWidth: 220 }}
                      >
                        {Object.entries(ROLE_LABELS).filter(([r]) => r !== 'owner').map(([role, label]) => (
                          <option key={role} value={role}>{label.split(' — ')[0]}</option>
                        ))}
                      </select>
                    </td>
                    <td><span className={`badge ${m.status === 'active' ? 'on' : ''}`}>{m.status}</span></td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(m.invited_at || '').slice(0, 10)}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(m.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="sub" style={{ marginTop: 12, marginBottom: 0 }}>
          You (the account owner) always have full access. Invited members are marked <b>pending</b> until they
          accept — email delivery of invites arrives with the notification service.
        </p>
      </div>
    </>
  );
}