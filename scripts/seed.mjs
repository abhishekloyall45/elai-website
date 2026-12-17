// Seed script — populates the database with ELAI content captured from elai.app
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);

// Build a tiny CJS bridge so this ESM script can use the .mjs data layer
const bridge = path.join(root, 'lib', 'db-bridge.cjs');
fs.writeFileSync(bridge, `
const db = require('./db.mjs');
module.exports = db;
`);

// Use dynamic import of the ESM module directly (Node 26 supports it)
const db = await import('../lib/db.mjs');

// Ensure default admin exists
db.ensureAdmin('admin', 'elai-admin-2026');

// ---------- site settings ----------
db.setSetting('site_name', 'ELAI');
db.setSetting('tagline', "The world's only end-to-end satellite crop intelligence platform.");
db.setSetting('hero_headline', 'more than you think…');
db.setSetting('hero_sub', "ELAI is the world's only end-to-end crop intelligence platform. Deep-learning crop models, ground-truthed since 2020, watch every field from space — from sowing to harvest.");
db.setSetting('hero_cta_primary', 'Try It Now');
db.setSetting('hero_cta_secondary', 'See how it works');
db.setSetting('contact_email', 'info@elai.app');
db.setSetting('company_name', 'ELAI Agritech Pvt. Ltd.');
db.setSetting('copyright', '© 2020 ELAI Agritech Pvt. Ltd. All rights reserved.');
db.setSetting('linkedin_url', 'https://www.linkedin.com/company/elai-app/');
db.setSetting('youtube_url', 'https://www.youtube.com/@elai8626');
db.setSetting('google_play_url', '#');
db.setSetting('seo_title', 'ELAI — End-to-End Satellite Crop Intelligence Platform');
db.setSetting('seo_description', "ELAI is the world's only end-to-end crop intelligence platform. Satellite crop monitoring, NDVI analytics, yield prediction, pest & nutrient stress alerts — proven across potato, onion, rice, maize and groundnut programmes.");
db.setSetting('seo_keywords', 'crop intelligence, satellite farming, NDVI monitoring, yield prediction, precision agriculture, crop stress detection, agritech platform, ELAI');

// ---------- stats ----------
const existingStats = db.listStats(false);
if (existingStats.length === 0) {
  const stats = [
    ['1,000+', 'Trained since 2020', 'Ground-truthed across more lab-tested soil types than anyone — trust earned, not assumed.'],
    ['100K+', 'Every single variation', 'Farm models tested across geographies, crops and soil types.'],
    ['48 hrs', 'Median response', 'How fast our top farms act on a stress alert — before the damage has any chance to spread.'],
    ['45 days', 'Ahead of harvest', 'How early ELAI flags chip-quality and yield risk — long before the harvest truck even arrives.'],
    ['25%', 'Fewer stress events', 'The drop in uncontained stress events across a season, once farms start acting on satellite alerts.'],
  ];
  stats.forEach(([value, label, description], i) => db.upsertStat({ value, label, description, sort_order: i, published: 1 }));
}

// ---------- case studies ----------
const existingCases = db.listCaseStudies(false);
if (existingCases.length === 0) {
  const cases = [
    {
      slug: 'agroland-egypt-potato', eyebrow: 'Proven · Potato · Agroland Egypt',
      title: 'From POC to commercial rollout — every action traced to a satellite alert',
      crop: 'Potato', region: 'Egypt', status: 'proven',
      summary: "Elai monitored 9 farms across Agroland's Egypt potato POC, flagging nutrient and chip-colour risk weeks before harvest. Every corrective action taken across the programme was traced back to a specific satellite alert, turning quality control into something proven rather than assumed — and the programme is now expanding into a full commercial deployment.",
      quote: 'We enrolled 9 farms in the Egypt potato POC. Average yield reached 40.9 t/ha and we traced every corrective action back to a satellite alert. It changed how we manage quality at procurement.',
      quote_author: 'Agroland Egypt',
      metric_1_value: '40.9', metric_1_label: 't/ha avg yield',
      metric_2_value: '9', metric_2_label: 'farms (POC)',
      metric_3_value: '2026', metric_3_label: 'programme year',
      sort_order: 0, published: 1,
    },
    {
      slug: 'sanghar-white-onion', eyebrow: 'Proven · White Onion · Sanghar',
      title: 'Canopy stress caught by satellite, weeks before harvest',
      crop: 'White Onion', region: 'Sanghar', status: 'proven',
      summary: "3170+ onion farms. One satellite. Zero guesswork. Elai caught thrips and fungal damage on the lowest-performing farm weeks before it hit the ledger — later confirmed on the ground. Top farms out-yielded it 2.5×, and harvest-day detection was off by about 2 to 3 days on average, the tightest accuracy on the platform.",
      quote: "ELAI's solution revolutionised our operation. Real-time monitoring and proactive pest management drove a substantial jump in productivity — and stronger relationships with our buyers.",
      quote_author: 'Sanghar Exports',
      metric_1_value: '57.3', metric_1_label: 'MT/ha top',
      metric_2_value: '22.6', metric_2_label: 'MT/ha low',
      metric_3_value: '170+', metric_3_label: 'farms',
      sort_order: 1, published: 1,
    },
    {
      slug: 'keshavaram-rice', eyebrow: 'Proven · Rice · Keshavaram',
      title: 'Continuous monitoring turned an invisible risk into a 38% yield differentiator.',
      crop: 'Rice', region: 'Telangana', status: 'proven',
      summary: "Elai monitors every farm from space, continuously, without waiting for a field visit. Across all 83 farms in this cohort, it flagged nitrogen depletion weeks before anyone could see it in the leaves. Farms that acted on the alert within 48 hours brought in 38% more rice than farms that didn't — proof that catching the signal early is what actually moves yield.",
      quote: 'We finally had one ranked, trustworthy view of all 83 farms. The conversations with our growers changed overnight.',
      quote_author: 'Regional Procurement Lead',
      metric_1_value: '83+', metric_1_label: 'farms',
      metric_2_value: '38%', metric_2_label: 'yield range',
      metric_3_value: '6.74', metric_3_label: 'MT/ha top',
      sort_order: 2, published: 1,
    },
    {
      slug: 'groundnut-kharif-2026', eyebrow: 'Now onboarding · Groundnut',
      title: 'Groundnut kharif programme — Season 2026',
      crop: 'Groundnut', region: 'Gujarat', status: 'onboarding',
      summary: 'Supplier farms are being enrolled for the groundnut cycle now, entering potato season in October with a full data layer already in place.',
      quote: 'Onboarding took minutes per farm. Having the baseline ready before the season even starts is a first for us.',
      quote_author: 'FPO Coordinator',
      metric_1_value: '2026', metric_1_label: 'kharif cycle',
      metric_2_value: 'Live', metric_2_label: 'enrolment open',
      metric_3_value: '', metric_3_label: '',
      sort_order: 3, published: 1,
    },
    {
      slug: 'slovakia-maize-2024', eyebrow: 'Proven · Maize · Slovakia 2024',
      title: '426 hectares, one satellite, a risk caught at exactly the right moment',
      crop: 'Maize', region: 'Slovakia', status: 'proven',
      summary: 'Elai monitored 426 hectares across 2 fields through 26 intervals in the 2024 Slovakia season. The model flagged elevated fungal disease risk exactly at grain fill — the precise growth stage when fungicide timing actually works, not a countdown to harvest. The affected field, weakened further by sustained drought and heat stress, closed the season 22% behind the top-performing field.',
      quote: '', quote_author: '',
      metric_1_value: '5.36', metric_1_label: 't/ha top field',
      metric_2_value: '4.39', metric_2_label: 't/ha low field',
      metric_3_value: '22%', metric_3_label: 'yield gap',
      sort_order: 4, published: 1,
    },
    {
      slug: 'wheat-rabi-2026', eyebrow: 'Now onboarding · Wheat',
      title: 'Timely Harvest, Backed by Season-Long Intelligence',
      crop: 'Wheat', region: 'Rabi season', status: 'onboarding',
      summary: 'Enrol wheat fields now to build the season-one baseline from day one — full satellite coverage from sowing through to harvest, on the same platform already validated across potato, onion and rice.',
      quote: '', quote_author: '',
      metric_1_value: '2026', metric_1_label: 'rabi cycle',
      metric_2_value: 'Live', metric_2_label: 'enrolment open',
      metric_3_value: '', metric_3_label: '',
      sort_order: 5, published: 1,
    },
  ];
  cases.forEach(c => db.upsertCaseStudy(c));
}

// ---------- capabilities ----------
const existingCaps = db.listCapabilities(false);
if (existingCaps.length === 0) {
  const caps = [
    ['🛰️', 'Satellite Crop Monitoring', 'Continuous, space-based observation of every enrolled field — no field visit required. Canopy health, NDVI trends and growth-stage tracking through the full season.'],
    ['🧠', 'Deep-Learning Yield Prediction', 'A model ground-truthed since 2020 across 100K+ farm variations — geographies, crops and soil types. Quality proven before yield prediction.'],
    ['🚨', 'Pest & Nutrient Stress Alerts', 'Thrips, fungal damage and nitrogen depletion flagged weeks before they hit the ledger — so farms act within the 48-hour window that actually moves yield.'],
    ['📈', 'Field Ranking & Benchmarking', 'One ranked, trustworthy view of every farm in a cohort. Grower conversations change overnight when everyone sees the same data.'],
    ['🔌', 'Easy-Integrate API Suite', 'One source of truth, field to fryer. ELAI plugs into your ERP, procurement and BI stack — it lives inside your systems, not beside them.'],
  ];
  caps.forEach(([icon, title, description], i) => db.upsertCapability({ icon, title, description, sort_order: i, published: 1 }));
}

// ---------- news / blog ----------
const existingPosts = db.listPosts(false);
if (existingPosts.length === 0) {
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
      excerpt: '3170+ onion farms monitored. Canopy stress caught by satellite, with harvest-day detection off by 2–3 days on average.',
      body: '3170+ onion farms. One satellite. Zero guesswork.\n\nElai caught thrips and fungal damage on the lowest-performing farm weeks before it hit the ledger — later confirmed on the ground. Top farms out-yielded it 2.5×, and harvest-day detection was off by about 2 to 3 days on average, the tightest accuracy on the platform.\n\nThe lesson from Sanghar is the 48-hour window. Farms that acted on the alert within two days protected their yield. Farms that waited paid for it at procurement.',
      category: 'Programme Results', sort_order: 2, published: 1,
    },
    {
      slug: 'telangana-rice-38-percent', title: 'Telangana rice: the 38% yield differentiator',
      excerpt: 'Farms that acted on nitrogen alerts within 48 hours brought in 38% more rice than farms that didn\'t.',
      body: 'Elai monitors every farm from space, continuously, without waiting for a field visit. Across all 83 farms in the Keshavaram cohort, it flagged nitrogen depletion weeks before anyone could see it in the leaves.\n\nFarms that acted on the alert within 48 hours brought in 38% more rice than farms that didn\'t — proof that catching the signal early is what actually moves yield.\n\nOne ranked, trustworthy view of all 83 farms changed the conversations with growers overnight. When everyone sees the same data, alignment follows.',
      category: 'Programme Results', sort_order: 3, published: 1,
    },
  ];
  posts.forEach(p => db.upsertPost(p));
}

// ---------- faqs ----------
const existingFaqs = db.listFaqs(false);
if (existingFaqs.length === 0) {
  const faqs = [
    ['What is ELAI?', "ELAI is the world's only end-to-end crop intelligence platform. It combines satellite crop monitoring, deep-learning yield prediction and pest & nutrient stress alerts into a single platform trusted since 2020.", 'General', 0],
    ['How early does ELAI detect crop stress?', 'ELAI flags chip-quality and yield risk up to 45 days ahead of harvest. Top farms act on stress alerts within a median of 48 hours — before damage spreads.', 'General', 1],
    ['Which crops has ELAI been proven on?', 'Potato (Egypt), white onion (Sanghar), rice (Telangana), maize (Slovakia), plus active groundnut and wheat programmes. Farm models have been tested across 100K+ variations of geography, crop and soil type.', 'Crops', 2],
    ['Do I need hardware or field visits?', 'No. Your farm boundary is drawn from satellite imagery alone. Onboarding takes minutes per farm, and a full data layer is ready before the season starts.', 'General', 3],
    ['How does ELAI integrate with my systems?', 'The easy-integrate API suite plugs ELAI into your ERP, procurement, dealer network and BI stack — one source of truth, field to fryer.', 'Integrations', 4],
    ['What does it cost?', 'Free early access is open now. Commercial terms for enterprise deployments are tailored per contract — book a demo to discuss.', 'Pricing', 5],
  ];
  faqs.forEach(([question, answer, category, order]) => db.upsertFaq({ question, answer, category, sort_order: order, published: 1 }));
}

// ---------- cms pages ----------
const existingPages = db.listPages(false);
if (existingPages.length === 0) {
  const pages = [
    {
      slug: 'about', title: 'About ELAI', eyebrow: 'The company',
      intro: 'ELAI exists because the yield gap between the best farm and the average farm is not an agronomy problem — it is an information problem.',
      body: 'ELAI Agritech builds the world\'s only end-to-end satellite crop intelligence platform. Since 2020 we have ground-truthed deep-learning crop models across 100K+ farm variations — geographies, crops and soil types — and turned satellite observation into decisions that move yield.\n\nOur approach is simple: watch every enrolled field from space, flag stress inside the window where action actually works, and give every stakeholder one ranked, trustworthy view of the season.\n\nFrom Egypt\'s potato programmes to Sanghar\'s white onion belt, from Telangana rice to Slovakian maize, ELAI is already changing outcomes one crop at a time.',
      seo_title: 'About ELAI — End-to-End Satellite Crop Intelligence', seo_description: 'ELAI Agritech builds the world\'s only end-to-end satellite crop intelligence platform, ground-truthed since 2020 across 100K+ farm variations.',
      published: 1,
    },
    {
      slug: 'how-it-works', title: 'How ELAI Works', eyebrow: 'Under the hood',
      intro: 'From satellite pass to corrective action, in five steps. Every model output is ground-truthed; every alert is traced.',
      body: 'Ingest — Sentinel and commercial satellite passes are ingested per farm boundary. No field visit required.\n\nGround-truth — Every model output is checked against ground observations from programmes running since 2020.\n\nModel — Deep-learning models trained across 100K+ farm variations: geography, crop and soil type.\n\nAlert — Stress signals are pushed to farms inside the 48-hour window where action actually moves yield.\n\nLearn — Every acted-on alert feeds back into the model. The brain gets sharper every season.',
      seo_title: 'How ELAI Works — Satellite to Corrective Action', seo_description: 'The ELAI pipeline: ingest, ground-truth, model, alert, learn. From satellite pass to corrective action in five steps.',
      published: 1,
    },
  ];
  pages.forEach(p => db.upsertPage(p));
}

console.log('Seed complete.');
console.log('Stats:', db.countTable('stats'), '| Case studies:', db.countTable('case_studies'),
  '| Capabilities:', db.countTable('capabilities'), '| Posts:', db.countTable('posts'),
  '| FAQs:', db.countTable('faqs'), '| Pages:', db.countTable('pages'));
console.log('Admin login → username: admin / password: elai-admin-2026');