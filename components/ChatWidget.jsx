'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

const WELCOME = {
  reply:
    'Hi! I\u2019m the ELAI AI assistant. How can I assist you today?',
  suggestions: ['What is ELAI?', 'How much does it cost?', 'Which crops do you cover?', 'How do I enrol my farm?'],
};

const INACTIVITY_PROMPTS = [
  'Are you still there? I\u2019m happy to help with anything about ELAI.',
  'Take your time — let me know if you have a question about crops, pricing or enrolment.',
  'Still thinking? I can answer questions about ELAI\u2019s platform, coverage or how it works.',
];

const AUTO_OPEN_PROMPT = 'Hi! I noticed you\u2019ve been quiet. I\u2019m the ELAI AI assistant — how can I help you today?';

const ADMIN_WELCOME = {
  reply:
    'Hi! I\u2019m the ELAI Admin Assistant. Ask me anything specific about the admin panel — for example \u201cHow many case studies are published?\u201d, \u201cShow me recent leads\u201d or \u201cDoes user john@example.com exist?\u201d',
  suggestions: ['How many case studies are there?', 'Show me recent leads', 'Show me recent users'],
};

const ADMIN_INACTIVITY_PROMPTS = [
  'Still there? Try a specific question — \u201cHow many FAQs are there?\u201d, \u201cShow me recent leads\u201d…',
  'Need a hand? Try \u201cWhat does Manage Users do?\u201d or \u201cHow many registered users are there?\u201d',
  'I answer specific admin questions: counts, recent items, user lookups and section help.',
];

let nextId = 1;

export default function ChatWidget({ mode = 'public' }) {
  const isAdmin = mode === 'admin';
  const WELCOME = isAdmin ? ADMIN_WELCOME : {
    reply: 'Hi! I\u2019m the ELAI AI assistant. How can I assist you today?',
    suggestions: ['What is ELAI?', 'How much does it cost?', 'Which crops do you cover?', 'How do I enrol my farm?'],
  };
  const INACTIVITY_PROMPTS = isAdmin ? ADMIN_INACTIVITY_PROMPTS : [
    'Are you still there? I\u2019m happy to help with anything about ELAI.',
    'Take your time — let me know if you have a question about crops, pricing or enrolment.',
    'Still thinking? I can answer questions about ELAI\u2019s platform, coverage or how it works.',
  ];
  const AUTO_OPEN = isAdmin
    ? 'Hi! I noticed you\u2019ve been quiet. I\u2019m the ELAI Admin Assistant — how can I help with the admin panel?'
    : AUTO_OPEN_PROMPT;
  const endpoint = isAdmin ? '/api/admin-chat' : '/api/chat';
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ id: 0, from: 'bot', ...WELCOME }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const openedOnce = useRef(false);
  const inactivityTimer = useRef(null);
  const promptCount = useRef(0);
  const autoOpened = useRef(false);
  const openRef = useRef(false);

  const clearInactivityTimer = useCallback(() => {
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
      inactivityTimer.current = null;
    }
  }, []);

  const scheduleInactivityPrompt = useCallback(() => {
    clearInactivityTimer();
    if (busy) return;
    inactivityTimer.current = setTimeout(() => {
      // Auto-open the chat if it's closed and user has been inactive.
      if (!openRef.current && !autoOpened.current) {
        autoOpened.current = true;
        openRef.current = true;
        setOpen(true);
        setMessages((m) => [...m, { id: nextId++, from: 'bot', reply: AUTO_OPEN, suggestions: WELCOME.suggestions }]);
        return;
      }
      // If open, send inactivity prompts.
      if (openRef.current && promptCount.current < INACTIVITY_PROMPTS.length) {
        const prompt = INACTIVITY_PROMPTS[promptCount.current];
        promptCount.current += 1;
        setMessages((m) => [...m, { id: nextId++, from: 'bot', reply: prompt, suggestions: WELCOME.suggestions }]);
      }
      scheduleInactivityPrompt();
    }, 20000);
  }, [busy, clearInactivityTimer]);

  // Track user activity (mouse, keyboard, scroll, touch) to reset the timer.
  useEffect(() => {
    const handleActivity = () => {
      clearInactivityTimer();
      scheduleInactivityPrompt();
    };
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
      clearInactivityTimer();
    };
  }, [clearInactivityTimer, scheduleInactivityPrompt]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    if (open) {
      setUnread(0);
      if (!openedOnce.current) { openedOnce.current = true; inputRef.current?.focus(); }
      scheduleInactivityPrompt();
    }
  }, [open, messages, busy, scheduleInactivityPrompt]);

  async function send(text) {
    const msg = String(text || '').trim();
    if (!msg || busy) return;
    clearInactivityTimer();
    promptCount.current = 0;
    setInput('');
    // Snapshot prior turns for conversation memory (SOW 6.1).
    const history = messages
      .filter((m) => m.reply)
      .slice(-8)
      .map((m) => ({ role: m.from === 'user' ? 'user' : 'assistant', content: m.reply }));
    setMessages((m) => [...m, { id: nextId++, from: 'user', reply: msg }]);
    setBusy(true);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
      });
      const data = await res.json();
      const isFallback = data.fallback === true;
      const reply = data.ok
        ? data.reply
        : isAdmin
          ? 'I could not process that — please try again.'
          : 'I don\u2019t have confirmed information on that. Our sales team can help. Please fill in the Contact form on the ELAI website, or write to info@elai.app.';
      // When the spelling was ambiguous, hold the answer back: show the
      // "Did you mean" chips first and reveal the reply only after the
      // user confirms (confirmDyd) or dismisses them.
      const pending = Array.isArray(data.didYouMean) && data.didYouMean.length > 0;
      setMessages((m) => [...m, { id: nextId++, from: 'bot', reply, link: data.link, linkLabel: data.linkLabel, suggestions: data.suggestions, fallback: isFallback, source: data.source, didYouMean: pending ? data.didYouMean : undefined, confirmed: !pending }]);
      if (!open) setUnread((u) => u + 1);
    } catch {
      setMessages((m) => [...m, { id: nextId++, from: 'bot', reply: 'Network error — please try again.' }]);
    } finally {
      setBusy(false);
      scheduleInactivityPrompt();
    }
  }

  // User responded to a "Did you mean" prompt: reveal the held answer, or
  // re-ask with the corrected word when they picked a suggestion.
  function confirmDyd(id, correctedWord) {
    if (correctedWord) {
      setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, confirmed: true } : msg)));
      send(correctedWord);
      return;
    }
    setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, confirmed: true } : msg)));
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
        <div className="chat-panel" role="dialog" aria-label={isAdmin ? 'ELAI Admin Assistant' : 'ELAI AI assistant'}>
          <div className="chat-head">
            <span className="chat-head-title">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/elai-logo.png" alt="" className="chat-head-logo" />
              {isAdmin ? 'ELAI Admin Assistant' : 'ELAI AI Assistant'}
              <span className="chat-ai-badge">AI</span>
            </span>
            <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>
          <div className="chat-messages" ref={listRef} aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.from}${m.fallback ? ' fallback' : ''}${m.didYouMean?.length > 0 && !m.confirmed ? ' pending-dyd' : ''}`}>
                <div className="chat-bubble">
                  {m.didYouMean?.length > 0 && !m.confirmed ? (
                    <span className="chat-dyd-prompt">
                      Did you mean{' '}
                      {m.didYouMean.map((c, i) => (
                        <span key={`${c.from}-${c.to}`}>
                          {i > 0 && ' or '}
                          <button
                            className="chat-chip chat-chip-dyd"
                            onClick={() => confirmDyd(m.id, c.to)}
                            disabled={busy}
                            title={`You typed "${c.from}"`}
                          >
                            {c.to}
                          </button>
                        </span>
                      ))}
                      ? <button className="chat-chip chat-dyd-no" onClick={() => confirmDyd(m.id, null)} disabled={busy}>No, answer as-is</button>
                    </span>
                  ) : (
                    m.reply
                  )}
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