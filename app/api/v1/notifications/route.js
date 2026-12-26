// Notification history — /api/v1/notifications (spec module 9)
// Records in-app notification events for the customer (alerts raised, ticket
// replies, team invites). GET: history. PATCH: mark read. POST: record.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listNotifications, createNotification, markNotificationsRead } from '../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const unreadOnly = searchParams.get('unread') === '1';
  const notifications = await listNotifications(session.id, { unreadOnly, limit: 100 });
  return Response.json({ ok: true, notifications });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const id = await createNotification(session.id, {
    type: body.type,
    title: body.title,
    body: body.body,
  });
  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const count = await markNotificationsRead(session.id);
  return Response.json({ ok: true, marked_read: count });
}