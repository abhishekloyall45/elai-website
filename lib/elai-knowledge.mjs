/**
 * Grounded knowledge base for the ELAI AI assistant.
 * Source: https://elai.app/ — content extracted from the live site.
 * The AI bot may only formulate answers from this corpus; anything else
 * triggers the "not available — connect to sales team" fallback.
 */

export const ELAI_KNOWLEDGE = [
  // ---------- Company & platform ----------
  {
    id: 'company',
    title: 'What is ELAI',
    keywords: ['elai', 'company', 'about', 'platform', 'what', 'who', 'mission', 'story', 'founded', 'team', 'agritech'],
    facts: [
      'ELAI is an end-to-end crop intelligence platform combining satellite monitoring, yield prediction and stress alerts.',
      'ELAI Agritech Pvt. Ltd. has been ground-truthing deep-learning crop models since 2020.',
      'ELAI combines satellite crop monitoring, deep-learning yield prediction and pest & nutrient stress alerts into a single platform.',
      'Tagline: "more than you think…" — end-to-end crop intelligence, field to fryer.',
      'Positioning: field to fryer, one source of truth.',
      'Contact email: info@elai.app. LinkedIn: linkedin.com/company/elai-app. YouTube: youtube.com/@elai8626.',
    ],
  },
  {
    id: 'stats',
    title: 'Impact numbers',
    keywords: ['number', 'numbers', 'stat', 'stats', 'impact', 'scale', 'size', 'accuracy', 'results', 'proof', 'proven', 'evidence', 'trust', 'reliable', '100k', '1000'],
    facts: [
      '1,000+ soil types trained since 2020 — lab-tested soil coverage; trust earned, not assumed.',
      '100K+ farm model variations tested across geographies, crops and soil types — this is the training-coverage figure ELAI reports.',
      '48 hrs median response: how fast top farms act on a stress alert — before damage spreads.',
      '45 days ahead of harvest: how early ELAI flags chip-quality and yield risk.',
      '25% fewer uncontained stress events across a season once farms act on satellite alerts.',
    ],
  },
  // ---------- AI platform capabilities ----------
  {
    id: 'ai-platform',
    title: 'AI platform capabilities',
    keywords: ['ai', 'platform', 'capability', 'capabilities', 'model', 'models', 'machine', 'learning', 'deep', 'neural', 'brain', 'algorithm', 'predict', 'prediction', 'yield', 'ndvi', 'satellite', 'monitoring', 'monitor', 'detect', 'detection', 'stress', 'alert', 'alerts', 'pest', 'nutrient', 'fungal', 'disease', 'how', 'works', 'pipeline', 'accuracy', 'soil', 'ph', 'npk', 'organic', 'carbon', 'electrical', 'conductivity', 'ec', 'show', 'view', 'check'],
    facts: [
      'Five capabilities, one mind: satellite crop monitoring, deep-learning yield prediction, pest & nutrient stress alerts, field ranking, and an easy-integrate API suite.',
      'Pipeline: Ingest (Sentinel and commercial satellite passes per farm boundary, no field visit) → Ground-truth (every model output checked against ground observations since 2020) → Model (deep-learning trained across 100K+ farm variations) → Alert (stress signals pushed inside the 48-hour window) → Learn (every acted-on alert feeds back into the model).',
      'ELAI flags chip-quality and yield risk up to 45 days ahead of harvest.',
      'Top farms act on stress alerts within a median of 48 hours — before damage spreads.',
      'Cloud cover: optical satellite passes are affected by cloud; when a pass is unusable ELAI falls back to the most recent clear observation and notes the cadence — alert confidence reflects imagery freshness.',
      'Quality proven before yield prediction.',
      'Soil health: ELAI shows NPK, pH, electrical conductivity and organic carbon for enrolled farms.',
    ],
  },
  // ---------- Case studies ----------
  {
    id: 'cases',
    title: 'Case studies and crops',
    keywords: ['case', 'cases', 'study', 'crop', 'crops', 'cover', 'covered', 'potato', 'onion', 'rice', 'maize', 'wheat', 'groundnut', 'egypt', 'sanghar', 'telangana', 'gujarat', 'slovakia', 'punjab', 'agroland', 'farm', 'farms', 'yield', 't/ha', 'results', 'coverage', 'where', 'available', 'region', 'geography', 'cohort', 'ranking', 'rank'],
    facts: [
      'Egypt — Potato (Agroland): 9 farms in the POC; average yield 40.9 t/ha; every corrective action traced to a satellite alert; programme expanding to full commercial deployment. Programme year 2026.',
      'Sanghar — White onion: 170+ onion farms monitored; thrips and fungal damage caught weeks before harvest on the lowest-performing farm; top farms out-yielded low farms 2.5× (57.3 vs 22.6 MT/ha); harvest-day detection off by about 2–3 days on average — the tightest accuracy on the platform.',
      'Telangana — Rice (Keshavaram): 83 farms; nitrogen depletion flagged weeks before visible in leaves; farms acting on alerts within 48 hours brought in 38% more rice than farms that didn\'t; top yield 6.74 MT/ha.',
      'Slovakia — Maize 2024: 426 hectares across 2 fields, 26 intervals; elevated fungal disease risk flagged exactly at grain fill; affected field closed 22% behind the top field (5.36 vs 4.39 t/ha) due to drought and heat stress.',
      'Gujarat — Groundnut kharif programme, Season 2026: supplier farms being enrolled now, with a full data layer in place before the season starts.',
      'Wheat programme (Timely Harvest): enrolment open for the 2026 rabi cycle; season-one baseline from day one, full satellite coverage from sowing to harvest.',
      'Crops ELAI is proven on: potato, white onion, rice, maize; active programmes: groundnut and wheat.',
    ],
  },
  // ---------- Mobile app ----------
  {
    id: 'app',
    title: 'The ELAI app',
    keywords: ['app', 'mobile', 'phone', 'android', 'ios', 'download', 'play', 'store', 'pocket', 'google', 'smartphone', 'ipad', 'tablet'],
    facts: [
      'The ELAI app puts satellite crop monitoring, stress alerts and field ranking in your pocket.',
      'The Android app is in final store review — the Google Play listing will be linked on the /app page as soon as it is live. The web workspace at /workspace works on any phone browser today.',
      'App features: live field view of every enrolled farm (NDVI trends, growth stage, risk status), instant pest and nutrient stress alerts, yield prediction, field ranking, API suite, multi-crop support.',
      'App page headline: "Corrective action isn\'t a scramble anymore."',
      'App areas (SOW): farm mapping (digital farm boundaries from satellite imagery), crop health (growth, vegetation health, stress), water and nutrient stress, soil health (NPK, pH, electrical conductivity, organic carbon), yield and harvest forecasts, field activity log, weather risk monitoring, AI assistant, real-time alerts, multi-language support.',
      'App support email (as listed on Google Play): admin@elai-agritech.com.',
      'Password reset: use the "Forgot password" link on the /account page or the workspace sign-in page to set a new password by email code.',
      'Farm data ownership: your farm boundaries and field data belong to you; ELAI never sells them. Export or deletion requests go to info@elai.app or via the workspace profile page.',
    ],
  },
  // ---------- Enterprise ----------
  {
    id: 'enterprise',
    title: 'Elai Enterprise',
    keywords: ['enterprise', 'private', 'deployment', 'tailored', 'tailor', 'branding', 'brand', 'workflow', 'workflows', 'erp', 'bi', 'integration', 'integrate', 'api', 'systems', 'custom', 'programme', 'national', 'scale', 'estate', 'console', 'white', 'label', 'hardware', 'visit', 'visits', 'minutes'],
    facts: [
      'Elai Enterprise is a private deployment of Elai — every satellite capability, tuned to your crops, your workflows and your data.',
      'Your crops & geographies: models re-weighted for your crop mix, soils and regions — from a single estate to a national programme.',
      'Your workflows & branding: your terminology, KPIs, languages and logo; alerts route to the right team on the channels you already use.',
      'Your data & systems: plugs into your ERP, procurement, dealer network and BI — it lives inside your stack, not beside it.',
      'Deployed with your team, your branding, your stack — not handed over as a generic login.',
      'Plans: Standard Elai (free early access), Elai Enterprise (tailored deployment), Programme (national scale).',
      'Estate console shows live metrics: acres watched, active alerts, avg NDVI, yield trend.',
    ],
  },
  // ---------- Pricing & access ----------
  {
    id: 'pricing',
    title: 'Pricing and access',
    keywords: ['price', 'pricing', 'cost', 'costs', 'free', 'cheap', 'expensive', 'pay', 'plan', 'plans', 'subscription', 'billing', 'charge', 'access', 'enrol', 'enroll', 'enrolment', 'enrollment', 'onboard', 'onboarding', 'start', 'getting', 'started', 'sign', 'register', 'join', 'demo', 'trial', 'how', 'much'],
    facts: [
      'Free early access is open now.',
      'Commercial terms for enterprise deployments are tailored per contract — book a demo to discuss.',
      'Enrolment takes minutes per farm; no hardware, no field visits — the farm boundary is drawn from satellite imagery alone.',
      'A full data layer (soil context, historical NDVI, weather exposure, yield potential) is ready before the season starts.',
      'Contact for access: the contact form on the website, or info@elai.app.',
    ],
  },

  // ---------- Account & app problems (SOW §2 type 5) ----------
  {
    id: 'account',
    title: 'Account and app problems',
    keywords: ['account', 'login', 'log in', 'password', 'reset', 'otp', 'verification', 'email not received', 'no email', 'setup email', 'resend', 'app not working', 'crash', 'payment failed', 'invoice', 'billing problem', 'problem', 'issue', 'error', 'stuck'],
    facts: [
      'Did not get the setup email? Check the spam or junk folder first, then use the resend link on the ELAI website.',
      'If the email still does not arrive, write to info@elai.app and the team will help.',
      'For app problems, the support email listed on Google Play is admin@elai-agritech.com.',
      'ELAI staff will never ask for your password, OTP or payment details. Do not share them with anyone.',
    ],
  },
];

/** Flatten corpus into one searchable text blob per entry. */
export function knowledgeEntries() {
  return ELAI_KNOWLEDGE.map((e) => ({
    ...e,
    keywordSet: new Set(e.keywords),
    text: `${e.title} ${e.keywords.join(' ')} ${e.facts.join(' ')}`.toLowerCase(),
  }));
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'you', 'your', 'how', 'what', 'who', 'can', 'could', 'do', 'does',
  'is', 'are', 'a', 'an', 'of', 'to', 'in', 'on', 'my', 'me', 'i', 'we', 'it', 'this',
  'that', 'with', 'about', 'please', 'tell', 'want', 'need', 'get', 'have', 'has', 'will',
  'which', 'much', 'many', 'work', 'works', 'price', 'cost', 'prices', 'stock', 'share',
  'shares', 'investor', 'investment', 'valuation', 'revenue', 'funding',
  // Question words and short function words: never typo-correction targets,
  // otherwise "world cup" would be "corrected" to "would crop".
  'what', 'whats', 'who', 'whos', 'when', 'whens', 'where', 'wheres', 'which', 'whch',
  'why', 'whys', 'how', 'hows', 'much', 'many', 'does', 'did', 'done', 'doing', 'was',
  'were', 'been', 'being', 'will', 'would', 'should', 'could', 'can', 'cant', 'cannot',
  'about', 'from', 'with', 'without', 'into', 'onto', 'over', 'under', 'than', 'then',
  'there', 'their', 'they', 'them', 'these', 'those', 'have', 'has', 'had', 'having',
  'more', 'most', 'only', 'just', 'also', 'very', 'like', 'get', 'got', 'give', 'take',
  'tell', 'show', 'know', 'kno', 'think', 'see', 'look', 'find', 'need', 'wnt', 'want',
]);

function stem(w) {
  if (w.length < 4) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  return w;
}

export function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .map(stem);
}

/**
 * Vocabulary for spelling correction: every keyword and title word the bot
 * knows, weighted by how domain-specific it is (keywords weigh more than
 * incidental title words). Used by lib/spell-correct.mjs to map typos and
 * near-misses onto known terms.
 */
let _vocabWords = null;
export function vocabularyWords() {
  if (_vocabWords) return _vocabWords;
  const words = new Map();
  const add = (w, weight) => {
    w = String(w).toLowerCase();
    if (w.length < 3) return;
    words.set(w, Math.max(words.get(w) || 0, weight));
  };
  for (const e of ELAI_KNOWLEDGE) {
    for (const k of e.keywords) add(k, 3);
    for (const t of String(e.title).split(/\s+/)) add(t, 2);
  }
  // Common question words are known but weigh less, so typos of domain
  // terms still prefer the domain term. Question words that could collide
  // with real words (who/would, what/whch…) are filtered out below so
  // they never become typo-correction targets ("world cup" → "would crop").
  const extraWords = ['what', 'who', 'when', 'where', 'which', 'how', 'much', 'many', 'does', 'will', 'would', 'could', 'should', 'about', 'from', 'with', 'have', 'been', 'were', 'they', 'their', 'than', 'then', 'into', 'onto', 'over', 'under', 'more', 'most', 'only', 'also', 'just', 'like', 'want', 'need', 'tell', 'explain', 'describe', 'compare', 'better', 'good', 'best', 'cost', 'price', 'pricing', 'free', 'paid', 'crop', 'crops', 'farm', 'farms', 'yield', 'alert', 'alerts', 'satellite', 'monitoring', 'prediction', 'stress', 'pest', 'disease', 'nutrient', 'enrol', 'enroll', 'enrolment', 'enrollment', 'app', 'download', 'android', 'enterprise', 'deploy', 'deployment', 'integration', 'api', 'contact', 'demo', 'trial', 'started', 'working', 'works', 'work', 'covered', 'cover', 'available', 'accuracy', 'accurate', 'reliable', 'trust', 'proven', 'evidence', 'numbers', 'stats', 'impact', 'scale', 'regions', 'geography', 'geographies', 'country', 'countries', 'india', 'egypt', 'slovakia', 'potato', 'onion', 'rice', 'maize', 'wheat', 'groundnut', 'fryer', 'truth', 'source', 'platform', 'capabilities', 'capability', 'intelligence', 'agritech', 'agronomy', 'agronomist', 'harvest', 'sowing', 'season', 'seasons', 'ndvi', 'model', 'models', 'machine', 'learning', 'deep', 'neural', 'brain', 'algorithm', 'data', 'database', 'report', 'reports', 'document', 'documents', 'summary', 'summarise', 'summarize', 'overview', 'details', 'detail', 'specific', 'specifically', 'exactly', 'early', 'ahead', 'weeks', 'days', 'hours', 'fast', 'quick', 'quickly', 'soon', 'long', 'short', 'high', 'low', 'big', 'small', 'large'];
  for (const w of extraWords) {
    if (STOPWORDS.has(w)) continue;
    add(w, 1);
  }
  _vocabWords = words;
  return words;
}

/**
 * Find knowledge entries relevant to a user prompt.
 * Returns entries sorted by relevance; empty array means "not in corpus".
 *
 * Scoring: keyword hits count 3×, corpus-text hits 1×, and a hit on the
 * entry's own title words counts 2× extra — so questions phrased like a
 * topic ("which crops…") rank that topic first. A prompt only counts as
 * answered when at least one keyword matched (score >= 3); incidental
 * corpus-text hits alone are not enough, otherwise unrelated questions
 * would never reach the sales fallback.
 */
export function findRelevant(message, maxEntries = 3) {
  const tokens = tokenize(message);
  if (!tokens.length) return [];
  const entries = knowledgeEntries();
  const scored = entries
    .map((e) => {
      const titleTokens = new Set(tokenize(e.title));
      let score = 0;
      let keywordHits = 0;
      for (const t of tokens) {
        if (e.keywordSet.has(t)) { score += 3; keywordHits++; }
        else if (e.text.includes(t)) score += 1;
        if (titleTokens.has(t)) score += 2;
      }
      return { entry: e, score, keywordHits };
    })
    .filter((x) => x.keywordHits > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, maxEntries).map((x) => x.entry);
}

/** The standard fallback reply when the corpus has no answer (SOW §2). */
export const SALES_FALLBACK = {
  reply:
    'I don\u2019t have confirmed information on that. Our sales team can help. Please fill in the Contact form on the ELAI website, or write to info@elai.app. For private or customised deployments, you can also book an enterprise demo on the website.',
  link: '/contact',
  linkLabel: 'Contact our sales team \u2192',
  fallback: true,
};