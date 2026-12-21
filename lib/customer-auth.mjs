import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'elai-dev-secret-change-in-production';
export const CUSTOMER_COOKIE = 'elai_customer';

export function signCustomerToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

export function verifyCustomerToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export async function getCustomerSession() {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const claims = verifyCustomerToken(token);
  if (!claims || !claims.sub) return null;
  return { id: claims.sub, email: claims.email, name: claims.name };
}

export function customerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // localhost dev runs over http; set true behind HTTPS in production
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}