// Shared guard for customer-authenticated /api/v1 routes.
// Accepts either the elai_customer session cookie or an `Authorization:
// Bearer elai_…` API key. Returns the session when authenticated, otherwise a
// 401 Response the route should return directly.
import { getCustomerSession } from './customer-auth.mjs';
import { verifyApiKey, findCustomerById, logApiUsage } from './db.mjs';

export async function requireCustomer(req) {
  const session = await getCustomerSession();
  if (session) return { session };

  // API-key auth: Authorization: Bearer elai_…
  const authHeader = req?.headers?.get?.('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(elai_[A-Za-z0-9]+)$/i);
  if (match) {
    const key = await verifyApiKey(match[1]);
    if (key) {
      const customer = await findCustomerById(key.customer_id);
      if (customer && customer.active) {
        // Best-effort usage log; never block the request on it.
        try {
          const url = new URL(req.url);
          await logApiUsage(key.customer_id, req.method || 'GET', url.pathname, 200);
        } catch { /* ignore */ }
        return { session: { id: key.customer_id, email: customer.email, name: customer.name, viaApiKey: true } };
      }
    }
  }

  return { error: Response.json({ ok: false, error: 'Authentication required.' }, { status: 401 }) };
}

export function badRequest(message) {
  return Response.json({ ok: false, error: message }, { status: 400 });
}