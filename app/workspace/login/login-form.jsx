'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function WorkspaceLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState({ open: false, stage: 'request', code: '', newPassword: '', confirm: '' });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.ok) {
        router.push('/workspace');
        router.refresh();
      } else {
        setError(data.error || 'Login failed');
      }
    } catch {
      setError('Network error');
    } finally {
      setBusy(false);
    }
  }

  async function submitReset(e) {
    e.preventDefault();
    setError('');
    const addr = email.trim().toLowerCase();
    if (reset.stage === 'request') {
      setBusy(true);
      try {
        const res = await fetch('/api/auth/password-reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: addr }),
        });
        const data = await res.json();
        if (data.ok) {
          setReset({ open: true, stage: 'verify', code: '', newPassword: '', confirm: '' });
        } else {
          setError(data.error || 'Reset failed.');
        }
      } catch {
        setError('Network error');
      } finally {
        setBusy(false);
      }
      return;
    }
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
        body: JSON.stringify({ email: addr, code: reset.code.trim(), password: reset.newPassword }),
      });
      const data = await res.json();
      if (data.ok) {
        setReset({ open: false, stage: 'request', code: '', newPassword: '', confirm: '' });
        setPassword('');
        setError('');
        alert('Password updated. You can now sign in.');
      } else {
        setError(data.error || 'Reset failed.');
      }
    } catch {
      setError('Network error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card form" onSubmit={submit}>
        <div className="login-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/elai-logo.png" alt="ELAI logo" className="brand-logo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/elai-wordmark.png" alt="ELAI" className="brand-wordmark" />
        </div>
        <h1>ELAI <span style={{ color: 'var(--green)' }}>Workspace</span></h1>
        <p className="sub" style={{ margin: '0 0 4px', fontSize: '0.85rem' }}>
          Your account on the website and your workspace use the same email and password.
        </p>
        {error && <div className="form-msg err" role="alert">{error}</div>}
        <div>
          <label htmlFor="w-email">Email</label>
          <input id="w-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </div>
        <div>
          <label htmlFor="w-pass">Password</label>
          <input id="w-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p style={{ color: 'var(--text-faint)', fontSize: '0.85rem', textAlign: 'center', margin: 0 }}>
          No account? <Link href="/account" style={{ color: 'var(--green)' }}>Register on the website</Link>
          {' '}·{' '}
          <button type="button" className="link-btn" onClick={() => { setReset({ open: true, stage: 'request', code: '', newPassword: '', confirm: '' }); setError(''); }}>
            Forgot password?
          </button>
        </p>
      </form>

      {reset.open && reset.stage === 'verify' && (
        <div className="login-wrap" style={{ marginTop: 16 }}>
          <form className="login-card form" onSubmit={submitReset} noValidate>
            <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Reset your password</h2>
            <p className="sub" style={{ margin: 0 }}>
              Enter the 6-digit code for <b>{email.trim().toLowerCase()}</b>, then choose a new password (min 8 characters).
            </p>
            <div>
              <label htmlFor="w-reset-code">Reset code</label>
              <input
                id="w-reset-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={reset.code}
                onChange={(e) => { setReset((r) => ({ ...r, code: e.target.value.replace(/\D/g, '') })); setError(''); }}
                autoComplete="one-time-code"
                required
              />
            </div>
            <div>
              <label htmlFor="w-reset-new">New password</label>
              <input
                id="w-reset-new"
                type="password"
                value={reset.newPassword}
                onChange={(e) => { setReset((r) => ({ ...r, newPassword: e.target.value })); setError(''); }}
                autoComplete="new-password"
                required
              />
            </div>
            <div>
              <label htmlFor="w-reset-confirm">Confirm new password</label>
              <input
                id="w-reset-confirm"
                type="password"
                value={reset.confirm}
                onChange={(e) => { setReset((r) => ({ ...r, confirm: e.target.value })); setError(''); }}
                autoComplete="new-password"
                required
              />
            </div>
            {error && <div className="form-msg err" role="alert">{error}</div>}
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : 'Set new password'}</button>
            <p style={{ color: 'var(--text-faint)', fontSize: '0.85rem', textAlign: 'center', margin: 0 }}>
              <button type="button" className="link-btn" onClick={() => { setReset({ open: false, stage: 'request', code: '', newPassword: '', confirm: '' }); setError(''); }}>
                Back to sign in
              </button>
            </p>
          </form>
        </div>
      )}
    </div>
  );
}