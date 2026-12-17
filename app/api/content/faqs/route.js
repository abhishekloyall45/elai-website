import { upsertFaq, deleteFaq } from '../../../../lib/db.mjs';

export async function POST(req) {
  const row = await req.json().catch(() => null);
  if (!row || !row.question) {
    return Response.json({ ok: false, error: 'Question required' }, { status: 400 });
  }
  upsertFaq({ ...row, published: row.published ? 1 : 0 });
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  deleteFaq(id);
  return Response.json({ ok: true });
}
