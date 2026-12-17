import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'elai-dev-secret-change-in-production';

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '8h' });
}
export function verifyToken(token) {
  try { return jwt.verify(token, SECRET); } catch { return null; }
}
export async function isAuthed() {
  const store = await cookies();
  const token = store.get('elai_admin')?.value;
  return !!token && !!verifyToken(token);
}