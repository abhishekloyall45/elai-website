import { chatReply } from '../../../lib/chat-engine.mjs';

export async function POST(req) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim().slice(0, 500);
    const reply = chatReply(message);
    return Response.json({ ok: true, ...reply });
  } catch {
    return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }
}