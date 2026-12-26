// Farm detail API — /api/v1/farms/[farmId] (spec §17.2)
// GET: retrieve farm. PUT: update farm. DELETE: remove farm.
import { requireCustomer, badRequest } from '../../../../../lib/v1-guard.mjs';
import { getFarm, updateFarm, deleteFarm, logAuthEvent } from '../../../../../lib/db.mjs';

export async function GET(req, { params }) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { farmId } = await params;
  const farm = await getFarm(session.id, Number(farmId));
  if (!farm) return Response.json({ ok: false, error: 'Farm not found.' }, { status: 404 });
  return Response.json({ ok: true, farm });
}

export async function PUT(req, { params }) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { farmId } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const existing = await getFarm(session.id, Number(farmId));
  if (!existing) return Response.json({ ok: false, error: 'Farm not found.' }, { status: 404 });
  const merged = { ...existing, ...body };
  const ok = await updateFarm(session.id, Number(farmId), merged);
  if (!ok) return Response.json({ ok: false, error: 'Update failed.' }, { status: 500 });
  await logAuthEvent(session.id, 'farm_updated', `Farm #${farmId}`);
  return Response.json({ ok: true });
}

export async function DELETE(_req, { params }) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { farmId } = await params;
  const ok = await deleteFarm(session.id, Number(farmId));
  if (!ok) return Response.json({ ok: false, error: 'Farm not found.' }, { status: 404 });
  await logAuthEvent(session.id, 'farm_deleted', `Farm #${farmId}`);
  return Response.json({ ok: true });
}