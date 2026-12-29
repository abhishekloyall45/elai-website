/**
 * ZenithAI Workspace knowledge bridge.
 *
 * The "Elai" workspace (id from ZENITH_WORKSPACE_ID) holds curated ELAI
 * documents on the ZenithAI server. Asking it via POST /workspace gives
 * RAG answers with document citations and a `found` flag — richer than the
 * static corpus in elai-knowledge.mjs, so it is tried first. When the
 * workspace is not configured, is unreachable, or reports found=false, the
 * bot falls back to the local corpus (and ultimately the sales fallback).
 */

const DEFAULT_WORKSPACE_ID = '5accb4df5a13479eb4a038d867777e3a';
const DEFAULT_BASE = 'https://zenithai.dil.in';

function config() {
  const apiKey = process.env.ZENITH_API_KEY || process.env.ZENITHAI_API_KEY;
  const workspaceId = process.env.ZENITH_WORKSPACE_ID || DEFAULT_WORKSPACE_ID;
  if (!apiKey || !workspaceId) return null;
  // ZENITH_API_BASE may include a /v1 suffix meant for the chat endpoint;
  // the workspace endpoint lives at the server root.
  let base = (process.env.ZENITH_API_BASE || process.env.ZENITHAI_API_BASE || DEFAULT_BASE)
    .replace(/\/+$/, '')
    .replace(/\/v1$/, '');
  return { apiKey, workspaceId, base };
}

/**
 * Strip meta-language from workspace answers: "Based on the workspace documents",
 * "The workspace documents provide", "Source: ...", etc.
 */
function cleanWorkspaceAnswer(text) {
  if (!text) return '';
  let cleaned = text;
  // Remove common meta-phrases at the start (case-insensitive, multiline)
  cleaned = cleaned.replace(/^Based on (?:the )?workspace documents?,?\s*/gim, '');
  cleaned = cleaned.replace(/^The workspace documents provide the following information (?:regarding|about|on)\s*[^:]+:\s*/gim, '');
  cleaned = cleaned.replace(/^The workspace documents provide information (?:regarding|about|on)\s*[^:]+:\s*/gim, '');
  cleaned = cleaned.replace(/^According to the workspace documents?,?\s*/gim, '');
  cleaned = cleaned.replace(/^From the workspace documents?,?\s*/gim, '');
  cleaned = cleaned.replace(/^The documents (?:also )?(?:list|provide)\s*/gim, '');
  cleaned = cleaned.replace(/^The workspace documents\s*/gim, '');
  cleaned = cleaned.replace(/^The following information is available\s*/gim, '');
  // Remove source citations in various formats
  cleaned = cleaned.replace(/\(Source:[^)]+\)/gi, '');
  cleaned = cleaned.replace(/\*Source:[^*]+\*/gi, '');
  cleaned = cleaned.replace(/\n\nSource:.*$/gim, '');
  cleaned = cleaned.replace(/\nSource:.*$/gim, '');
  // Clean up any resulting double spaces or awkward phrasing
  cleaned = cleaned.replace(/\s{2,}/g, ' ');
  cleaned = cleaned.replace(/^\s*,\s*/gm, '');
  return cleaned.trim();
}

/**
 * Ask the Elai workspace a question.
 * @returns {Promise<{answer: string, sources: string[]} | null>}
 *   null when the workspace is not configured or the call fails.
 */
export async function askWorkspace(question, history = []) {
  const cfg = config();
  if (!cfg) return null;
  return callWorkspace(cfg, question, history);
}

async function callWorkspace(cfg, question, history) {

  // Workspace history rules: alternate user/assistant, start with user,
  // end with assistant, max 20 turns.
  const cleanHistory = [];
  for (const h of history.slice(-20)) {
    const role = h?.role === 'assistant' ? 'assistant' : 'user';
    const content = String(h?.content || '').slice(0, 2000);
    if (!content) continue;
    if (cleanHistory.length && cleanHistory[cleanHistory.length - 1].role === role) continue;
    cleanHistory.push({ role, content });
  }
  while (cleanHistory.length && cleanHistory[cleanHistory.length - 1].role === 'assistant') {
    cleanHistory.pop();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${cfg.base}/workspace`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workspace_id: cfg.workspaceId,
        question: String(question).slice(0, 8000),
        history: cleanHistory,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.found !== true) return null;
    const answer = cleanWorkspaceAnswer(String(data.answer || '').trim());
    if (!answer) return null;
    const sources = Array.isArray(data.sources)
      ? data.sources.map((s) => String(s.name || '').trim()).filter(Boolean)
      : [];
    return { answer, sources };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}