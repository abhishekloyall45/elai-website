import { adminChatReply } from '../../../lib/admin-chat.mjs';
import { isAuthed } from '../../../lib/auth.mjs';

export async function POST(req) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const message = String(body.message || '').trim().slice(0, 500);
    const reply = await adminChatReply(message);
    return Response.json({ ok: true, ...reply });
  } catch {
    return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }
}