import {
  listCustomers, deleteCustomer, resetCustomerPassword, createCustomer,
  updateCustomerName, setCustomerActive, findCustomerByEmail,
} from '../../../../lib/db.mjs';
import { isAuthed } from '../../../../lib/auth.mjs';
import { readOnlyResponse, isWritable } from '../../../../lib/api-guard';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ ok: true, rows: await listCustomers() });
}

export async function DELETE(req) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try {
    if (isWritable()) await deleteCustomer(id);
  } catch {
    return readOnlyResponse();
  }
  return Response.json({ ok: true });
}

export async function POST(req) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));

  // Create a new user account on behalf of a customer.
  if (body.action === 'create') {
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    const name = String(body.name || '').trim().slice(0, 200);
    const password = String(body.password || '');
    if (!EMAIL_RE.test(email)) {
      return Response.json({ ok: false, error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json({ ok: false, error: 'Password must be at least 8 characters.' }, { status: 400 });
    }
    if (await findCustomerByEmail(email)) {
      return Response.json({ ok: false, error: 'An account with this email already exists.' }, { status: 409 });
    }
    try {
      if (!isWritable()) return readOnlyResponse();
      const id = await createCustomer({ email, name, password });
      return Response.json({ ok: true, id });
    } catch {
      return readOnlyResponse();
    }
  }

  // Reset a user's password.
  const { id, password } = body;
  if (!id || !password || String(password).length < 8) {
    return Response.json({ ok: false, error: 'id and a password of at least 8 characters required' }, { status: 400 });
  }
  try {
    if (!isWritable()) return readOnlyResponse();
    const ok = await resetCustomerPassword(id, String(password));
    if (!ok) return Response.json({ ok: false, error: 'User not found' }, { status: 404 });
  } catch {
    return readOnlyResponse();
  }
  return Response.json({ ok: true });
}

export async function PUT(req) {
  if (!(await isAuthed())) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id, name, active } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, error: 'id required' }, { status: 400 });
  try {
    if (!isWritable()) return readOnlyResponse();
    if (name !== undefined) await updateCustomerName(id, String(name).slice(0, 200));
    if (active !== undefined) await setCustomerActive(id, !!active);
  } catch {
    return readOnlyResponse();
  }
  return Response.json({ ok: true });
}