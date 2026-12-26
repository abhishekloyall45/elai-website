'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const LANGUAGES = [['en', 'English'], ['hi', 'Hindi'], ['ar', 'Arabic'], ['es', 'Spanish'], ['fr', 'French']];
const NOTIF_KEYS = [
  ['email_alerts', 'Email me when a new alert is raised'],
  ['email_digest', 'Weekly summary email of farm activity'],
  ['sms_alerts', 'SMS for critical alerts only'],
  ['in_app', 'In-app notification history'],
];

const PLANS = [
  { id: 'standard', name: 'Standard', price: 'Included', blurb: 'Workspace, farm monitoring, alerts and CSV exports.' },
  { id: 'enterprise', name: 'Enterprise', price: 'On request', blurb: 'API access, team roles, scheduled reports and priority support.' },
  { id: 'programme', name: 'Programme', price: 'On request', blurb: 'Multi-region programmes with dedicated agronomy support and custom integrations.' },
];

export default function ProfileManager() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [notif, setNotif] = useState({});
  const [notifMsg, setNotifMsg] = useState('');
  const [plan, setPlan] = useState('');
  const [planMsg, setPlanMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [u, a] = await Promise.all([
          fetch('/api/v1/users/me').then((r) => r.json()),
          fetch('/api/v1/users/me/activity').then((r) => r.json()),
        ]);
        if (cancelled) return;
        if (u.ok) {
          setUser(u.user);
          setForm({
            display_name: u.user.display_name || '',
            job_title: u.user.job_title || '',
            mobile: u.user.mobile || '',
            language: u.user.language || 'en',
            timezone: u.user.timezone || '',
          });
          setNotif(u.user.notification_preferences || {});
          setPlan(u.user.plan || 'standard');
        }
        setEvents(a.ok ? a.events : []);
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function saveProfile(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/v1/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setMsg(data.ok ? '✓ Your profile changes have been saved.' : (data.error || 'Save failed.'));
      if (data.ok) router.refresh();
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setBusy(true);
    setPwMsg('');
    try {
      const res = await fetch('/api/v1/users/me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      setPwMsg(data.ok ? '✓ Password changed.' : (data.error || 'Change failed.'));
      if (data.ok) setPwForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch {
      setPwMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function saveNotif() {
    setNotifMsg('');
    try {
      const res = await fetch('/api/v1/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_preferences: notif }),
      });
      const data = await res.json();
      setNotifMsg(data.ok ? '✓ Notification preferences saved.' : (data.error || 'Save failed.'));
      if (data.ok) router.refresh();
    } catch {
      setNotifMsg('Network error.');
    }
  }

  async function savePlan(next) {
    setPlan(next);
    setPlanMsg('');
    const res = await fetch('/api/v1/users/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: next }),
    });
    const data = await res.json();
    setPlanMsg(data.ok ? `✓ Plan preference saved (${next}). Your account team will confirm billing arrangements.` : (data.error || 'Save failed.'));
  }

  async function deleteAccount() {
    const confirmText = prompt('This permanently deletes your account, farms, alerts and activity. Type DELETE to confirm:');
    if (confirmText === null) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/v1/users/me/deletion-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: confirmText }),
      });
      const data = await res.json();
      if (data.ok) {
        window.location.href = '/workspace/login';
        return;
      }
      setMsg(data.error || 'Deletion failed.');
    } catch {
      setMsg('Network error.');
    } finally {
      setDeleting(false);
    }
  }

  if (!form) return <p className="sub">Loading profile…</p>;

  return (
    <>
      <h1>Manage My Profile</h1>
      <p className="sub">Personal details, security and account controls.</p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="admin-card">
        <h3>Personal information</h3>
        <form className="form" onSubmit={saveProfile}>
          <div className="form-grid">
            <div>
              <label htmlFor="p-email">Email (read-only)</label>
              <input id="p-email" value={user?.email || ''} disabled />
            </div>
            <div>
              <label htmlFor="p-name">Display name</label>
              <input id="p-name" value={form.display_name} onChange={set('display_name')} maxLength={200} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="p-title">Job title</label>
              <input id="p-title" value={form.job_title} onChange={set('job_title')} maxLength={200} />
            </div>
            <div>
              <label htmlFor="p-mobile">Mobile number</label>
              <input id="p-mobile" type="tel" value={form.mobile} onChange={set('mobile')} maxLength={40} />
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="p-lang">Preferred language</label>
              <select id="p-lang" value={form.language} onChange={set('language')}>
                {LANGUAGES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="p-tz">Time zone</label>
              <input id="p-tz" value={form.timezone} onChange={set('timezone')} placeholder={Intl.DateTimeFormat().resolvedOptions().timeZone} maxLength={60} />
            </div>
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>Security — change password</h3>
        <form className="form" onSubmit={changePassword}>
          <div className="form-grid">
            <div>
              <label htmlFor="pw-cur">Current password</label>
              <input id="pw-cur" type="password" value={pwForm.current_password}
                onChange={(e) => setPwForm((f) => ({ ...f, current_password: e.target.value }))} autoComplete="current-password" required />
            </div>
            <div />
          </div>
          <div className="form-grid">
            <div>
              <label htmlFor="pw-new">New password (min 8 characters)</label>
              <input id="pw-new" type="password" value={pwForm.new_password}
                onChange={(e) => setPwForm((f) => ({ ...f, new_password: e.target.value }))} autoComplete="new-password" required minLength={8} />
            </div>
            <div>
              <label htmlFor="pw-conf">Confirm new password</label>
              <input id="pw-conf" type="password" value={pwForm.confirm_password}
                onChange={(e) => setPwForm((f) => ({ ...f, confirm_password: e.target.value }))} autoComplete="new-password" required minLength={8} />
            </div>
          </div>
          {pwMsg && <div className={`form-msg ${pwMsg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{pwMsg}</div>}
          <button className="btn btn-primary btn-sm" disabled={busy}>Change password</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>Notification preferences</h3>
        {NOTIF_KEYS.map(([key, label]) => (
          <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={!!notif[key]}
              onChange={(e) => setNotif((n) => ({ ...n, [key]: e.target.checked }))}
            />
            <span style={{ color: 'var(--text-dim)', fontSize: '0.92rem' }}>{label}</span>
          </label>
        ))}
        {notifMsg && <div className={`form-msg ${notifMsg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{notifMsg}</div>}
        <button className="btn btn-primary btn-sm" onClick={saveNotif}>Save preferences</button>
      </div>

      <div className="admin-card">
        <h3>Account activity</h3>
        {events.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No account events recorded yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>When</th><th>Event</th><th>Detail</th></tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(ev.created_at || '').slice(0, 19)}</td>
                    <td>{ev.event_type}</td>
                    <td style={{ color: 'var(--text-dim)' }}>{ev.detail || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <h3>Plan &amp; billing</h3>
        <p className="sub" style={{ marginBottom: 16 }}>
          Current plan preference: <b style={{ color: 'var(--green)' }}>{plan || 'standard'}</b>. Invoices appear here
          once billing is connected to your account.
        </p>
        <div className="stats-grid" style={{ marginTop: 0, marginBottom: 16 }}>
          {PLANS.map((p) => (
            <div key={p.id} className="admin-card" style={{ marginBottom: 0, borderColor: plan === p.id ? 'rgba(61,220,132,0.5)' : undefined }}>
              <h3 style={{ margin: '0 0 6px' }}>{p.name} {plan === p.id && <span className="badge on">current</span>}</h3>
              <p style={{ margin: '0 0 6px', color: 'var(--green)', fontWeight: 600 }}>{p.price}</p>
              <p className="sub" style={{ margin: '0 0 12px', flex: 1 }}>{p.blurb}</p>
              {plan !== p.id && (
                <button className="btn btn-sm" onClick={() => savePlan(p.id)}>Choose {p.name}</button>
              )}
            </div>
          ))}
        </div>
        {planMsg && <div className={`form-msg ${planMsg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{planMsg}</div>}
      </div>

      <div className="admin-card" style={{ borderColor: 'rgba(255,107,107,0.35)' }}>
        <h3 style={{ color: 'var(--danger)' }}>Deactivate / delete account</h3>
        <p className="sub" style={{ marginBottom: 12 }}>
          Deleting your account permanently removes your profile, farms, alerts, activities and history. This cannot be undone.
        </p>
        <button className="btn btn-danger btn-sm" onClick={deleteAccount} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete my account'}
        </button>
      </div>
    </>
  );
}