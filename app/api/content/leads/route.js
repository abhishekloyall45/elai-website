import { deleteLead } from '../../../../lib/db.mjs';

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  deleteLead(id);
  return Response.json({ ok: true });
}