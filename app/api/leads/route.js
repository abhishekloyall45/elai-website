import { createLead } from '../../../lib/db.mjs';
import { isWritable } from '../../../lib/api-guard';

export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim().slice(0, 200);
    const email = String(body.email || '').trim().slice(0, 200);
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ ok: false, error: 'Invalid name or email' }, { status: 400 });
    }
    if (isWritable()) {
      await createLead({
        name,
        email,
        org: String(body.org || '').trim().slice(0, 200),
        phone: String(body.phone || '').trim().slice(0, 50),
        message: String(body.message || '').trim().slice(0, 2000),
      });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }
}