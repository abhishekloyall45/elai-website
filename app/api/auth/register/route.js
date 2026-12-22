import { findCustomerByEmail, createCustomer } from '../../../../lib/db.mjs';
import { signCustomerToken, customerCookieOptions, CUSTOMER_COOKIE } from '../../../../lib/customer-auth.mjs';
import { cookies } from 'next/headers';
import { isWritable } from '../../../../lib/api-guard';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    const name = String(body.name || '').trim().slice(0, 200);
    const password = String(body.password || '');

    if (!email || !EMAIL_RE.test(email)) {
      return Response.json({ ok: false, error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json({ ok: false, error: 'Password must be at least 8 characters.' }, { status: 400 });
    }
    if (await findCustomerByEmail(email)) {
      return Response.json({ ok: false, error: 'An account with this email already exists. Try logging in.' }, { status: 409 });
    }
    if (!isWritable()) {
      return Response.json({ ok: false, error: 'Account registration is not available on this read-only deployment.' }, { status: 503 });
    }

    const id = await createCustomer({ email, name, password });
    const token = signCustomerToken({ sub: id, email, name });
    const store = await cookies();
    store.set(CUSTOMER_COOKIE, token, customerCookieOptions());
    return Response.json({ ok: true, customer: { id, email, name } });
  } catch (err) {
    const msg = String(err?.message || '');
    if (msg.includes('read-only') || msg.includes('Read-only')) {
      return Response.json({ ok: false, error: 'Account registration is not available on this read-only deployment.' }, { status: 503 });
    }
    return Response.json({ ok: false, error: 'Registration failed. Please try again.' }, { status: 400 });
  }
}