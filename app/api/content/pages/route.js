import { upsertPage, deletePage } from '../../../../lib/db.mjs';
import { readOnlyResponse } from '../../../../lib/api-guard';

export async function POST(req) {
  const row = await req.json().catch(() => null);
  if (!row || !row.title || !row.slug) {
    return Response.json({ ok: false, error: 'Title and slug required' }, { status: 400 });
  }
  const slug = String(row.slug).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  if (!slug) return Response.json({ ok: false, error: 'Invalid slug' }, { status: 400 });
  try { await upsertPage({ ...row, slug, published: row.published ? 1 : 0 }); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try { await deletePage(id); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}
