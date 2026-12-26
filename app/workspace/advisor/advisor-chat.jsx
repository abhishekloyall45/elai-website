'use client';
import { useRef, useState, useEffect } from 'react';

const PROMPTS = [
  'What should I check in my fields this week?',
  'How do I interpret an NDVI drop?',
  'What crops do you monitor?',
  'How does ELAI detect stress early?',
];

export default function AdvisorChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm the ELAI AI Farm Advisor. Ask me about crop conditions, stress signals, weather risk or your farm data." },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [grounded, setGrounded] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy]);

  async function send(text) {
    const message = String(text ?? input).trim();
    if (!message || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: message }]);
    setBusy(true);
    try {
      const res = await fetch('/api/v1/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: 'assistant', content: data.ok ? data.reply : 'Sorry — I could not answer that. Please try again.' }]);
      if (data.grounded) setGrounded(data.grounded);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Network error — please try again.' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>AI Farm Advisor</h1>
      <p className="sub">
        Answers are grounded in your workspace data where available.
        {grounded && <span style={{ color: 'var(--text-faint)' }}> Context: {grounded.farms} farm(s), {grounded.open_alerts} open alert(s).</span>}
      </p>

      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', height: 'min(560px, calc(100svh - 260px))' }}>
        <div ref={listRef} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '86%',
                padding: '10px 14px',
                borderRadius: 14,
                background: m.role === 'user' ? 'rgba(61,220,132,0.16)' : 'var(--surface-2)',
                border: '1px solid var(--border)',
                fontSize: '0.92rem',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
              }}
            >
              {m.content}
            </div>
          ))}
          {busy && <div style={{ color: 'var(--text-faint)', fontSize: '0.85rem' }}>Thinking…</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {PROMPTS.map((p) => (
            <button key={p} className="btn btn-sm" onClick={() => send(p)} disabled={busy}>{p}</button>
          ))}
        </div>
        <form
          style={{ display: 'flex', gap: 8, marginTop: 12 }}
          onSubmit={(e) => { e.preventDefault(); send(); }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your farm…"
            aria-label="Ask the AI Farm Advisor"
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary btn-sm" disabled={busy || !input.trim()}>Send</button>
        </form>
      </div>
    </>
  );
}