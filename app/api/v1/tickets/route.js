// Support tickets API — /api/v1/tickets (spec module 13: help and support)
// GET: list tickets. POST: raise a ticket.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listTickets, createTicket } from '../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const tickets = await listTickets(session.id);
  return Response.json({ ok: true, tickets });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const subject = String(body.subject || '').trim();
  if (!subject) return badRequest('A subject is required.');
  const ticketBody = String(body.body || '').trim();
  if (!ticketBody) return badRequest('Please describe the issue.');
  const id = await createTicket(session.id, { subject, body: ticketBody, category: body.category });
  return Response.json({ ok: true, id }, { status: 201 });
}