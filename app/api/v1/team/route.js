// Team API — /api/v1/team (spec module 10: team and roles)
// GET: list members. POST: invite. PATCH: change role. DELETE: remove.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listTeamMembers, inviteTeamMember, setTeamMemberRole, removeTeamMember, logAuthEvent } from '../../../../lib/db.mjs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['owner', 'manager', 'field_officer', 'viewer'];

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const members = await listTeamMembers(session.id);
  return Response.json({ ok: true, members, roles: ROLES });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return badRequest('Please provide a valid email address.');
  const role = ROLES.includes(body.role) ? body.role : 'viewer';
  const id = await inviteTeamMember(session.id, { email, name: body.name, role });
  if (!id) return badRequest('You cannot invite your own account address to the team.');
  await logAuthEvent(session.id, 'team_invite', `Invited ${email} as ${role}`);
  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body || body.id === undefined) return badRequest('Member id is required.');
  if (!ROLES.includes(body.role)) return badRequest(`Role must be one of: ${ROLES.join(', ')}.`);
  const ok = await setTeamMemberRole(session.id, Number(body.id), body.role);
  if (!ok) return Response.json({ ok: false, error: 'Member not found.' }, { status: 404 });
  await logAuthEvent(session.id, 'team_role_changed', `Member #${body.id} → ${body.role}`);
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id'));
  if (!id) return badRequest('Member id is required.');
  const ok = await removeTeamMember(session.id, id);
  if (!ok) return Response.json({ ok: false, error: 'Member not found.' }, { status: 404 });
  await logAuthEvent(session.id, 'team_member_removed', `Member #${id}`);
  return Response.json({ ok: true });
}