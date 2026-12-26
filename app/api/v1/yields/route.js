// Yield forecast API — /api/v1/yields (spec module 6: yield prediction)
// GET: list forecasts. POST: record a forecast. PATCH: enter actual yield.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listYieldForecasts, createYieldForecast, updateYieldActual, deleteYieldForecast } from '../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const farmId = searchParams.get('farm_id');
  const forecasts = await listYieldForecasts(session.id, farmId ? Number(farmId) : null);
  return Response.json({ ok: true, forecasts });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const forecastYield = Number(body.forecast_yield);
  if (!Number.isFinite(forecastYield) || forecastYield < 0) {
    return badRequest('Forecast yield must be a non-negative number.');
  }
  const id = await createYieldForecast(session.id, body);
  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body || body.id === undefined) return badRequest('Forecast id is required.');
  const actual = Number(body.actual_yield);
  if (!Number.isFinite(actual) || actual < 0) return badRequest('Actual yield must be a non-negative number.');
  const ok = await updateYieldActual(session.id, Number(body.id), actual);
  if (!ok) return Response.json({ ok: false, error: 'Forecast not found.' }, { status: 404 });
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id'));
  if (!id) return badRequest('Forecast id is required.');
  const ok = await deleteYieldForecast(session.id, id);
  if (!ok) return Response.json({ ok: false, error: 'Forecast not found.' }, { status: 404 });
  return Response.json({ ok: true });
}