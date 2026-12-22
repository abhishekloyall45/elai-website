import { upsertCaseStudy, deleteCaseStudy } from '../../../../lib/db.mjs';
import { readOnlyResponse } from '../../../../lib/api-guard';

export async function POST(req) {
  const row = await req.json().catch(() => null);
  if (!row || !row.title) {
    return Response.json({ ok: false, error: 'Title required' }, { status: 400 });
  }
  try { await upsertCaseStudy({ ...row, published: row.published ? 1 : 0 }); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try { await deleteCaseStudy(id); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}