import { deleteLead } from '../../../../lib/db.mjs';
import { readOnlyResponse, isWritable } from '../../../../lib/api-guard';

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try {
    if (isWritable()) await deleteLead(id);
  } catch {
    return readOnlyResponse();
  }
  return Response.json({ ok: true });
}