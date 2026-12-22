import { upsertPost, deletePost } from '../../../../lib/db.mjs';
import { readOnlyResponse } from '../../../../lib/api-guard';

export async function POST(req) {
  const row = await req.json().catch(() => null);
  if (!row || !row.title) {
    return Response.json({ ok: false, error: 'Title required' }, { status: 400 });
  }
  if (!row.slug) {
    row.slug = row.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  }
  try { await upsertPost({ ...row, published: row.published ? 1 : 0 }); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try { await deletePost(id); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}