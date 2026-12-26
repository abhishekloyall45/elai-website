// Farms API — /api/v1/farms (spec §17.2)
// GET: list farms for the authenticated customer. POST: create a farm.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listFarms, createFarm, logAuthEvent } from '../../../../lib/db.mjs';
import { validateGeoJsonBoundary } from '../../../../lib/geojson.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const farms = await listFarms(session.id);
  return Response.json({ ok: true, farms });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const name = String(body.name || '').trim();
  if (!name) return badRequest('Farm name is required.');
  if (name.length > 200) return badRequest('Farm name is too long.');
  const area = Number(body.area_hectares);
  if (body.area_hectares !== undefined && (!Number.isFinite(area) || area < 0)) {
    return badRequest('Area must be a non-negative number.');
  }
  let boundary = '';
  if (body.boundary_geojson) {
    const valid = validateGeoJsonBoundary(body.boundary_geojson);
    if (!valid.ok) return badRequest(valid.error);
    boundary = body.boundary_geojson;
  }
  const id = await createFarm(session.id, { ...body, name, boundary_geojson: boundary });
  await logAuthEvent(session.id, 'farm_created', `Farm #${id}: ${name}`);
  return Response.json({ ok: true, id }, { status: 201 });
}