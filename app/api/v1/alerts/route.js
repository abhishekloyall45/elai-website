// Alerts API — /api/v1/alerts (spec §17.2)
// GET: list alerts with filters. PATCH: update status/assignment.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listAlerts, updateAlert, logAuthEvent } from '../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;
  const farmId = searchParams.get('farm_id') || undefined;
  const alerts = await listAlerts(session.id, { status, farmId });
  return Response.json({ ok: true, alerts });
}

export async function PATCH(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body || body.id === undefined) return badRequest('Alert id is required.');
  const ok = await updateAlert(session.id, Number(body.id), {
    status: body.status,
    assigned_to: body.assigned_to,
    field_notes: body.field_notes,
    response_hours: body.response_hours,
  });
  if (!ok) return Response.json({ ok: false, error: 'Alert not found.' }, { status: 404 });
  await logAuthEvent(session.id, 'alert_updated', `Alert #${body.id} → ${body.status || 'unchanged'}`);
  return Response.json({ ok: true });
}