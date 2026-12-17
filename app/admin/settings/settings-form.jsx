'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsForm({ group, keys, settings }) {
  const router = useRouter();
  const [values, setValues] = useState(() => Object.fromEntries(keys.map(([k]) => [k, settings[k] ?? ''])));
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group, values }),
      });
      const data = await res.json();
      setMsg(data.ok ? '✓ Saved — live on the site.' : (data.error || 'Failed'));
      if (data.ok) router.refresh();
    } catch {
      setMsg('Network error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={save}>
      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`}>{msg}</div>}
      {keys.map(([key, label]) => (
        <div key={key}>
          <label htmlFor={`f-${key}`}>{label}</label>
          {key.includes('description') || key.includes('sub') || key.includes('keywords') ? (
            <textarea value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
          ) : (
            <input value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
          )}
        </div>
      ))}
      <button className="btn btn-primary btn-sm" disabled={busy} style={{ alignSelf: 'flex-start' }}>
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}