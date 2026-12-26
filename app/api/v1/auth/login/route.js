// Workspace login — customer sign-in for /workspace (spec §8 app shell)
import { verifyCustomer } from '../../../../../lib/db.mjs';
import { signCustomerToken, customerCookieOptions, CUSTOMER_COOKIE } from '../../../../../lib/customer-auth.mjs';
import { cookies } from 'next/headers';
import { logAuthEvent } from '../../../../../lib/db.mjs';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    const password = String(body.password || '');
    if (!email || !password) {
      return Response.json({ ok: false, error: 'Email and password are required.' }, { status: 400 });
    }
    const customer = await verifyCustomer(email, password);
    if (!customer) {
      return Response.json({ ok: false, error: 'Invalid email or password.' }, { status: 401 });
    }
    const token = signCustomerToken({ sub: customer.id, email: customer.email, name: customer.name });
    const store = await cookies();
    store.set(CUSTOMER_COOKIE, token, customerCookieOptions());
    await logAuthEvent(customer.id, 'login', 'Signed in to workspace');
    return Response.json({ ok: true, customer: { id: customer.id, email: customer.email, name: customer.name } });
  } catch {
    return Response.json({ ok: false, error: 'Login failed. Please try again.' }, { status: 400 });
  }
}