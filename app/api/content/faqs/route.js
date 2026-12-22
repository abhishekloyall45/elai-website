import { upsertFaq, deleteFaq } from '../../../../lib/db.mjs';
import { readOnlyResponse } from '../../../../lib/api-guard';

export async function POST(req) {
  const row = await req.json().catch(() => null);
  if (!row || !row.question) {
    return Response.json({ ok: false, error: 'Question required' }, { status: 400 });
  }
  try { await upsertFaq({ ...row, published: row.published ? 1 : 0 }); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try { await deleteFaq(id); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}
