// GET /api/v1/users/me/activity — personal account activity (spec §17.2)
import { requireCustomer } from '../../../../../../lib/v1-guard.mjs';
import { listAuthEvents } from '../../../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const events = await listAuthEvents(session.id, 50);
  return Response.json({ ok: true, events });
}