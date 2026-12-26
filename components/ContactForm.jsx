'use client';
import { useState } from 'react';

export default function ContactForm({ email }) {
  const [state, setState] = useState({ name: '', email: '', org: '', phone: '', message: '', consent: false });
  const [status, setStatus] = useState(null); // null | 'ok' | 'err'
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!state.name.trim() || !state.email.trim()) {
      setStatus('err');
      setError('Please provide at least your name and a valid email address.');
      return;
    }
    if (!state.consent) {
      setStatus('err');
      setError('Please tick the consent box so we can contact you about your enquiry.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) throw new Error(data.error || 'failed');
      setStatus('ok');
      setState({ name: '', email: '', org: '', phone: '', message: '', consent: false });
    } catch {
      setStatus('err');
      setError('Something went wrong sending your enquiry. Please try again, or email us directly.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="contact-grid">
      <div className="contact-info reveal">
        <div className="contact-line"><span aria-hidden="true">✉️</span><div><b>Email</b><br /><a href={`mailto:${email || 'info@elai.app'}`}>{email || 'info@elai.app'}</a></div></div>
        <div className="contact-line"><span aria-hidden="true">🌍</span><div><b>Programmes</b><br />Egypt · India · Pakistan · Slovakia — more every season</div></div>
        <div className="contact-line"><span aria-hidden="true">⚡</span><div><b>Onboarding</b><br />Minutes per farm. Baseline ready before the season starts.</div></div>
        <div className="contact-line"><span aria-hidden="true">🛰️</span><div><b>Coverage</b><br />Full satellite coverage from sowing through to harvest.</div></div>
        <div className="contact-line"><span aria-hidden="true">⏱️</span><div><b>Response time</b><br />We reply to every demo request within 2 business days.</div></div>
      </div>
      <form className="form reveal reveal-d1" onSubmit={submit} noValidate>
        {status === 'ok' && (
          <div className="form-msg ok" role="status">
            ✓ Thanks — your demo request is in. We&apos;ll reply within 2 business days, usually sooner. In the meantime, you can log in to the web workspace at any time.
          </div>
        )}
        {status === 'err' && <div className="form-msg err" role="alert">{error || 'Please provide at least your name and a valid email address.'}</div>}
        <div>
          <label htmlFor="cf-name">Name *</label>
          <input id="cf-name" name="name" required value={state.name} onChange={(e) => setState({ ...state, name: e.target.value })} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="cf-email">Email *</label>
          <input id="cf-email" name="email" type="email" required value={state.email} onChange={(e) => setState({ ...state, email: e.target.value })} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="cf-org">Organisation / Farm</label>
          <input id="cf-org" name="org" value={state.org} onChange={(e) => setState({ ...state, org: e.target.value })} autoComplete="organization" />
        </div>
        <div>
          <label htmlFor="cf-phone">Phone</label>
          <input id="cf-phone" name="phone" type="tel" value={state.phone} onChange={(e) => setState({ ...state, phone: e.target.value })} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="cf-message">Tell us about your crops &amp; acreage</label>
          <textarea id="cf-message" name="message" value={state.message} onChange={(e) => setState({ ...state, message: e.target.value })} />
        </div>
        <div className="consent-row">
          <input
            id="cf-consent"
            type="checkbox"
            checked={state.consent}
            onChange={(e) => setState({ ...state, consent: e.target.checked })}
            required
          />
          <label htmlFor="cf-consent">
            I agree that ELAI may store and use the details above to contact me about my enquiry, in line with the{' '}
            <a href="/privacy">Privacy Policy</a>. *
          </label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy} style={{ alignSelf: 'flex-start' }}>
          {busy ? 'Sending…' : 'Register for a free demo →'}
        </button>
        <p style={{ color: 'var(--text-faint)', fontSize: '0.8rem', margin: 0 }}>
          We reply within 2 business days. No spam — your data is never sold. See the <a href="/privacy" style={{ color: 'var(--green)' }}>Privacy Policy</a>.
        </p>
      </form>
    </div>
  );
}