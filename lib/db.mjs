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
  `CREATE TABLE IF NOT EXISTS farms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      farm_code TEXT NOT NULL DEFAULT '',
      crop TEXT NOT NULL DEFAULT '',
      variety TEXT NOT NULL DEFAULT '',
      season_name TEXT NOT NULL DEFAULT '',
      sowing_date TEXT NOT NULL DEFAULT '',
      irrigation_type TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      area_hectares REAL NOT NULL DEFAULT 0,
      boundary_geojson TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      farm_id INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT '',
      severity TEXT NOT NULL DEFAULT 'moderate',
      message TEXT NOT NULL DEFAULT '',
      recommended_action TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      assigned_to TEXT NOT NULL DEFAULT '',
      response_hours INTEGER NOT NULL DEFAULT 48,
      field_notes TEXT NOT NULL DEFAULT '',
      detected_at TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at TEXT
    )`,
  `CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      farm_id INTEGER NOT NULL DEFAULT 0,
      activity_type TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      activity_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS customer_profiles (
      customer_id INTEGER PRIMARY KEY,
      display_name TEXT NOT NULL DEFAULT '',
      job_title TEXT NOT NULL DEFAULT '',
      mobile TEXT NOT NULL DEFAULT '',
      language TEXT NOT NULL DEFAULT 'en',
      timezone TEXT NOT NULL DEFAULT '',
      preferences TEXT NOT NULL DEFAULT '{}',
      notification_preferences TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS auth_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      email TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'viewer',
      status TEXT NOT NULL DEFAULT 'pending',
      invited_at TEXT NOT NULL DEFAULT (datetime('now')),
      accepted_at TEXT
    )`,
  `CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS ticket_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL,
      author TEXT NOT NULL DEFAULT 'customer',
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS yield_forecasts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      farm_id INTEGER NOT NULL DEFAULT 0,
      season_name TEXT NOT NULL DEFAULT '',
      crop TEXT NOT NULL DEFAULT '',
      forecast_yield REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT 't/ha',
      quality_risk TEXT NOT NULL DEFAULT '',
      harvest_window TEXT NOT NULL DEFAULT '',
      confidence TEXT NOT NULL DEFAULT 'medium',
      actual_yield REAL,
      recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS api_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      key_hash TEXT NOT NULL,
      key_prefix TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      revoked INTEGER NOT NULL DEFAULT 0
    )`,
  `CREATE TABLE IF NOT EXISTS api_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      method TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL DEFAULT '',
      status INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  `CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      type TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
];

// Additive migrations for tables that may already exist in older databases.
// Each runs inside try/catch in ensureSchema(); failures mean "already applied".
const MIGRATIONS = [
  `ALTER TABLE alerts ADD COLUMN response_hours INTEGER NOT NULL DEFAULT 48`,
  `ALTER TABLE alerts ADD COLUMN field_notes TEXT NOT NULL DEFAULT ''`,
];

let schemaReady;
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const c = getClient();
      for (const stmt of SCHEMA) await c.execute(stmt);
      for (const stmt of MIGRATIONS) {
        try { await c.execute(stmt); } catch { /* column already exists */ }
      }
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

// ---------- customer password reset (email-code flow) ----------
// No email service is wired up yet, so the 6-digit code is returned to the
// user once (displayed in the UI) and stored only as a bcrypt hash. Codes
// expire after 15 minutes and are single-use.
export async function createPasswordResetCode(email) {
  await ensureSchema();
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await run('DELETE FROM password_resets WHERE email = ? AND used = 0', [String(email).toLowerCase()]);
  await run('INSERT INTO password_resets (email, code_hash, expires_at) VALUES (?,?,?)',
    [String(email).toLowerCase(), bcrypt.hashSync(code, 10), expires]);
  return code;
}

export async function verifyPasswordResetCode(email, code) {
  await ensureSchema();
  const rows = await all(
    'SELECT id, code_hash, expires_at FROM password_resets WHERE email = ? AND used = 0 ORDER BY id DESC LIMIT 5',
    [String(email).toLowerCase()]
  );
  for (const row of rows) {
    if (new Date(row.expires_at).getTime() < Date.now()) continue;
    if (bcrypt.compareSync(String(code), row.code_hash)) return row.id;
  }
  return null;
}

export async function completePasswordReset(resetId, newPassword) {
  await ensureSchema();
  const row = await get('SELECT email FROM password_resets WHERE id = ?', [resetId]);
  if (!row) return false;
  const info = await run('UPDATE customers SET password_hash = ? WHERE email = ?',
    [bcrypt.hashSync(String(newPassword), 10), row.email]);
  if (info.affectedRows === 0) return false;
  await run('UPDATE password_resets SET used = 1 WHERE id = ?', [resetId]);
  return true;
}

export async function countTable(table) {
  await ensureSchema();
  const safe = ['stats', 'case_studies', 'capabilities', 'posts', 'leads', 'pages', 'faqs'].includes(table) ? table : null;
  if (!safe) return 0;
  const row = await get(`SELECT COUNT(*) AS c FROM ${safe}`);
  return row ? Number(row.c) : 0;
}

// ---------- customer workspace: farms ----------
export async function listFarms(customerId) {
  await ensureSchema();
  return all('SELECT * FROM farms WHERE customer_id = ? ORDER BY created_at DESC, id DESC', [customerId]);
}
export async function getFarm(customerId, farmId) {
  await ensureSchema();
  return get('SELECT * FROM farms WHERE id = ? AND customer_id = ?', [farmId, customerId]);
}
export async function createFarm(customerId, farm) {
  await ensureSchema();
  const info = await run(
    `INSERT INTO farms (customer_id, name, farm_code, crop, variety, season_name, sowing_date, irrigation_type, region, area_hectares, boundary_geojson)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [customerId, String(farm.name || '').slice(0, 200), String(farm.farm_code || '').slice(0, 100),
     String(farm.crop || '').slice(0, 100), String(farm.variety || '').slice(0, 100),
     String(farm.season_name || '').slice(0, 100), String(farm.sowing_date || '').slice(0, 40),
     String(farm.irrigation_type || '').slice(0, 100), String(farm.region || '').slice(0, 200),
     Number(farm.area_hectares) || 0, String(farm.boundary_geojson || '')]
  );
  return info.insertId;
}
export async function updateFarm(customerId, farmId, farm) {
  await ensureSchema();
  const info = await run(
    `UPDATE farms SET name=?, farm_code=?, crop=?, variety=?, season_name=?, sowing_date=?, irrigation_type=?, region=?, area_hectares=?, boundary_geojson=?, status=?
     WHERE id=? AND customer_id=?`,
    [String(farm.name || '').slice(0, 200), String(farm.farm_code || '').slice(0, 100),
     String(farm.crop || '').slice(0, 100), String(farm.variety || '').slice(0, 100),
     String(farm.season_name || '').slice(0, 100), String(farm.sowing_date || '').slice(0, 40),
     String(farm.irrigation_type || '').slice(0, 100), String(farm.region || '').slice(0, 200),
     Number(farm.area_hectares) || 0, String(farm.boundary_geojson || ''),
     String(farm.status || 'active') === 'archived' ? 'archived' : 'active', farmId, customerId]
  );
  return info.affectedRows > 0;
}
export async function deleteFarm(customerId, farmId) {
  await ensureSchema();
  const info = await run('DELETE FROM farms WHERE id = ? AND customer_id = ?', [farmId, customerId]);
  return info.affectedRows > 0;
}

// ---------- customer workspace: alerts ----------
export async function listAlerts(customerId, { status, farmId } = {}) {
  await ensureSchema();
  let sql = 'SELECT * FROM alerts WHERE customer_id = ?';
  const args = [customerId];
  if (status) { sql += ' AND status = ?'; args.push(status); }
  if (farmId) { sql += ' AND farm_id = ?'; args.push(farmId); }
  sql += ' ORDER BY CASE severity WHEN \'critical\' THEN 0 WHEN \'high\' THEN 1 WHEN \'moderate\' THEN 2 ELSE 3 END, detected_at DESC';
  return all(sql, args);
}
export async function updateAlert(customerId, alertId, patch) {
  await ensureSchema();
  const sets = [];
  const args = [];
  if (patch.status !== undefined) {
    sets.push('status = ?');
    args.push(['open', 'in_review', 'resolved', 'dismissed'].includes(patch.status) ? patch.status : 'open');
    if (['resolved', 'dismissed'].includes(patch.status)) { sets.push('resolved_at = datetime(\'now\')'); }
    else { sets.push('resolved_at = NULL'); }
  }
  if (patch.assigned_to !== undefined) { sets.push('assigned_to = ?'); args.push(String(patch.assigned_to).slice(0, 200)); }
  if (patch.field_notes !== undefined) { sets.push('field_notes = ?'); args.push(String(patch.field_notes).slice(0, 2000)); }
  if (patch.response_hours !== undefined) {
    const hours = Number(patch.response_hours);
    sets.push('response_hours = ?');
    args.push(Number.isFinite(hours) && hours > 0 ? Math.min(24 * 365, Math.round(hours)) : 48);
  }
  if (!sets.length) return false;
  args.push(alertId, customerId);
  const info = await run(`UPDATE alerts SET ${sets.join(', ')} WHERE id = ? AND customer_id = ?`, args);
  return info.affectedRows > 0;
}

// ---------- customer workspace: activities ----------
export async function listActivities(customerId, farmId = null) {
  await ensureSchema();
  if (farmId) return all('SELECT * FROM activities WHERE customer_id = ? AND farm_id = ? ORDER BY COALESCE(activity_date, date(created_at)) DESC, id DESC LIMIT 200', [customerId, farmId]);
  return all('SELECT * FROM activities WHERE customer_id = ? ORDER BY COALESCE(activity_date, date(created_at)) DESC, id DESC LIMIT 200', [customerId]);
}
export async function createActivity(customerId, activity) {
  await ensureSchema();
  const date = String(activity.activity_date || '').slice(0, 40);
  const info = await run(
    'INSERT INTO activities (customer_id, farm_id, activity_type, notes, activity_date) VALUES (?,?,?,?,?)',
    [customerId, Number(activity.farm_id) || 0, String(activity.activity_type || '').slice(0, 100),
     String(activity.notes || '').slice(0, 2000), date || null]
  );
  return info.insertId;
}

// ---------- customer workspace: profile ----------
export async function getCustomerProfile(customerId) {
  await ensureSchema();
  return get('SELECT * FROM customer_profiles WHERE customer_id = ?', [customerId]);
}
export async function saveCustomerProfile(customerId, profile) {
  await ensureSchema();
  const prefs = JSON.stringify(profile.preferences || {});
  const notif = JSON.stringify(profile.notification_preferences || {});
  await run(
    `INSERT INTO customer_profiles (customer_id, display_name, job_title, mobile, language, timezone, preferences, notification_preferences, updated_at)
     VALUES (?,?,?,?,?,?,?,?, datetime('now'))
     ON CONFLICT(customer_id) DO UPDATE SET
       display_name=excluded.display_name, job_title=excluded.job_title, mobile=excluded.mobile,
       language=excluded.language, timezone=excluded.timezone, preferences=excluded.preferences,
       notification_preferences=excluded.notification_preferences, updated_at=datetime('now')`,
    [customerId, String(profile.display_name || '').slice(0, 200), String(profile.job_title || '').slice(0, 200),
     String(profile.mobile || '').slice(0, 40), String(profile.language || 'en').slice(0, 10),
     String(profile.timezone || '').slice(0, 60), prefs, notif]
  );
  return true;
}
export async function updateCustomerPassword(customerId, currentPassword, newPassword) {
  await ensureSchema();
  const row = await get('SELECT password_hash FROM customers WHERE id = ?', [customerId]);
  if (!row) return false;
  if (!bcrypt.compareSync(String(currentPassword || ''), row.password_hash)) return false;
  const info = await run('UPDATE customers SET password_hash = ? WHERE id = ?', [bcrypt.hashSync(String(newPassword), 10), customerId]);
  return info.affectedRows > 0;
}
export async function updateCustomerEmail(customerId, newEmail) {
  await ensureSchema();
  const info = await run('UPDATE customers SET email = ? WHERE id = ?', [String(newEmail).toLowerCase().slice(0, 200), customerId]);
  return info.affectedRows > 0;
}
export async function deleteCustomerWorkspace(customerId) {
  await ensureSchema();
  await run('DELETE FROM farms WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM alerts WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM activities WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM customer_profiles WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM auth_events WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM team_members WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM yield_forecasts WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM api_keys WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM api_usage WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM ticket_replies WHERE ticket_id IN (SELECT id FROM support_tickets WHERE customer_id = ?)', [customerId]);
  await run('DELETE FROM support_tickets WHERE customer_id = ?', [customerId]);
  await run('DELETE FROM customers WHERE id = ?', [customerId]);
  return true;
}

// ---------- customer workspace: auth activity ----------
export async function logAuthEvent(customerId, eventType, detail = '') {
  await ensureSchema();
  await run('INSERT INTO auth_events (customer_id, event_type, detail) VALUES (?,?,?)',
    [customerId, String(eventType).slice(0, 60), String(detail).slice(0, 500)]);
}
export async function listAuthEvents(customerId, limit = 50) {
  await ensureSchema();
  return all('SELECT * FROM auth_events WHERE customer_id = ? ORDER BY created_at DESC, id DESC LIMIT ?', [customerId, limit]);
}

// ---------- customer workspace: team & roles (spec module 10) ----------
const TEAM_ROLES = ['owner', 'manager', 'field_officer', 'viewer'];
export async function listTeamMembers(customerId) {
  await ensureSchema();
  return all('SELECT * FROM team_members WHERE customer_id = ? ORDER BY invited_at DESC, id DESC', [customerId]);
}
export async function inviteTeamMember(customerId, { email, name, role }) {
  await ensureSchema();
  const addr = String(email || '').toLowerCase().trim().slice(0, 200);
  if (!addr) return null;
  const safeRole = TEAM_ROLES.includes(role) ? role : 'viewer';
  // Never allow inviting the account owner's own address as a separate member.
  const owner = await findCustomerById(customerId);
  if (owner && owner.email === addr) return null;
  const existing = await get('SELECT id, status FROM team_members WHERE customer_id = ? AND email = ?', [customerId, addr]);
  if (existing) {
    if (existing.status === 'pending') return existing.id;
    await run('UPDATE team_members SET status = ?, role = ?, invited_at = datetime(\'now\') WHERE id = ?', ['pending', safeRole, existing.id]);
    return existing.id;
  }
  const info = await run(
    'INSERT INTO team_members (customer_id, email, name, role, status) VALUES (?,?,?,?,?)',
    [customerId, addr, String(name || '').slice(0, 200), safeRole, 'pending']
  );
  return info.insertId;
}
export async function setTeamMemberRole(customerId, memberId, role) {
  await ensureSchema();
  if (!TEAM_ROLES.includes(role)) return false;
  const info = await run('UPDATE team_members SET role = ? WHERE id = ? AND customer_id = ?', [role, memberId, customerId]);
  return info.affectedRows > 0;
}
export async function removeTeamMember(customerId, memberId) {
  await ensureSchema();
  const info = await run('DELETE FROM team_members WHERE id = ? AND customer_id = ?', [memberId, customerId]);
  return info.affectedRows > 0;
}
export async function acceptTeamInvite(email) {
  await ensureSchema();
  const row = await get('SELECT * FROM team_members WHERE email = ? AND status = ?', [String(email || '').toLowerCase().trim(), 'pending']);
  if (!row) return null;
  await run('UPDATE team_members SET status = ?, accepted_at = datetime(\'now\') WHERE id = ?', ['active', row.id]);
  return row;
}

// ---------- customer workspace: support tickets (spec module 13) ----------
export async function listTickets(customerId) {
  await ensureSchema();
  return all('SELECT * FROM support_tickets WHERE customer_id = ? ORDER BY created_at DESC, id DESC LIMIT 100', [customerId]);
}
export async function createTicket(customerId, { subject, body, category }) {
  await ensureSchema();
  const info = await run(
    'INSERT INTO support_tickets (customer_id, subject, body, category) VALUES (?,?,?,?)',
    [customerId, String(subject || '').slice(0, 300), String(body || '').slice(0, 4000),
      String(category || 'general').slice(0, 60)]
  );
  return info.insertId;
}
export async function listTicketReplies(ticketId) {
  await ensureSchema();
  return all('SELECT * FROM ticket_replies WHERE ticket_id = ? ORDER BY created_at ASC, id ASC', [ticketId]);
}
export async function addTicketReply(ticketId, author, body) {
  await ensureSchema();
  const info = await run(
    'INSERT INTO ticket_replies (ticket_id, author, body) VALUES (?,?,?)',
    [ticketId, String(author || 'customer').slice(0, 40), String(body || '').slice(0, 4000)]
  );
  await run('UPDATE support_tickets SET updated_at = datetime(\'now\') WHERE id = ?', [ticketId]);
  return info.insertId;
}
export async function closeTicket(customerId, ticketId) {
  await ensureSchema();
  const info = await run('UPDATE support_tickets SET status = ?, updated_at = datetime(\'now\') WHERE id = ? AND customer_id = ?', ['closed', ticketId, customerId]);
  return info.affectedRows > 0;
}
export async function reopenTicket(customerId, ticketId) {
  await ensureSchema();
  const info = await run('UPDATE support_tickets SET status = ?, updated_at = datetime(\'now\') WHERE id = ? AND customer_id = ?', ['open', ticketId, customerId]);
  return info.affectedRows > 0;
}

// ---------- customer workspace: yield forecasts (spec module 6) ----------
export async function listYieldForecasts(customerId, farmId = null) {
  await ensureSchema();
  if (farmId) return all('SELECT * FROM yield_forecasts WHERE customer_id = ? AND farm_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 200', [customerId, farmId]);
  return all('SELECT * FROM yield_forecasts WHERE customer_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 200', [customerId]);
}
export async function createYieldForecast(customerId, forecast) {
  await ensureSchema();
  const info = await run(
    `INSERT INTO yield_forecasts (customer_id, farm_id, season_name, crop, forecast_yield, unit, quality_risk, harvest_window, confidence, actual_yield)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [customerId, Number(forecast.farm_id) || 0, String(forecast.season_name || '').slice(0, 100),
      String(forecast.crop || '').slice(0, 100), Number(forecast.forecast_yield) || 0,
      String(forecast.unit || 't/ha').slice(0, 20), String(forecast.quality_risk || '').slice(0, 300),
      String(forecast.harvest_window || '').slice(0, 100),
      ['low', 'medium', 'high'].includes(forecast.confidence) ? forecast.confidence : 'medium',
      forecast.actual_yield !== undefined && forecast.actual_yield !== null && forecast.actual_yield !== '' ? Number(forecast.actual_yield) : null]
  );
  return info.insertId;
}
export async function updateYieldActual(customerId, id, actualYield) {
  await ensureSchema();
  const info = await run('UPDATE yield_forecasts SET actual_yield = ? WHERE id = ? AND customer_id = ?',
    [Number(actualYield), id, customerId]);
  return info.affectedRows > 0;
}
export async function deleteYieldForecast(customerId, id) {
  await ensureSchema();
  const info = await run('DELETE FROM yield_forecasts WHERE id = ? AND customer_id = ?', [id, customerId]);
  return info.affectedRows > 0;
}

// ---------- customer workspace: API keys & usage (spec module 11) ----------
export async function createApiKey(customerId, label) {
  await ensureSchema();
  const raw = 'elai_' + crypto.getRandomValues(new Uint8Array(24)).reduce((s, b) => s + b.toString(16).padStart(2, '0'), '');
  const info = await run('INSERT INTO api_keys (customer_id, label, key_hash, key_prefix) VALUES (?,?,?,?)',
    [customerId, String(label || '').slice(0, 100), bcrypt.hashSync(raw, 10), raw.slice(0, 12)]);
  return { id: info.insertId, raw };
}
export async function listApiKeys(customerId) {
  await ensureSchema();
  return all('SELECT id, label, key_prefix, created_at, revoked FROM api_keys WHERE customer_id = ? ORDER BY created_at DESC, id DESC', [customerId]);
}
export async function revokeApiKey(customerId, id) {
  await ensureSchema();
  const info = await run('UPDATE api_keys SET revoked = 1 WHERE id = ? AND customer_id = ?', [id, customerId]);
  return info.affectedRows > 0;
}
export async function logApiUsage(customerId, method, path, status) {
  await ensureSchema();
  await run('INSERT INTO api_usage (customer_id, method, path, status) VALUES (?,?,?,?)',
    [customerId, String(method || '').slice(0, 10), String(path || '').slice(0, 300), Number(status) || 0]);
  // Keep the log bounded: drop rows beyond the newest 500 for this customer.
  await run(
    `DELETE FROM api_usage WHERE customer_id = ? AND id NOT IN (SELECT id FROM api_usage WHERE customer_id = ? ORDER BY id DESC LIMIT 500)`,
    [customerId, customerId]
  );
}
export async function listApiUsage(customerId, limit = 100) {
  await ensureSchema();
  return all('SELECT * FROM api_usage WHERE customer_id = ? ORDER BY created_at DESC, id DESC LIMIT ?', [customerId, limit]);
}
export async function verifyApiKey(rawKey) {
  await ensureSchema();
  if (!rawKey || !String(rawKey).startsWith('elai_')) return null;
  const rows = await all('SELECT id, customer_id, key_hash, revoked FROM api_keys WHERE revoked = 0 ORDER BY id DESC LIMIT 500');
  for (const row of rows) {
    if (bcrypt.compareSync(String(rawKey), row.key_hash)) return row;
  }
  return null;
}

// ---------- customer workspace: in-app notifications (spec module 9) ----------
export async function listNotifications(customerId, { unreadOnly = false, limit = 100 } = {}) {
  await ensureSchema();
  if (unreadOnly) {
    return all('SELECT * FROM notifications WHERE customer_id = ? AND read = 0 ORDER BY created_at DESC, id DESC LIMIT ?', [customerId, limit]);
  }
  return all('SELECT * FROM notifications WHERE customer_id = ? ORDER BY created_at DESC, id DESC LIMIT ?', [customerId, limit]);
}
export async function createNotification(customerId, { type, title, body }) {
  await ensureSchema();
  const info = await run(
    'INSERT INTO notifications (customer_id, type, title, body) VALUES (?,?,?,?)',
    [customerId, String(type || '').slice(0, 60), String(title || '').slice(0, 300), String(body || '').slice(0, 2000)]
  );
  return info.insertId;
}
export async function markNotificationsRead(customerId, id = null) {
  await ensureSchema();
  if (id) {
    const info = await run('UPDATE notifications SET read = 1 WHERE id = ? AND customer_id = ?', [id, customerId]);
    return info.affectedRows;
  }
  const info = await run('UPDATE notifications SET read = 1 WHERE customer_id = ? AND read = 0', [customerId]);
  return info.affectedRows;
}