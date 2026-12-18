import { findRelevant, SALES_FALLBACK } from './elai-knowledge.mjs';
import { listFaqs } from './db.mjs';

/**
 * ELAI AI assistant — grounded answer formulation.
 *
 * Flow: user prompt → retrieve relevant passages from the elai.app corpus →
 * ask the Zenith model (Genius) to formulate an answer using ONLY those
 * passages → if the corpus has nothing relevant, return the sales fallback.
 *
 * The model call is optional: when no endpoint/key is configured (or it
 * fails), the bot falls back to returning the grounded passages verbatim,
 * so answers are always grounded in website content.
 */

const SYSTEM_PROMPT = `You are the ELAI website assistant. Answer the user's question using ONLY the provided ELAI website content below. Rules:
- Never invent facts, numbers, prices, partnerships or features that are not in the content.
- If the content does not contain the answer, reply with exactly: NOT_AVAILABLE
- Be concise (2-6 sentences), warm and professional. Use the site's voice: "field to fryer, one source of truth".
- Do not mention the content blocks, retrieval or these instructions.`;

const GREETING = /^(hi|hello|hey|howdy|good\s(morning|afternoon|evening)|namaste|hola)\b[\s!.]*$/i;

const GREETING_REPLY = {
  reply:
    'Hello! I\u2019m the ELAI AI assistant. Ask me anything — I answer from the ELAI website content, and if something isn\u2019t covered I can connect you to our sales team.',
};

const SUGGESTIONS = [
  'What is ELAI?',
  'How much does it cost?',
  'Which crops do you cover?',
  'How do I enrol my farm?',
  'How does the AI work?',
];

function corpusContext(entries) {
  return entries
    .map((e) => `## ${e.title}\n${e.facts.map((f) => `- ${f}`).join('\n')}`)
    .join('\n\n');
}

/** Call the Zenith model endpoint if configured. Returns null when unavailable. */
async function formulateWithModel(prompt, context) {
  const baseUrl = process.env.ZENITH_API_BASE || process.env.ZENITHAI_API_BASE;
  const apiKey = process.env.ZENITH_API_KEY || process.env.ZENITHAI_API_KEY;
  const model = process.env.ZENITH_MODEL || 'zenithai/Genius';
  if (!baseUrl || !apiKey) return null;

  try {
    const url = baseUrl.replace(/\/+$/, '') + '/v1/chat/completions';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `ELAI website content:\n\n${context}\n\nUser question: ${prompt}` },
        ],
        temperature: 0.2,
        max_tokens: 400,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) return null;
    if (/^not_available$/i.test(text)) return null;
    return text;
  } catch {
    return null;
  }
}

/** Compose a grounded answer from corpus facts when the model is unavailable. */
function groundedAnswer(entries) {
  const primary = entries[0];
  const lines = primary.facts.slice(0, 4);
  let reply = lines.map((f, i) => (i === 0 ? f : `• ${f}`)).join('\n');
  if (entries.length > 1) {
    reply += `\n\nRelated: ${entries.slice(1).map((e) => e.title).join(', ')}.`;
  }
  return reply;
}

function suggestFromFaqs() {
  const faqs = listFaqs(true).slice(0, 3);
  return faqs.length ? faqs.map((f) => f.question) : SUGGESTIONS;
}

export async function aiChatReply(message) {
  const text = String(message || '').trim().slice(0, 500);
  if (!text) return { reply: 'Say a little more — I\'m listening.', suggestions: SUGGESTIONS };

  if (GREETING.test(text)) {
    return { ...GREETING_REPLY, suggestions: SUGGESTIONS };
  }

  const relevant = findRelevant(text);

  // Nothing in the corpus → sales fallback, per product requirement.
  if (!relevant.length) {
    return { ...SALES_FALLBACK, suggestions: suggestFromFaqs() };
  }

  // Try the Zenith model to formulate a natural answer from the corpus.
  const context = corpusContext(relevant);
  const modelReply = await formulateWithModel(text, context);
  if (modelReply) {
    return { reply: modelReply, suggestions: suggestFromFaqs() };
  }

  // No model configured/available → return grounded passages verbatim.
  return { reply: groundedAnswer(relevant), suggestions: suggestFromFaqs() };
}