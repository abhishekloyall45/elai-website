'use client';
import { useEffect, useState } from 'react';

export default function NotificationsView() {
  const [notifications, setNotifications] = useState(null);
  const [prefs, setPrefs] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const [n, u] = await Promise.all([
        fetch('/api/v1/notifications').then((r) => r.json()),
        fetch('/api/v1/users/me').then((r) => r.json()),
      ]);
      setNotifications(n.ok ? n.notifications : []);
      setPrefs(u.ok ? (u.user.notification_preferences || {}) : {});
    } catch {
      setNotifications([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function markAllRead() {
    await fetch('/api/v1/notifications', { method: 'PATCH' });
    load();
  }

  async function savePrefs(next) {
    setPrefs(next);
    setMsg('');
    const res = await fetch('/api/v1/users/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notification_preferences: next }),
    });
    const data = await res.json();
    setMsg(data.ok ? '✓ Preferences saved.' : (data.error || 'Save failed.'));
  }

  if (notifications === null) return <p className="sub">Loading notifications…</p>;

  const unread = notifications.filter((n) => !n.read).length;
  const CHANNELS = [
    ['email_alerts', 'Email — new alerts'],
    ['email_digest', 'Email — weekly digest'],
    ['sms_alerts', 'SMS — critical alerts only'],
    ['in_app', 'In-app notifications'],
  ];

  return (
    <>
      <h1>Notifications</h1>
      <p className="sub">
        Control what you are told about and how. In-app history below; email/SMS channels are preferences
        honoured once the delivery service is connected.
      </p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="admin-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>History ({notifications.length}{unread > 0 ? `, ${unread} unread` : ''})</h3>
          {unread > 0 && <button className="btn btn-sm" onClick={markAllRead}>Mark all read</button>}
        </div>
        {notifications.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>Nothing yet. Alerts raised on your farms and support replies will appear here.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>When</th><th>Type</th><th>Title</th><th>Detail</th></tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.id} style={n.read ? undefined : { background: 'rgba(61,220,132,0.05)' }}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(n.created_at || '').slice(0, 16)}</td>
                    <td>{n.type || '—'}</td>
                    <td><b>{n.title || '—'}</b></td>
                    <td style={{ color: 'var(--text-dim)' }}>{n.body || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <h3>Channel preferences</h3>
        {CHANNELS.map(([key, label]) => (
          <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={!!prefs?.[key]} onChange={(e) => savePrefs({ ...(prefs || {}), [key]: e.target.checked })} />
            <span style={{ color: 'var(--text-dim)', fontSize: '0.92rem' }}>{label}</span>
          </label>
        ))}
        <p className="sub" style={{ margin: 0 }}>
          Language preference lives on your <a href="/workspace/profile" style={{ color: 'var(--green)' }}>profile</a>.
        </p>
      </div>
    </>
  );
}