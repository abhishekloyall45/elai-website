'use client';
import { useEffect, useState } from 'react';

const CATEGORIES = ['general', 'billing', 'data', 'integration', 'bug'];

export default function HelpView() {
  const [tickets, setTickets] = useState(null);
  const [open, setOpen] = useState(null); // { id, replies }
  const [form, setForm] = useState({ subject: '', body: '', category: 'general' });
  const [reply, setReply] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/v1/tickets');
      const data = await res.json();
      setTickets(data.ok ? data.tickets : []);
    } catch {
      setTickets([]);
    }
  };

  useEffect(() => { load(); }, []);

  async function raise(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/v1/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg(`✓ Ticket #${data.id} raised. Our team will respond here.`);
        setForm({ subject: '', body: '', category: 'general' });
        load();
      } else {
        setMsg(data.error || 'Could not raise ticket.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function viewTicket(id) {
    try {
      const res = await fetch(`/api/v1/tickets/${id}`);
      const data = await res.json();
      setOpen(data.ok ? { id, ...data } : null);
    } catch {
      setOpen(null);
    }
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim() || !open) return;
    const res = await fetch(`/api/v1/tickets/${open.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: reply }),
    });
    const data = await res.json();
    if (data.ok) {
      setReply('');
      viewTicket(open.id);
    }
  }

  async function setStatus(id, status) {
    await fetch(`/api/v1/tickets/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    viewTicket(id);
    load();
  }

  if (tickets === null) return <p className="sub">Loading support…</p>;

  return (
    <>
      <h1>Help &amp; Support</h1>
      <p className="sub">Raise a support ticket, track its status and add follow-up notes.</p>

      {msg && <div className={`form-msg ${msg.startsWith('✓') ? 'ok' : 'err'}`} role="status">{msg}</div>}

      <div className="admin-card">
        <h3>Raise a ticket</h3>
        <form className="form" onSubmit={raise}>
          <div className="form-grid">
            <div>
              <label htmlFor="s-subject">Subject *</label>
              <input id="s-subject" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} required maxLength={300} />
            </div>
            <div>
              <label htmlFor="s-cat">Category</label>
              <select id="s-cat" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="s-body">Describe the issue *</label>
            <textarea id="s-body" rows={4} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} required maxLength={4000} />
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Sending…' : 'Raise ticket'}</button>
        </form>
      </div>

      <div className="admin-card">
        <h3>Your tickets ({tickets.length})</h3>
        {tickets.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No tickets yet. Questions about data, billing or integrations? Raise one above.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr><th>#</th><th>Subject</th><th>Category</th><th>Status</th><th>Updated</th><th></th></tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td><b>{t.subject}</b></td>
                    <td>{t.category}</td>
                    <td><span className={`badge ${t.status === 'open' ? 'off' : 'on'}`}>{t.status}</span></td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-faint)' }}>{(t.updated_at || '').slice(0, 16)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-sm" onClick={() => viewTicket(t.id)}>Open</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="admin-card">
          <h3>Ticket #{open.id} — {open.ticket.subject}</h3>
          <p className="sub" style={{ marginBottom: 16 }}>
            Status: <span className={`badge ${open.ticket.status === 'open' ? 'off' : 'on'}`}>{open.ticket.status}</span>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' }}>
              <b style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>You — {(open.ticket.created_at || '').slice(0, 16)}</b>
              <p style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{open.ticket.body}</p>
            </div>
            {(open.replies || []).map((r) => (
              <div key={r.id} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' }}>
                <b style={{ fontSize: '0.8rem', color: 'var(--text-faint)' }}>{r.author} — {(r.created_at || '').slice(0, 16)}</b>
                <p style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{r.body}</p>
              </div>
            ))}
          </div>
          <form className="form" onSubmit={sendReply}>
            <div>
              <label htmlFor="s-reply">Add a note</label>
              <textarea id="s-reply" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} maxLength={4000} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary btn-sm">Add note</button>
              {open.ticket.status === 'open' ? (
                <button type="button" className="btn btn-sm" onClick={() => setStatus(open.id, 'closed')}>Mark resolved</button>
              ) : (
                <button type="button" className="btn btn-sm" onClick={() => setStatus(open.id, 'open')}>Reopen</button>
              )}
              <button type="button" className="btn btn-sm" onClick={() => setOpen(null)}>Close view</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}