import { NextResponse } from 'next/server';

const SECRET = process.env.JWT_SECRET || 'elai-dev-secret-change-in-production';

const enc = new TextEncoder();

async function getKey() {
  return crypto.subtle.importKey(
    'raw',
    enc.encode(SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
}

function b64urlToBytes(b64url) {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 2 ? '==' : b64.length % 4 === 3 ? '=' : '';
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function bytesToB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function verifyJwt(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [header, payload, signature] = parts;
  try {
    const headerJson = JSON.parse(atob(header.replace(/-/g, '+').replace(/_/g, '/')));
    if (headerJson.alg !== 'HS256') return false;
    const key = await getKey();
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      b64urlToBytes(signature),
      enc.encode(`${header}.${payload}`)
    );
    if (!valid) return false;
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    if (claims.exp && claims.exp * 1000 < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  if (!pathname.startsWith('/admin') && !pathname.startsWith('/workspace')) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }
  if (pathname === '/admin/login' || pathname === '/workspace/login') {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const cookieName = pathname.startsWith('/workspace') ? 'elai_customer' : 'elai_admin';
  const token = request.cookies.get(cookieName)?.value;
  if (await verifyJwt(token)) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname.startsWith('/workspace') ? '/workspace/login' : '/admin/login';
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin/:path*', '/workspace/:path*'] };