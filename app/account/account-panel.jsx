'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AccountPanel({ initialSession }) {
  const router = useRouter();
  const [session, setSession] = useState(initialSession);
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    const email = form.email.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (tab === 'register' && form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      const endpoint = tab === 'register' ? '/api/auth/register' : '/api/auth/customer-login';
      const payload = tab === 'register'
        ? { email, password: form.password, name: form.name.trim() }
        : { email, password: form.password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) {
        setSession(data.customer);
        setForm({ email: '', password: '', name: '' });
        router.refresh();
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await fetch('/api/auth/customer-logout', { method: 'POST' });
    } catch {
      // ignore — clear local state regardless
    }
    setSession(null);
    setForm({ email: '', password: '', name: '' });
    setError('');
    router.refresh();
  }

  if (session) {
    return (
      <div className="login-card account-card">
        <h1>My Account</h1>
        <div className="form-msg ok" role="status">
          You are logged in as <strong>{session.email}</strong>
          {session.name ? ` (${session.name})` : ''}.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
          <a className="btn btn-primary" href="/workspace">Open my workspace</a>
          <a className="btn btn-ghost" href="/contact">Enrol your farm</a>
          <button className="btn btn-ghost" type="button" onClick={logout} disabled={busy}>
            Log out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-card account-card">
      <div className="account-tabs" role="tablist" aria-label="Account">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'login'}
          className={`account-tab${tab === 'login' ? ' active' : ''}`}
          onClick={() => { setTab('login'); setError(''); }}
        >Log in</button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'register'}
          className={`account-tab${tab === 'register' ? ' active' : ''}`}
          onClick={() => { setTab('register'); setError(''); }}
        >Register</button>
      </div>

      <form className="form" onSubmit={submit} noValidate>
        {tab === 'register' && (
          <>
            <label htmlFor="acct-name">Full name (optional)</label>
            <input
              id="acct-name"
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              autoComplete="name"
            />
          </>
        )}
        <label htmlFor="acct-email">Email</label>
        <input
          id="acct-email"
          type="email"
          value={form.email}
          onChange={(e) => set('email', e.target.value)}
          autoComplete="email"
          required
        />
        <label htmlFor="acct-password">Password{tab === 'register' ? ' (min 8 characters)' : ''}</label>
        <input
          id="acct-password"
          type="password"
          value={form.password}
          onChange={(e) => set('password', e.target.value)}
          autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
          required
        />
        {error && <div className="form-msg err" role="alert">{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : tab === 'register' ? 'Create account' : 'Log in'}
        </button>
        <p className="account-switch">
          {tab === 'login' ? (
            <>New to ELAI? <button type="button" className="link-btn" onClick={() => { setTab('register'); setError(''); }}>Create an account</button></>
          ) : (
            <>Already have an account? <button type="button" className="link-btn" onClick={() => { setTab('login'); setError(''); }}>Log in</button></>
          )}
        </p>
      </form>
    </div>
  );
}