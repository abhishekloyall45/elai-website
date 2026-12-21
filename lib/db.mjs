// SQLite data layer for the ELAI platform website.
// Falls back to a read-only in-memory seeded database when the filesystem is
// not writable (e.g. Vercel serverless), so the site always renders content.
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import * as seedData from './seed-data.mjs';

const DATA_DIR = path.join(process.cwd(), 'data');

let db;
let dbMode = 'unknown'; // 'file' | 'memory'

function openDatabase() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const d = new Database(path.join(DATA_DIR, 'elai.db'));
    d.pragma('journal_mode = WAL');
    migrate(d);
    dbMode = 'file';
    return d;
  } catch {
    const d = new Database(':memory:');
    migrate(d);
    seedMemory(d);
    dbMode = 'memory';
    return d;
  }
}

function getDb() {
  if (!db) db = openDatabase();
  return db;
}

export function getDbMode() { return dbMode; }

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      value TEXT NOT NULL,
      label TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS case_studies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      eyebrow TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      crop TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'proven',
      summary TEXT NOT NULL DEFAULT '',
      quote TEXT NOT NULL DEFAULT '',
      quote_author TEXT NOT NULL DEFAULT '',
      metric_1_value TEXT NOT NULL DEFAULT '',
      metric_1_label TEXT NOT NULL DEFAULT '',
      metric_2_value TEXT NOT NULL DEFAULT '',
      metric_2_label TEXT NOT NULL DEFAULT '',
      metric_3_value TEXT NOT NULL DEFAULT '',
      metric_3_label TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS capabilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      icon TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      org TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      eyebrow TEXT NOT NULL DEFAULT '',
      intro TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Migration for databases created before the active flag existed.
  try {
    getDb().prepare('ALTER TABLE customers ADD COLUMN active INTEGER NOT NULL DEFAULT 1').run();
  } catch {
    // column already exists
  }
}

// ---------- generic helpers ----------
function all(sql, params = []) { return getDb().prepare(sql).all(...params); }
function get(sql, params = []) { return getDb().prepare(sql).get(...params); }
function run(sql, params = []) {
  if (dbMode === 'memory') throw new Error('Database is read-only on this deployment (in-memory fallback).');
  return getDb().prepare(sql).run(...params);
}

// Seed the in-memory fallback database so the site always has content.
function seedMemory(d) {
  const seed = seedData;
  if (!seed) return;
  const ins = (sql, params) => d.prepare(sql).run(...params);
  for (const [key, value] of Object.entries(seed.settings)) {
    ins('INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, JSON.stringify(value)]);
  }
  seed.stats.forEach(([value, label, description], i) =>
    ins('INSERT INTO stats (value, label, description, sort_order, published) VALUES (?,?,?,?,?)', [value, label, description, i, 1]));
  seed.caseStudies.forEach(c => {
    const keys = ['slug','eyebrow','title','crop','region','status','summary','quote','quote_author',
      'metric_1_value','metric_1_label','metric_2_value','metric_2_label','metric_3_value','metric_3_label',
      'image_url','sort_order','published'];
    ins(`INSERT INTO case_studies (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map(k => c[k] ?? ''));
  });
  seed.capabilities.forEach(([icon, title, description], i) =>
    ins('INSERT INTO capabilities (icon, title, description, sort_order, published) VALUES (?,?,?,?,?)', [icon, title, description, i, 1]));
  seed.posts.forEach(p => {
    ins('INSERT INTO posts (slug, title, excerpt, body, category, published, published_at) VALUES (?,?,?,?,?,?, datetime(\'now\', ?))',
      [p.slug, p.title, p.excerpt, p.body, p.category, p.published, '-' + (p.sort_order ?? 0) + ' days']);
  });
  seed.faqs.forEach(([question, answer, category, order]) =>
    ins('INSERT INTO faqs (question, answer, category, sort_order, published) VALUES (?,?,?,?,?)', [question, answer, category, order, 1]));
  seed.pages.forEach(p =>
    ins('INSERT INTO pages (slug, title, eyebrow, intro, body, seo_title, seo_description, published) VALUES (?,?,?,?,?,?,?,?)',
      [p.slug, p.title, p.eyebrow, p.intro, p.body, p.seo_title, p.seo_description, p.published]));
  ins('INSERT INTO admins (username, password_hash) VALUES (?, ?)',
    ['admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'elai-admin-2026', 10)]);
}

// ---------- site settings ----------
export function getSettings() {
  const rows = all('SELECT key, value FROM site_settings');
  const out = {};
  for (const r of rows) { try { out[r.key] = JSON.parse(r.value); } catch { out[r.key] = r.value; } }
  return out;
}
export function setSetting(key, value) {
  if (dbMode === 'memory') throw new Error('Read-only deployment: settings cannot be changed at runtime.');
  run(
    'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, JSON.stringify(value)]
  );
}

// ---------- CRUD for content tables ----------
export function listStats(publishedOnly = true) {
  return all(`SELECT * FROM stats ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export function upsertStat(row) {
  if (row.id) {
    run(`UPDATE stats SET value=?, label=?, description=?, sort_order=?, published=? WHERE id=?`,
      [row.value, row.label, row.description || '', row.sort_order ?? 0, row.published ?? 1, row.id]);
    return row.id;
  }
  const info = run(`INSERT INTO stats (value, label, description, sort_order, published) VALUES (?,?,?,?,?)`,
    [row.value, row.label, row.description || '', row.sort_order ?? 0, row.published ?? 1]);
  return info.lastInsertRowid;
}
export function deleteStat(id) { run('DELETE FROM stats WHERE id = ?', [id]); }

export function listCaseStudies(publishedOnly = true) {
  return all(`SELECT * FROM case_studies ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export function getCaseStudyBySlug(slug) { return get('SELECT * FROM case_studies WHERE slug = ?', [slug]); }
export function upsertCaseStudy(row) {
  const keys = ['slug','eyebrow','title','crop','region','status','summary','quote','quote_author',
    'metric_1_value','metric_1_label','metric_2_value','metric_2_label','metric_3_value','metric_3_label',
    'image_url','sort_order','published'];
  if (row.id) {
    run(`UPDATE case_studies SET ${keys.map(k => k + '=?').join(', ')} WHERE id=?`,
      [...keys.map(k => row[k] ?? ''), row.id]);
    return row.id;
  }
  const placeholders = keys.map(() => '?').join(',');
  const info = run(`INSERT INTO case_studies (${keys.join(',')}) VALUES (${placeholders})`, keys.map(k => row[k] ?? ''));
  return info.lastInsertRowid;
}
export function deleteCaseStudy(id) { run('DELETE FROM case_studies WHERE id = ?', [id]); }

export function listCapabilities(publishedOnly = true) {
  return all(`SELECT * FROM capabilities ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export function upsertCapability(row) {
  if (row.id) {
    run('UPDATE capabilities SET icon=?, title=?, description=?, sort_order=?, published=? WHERE id=?',
      [row.icon, row.title, row.description, row.sort_order ?? 0, row.published ?? 1, row.id]);
    return row.id;
  }
  const info = run('INSERT INTO capabilities (icon, title, description, sort_order, published) VALUES (?,?,?,?,?)',
    [row.icon, row.title, row.description, row.sort_order ?? 0, row.published ?? 1]);
  return info.lastInsertRowid;
}
export function deleteCapability(id) { run('DELETE FROM capabilities WHERE id = ?', [id]); }

export function listPosts(publishedOnly = true) {
  return all(`SELECT * FROM posts ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY published_at DESC`);
}
export function getPostBySlug(slug) { return get('SELECT * FROM posts WHERE slug = ?', [slug]); }
export function upsertPost(row) {
  const keys = ['slug','title','excerpt','body','category','image_url','published','published_at'];
  if (row.id) {
    run(`UPDATE posts SET ${keys.map(k => k + '=?').join(', ')} WHERE id=?`,
      [...keys.map(k => row[k] ?? ''), row.id]);
    return row.id;
  }
  const placeholders = keys.map(() => '?').join(',');
  const info = run(`INSERT INTO posts (${keys.join(',')}) VALUES (${placeholders})`, keys.map(k => row[k] ?? ''));
  return info.lastInsertRowid;
}
export function deletePost(id) { run('DELETE FROM posts WHERE id = ?', [id]); }

export function listLeads() { return all('SELECT * FROM leads ORDER BY created_at DESC'); }
export function createLead(lead) {
  run('INSERT INTO leads (name, email, org, phone, message) VALUES (?,?,?,?,?)',
    [lead.name, lead.email, lead.org || '', lead.phone || '', lead.message || '']);
}
export function deleteLead(id) { run('DELETE FROM leads WHERE id = ?', [id]); }

// ---------- pages (CMS) ----------
export function listPages(publishedOnly = true) {
  return all(`SELECT * FROM pages ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY id`);
}
export function getPageBySlug(slug) { return get('SELECT * FROM pages WHERE slug = ?', [slug]); }
export function upsertPage(row) {
  const keys = ['slug','title','eyebrow','intro','body','seo_title','seo_description','published'];
  if (row.id) {
    run(`UPDATE pages SET ${keys.map(k => k + '=?').join(', ')} WHERE id=?`,
      [...keys.map(k => row[k] ?? ''), row.id]);
    return row.id;
  }
  const placeholders = keys.map(() => '?').join(',');
  const info = run(`INSERT INTO pages (${keys.join(',')}) VALUES (${placeholders})`, keys.map(k => row[k] ?? ''));
  return info.lastInsertRowid;
}
export function deletePage(id) { run('DELETE FROM pages WHERE id = ?', [id]); }

// ---------- faqs ----------
export function listFaqs(publishedOnly = true) {
  return all(`SELECT * FROM faqs ${publishedOnly ? 'WHERE published = 1' : ''} ORDER BY sort_order`);
}
export function upsertFaq(row) {
  if (row.id) {
    run('UPDATE faqs SET question=?, answer=?, category=?, sort_order=?, published=? WHERE id=?',
      [row.question, row.answer || '', row.category || '', row.sort_order ?? 0, row.published ?? 1, row.id]);
    return row.id;
  }
  const info = run('INSERT INTO faqs (question, answer, category, sort_order, published) VALUES (?,?,?,?,?)',
    [row.question, row.answer || '', row.category || '', row.sort_order ?? 0, row.published ?? 1]);
  return info.lastInsertRowid;
}
export function deleteFaq(id) { run('DELETE FROM faqs WHERE id = ?', [id]); }

// ---------- admin auth ----------
export function verifyAdmin(username, password) {
  const row = get('SELECT * FROM admins WHERE username = ?', [username]);
  if (!row) return false;
  return bcrypt.compareSync(password, row.password_hash);
}
export function ensureAdmin(username, password) {
  const existing = get('SELECT id FROM admins WHERE username = ?', [username]);
  if (!existing) {
    run('INSERT INTO admins (username, password_hash) VALUES (?,?)', [username, bcrypt.hashSync(password, 10)]);
  }
}

// ---------- customer auth ----------
export function findCustomerByEmail(email) {
  return get('SELECT * FROM customers WHERE email = ?', [String(email).toLowerCase()]);
}
export function findCustomerById(id) {
  return get('SELECT id, email, name, active, created_at FROM customers WHERE id = ?', [id]);
}
export function createCustomer({ email, name, password }) {
  if (dbMode === 'memory') throw new Error('Read-only deployment: customer accounts cannot be created at runtime.');
  const info = run(
    'INSERT INTO customers (email, name, password_hash) VALUES (?,?,?)',
    [String(email).toLowerCase(), String(name || ''), bcrypt.hashSync(String(password), 10)]
  );
  return info.lastInsertRowid;
}
export function verifyCustomer(email, password) {
  const row = findCustomerByEmail(email);
  if (!row) return null;
  if (row.active === 0) return null; // deactivated accounts cannot log in
  return bcrypt.compareSync(String(password), row.password_hash) ? row : null;
}
export function countCustomers() {
  return get('SELECT COUNT(*) as c FROM customers').c;
}
export function listCustomers() {
  return all('SELECT id, email, name, active, created_at FROM customers ORDER BY created_at DESC, id DESC');
}
export function deleteCustomer(id) {
  run('DELETE FROM customers WHERE id = ?', [id]);
}
export function resetCustomerPassword(id, newPassword) {
  const info = run('UPDATE customers SET password_hash = ? WHERE id = ?', [bcrypt.hashSync(String(newPassword), 10), id]);
  return info.changes > 0;
}
export function updateCustomerName(id, name) {
  const info = run('UPDATE customers SET name = ? WHERE id = ?', [String(name || ''), id]);
  return info.changes > 0;
}
export function setCustomerActive(id, active) {
  const info = run('UPDATE customers SET active = ? WHERE id = ?', [active ? 1 : 0, id]);
  return info.changes > 0;
}

export function countTable(table) {
  const safe = ['stats','case_studies','capabilities','posts','leads','pages','faqs'].includes(table) ? table : null;
  if (!safe) return 0;
  return get(`SELECT COUNT(*) as c FROM ${safe}`).c;
}