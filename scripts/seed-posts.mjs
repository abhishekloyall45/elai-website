// Adds the extra news posts (idempotent — skips existing slugs)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const db = await import('../lib/db.mjs');

const existing = new Set((await db.listPosts(false)).map((p) => p.slug));

const posts = [
  {
    slug: 'free-early-access-open', title: 'Be among the first to give your farm a brain.',
    excerpt: 'Free early access is open now. Enrol your farm in minutes and build the season-one baseline from day one.',
    body: 'Free early access to ELAI is open now. Enrol your farm in minutes — full satellite coverage from sowing through to harvest, on the same platform already validated across potato, onion and rice programmes.\n\nEvery enrolled farm gets a full data layer before the season even starts: soil context, historical NDVI, weather exposure and yield potential. No hardware. No field visits. Your boundary is drawn from satellite imagery alone.\n\nWhen a stress alert fires — thrips, fungal damage, nitrogen depletion — you act inside the 48-hour window where action actually moves yield. That is where the 38% yield gap is won.',
    category: 'Announcement', sort_order: 0, published: 1,
  },
  {
    slug: 'egypt-potato-poc-results', title: 'Egypt potato POC: every action traced to a satellite alert',
    excerpt: 'Nine farms, 40.9 t/ha average yield, and quality control turned into something proven rather than assumed.',
    body: "Elai monitored 9 farms across Agroland's Egypt potato POC, flagging nutrient and chip-colour risk weeks before harvest.\n\nEvery corrective action taken across the programme was traced back to a specific satellite alert, turning quality control into something proven rather than assumed — and the programme is now expanding into a full commercial deployment.\n\nAverage yield reached 40.9 t/ha. The traceability from alert to action is what procurement teams care about: when a chip-quality issue appears at the fryer, the question is which farm and which week caused it. With ELAI, the answer is a data point, not a debate.",
    category: 'Programme Results', sort_order: 1, published: 1,
  },
  {
    slug: 'sanghar-onion-thrips-detection', title: 'Sanghar white onion: thrips caught weeks before the ledger',
    excerpt: '170+ onion farms monitored. Canopy stress caught by satellite, with harvest-day detection off by 2–3 days on average.',
    body: 'Over 170 onion farms monitored in the Sanghar programme. One satellite. Zero guesswork.\n\nElai caught thrips and fungal damage on the lowest-performing farm weeks before it hit the ledger — later confirmed on the ground. Top farms out-yielded it 2.5×, and harvest-day detection was off by about 2 to 3 days on average, the tightest accuracy on the platform.\n\nThe lesson from Sanghar is the 48-hour window. Farms that acted on the alert within two days protected their yield. Farms that waited paid for it at procurement.',
    category: 'Programme Results', sort_order: 2, published: 1,
  },
  {
    slug: 'telangana-rice-38-percent', title: 'Telangana rice: the 38% yield differentiator',
    excerpt: "Farms that acted on nitrogen alerts within 48 hours brought in 38% more rice than farms that didn't.",
    body: 'Elai monitors every farm from space, continuously, without waiting for a field visit. Across all 83 farms in the Keshavaram cohort, it flagged nitrogen depletion weeks before anyone could see it in the leaves.\n\nFarms that acted on the alert within 48 hours brought in 38% more rice than farms that didn\'t — proof that catching the signal early is what actually moves yield.\n\nOne ranked, trustworthy view of all 83 farms changed the conversations with growers overnight. When everyone sees the same data, alignment follows.',
    category: 'Programme Results', sort_order: 3, published: 1,
  },
];

let added = 0;
for (const p of posts) {
  if (!existing.has(p.slug)) { await db.upsertPost(p); added++; }
}
console.log(`Posts: ${await db.countTable('posts')} total, ${added} added.`);
await db.closePool();