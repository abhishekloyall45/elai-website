// Workspace logout — clear the customer cookie
import { cookies } from 'next/headers';
import { CUSTOMER_COOKIE } from '../../../../../lib/customer-auth.mjs';

export async function POST() {
  const store = await cookies();
  store.set(CUSTOMER_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  return Response.json({ ok: true });
}