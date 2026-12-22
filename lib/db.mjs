// libSQL / Turso data layer for the ELAI platform website.
// The app originally used better-sqlite3; we migrated to MySQL, and now to
// Turso (libSQL), which is SQLite-compatible and has a genuinely free tier.
// The exported API is unchanged: every data-access function is async and uses
// "?" positional parameters, so callers did not need to change during the move.
import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';
import * as seedData from './seed-data.mjs';

// ---------- connection ----------
// Configure via TURSO_DATABASE_URL (libsql://your-db.turso.io) + TURSO_AUTH_TOKEN,
// or a local file URL (file:./data/elai.db) for offline development.
let client;
let dbMode = 'unknown'; // 'libsql' | 'unknown'

function getClient() {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || 'file:./data/elai.db';
    const authToken = process.env.TURSO_AUTH_TOKEN;
    client = createClient({ url, authToken });
    dbMode = 'libsql';
  }
  return client;
}

export function getDbMode() { return dbMode; }
export function isWritable() { return dbMode === 'libsql'; }

// Close the client (used by one-off scripts so the process can exit).
export async function closePool() {
  if (client) { try { await client.close(); } catch {} client = undefined; dbMode = 'unknown'; schemaReady = undefined; }
}

// ---------- query helpers (async) ----------
// libSQL returns { rows, lastInsertRowid, rowsAffected }. We normalise writes to
// the { insertId, affectedRows } shape the CRUD functions below expect.
async function all(sql, params = []) {
  const rs = await getClient().execute({ sql, args: params });
  return rs.rows;
}
async function get(sql, params = []) {
  const rs = await getClient().execute({ sql, args: params });
  return rs.rows[0];
}
async function run(sql, params = []) {
  const rs = await getClient().execute({ sql, args: params });
  return { insertId: Number(rs.lastInsertRowid), affectedRows: Number(rs.rowsAffected) };
}

// ---------- schema ----------
// SQLite/libSQL DDL. Idempotent: runs on first use.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS site_settings (
     \`key\` TEXT PRIMARY KEY,
     \`value\` TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS stats (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     value TEXT NOT NULL,
     label TEXT NOT NULL,
     description TEXT NOT NULL,
     sort_order INTEGER NOT NULL DEFAULT 0,
     published INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS case_studies (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     slug TEXT NOT NULL UNIQUE,
     eyebrow TEXT NOT NULL,
     title TEXT NOT NULL,
     crop TEXT NOT NULL,
     region TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'proven',
     summary TEXT NOT NULL,
     quote TEXT NOT NULL,
     quote_author TEXT NOT NULL,
     metric_1_value TEXT NOT NULL,
     metric_1_label TEXT NOT NULL,
     metric_2_value TEXT NOT NULL,
     metric_2_label TEXT NOT NULL,
     metric_3_value TEXT NOT NULL,
     metric_3_label TEXT NOT NULL,
     image_url TEXT,
     sort_order INTEGER NOT NULL DEFAULT 0,
     published INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS capabilities (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     icon TEXT NOT NULL,
     title TEXT NOT NULL,
     description TEXT NOT NULL,
     sort_order INTEGER NOT NULL DEFAULT 0,
     published INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS posts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     slug TEXT NOT NULL UNIQUE,
     title TEXT NOT NULL,
     excerpt TEXT NOT NULL,
     body TEXT NOT NULL,
     category TEXT NOT NULL,
     image_url TEXT,
     published_at TEXT NOT NULL DEFAULT (datetime('now')),
     published INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS leads (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     email TEXT NOT NULL,
     org TEXT NOT NULL,
     phone TEXT NOT NULL,
     message TEXT NOT NULL,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE TABLE IF NOT EXISTS admins (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     username TEXT NOT NULL UNIQUE,
     password_hash TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS pages (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     slug TEXT NOT NULL UNIQUE,
     title TEXT NOT NULL,
     eyebrow TEXT NOT NULL,
     intro TEXT NOT NULL,
     body TEXT NOT NULL,
     seo_title TEXT NOT NULL,
     seo_description TEXT NOT NULL,
     published INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS faqs (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     question TEXT NOT NULL,
     answer TEXT NOT NULL,
     category TEXT NOT NULL,
     sort_order INTEGER NOT NULL DEFAULT 0,
     published INTEGER NOT NULL DEFAULT 1
   )`,
  `CREATE TABLE IF NOT EXISTS customers (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     email TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL,
     password_hash TEXT NOT NULL,
     active INTEGER NOT NULL DEFAULT 1,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
];

let schemaReady;
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const c = getClient();
      for (const stmt of SCHEMA) await c.execute(stmt);
      await seedIfEmpty();
    })().catch((err) => { schemaReady = undefined; throw err; });
  }
  return schemaReady;
}

// Seed content tables on first connect, only when empty (idempotent).
async function seedIfEmpty() {
  const seed = seedData;
  if (!seed) return;
  const c = getClient();

  for (const [key, value] of Object.entries(seed.settings)) {
    await c.execute({
      sql: 'INSERT INTO site_settings (`key`, `value`) VALUES (?, ?) ON CONFLICT(`key`) DO UPDATE SET `value` = excluded.`value`',
      args: [key, JSON.stringify(value)],
    });
  }

  const statCount = await get('SELECT COUNT(*) AS c FROM stats');
  if (!statCount || Number(statCount.c) === 0) {
    seed.stats.forEach(([value, label, description], i) =>
      run('INSERT INTO stats (value, label, description, sort_order, published) VALUES (?,?,?,?,?)',
        [value, label, description, i, 1]));
  }

  const caseCount = await get('SELECT COUNT(*) AS c FROM case_studies');
  if (!caseCount || Number(caseCount.c) === 0) {
    const keys = ['slug', 'eyebrow', 'title', 'crop', 'region', 'status', 'summary', 'quote', 'quote_author',
      'metric_1_value', 'metric_1_label', 'metric_2_value', 'metric_2_label', 'metric_3_value', 'metric_3_label',
      'image_url', 'sort_order', 'published'];
    const placeholders = keys.map(() => '?').join(',');
    seed.caseStudies.forEach((cs, i) => {
      const vals = keys.map((k) => (k === 'sort_order' ? i : (cs[k] ?? '')));
      run(`INSERT INTO case_studies (${keys.join(',')}) VALUES (${placeholders})`, vals);
    });
  }

  const capCount = await get('SELECT COUNT(*) AS c FROM capabilities');
  if (!capCount || Number(capCount.c) === 0) {
    seed.capabilities.forEach(([icon, title, description], i) =>
      run('INSERT INTO capabilities (icon, title, description, sort_order, published) VALUES (?,?,?,?,?)',
        [icon, title, description, i, 1]));
  }

  const postCount = await get('SELECT COUNT(*) AS c FROM posts');
  if (!postCount || Number(postCount.c) === 0) {
    seed.posts.forEach((p2) => {
      run("INSERT INTO posts (slug, title, excerpt, body, category, published, published_at) VALUES (?,?,?,?,?,?, datetime('now', ?))",
        [p2.slug, p2.title, p2.excerpt, p2.body, p2.category, p2.published, `-${p2.sort_order ?? 0} days`]);
    });
  }

  const faqCount = await get('SELECT COUNT(*) AS c FROM faqs');
  if (!faqCount || Number(faqCount.c) === 0) {
    seed.faqs.forEach(([question, answer, category, order]) =>
      run('INSERT INTO faqs (question, answer, category, sort_order, published) VALUES (?,?,?,?,?)',
        [question, answer, category, order, 1]));
  }

  const pageCount = await get('SELECT COUNT(*) AS c FROM pages');
  if (!pageCount || Number(pageCount.c) === 0) {
    seed.pages.forEach((p2) =>
      run('INSERT INTO pages (slug, title, eyebrow, intro, body, seo_title, seo_description, published) VALUES (?,?,?,?,?,?,?,?)',
        [p2.slug, p2.title, p2.eyebrow, p2.intro, p2.body, p2.seo_title, p2.seo_description, p2.published]));
  }

  const adminCount = await get('SELECT COUNT(*) AS c FROM admins');
  if (!adminCount || Number(adminCount.c) === 0) {
    run('INSERT INTO admins (username, password_hash) VALUES (?, ?)',
      ['admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'elai-admin-2026', 10)]);
  }
}

// ---------- site settings ----------
export async function getSettings() {
  await ensureSchema();
  const rows = await all('SELECT `key`, `value` FROM site_settings');
  const out = {};
  for (const r of rows) { try { out[r.key] = JSON.parse(r.value); } catch { out[r.key] = r.value; } }
  return out;
}
export async function setSetting(key, value) {
  await ensureSchema();
  await run(
    'INSERT INTO site_settings (`key`, `value`) VALUES (?, ?) ON CONFLICT(`key`) DO UPDATE SET `value` = excluded.`value`',
    [key, JSON.stringify(value)]
  );
}

// ---------- CRUD for content tables ----------
export async function listStats(publishedOnly = true) {
  await ensureSchema();
  return all(`SELECT * FROM stats ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export async function upsertStat(row) {
  await ensureSchema();
  if (row.id) {
    await run(`UPDATE stats SET value=?, label=?, description=?, sort_order=?, published=? WHERE id=?`,
      [row.value, row.label, row.description || '', row.sort_order ?? 0, row.published ?? 1, row.id]);
    return row.id;
  }
  const info = await run(`INSERT INTO stats (value, label, description, sort_order, published) VALUES (?,?,?,?,?)`,
    [row.value, row.label, row.description || '', row.sort_order ?? 0, row.published ?? 1]);
  return info.insertId;
}
export async function deleteStat(id) { await ensureSchema(); await run('DELETE FROM stats WHERE id = ?', [id]); }

export async function listCaseStudies(publishedOnly = true) {
  await ensureSchema();
  return all(`SELECT * FROM case_studies ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export async function getCaseStudyBySlug(slug) { await ensureSchema(); return get('SELECT * FROM case_studies WHERE slug = ?', [slug]); }
export async function upsertCaseStudy(row) {
  await ensureSchema();
  const keys = ['slug', 'eyebrow', 'title', 'crop', 'region', 'status', 'summary', 'quote', 'quote_author',
    'metric_1_value', 'metric_1_label', 'metric_2_value', 'metric_2_label', 'metric_3_value', 'metric_3_label',
    'image_url', 'sort_order', 'published'];
  if (row.id) {
    await run(`UPDATE case_studies SET ${keys.map((k) => k + '=?').join(', ')} WHERE id=?`,
      [...keys.map((k) => row[k] ?? ''), row.id]);
    return row.id;
  }
  const placeholders = keys.map(() => '?').join(',');
  const info = await run(`INSERT INTO case_studies (${keys.join(',')}) VALUES (${placeholders})`, keys.map((k) => row[k] ?? ''));
  return info.insertId;
}
export async function deleteCaseStudy(id) { await ensureSchema(); await run('DELETE FROM case_studies WHERE id = ?', [id]); }

export async function listCapabilities(publishedOnly = true) {
  await ensureSchema();
  return all(`SELECT * FROM capabilities ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export async function upsertCapability(row) {
  await ensureSchema();
  if (row.id) {
    await run('UPDATE capabilities SET icon=?, title=?, description=?, sort_order=?, published=? WHERE id=?',
      [row.icon, row.title, row.description, row.sort_order ?? 0, row.published ?? 1, row.id]);
    return row.id;
  }
  const info = await run('INSERT INTO capabilities (icon, title, description, sort_order, published) VALUES (?,?,?,?,?)',
    [row.icon, row.title, row.description, row.sort_order ?? 0, row.published ?? 1]);
  return info.insertId;
}
export async function deleteCapability(id) { await ensureSchema(); await run('DELETE FROM capabilities WHERE id = ?', [id]); }

export async function listPosts(publishedOnly = true) {
  await ensureSchema();
  return all(`SELECT * FROM posts ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY published_at DESC`);
}
export async function getPostBySlug(slug) { await ensureSchema(); return get('SELECT * FROM posts WHERE slug = ?', [slug]); }
export async function upsertPost(row) {
  await ensureSchema();
  const keys = ['slug', 'title', 'excerpt', 'body', 'category', 'image_url', 'published', 'published_at'];
  if (row.id) {
    await run(`UPDATE posts SET ${keys.map((k) => k + '=?').join(', ')} WHERE id=?`,
      [...keys.map((k) => row[k] ?? ''), row.id]);
    return row.id;
  }
  const placeholders = keys.map(() => '?').join(',');
  const info = await run(`INSERT INTO posts (${keys.join(',')}) VALUES (${placeholders})`, keys.map((k) => row[k] ?? ''));
  return info.insertId;
}
export async function deletePost(id) { await ensureSchema(); await run('DELETE FROM posts WHERE id = ?', [id]); }

export async function listLeads() { await ensureSchema(); return all('SELECT * FROM leads ORDER BY created_at DESC'); }
export async function createLead(lead) {
  await ensureSchema();
  await run('INSERT INTO leads (name, email, org, phone, message) VALUES (?,?,?,?,?)',
    [lead.name, lead.email, lead.org || '', lead.phone || '', lead.message || '']);
}
export async function deleteLead(id) { await ensureSchema(); await run('DELETE FROM leads WHERE id = ?', [id]); }

// ---------- pages (CMS) ----------
export async function listPages(publishedOnly = true) {
  await ensureSchema();
  return all(`SELECT * FROM pages ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY id`);
}
export async function getPageBySlug(slug) { await ensureSchema(); return get('SELECT * FROM pages WHERE slug = ?', [slug]); }
export async function upsertPage(row) {
  await ensureSchema();
  const keys = ['slug', 'title', 'eyebrow', 'intro', 'body', 'seo_title', 'seo_description', 'published'];
  if (row.id) {
    await run(`UPDATE pages SET ${keys.map((k) => k + '=?').join(', ')} WHERE id=?`,
      [...keys.map((k) => row[k] ?? ''), row.id]);
    return row.id;
  }
  const placeholders = keys.map(() => '?').join(',');
  const info = await run(`INSERT INTO pages (${keys.join(',')}) VALUES (${placeholders})`, keys.map((k) => row[k] ?? ''));
  return info.insertId;
}
export async function deletePage(id) { await ensureSchema(); await run('DELETE FROM pages WHERE id = ?', [id]); }

// ---------- faqs ----------
export async function listFaqs(publishedOnly = true) {
  await ensureSchema();
  return all(`SELECT * FROM faqs ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export async function upsertFaq(row) {
  await ensureSchema();
  if (row.id) {
    await run('UPDATE faqs SET question=?, answer=?, category=?, sort_order=?, published=? WHERE id=?',
      [row.question, row.answer || '', row.category || '', row.sort_order ?? 0, row.published ?? 1, row.id]);
    return row.id;
  }
  const info = await run('INSERT INTO faqs (question, answer, category, sort_order, published) VALUES (?,?,?,?,?)',
    [row.question, row.answer || '', row.category || '', row.sort_order ?? 0, row.published ?? 1]);
  return info.insertId;
}
export async function deleteFaq(id) { await ensureSchema(); await run('DELETE FROM faqs WHERE id = ?', [id]); }

// ---------- admin auth ----------
export async function verifyAdmin(username, password) {
  await ensureSchema();
  const row = await get('SELECT * FROM admins WHERE username = ?', [username]);
  if (!row) return false;
  return bcrypt.compareSync(password, row.password_hash);
}
export async function ensureAdmin(username, password) {
  await ensureSchema();
  // INSERT OR IGNORE keeps this idempotent: if the admin already exists the row is
  // left untouched (we never overwrite a password an admin may have changed).
  await run('INSERT OR IGNORE INTO admins (username, password_hash) VALUES (?,?)', [username, bcrypt.hashSync(password, 10)]);
}

// ---------- customer auth ----------
export async function findCustomerByEmail(email) {
  await ensureSchema();
  return get('SELECT * FROM customers WHERE email = ?', [String(email).toLowerCase()]);
}
export async function findCustomerById(id) {
  await ensureSchema();
  return get('SELECT id, email, name, active, created_at FROM customers WHERE id = ?', [id]);
}
export async function createCustomer({ email, name, password }) {
  await ensureSchema();
  const info = await run(
    'INSERT INTO customers (email, name, password_hash) VALUES (?,?,?)',
    [String(email).toLowerCase(), String(name || ''), bcrypt.hashSync(String(password), 10)]
  );
  return info.insertId;
}
export async function verifyCustomer(email, password) {
  const row = await findCustomerByEmail(email);
  if (!row) return null;
  if (row.active === 0) return null; // deactivated accounts cannot log in
  return bcrypt.compareSync(String(password), row.password_hash) ? row : null;
}
export async function countCustomers() {
  await ensureSchema();
  const row = await get('SELECT COUNT(*) AS c FROM customers');
  return row ? Number(row.c) : 0;
}
export async function listCustomers() {
  await ensureSchema();
  return all('SELECT id, email, name, active, created_at FROM customers ORDER BY created_at DESC, id DESC');
}
export async function deleteCustomer(id) { await ensureSchema(); await run('DELETE FROM customers WHERE id = ?', [id]); }
export async function resetCustomerPassword(id, newPassword) {
  await ensureSchema();
  const info = await run('UPDATE customers SET password_hash = ? WHERE id = ?', [bcrypt.hashSync(String(newPassword), 10), id]);
  return info.affectedRows > 0;
}
export async function updateCustomerName(id, name) {
  await ensureSchema();
  const info = await run('UPDATE customers SET name = ? WHERE id = ?', [String(name || ''), id]);
  return info.affectedRows > 0;
}
export async function setCustomerActive(id, active) {
  await ensureSchema();
  const info = await run('UPDATE customers SET active = ? WHERE id = ?', [active ? 1 : 0, id]);
  return info.affectedRows > 0;
}

export async function countTable(table) {
  await ensureSchema();
  const safe = ['stats', 'case_studies', 'capabilities', 'posts', 'leads', 'pages', 'faqs'].includes(table) ? table : null;
  if (!safe) return 0;
  const row = await get(`SELECT COUNT(*) AS c FROM ${safe}`);
  return row ? Number(row.c) : 0;
}