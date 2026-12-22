// Seed script — populates the database (Turso/libSQL) with ELAI content.
// Idempotent: only seeds each table when it is empty.
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);

const db = await import('../lib/db.mjs');
const seed = await import('../lib/seed-data.mjs');

// Ensure default admin exists
await db.ensureAdmin('admin', process.env.ADMIN_PASSWORD || 'elai-admin-2026');

// ---------- site settings ----------
for (const [key, value] of Object.entries(seed.settings)) {
  await db.setSetting(key, value);
}

// ---------- stats ----------
if ((await db.listStats(false)).length === 0) {
  seed.stats.forEach(([value, label, description], i) => db.upsertStat({ value, label, description, sort_order: i, published: 1 }));
}

// ---------- case studies ----------
if ((await db.listCaseStudies(false)).length === 0) {
  seed.caseStudies.forEach(c => db.upsertCaseStudy(c));
}

// ---------- capabilities ----------
if ((await db.listCapabilities(false)).length === 0) {
  seed.capabilities.forEach(([icon, title, description], i) => db.upsertCapability({ icon, title, description, sort_order: i, published: 1 }));
}

// ---------- news / blog ----------
if ((await db.listPosts(false)).length === 0) {
  seed.posts.forEach(p => db.upsertPost(p));
}

// ---------- faqs ----------
if ((await db.listFaqs(false)).length === 0) {
  seed.faqs.forEach(([question, answer, category, order]) => db.upsertFaq({ question, answer, category, sort_order: order, published: 1 }));
}

// ---------- cms pages ----------
if ((await db.listPages(false)).length === 0) {
  seed.pages.forEach(p => db.upsertPage(p));
}

console.log('Seed complete.');
console.log('Stats:', await db.countTable('stats'), '| Case studies:', await db.countTable('case_studies'),
  '| Capabilities:', await db.countTable('capabilities'), '| Posts:', await db.countTable('posts'),
  '| FAQs:', await db.countTable('faqs'), '| Pages:', await db.countTable('pages'));
console.log('Admin login → username: admin / password:', process.env.ADMIN_PASSWORD || 'elai-admin-2026');
await db.closePool();