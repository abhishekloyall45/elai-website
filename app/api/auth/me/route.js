import { getCustomerSession } from '../../../../lib/customer-auth.mjs';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return Response.json({ ok: false, customer: null }, { status: 401 });
  }
  return Response.json({ ok: true, customer: session });
}