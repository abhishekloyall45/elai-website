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
        </p>
      </form>
    </div>
  );
}