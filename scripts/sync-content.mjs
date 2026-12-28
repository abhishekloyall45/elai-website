// Content sync — pushes the canonical seed content to an existing database
// (e.g. the live Turso DB) without wiping admin-edited rows.
//
//   settings: always overwritten (canonical copy)
//   posts / case studies / FAQs: upserted by slug/question when the seed
//   version differs from what is stored
//
// Usage:  node scripts/sync-content.mjs
// Env:    TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (defaults to file:./data/elai.db)
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);

const db = await import('../lib/db.mjs');
const seed = await import('../lib/seed-data.mjs');

// ---------- settings ----------
let settingCount = 0;
for (const [key, value] of Object.entries(seed.settings)) {
  await db.setSetting(key, value);
  settingCount++;
}

// ---------- posts (by slug) ----------
const existingPosts = new Map((await db.listPosts(false)).map((p) => [p.slug, p]));
let postsUpdated = 0;
for (const p of seed.posts) {
  const current = existingPosts.get(p.slug);
  if (!current || current.excerpt !== p.excerpt || current.body !== p.body) {
    await db.upsertPost({ ...current, ...p, id: current?.id });
    postsUpdated++;
  }
}

// ---------- case studies (by slug) ----------
const existingCases = new Map((await db.listCaseStudies(false)).map((c) => [c.slug, c]));
let casesUpdated = 0;
for (const c of seed.caseStudies) {
  const current = existingCases.get(c.slug);
  if (!current || current.summary !== c.summary) {
    await db.upsertCaseStudy({ ...current, ...c, id: current?.id });
    casesUpdated++;
  }
}

// ---------- FAQs (by question) ----------
const existingFaqs = new Map((await db.listFaqs(false)).map((f) => [f.question, f]));
let faqsUpdated = 0;
for (const [question, answer, category, order] of seed.faqs) {
  const current = existingFaqs.get(question);
  if (!current || current.answer !== answer) {
    await db.upsertFaq({ ...current, question, answer, category, sort_order: order, published: 1 });
    faqsUpdated++;
  }
}

// ---------- CMS pages (by slug) ----------
const existingPages = new Map((await db.listPages(false)).map((p) => [p.slug, p]));
let pagesUpdated = 0;
for (const p of seed.pages) {
  const current = existingPages.get(p.slug);
  if (!current || current.body !== p.body || current.intro !== p.intro) {
    await db.upsertPage({ ...current, ...p, id: current?.id });
    pagesUpdated++;
  }
}

// ---------- stats (by label) ----------
const existingStats = await db.listStats(false);
let statsUpdated = 0;
for (let i = 0; i < seed.stats.length; i++) {
  const [value, label, description] = seed.stats[i];
  const current = existingStats.find((s) => s.label === label);
  if (!current || current.value !== value) {
    await db.upsertStat({ ...current, value, label, description, sort_order: i, published: 1 });
    statsUpdated++;
  }
}

// ---------- capabilities (by title) ----------
const existingCaps = await db.listCapabilities(false);
let capsUpdated = 0;
for (let i = 0; i < seed.capabilities.length; i++) {
  const [icon, title, description] = seed.capabilities[i];
  const current = existingCaps.find((c) => c.title === title);
  if (!current || current.description !== description) {
    await db.upsertCapability({ ...current, icon, title, description, sort_order: i, published: 1 });
    capsUpdated++;
  }
}

console.log(`Sync complete. Settings: ${settingCount} | Posts updated: ${postsUpdated} | Case studies updated: ${casesUpdated} | FAQs updated: ${faqsUpdated} | Pages updated: ${pagesUpdated} | Stats updated: ${statsUpdated} | Capabilities updated: ${capsUpdated}`);
await db.closePool();