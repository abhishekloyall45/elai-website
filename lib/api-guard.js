// Shared helper for API write routes: returns 503 when the deployment
// is running on the read-only in-memory database fallback.
import { getDbMode } from './db.mjs';

export function readOnlyResponse() {
  return Response.json(
    { ok: false, error: 'This deployment uses a read-only in-memory database. Content changes are not persisted. Run with a writable filesystem (e.g. `npm start` on a server) to enable editing.' },
    { status: 503 }
  );
}

export function isWritable() {
  return getDbMode() !== 'memory';
}