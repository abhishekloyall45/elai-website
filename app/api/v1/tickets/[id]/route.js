// Ticket detail API — /api/v1/tickets/[id]
// GET: ticket + replies. POST: add a customer reply. PATCH: close/reopen.
import { requireCustomer, badRequest } from '../../../../../lib/v1-guard.mjs';
import { listTickets, listTicketReplies, addTicketReply, closeTicket, reopenTicket } from '../../../../../lib/db.mjs';

export async function GET(req, { params }) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { id } = await params;
  const tickets = await listTickets(session.id);
  const ticket = tickets.find((t) => t.id === Number(id));
  if (!ticket) return Response.json({ ok: false, error: 'Ticket not found.' }, { status: 404 });
  const replies = await listTicketReplies(ticket.id);
  return Response.json({ ok: true, ticket, replies });
}

export async function POST(req, { params }) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const text = String(body.body || '').trim();
  if (!text) return badRequest('Reply text is required.');
  const tickets = await listTickets(session.id);
  const ticket = tickets.find((t) => t.id === Number(id));
  if (!ticket) return Response.json({ ok: false, error: 'Ticket not found.' }, { status: 404 });
  const replyId = await addTicketReply(ticket.id, 'customer', text);
  return Response.json({ ok: true, id: replyId }, { status: 201 });
}

export async function PATCH(req, { params }) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const status = String(body.status || '');
  let ok = false;
  if (status === 'closed') ok = await closeTicket(session.id, Number(id));
  else if (status === 'open') ok = await reopenTicket(session.id, Number(id));
  else return badRequest('Status must be "open" or "closed".');
  if (!ok) return Response.json({ ok: false, error: 'Ticket not found.' }, { status: 404 });
  return Response.json({ ok: true });
}