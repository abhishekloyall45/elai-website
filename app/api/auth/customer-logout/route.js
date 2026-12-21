import { cookies } from 'next/headers';
import { CUSTOMER_COOKIE, customerCookieOptions } from '../../../../lib/customer-auth.mjs';

export async function POST() {
  const store = await cookies();
  store.set(CUSTOMER_COOKIE, '', { ...customerCookieOptions(), maxAge: 0 });
  return Response.json({ ok: true });
}