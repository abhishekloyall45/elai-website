// Shared guard for customer-authenticated /api/v1 routes.
// Returns the session when the elai_customer cookie is valid, otherwise a
// 401 Response the route should return directly.
import { getCustomerSession } from './customer-auth.mjs';

export async function requireCustomer() {
  const session = await getCustomerSession();
  if (!session) {
    return { error: Response.json({ ok: false, error: 'Authentication required.' }, { status: 401 }) };
  }
  return { session };
}

export function badRequest(message) {
  return Response.json({ ok: false, error: message }, { status: 400 });
}