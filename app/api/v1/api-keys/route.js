// API keys — /api/v1/api-keys (spec module 11: integrations and API)
// GET: list keys (masked). POST: create a key (raw shown once). DELETE: revoke.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listApiKeys, createApiKey, revokeApiKey, logApiUsage, listApiUsage } from '../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const keys = await listApiKeys(session.id);
  const usage = await listApiUsage(session.id, 50);
  return Response.json({ ok: true, keys, usage });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const { id, raw } = await createApiKey(session.id, body.label || '');
  await logApiUsage(session.id, 'POST', '/api/v1/api-keys', 201);
  // The raw key is returned exactly once — only its hash is stored.
  return Response.json({ ok: true, id, key: raw }, { status: 201 });
}

export async function DELETE(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id'));
  if (!id) return badRequest('Key id is required.');
  const ok = await revokeApiKey(session.id, id);
  if (!ok) return Response.json({ ok: false, error: 'Key not found.' }, { status: 404 });
  await logApiUsage(session.id, 'DELETE', '/api/v1/api-keys', 200);
  return Response.json({ ok: true });
}