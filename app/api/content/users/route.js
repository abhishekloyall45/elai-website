import { listCustomers, deleteCustomer, resetCustomerPassword } from '../../../../lib/db.mjs';
import { isAuthed } from '../../../../lib/auth.mjs';
import { readOnlyResponse, isWritable } from '../../../../lib/api-guard';

export async function GET() {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ ok: true, rows: listCustomers() });
}

export async function DELETE(req) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try {
    if (isWritable()) deleteCustomer(id);
  } catch {
    return readOnlyResponse();
  }
  return Response.json({ ok: true });
}

export async function POST(req) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id, password } = await req.json().catch(() => ({}));
  if (!id || !password || String(password).length < 8) {
    return Response.json({ ok: false, error: 'id and a password of at least 8 characters required' }, { status: 400 });
  }
  try {
    if (!isWritable()) return readOnlyResponse();
    const ok = resetCustomerPassword(id, String(password));
    if (!ok) return Response.json({ ok: false, error: 'User not found' }, { status: 404 });
  } catch {
    return readOnlyResponse();
  }
  return Response.json({ ok: true });
}