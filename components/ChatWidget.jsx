'use client';
import { useEffect, useRef, useState } from 'react';

const WELCOME = {
  reply:
    'Hi! I\u2019m the ELAI AI assistant. Ask me anything — I answer from the ELAI website content, and if something isn\u2019t covered I can connect you to our sales team.',
  suggestions: ['What is ELAI?', 'How much does it cost?', 'Which crops do you cover?', 'How do I enrol my farm?'],
};

let nextId = 1;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ id: 0, from: 'bot', ...WELCOME }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const openedOnce = useRef(false);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    if (open) {
      setUnread(0);
      if (!openedOnce.current) { openedOnce.current = true; inputRef.current?.focus(); }
    }
  }, [open, messages, busy]);

  async function send(text) {
    const msg = String(text || '').trim();
    if (!msg || busy) return;
    setInput('');
    // Snapshot prior turns for conversation memory (SOW 6.1).
    const history = messages
      .filter((m) => m.reply)
      .slice(-8)
      .map((m) => ({ role: m.from === 'user' ? 'user' : 'assistant', content: m.reply }));
    setMessages((m) => [...m, { id: nextId++, from: 'user', reply: msg }]);
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
      });
      const data = await res.json();
      const isFallback = data.fallback === true;
      const reply = data.ok
        ? data.reply
        : 'As per my knowledge this answer is not available but I can make you connect to our sales team.';
      setMessages((m) => [...m, { id: nextId++, from: 'bot', reply, link: data.link, linkLabel: data.linkLabel, suggestions: data.suggestions, fallback: isFallback, source: data.source, didYouMean: data.didYouMean }]);
      if (!open) setUnread((u) => u + 1);
    } catch {
      setMessages((m) => [...m, { id: nextId++, from: 'bot', reply: 'Network error — please try again.' }]);
    } finally {
      setBusy(false);
    }
  }

  function markFeedback(id, value) {
    setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, feedback: value } : msg)));
  }

  function onSubmit(e) {
    e.preventDefault();
    send(input);
  }

  return (
    <div className={`chat-widget${open ? ' open' : ''}`}>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="ELAI AI assistant">
          <div className="chat-head">
            <span className="chat-head-title">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/elai-logo.png" alt="" className="chat-head-logo" />
              ELAI AI Assistant
              <span className="chat-ai-badge">AI</span>
            </span>
            <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>
          <div className="chat-messages" ref={listRef} aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.from}${m.fallback ? ' fallback' : ''}`}>
                <div className="chat-bubble">
                  {m.reply}
                  {m.link && m.linkLabel && (
                    <a href={m.link} className="chat-link">{m.linkLabel}</a>
                  )}
                  {m.from === 'bot' && m.id !== 0 && !m.fallback && (
                    <span className="chat-feedback">
                      {m.feedback ? (
                        <span className="chat-feedback-done">
                          {m.feedback === 'up' ? 'Thanks for the feedback ✓' : 'Noted — we\u2019ll review this answer.'}
                        </span>
                      ) : (
                        <>
                          <button className="chat-fb-btn" onClick={() => markFeedback(m.id, 'up')} aria-label="Helpful">👍</button>
                          <button className="chat-fb-btn" onClick={() => markFeedback(m.id, 'down')} aria-label="Not helpful">👎</button>
                          {m.source && <span className="chat-source">Source: {m.source}</span>}
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="chat-msg bot">
                <div className="chat-bubble typing" aria-label="Assistant is typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </div>
          {messages[messages.length - 1]?.didYouMean?.length > 0 && (
            <div className="chat-didyoumean" role="status">
              <span className="chat-dyd-label">Did you mean</span>
              {messages[messages.length - 1].didYouMean.map((c) => (
                <button
                  key={`${c.from}-${c.to}`}
                  className="chat-chip chat-chip-dyd"
                  onClick={() => send(c.to)}
                  disabled={busy}
                  title={`You typed "${c.from}"`}
                >
                  {c.to}
                </button>
              ))}
            </div>
          )}
          {messages[messages.length - 1]?.suggestions && (
            <div className="chat-suggestions">
              {messages[messages.length - 1].suggestions.map((s) => (
                <button key={s} className="chat-chip" onClick={() => send(s)} disabled={busy}>{s}</button>
              ))}
            </div>
          )}
          <form className="chat-input-row" onSubmit={onSubmit}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the AI assistant…"
              aria-label="Message"
              maxLength={500}
            />
            <button className="chat-send" type="submit" disabled={busy || !input.trim()} aria-label="Send">➤</button>
          </form>
        </div>
      )}
      <button className="chat-toggle" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close chat' : 'Open chat'}>
        {open ? '✕' : unread > 0 ? `💬 ${unread}` : '💬'}
      </button>
    </div>
  );
}