import { aiChatReply } from '../../../lib/ai-chat.mjs';

export async function POST(req) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim().slice(0, 500);
    // Conversation memory (SOW 6.1): accept prior turns, sanitised and capped.
    const history = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .map((h) => ({
            role: h?.role === 'assistant' ? 'assistant' : 'user',
            content: String(h?.content || '').slice(0, 500),
          }))
          .filter((h) => h.content)
      : [];
    const reply = await aiChatReply(message, history);
    return Response.json({ ok: true, ...reply });
  } catch {
    return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }
}