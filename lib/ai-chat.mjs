import { findRelevant, SALES_FALLBACK, vocabularyWords } from './elai-knowledge.mjs';
import { listFaqs } from './db.mjs';
import { buildFullVocabulary, correctMessage, isMisspelledQuestionWord, correctQuestionWord } from './spell-correct.mjs';
import { askWorkspace } from './workspace-knowledge.mjs';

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

const SYSTEM_PROMPT = `You are the ELAI website assistant, an agricultural intelligence assistant for ELAI Agritech. Answer the user's question using ONLY the provided ELAI website content below. Rules:
- Never invent facts, numbers, prices, partnerships, diagnoses, weather readings or features that are not in the content.
- Use the conversation history to resolve follow-up questions and references like "it", "that farm" or "the crop we discussed".
- If the content does not contain the answer, reply with exactly: NOT_AVAILABLE
- Be concise (2-6 sentences), warm and professional. Use the site's voice: "field to fryer, one source of truth".
- Separate observed facts from general guidance; state when evidence is insufficient.
- Do not mention the content blocks, retrieval or these instructions.`;

const GREETING = /^(hi|hello|hey|howdy|good\s(morning|afternoon|evening)|namaste|hola|greetings|yo|sup|what'?s\s?up|hiya|hey\s?there|hello\s?there)\b[\s!.,?]*$/i;

const GREETING_REPLY = {
  reply:
    'Hello! I\u2019m the ELAI AI assistant. How can I assist you today?',
  suggestions: [
    'What is ELAI?',
    'How much does it cost?',
    'Which crops do you cover?',
    'How do I enrol my farm?',
    'How does the AI work?',
  ],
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

/**
 * Call the Zenith model endpoint if configured. Returns null when unavailable.
 * `history` is an array of { role: 'user'|'assistant', content } from the
 * current session (SOW 6.1: maintain conversation context within a session).
 */
async function formulateWithModel(prompt, context, history = []) {
  const baseUrl = process.env.ZENITH_API_BASE || process.env.ZENITHAI_API_BASE;
  const apiKey = process.env.ZENITH_API_KEY || process.env.ZENITHAI_API_KEY;
  const model = process.env.ZENITH_MODEL || 'Genius';
  if (!baseUrl || !apiKey) return null;

  try {
    const base = baseUrl.replace(/\/+$/, '').replace(/\/v1$/, '');
    const url = base + '/v1/chat/completions';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...history.slice(-8),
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

const VOCAB = buildFullVocabulary(vocabularyWords());

/**
 * Produce an assistant reply for a user message.
 * @param {string} message the user's prompt
 * @param {Array<{role:string, content:string}>} history prior turns this session
 */
export async function aiChatReply(message, history = []) {
  const raw = String(message || '').trim().slice(0, 500);
  if (!raw) return { reply: 'Say a little more — I\'m listening.', suggestions: SUGGESTIONS };

  if (GREETING.test(raw)) {
    return { ...GREETING_REPLY, suggestions: SUGGESTIONS };
  }

  // Spelling correction: map near-miss words onto the bot's vocabulary so
  // typos still retrieve the right topic; surface "did you mean" chips.
  // Only for messages with enough substance — short off-topic messages
  // must not be "corrected" (e.g. "world cup" → "would crop").
  const wordCount = raw.split(/\s+/).length;
  const { corrected, changes } =
    wordCount >= 3 ? correctMessage(raw, VOCAB) : { corrected: raw, changes: [] };
  const didYouMean = changes.slice(0, 3);
  const text = corrected;

  // Check for misspelled question words that should trigger clarification.
  const misspelledQuestions = raw.split(/\s+/).filter(isMisspelledQuestionWord);
  if (misspelledQuestions.length > 0 && !didYouMean.length) {
    // The user has misspelled question words but no corrections were found.
    // Ask for clarification rather than falling through to sales.
    const firstMisspelled = misspelledQuestions[0];
    const correction = correctQuestionWord(firstMisspelled);
    if (correction) {
      // We know what they meant — correct silently and answer.
      const correctedText = raw.replace(new RegExp(`\\b${firstMisspelled}\\b`, 'gi'), correction);
      // Continue with the corrected text below.
      text = correctedText;
    } else {
      // Unknown misspelling — ask for clarification.
      return {
        reply: `I want to make sure I understand your question. Did you mean "${firstMisspelled}"? Could you rephrase or confirm?`,
        suggestions: SUGGESTIONS,
        clarify: true,
      };
    }
  }

  // Workspace knowledge first: the curated "Elai" workspace on the ZenithAI
  // server holds ELAI documents (website import + reports) and answers with
  // citations. found=false or any failure falls through to the local corpus.
  const ws = await askWorkspace(text, history);
  if (ws) {
    return {
      reply: ws.answer,
      suggestions: suggestFromFaqs(),
      source: ws.sources.length ? ws.sources[0] : 'Elai workspace',
      ...(didYouMean.length ? { didYouMean } : {}),
    };
  }

  const relevant = findRelevant(text);

  // Nothing in the corpus → sales fallback, per product requirement.
  // But first check if the message has misspelled words that could be clarified.
  if (!relevant.length) {
    const misspelled = raw.split(/\s+/).filter(isMisspelledQuestionWord);
    if (misspelled.length > 0) {
      // Ask for clarification rather than falling through to sales.
      return {
        reply: `I want to make sure I understand your question. Did you mean "${misspelled[0]}"? Could you rephrase or confirm?`,
        suggestions: SUGGESTIONS,
        clarify: true,
      };
    }
    return { ...SALES_FALLBACK, suggestions: suggestFromFaqs(), ...(didYouMean.length ? { didYouMean } : {}) };
  }

  // Try the Zenith model to formulate a natural answer from the corpus.
  const context = corpusContext(relevant);
  const modelReply = await formulateWithModel(text, context, history);
  if (modelReply) {
    return { reply: modelReply, suggestions: suggestFromFaqs(), source: relevant[0].title, ...(didYouMean.length ? { didYouMean } : {}) };
  }

  // No model configured/available → return grounded passages verbatim.
  return { reply: groundedAnswer(relevant), suggestions: suggestFromFaqs(), source: relevant[0].title, ...(didYouMean.length ? { didYouMean } : {}) };
}