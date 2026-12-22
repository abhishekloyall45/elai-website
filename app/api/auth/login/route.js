import { verifyAdmin } from '../../../../lib/db.mjs';
import { signToken } from '../../../../lib/auth.mjs';
import { cookies } from 'next/headers';

export async function POST(req) {
  const { username, password } = await req.json().catch(() => ({}));
  if (!username || !password) {
    return Response.json({ ok: false, error: 'Username and password required' }, { status: 400 });
  }
  if (!(await verifyAdmin(String(username), String(password)))) {
    return Response.json({ ok: false, error: 'Invalid credentials' }, { status: 401 });
  }
  const token = signToken({ sub: String(username), role: 'admin' });
  const store = await cookies();
  store.set('elai_admin', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // localhost dev runs over http; set true behind HTTPS in production
    path: '/',
    maxAge: 60 * 60 * 8,
  });
  return Response.json({ ok: true });
}