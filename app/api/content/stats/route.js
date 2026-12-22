import { upsertStat, deleteStat } from '../../../../lib/db.mjs';
import { readOnlyResponse } from '../../../../lib/api-guard';

export async function POST(req) {
  const row = await req.json().catch(() => null);
  if (!row || !row.value || !row.label) {
    return Response.json({ ok: false, error: 'Value and label required' }, { status: 400 });
  }
  try { await upsertStat({ ...row, published: row.published ? 1 : 0 }); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try { await deleteStat(id); } catch { return readOnlyResponse(); }
  return Response.json({ ok: true });
}