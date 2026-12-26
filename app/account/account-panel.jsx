'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AccountPanel({ initialSession }) {
  const router = useRouter();
  const [session, setSession] = useState(initialSession);
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'reset'
  const [form, setForm] = useState({ email: '', password: '', name: '', consent: false });
  const [reset, setReset] = useState({ stage: 'request', code: '', newPassword: '', confirm: '' });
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
    if (tab === 'register' && !form.consent) {
      setError('Please accept the privacy policy to create an account.');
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
        setForm({ email: '', password: '', name: '', consent: false });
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
    setForm({ email: '', password: '', name: '', consent: false });
    setError('');
    router.refresh();
  }

  async function submitReset(e) {
    e.preventDefault();
    setError('');
    const email = form.email.trim().toLowerCase();
    if (reset.stage === 'request') {
      if (!EMAIL_RE.test(email)) {
        setError('Please provide a valid email address.');
        return;
      }
      setBusy(true);
      try {
        const res = await fetch('/api/auth/password-reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (data.ok) {
          setReset({ stage: 'verify', code: '', newPassword: '', confirm: '' });
          setError('');
        } else {
          setError(data.error || 'Reset failed.');
        }
      } catch {
        setError('Network error. Please try again.');
      } finally {
        setBusy(false);
      }
      return;
    }
    // verify stage
    if (!/^\d{6}$/.test(reset.code.trim())) {
      setError('The reset code is 6 digits.');
      return;
    }
    if (reset.newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (reset.newPassword !== reset.confirm) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: reset.code.trim(), password: reset.newPassword }),
      });
      const data = await res.json();
      if (data.ok) {
        setTab('login');
        setReset({ stage: 'request', code: '', newPassword: '', confirm: '' });
        setForm({ email: '', password: '', name: '', consent: false });
        setError('');
        alert('Password updated. You can now log in with your new password.');
      } else {
        setError(data.error || 'Reset failed.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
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

      {tab === 'reset' ? (
        <form className="form" onSubmit={submitReset} noValidate>
          <h2 style={{ fontSize: '1.05rem', margin: '4px 0 0' }}>Reset your password</h2>
          {reset.stage === 'request' ? (
            <>
              <p className="sub" style={{ margin: 0 }}>
                Enter the email you registered with. We&apos;ll generate a 6-digit reset code (valid for 15 minutes).
              </p>
              <label htmlFor="reset-email">Email</label>
              <input
                id="reset-email"
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                autoComplete="email"
                required
              />
              {error && <div className="form-msg err" role="alert">{error}</div>}
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? 'Please wait…' : 'Get reset code'}
              </button>
            </>
          ) : (
            <>
              <p className="sub" style={{ margin: 0 }}>
                Enter the 6-digit code for <b>{form.email}</b>, then choose a new password (min 8 characters).
              </p>
              <label htmlFor="reset-code">Reset code</label>
              <input
                id="reset-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={reset.code}
                onChange={(e) => { setReset((r) => ({ ...r, code: e.target.value.replace(/\D/g, '') })); setError(''); }}
                autoComplete="one-time-code"
                required
              />
              <label htmlFor="reset-new">New password</label>
              <input
                id="reset-new"
                type="password"
                value={reset.newPassword}
                onChange={(e) => { setReset((r) => ({ ...r, newPassword: e.target.value })); setError(''); }}
                autoComplete="new-password"
                required
              />
              <label htmlFor="reset-confirm">Confirm new password</label>
              <input
                id="reset-confirm"
                type="password"
                value={reset.confirm}
                onChange={(e) => { setReset((r) => ({ ...r, confirm: e.target.value })); setError(''); }}
                autoComplete="new-password"
                required
              />
              {error && <div className="form-msg err" role="alert">{error}</div>}
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? 'Please wait…' : 'Set new password'}
              </button>
            </>
          )}
          <p className="account-switch">
            <button type="button" className="link-btn" onClick={() => { setTab('login'); setError(''); }}>Back to log in</button>
          </p>
        </form>
      ) : (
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
        {tab === 'register' && (
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: '0.88rem', color: 'var(--text-dim)' }}>
            <input
              id="acct-consent"
              type="checkbox"
              checked={form.consent}
              onChange={(e) => set('consent', e.target.checked)}
              style={{ marginTop: 3 }}
            />
            <span>
              I agree to the <a href="/privacy" style={{ color: 'var(--green)' }}>privacy policy</a> and consent to
              ELAI processing my farm data to provide monitoring services.
            </span>
          </label>
        )}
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
          {' '}·{' '}
          <button type="button" className="link-btn" onClick={() => { setTab('reset'); setError(''); }}>Forgot password?</button>
        </p>
      </form>
      )}
    </div>
  );
}