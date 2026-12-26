// Activities API — /api/v1/activities (field activity log)
// GET: list activities (optionally ?farm_id=). POST: record an activity.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listActivities, createActivity } from '../../../../lib/db.mjs';

const TYPES = ['irrigation', 'fertilisation', 'spraying', 'scouting', 'harvest', 'other'];

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const farmId = searchParams.get('farm_id');
  const activities = await listActivities(session.id, farmId ? Number(farmId) : null);
  return Response.json({ ok: true, activities });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const type = String(body.activity_type || '').toLowerCase();
  if (!TYPES.includes(type)) return badRequest(`Activity type must be one of: ${TYPES.join(', ')}.`);
  const id = await createActivity(session.id, body);
  return Response.json({ ok: true, id }, { status: 201 });
}