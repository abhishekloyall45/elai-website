import { cookies } from 'next/headers';

export async function POST() {
  const store = await cookies();
  store.delete('elai_admin');
  return Response.json({ ok: true });
}