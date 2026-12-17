// Seed script — populates the SQLite database with ELAI content.
// Idempotent: only seeds each table when it is empty.
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);

const db = await import('../lib/db.mjs');
const seed = await import('../lib/seed-data.mjs');

if (db.getDbMode() !== 'file') {
  console.error('Refusing to seed: database opened in read-only memory mode (filesystem not writable?).');
  process.exit(1);
}

// Ensure default admin exists
db.ensureAdmin('admin', process.env.ADMIN_PASSWORD || 'elai-admin-2026');

// ---------- site settings ----------
for (const [key, value] of Object.entries(seed.settings)) {
  db.setSetting(key, value);
}

// ---------- stats ----------
if (db.listStats(false).length === 0) {
  seed.stats.forEach(([value, label, description], i) => db.upsertStat({ value, label, description, sort_order: i, published: 1 }));
}

// ---------- case studies ----------
if (db.listCaseStudies(false).length === 0) {
  seed.caseStudies.forEach(c => db.upsertCaseStudy(c));
}

// ---------- capabilities ----------
if (db.listCapabilities(false).length === 0) {
  seed.capabilities.forEach(([icon, title, description], i) => db.upsertCapability({ icon, title, description, sort_order: i, published: 1 }));
}

// ---------- news / blog ----------
if (db.listPosts(false).length === 0) {
  seed.posts.forEach(p => db.upsertPost(p));
}

// ---------- faqs ----------
if (db.listFaqs(false).length === 0) {
  seed.faqs.forEach(([question, answer, category, order]) => db.upsertFaq({ question, answer, category, sort_order: order, published: 1 }));
}

// ---------- cms pages ----------
if (db.listPages(false).length === 0) {
  seed.pages.forEach(p => db.upsertPage(p));
}

console.log('Seed complete.');
console.log('Stats:', db.countTable('stats'), '| Case studies:', db.countTable('case_studies'),
  '| Capabilities:', db.countTable('capabilities'), '| Posts:', db.countTable('posts'),
  '| FAQs:', db.countTable('faqs'), '| Pages:', db.countTable('pages'));
console.log('Admin login → username: admin / password:', process.env.ADMIN_PASSWORD || 'elai-admin-2026');