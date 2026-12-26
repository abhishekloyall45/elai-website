// POST /api/v1/users/me/deletion-request — submit account deletion (spec §17.2)
// DELETE /api/v1/users/me — immediately delete the account (confirmation-gated)
import { requireCustomer, badRequest } from '../../../../../../lib/v1-guard.mjs';
import { deleteCustomerWorkspace, logAuthEvent } from '../../../../../../lib/db.mjs';
import { cookies } from 'next/headers';
import { CUSTOMER_COOKIE } from '../../../../../../lib/customer-auth.mjs';

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const confirm = String(body.confirm || '').trim().toUpperCase();
  if (confirm !== 'DELETE') return badRequest('Type DELETE to confirm account deletion.');
  await logAuthEvent(session.id, 'deletion_requested', 'Account deletion requested');
  await deleteCustomerWorkspace(session.id);
  const store = await cookies();
  store.set(CUSTOMER_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  return Response.json({ ok: true, deleted: true });
}