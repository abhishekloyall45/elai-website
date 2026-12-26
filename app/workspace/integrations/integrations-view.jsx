'use client';
import { useEffect, useState } from 'react';

export default function IntegrationsView() {
  const [keys, setKeys] = useState(null);
  const [usage, setUsage] = useState([]);
  const [label, setLabel] = useState('');
  const [newKey, setNewKey] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/v1/api-keys');
      const data = await res.json();
      setKeys(data.ok ? data.keys : []);
      setUsage(data.ok ? data.usage : []);
    } catch {
      setKeys([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/v1/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label }),
      });
      const data = await res.json();
      if (data.ok) {
        setNewKey(data.key);
        setLabel('');
        load();
      } else {
        setMsg(data.error || 'Could not create key.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id) {
    if (!confirm('Revoke this API key? Anything using it will get 401 responses immediately.')) return;
    await fetch(`/api/v1/api-keys?id=${id}`, { method: 'DELETE' });
    load();
  }

  if (keys === null) return <p className="sub">Loading integrations…</p>;

  return (
    <>
      <h1>Integrations &amp; API</h1>
      <p className="sub">
        Connect ELAI data to your ERP, procurement or BI stack. Create an API key, then call the{' '}
        <a href="/developers" style={{ color: 'var(--green)' }}>/api/v1 endpoints</a> with{' '}
        <code style={{ fontSize: '0.85em' }}>Authorization: Bearer &lt;key&gt;</code>.
      </p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      {newKey && (
        <div className="admin-card" style={{ borderColor: 'rgba(61,220,132,0.5)' }}>
          <h3 style={{ color: 'var(--green)' }}>Your new API key</h3>
          <p className="sub" style={{ marginBottom: 10 }}>
            Copy it now — this is the only time the full key is shown. Only a hash is stored.
          </p>
          <code style={{ display: 'block', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', wordBreak: 'break-all', fontSize: '0.9rem' }}>
            {newKey}
          </code>
          <button className="btn btn-sm" style={{ marginTop: 12 }} onClick={() => setNewKey('')}>Done</button>
        </div>
      )}

      <div className="admin-card">
        <h3>Create an API key</h3>
        <form className="form" onSubmit={create}>
          <div className="form-grid">
            <div>
              <label htmlFor="k-label">Label (what is this key for?)</label>
              <input id="k-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. ERP sync" maxLength={100} />
            </div>
            <div />
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Creating…' : 'Create key'}</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>API keys ({keys.length})</h3>
        {keys.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No keys yet. Session-cookie auth (the web app) works without one.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Label</th><th>Key</th><th>Created</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.id}>
                    <td><b>{k.label || '—'}</b></td>
                    <td><code style={{ fontSize: '0.85em' }}>{k.key_prefix}…</code></td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(k.created_at || '').slice(0, 10)}</td>
                    <td><span className={`badge ${k.revoked ? 'off' : 'on'}`}>{k.revoked ? 'revoked' : 'active'}</span></td>
                    <td>
                      {!k.revoked && <button className="btn btn-danger btn-sm" onClick={() => revoke(k.id)}>Revoke</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <h3>Recent API usage ({usage.length})</h3>
        {usage.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No API calls recorded yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>When</th><th>Method</th><th>Path</th><th>Status</th></tr>
              </thead>
              <tbody>
                {usage.map((u) => (
                  <tr key={u.id}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(u.created_at || '').slice(0, 19)}</td>
                    <td>{u.method}</td>
                    <td><code style={{ fontSize: '0.85em' }}>{u.path}</code></td>
                    <td><span className={`badge ${u.status < 400 ? 'on' : 'off'}`}>{u.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}