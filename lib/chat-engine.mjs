import { listFaqs } from './db.mjs';

/**
 * ELAI chat reply engine — keyword/FAQ based, no external AI dependency.
 * Scores user input against FAQ keywords and curated topic intents,
 * returning the best match with quick-reply suggestions.
 */

const STOPWORDS = new Set([
  'the', 'and', 'for', 'you', 'your', 'how', 'what', 'who', 'can', 'could', 'do', 'does',
  'is', 'are', 'a', 'an', 'of', 'to', 'in', 'on', 'my', 'me', 'i', 'we', 'it', 'this',
  'that', 'with', 'about', 'please', 'tell', 'want', 'need', 'get', 'have', 'has', 'will',
]);

/** Lightweight stemmer: covers -s/-es/-ing/-ed plurals and verb forms. */
function stem(w) {
  if (w.length < 4) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  return w;
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .map(stem);
}

/** Build keyword sets from FAQ questions + curated intents. */
function buildIndex() {
  const faqs = listFaqs(true);
  const entries = faqs.map((f) => ({
    id: `faq-${f.id}`,
    keywords: new Set(tokenize(`${f.question} ${f.answer}`)),
    reply: f.answer,
    title: f.question,
    link: '/ai-platform',
    linkLabel: 'See the AI Platform →',
  }));

  const topics = [
    {
      id: 'pricing',
      title: 'Pricing',
      keywords: new Set(['price', 'pricing', 'cost', 'free', 'cheap', 'expensive', 'pay', 'plan', 'plans', 'subscription', 'billing', 'charge']),
      reply: 'Early access to ELAI is completely free. Standard plans include satellite crop monitoring, stress alerts, field ranking and mobile app access at no cost. For private deployments — your crops, your branding, your stack — pricing is tailored per contract. Book an enterprise demo and we will quote it for you.',
      link: '/enterprise',
      linkLabel: 'See Enterprise plans →',
    },
    {
      id: 'enrol',
      title: 'Enrol your farm',
      keywords: new Set(['enrol', 'enroll', 'enrolment', 'enrollment', 'onboard', 'onboarding', 'start', 'getting', 'started', 'sign', 'register', 'join', 'hardware', 'visit', 'visits', 'minutes']),
      reply: 'Enrolling takes minutes per farm — no hardware, no field visits. Your boundary is drawn from satellite imagery alone, and a full data layer (soil context, historical NDVI, weather exposure, yield potential) is ready before the season starts. Just register for a free demo and your farm is onboarded.',
      link: '/contact',
      linkLabel: 'Enrol your farm →',
    },
    {
      id: 'coverage',
      title: 'Crops & coverage',
      keywords: new Set(['crop', 'crops', 'coverage', 'where', 'available', 'countries', 'region', 'regions', 'geography', 'geographies', 'potato', 'onion', 'rice', 'maize', 'wheat', 'groundnut']),
      reply: 'ELAI is proven on potato (Egypt), white onion (Sanghar), rice (Telangana), maize (Slovakia), with active groundnut and wheat programmes. Models have been tested across 100K+ variations of geography, crop and soil type — if your crop is monitored by Sentinel satellites, ELAI can watch it.',
      link: '/#cases',
      linkLabel: 'See case studies →',
    },
    {
      id: 'app',
      title: 'Mobile app',
      keywords: new Set(['app', 'mobile', 'phone', 'android', 'ios', 'download', 'play', 'store', 'pocket']),
      reply: 'The ELAI app puts satellite crop monitoring, stress alerts and field ranking in your pocket — live NDVI per farm, instant pest and nutrient alerts, and yield prediction. Free early access is open now.',
      link: '/app',
      linkLabel: 'See the app →',
    },
    {
      id: 'api',
      title: 'API & integration',
      keywords: new Set(['api', 'integration', 'integrate', 'erp', 'bi', 'dashboard', 'webhook', 'endpoints', 'connect', 'systems']),
      reply: 'ELAI ships an easy-integrate API suite: endpoints for your ERP, procurement and BI stack. It lives inside your stack, not beside it — one source of truth from field to fryer.',
      link: '/enterprise',
      linkLabel: 'Talk about integration →',
    },
    {
      id: 'accuracy',
      title: 'Accuracy & trust',
      keywords: new Set(['accuracy', 'accurate', 'reliable', 'trust', 'proof', 'proven', 'evidence', 'data', 'how', 'works', 'model', 'models', 'machine', 'learning', 'ai', 'ndvi', 'satellite', 'detect', 'detection', 'early', 'alert', 'alerts']),
      reply: 'ELAI combines satellite crop monitoring with deep-learning models ground-truthed since 2020. It flags chip-quality and yield risk up to 45 days ahead of harvest, and top farms act on stress alerts within a median of 48 hours — before damage spreads. Every model output is checked against ground observations.',
      link: '/ai-platform',
      linkLabel: 'How the AI works →',
    },
    {
      id: 'contact',
      title: 'Talk to a human',
      keywords: new Set(['human', 'person', 'sales', 'support', 'email', 'call', 'phone', 'contact', 'talk', 'speak', 'demo', 'meeting', 'agent']),
      reply: 'You can reach the ELAI team any time — register for a free demo through the contact page and we will get back to you. Early access is open now.',
      link: '/contact',
      linkLabel: 'Contact us →',
    },
    {
      id: 'company',
      title: 'About ELAI',
      keywords: new Set(['company', 'about', 'elai', 'team', 'founded', 'history', 'story', 'mission', 'who']),
      reply: 'ELAI is the world\u2019s only end-to-end crop intelligence platform, trusted since 2020. One source of truth, field to fryer: satellite monitoring, yield prediction and stress alerts in a single platform.',
      link: '/about',
      linkLabel: 'About ELAI →',
    },
  ];

  return [...entries, ...topics];
}

const GREETING = /^(hi|hello|hey|howdy|good\s(morning|afternoon|evening)|namaste|hola)\b[\s!.]*$/i;

const FALLBACK = {
  reply:
    'I can help with questions about ELAI — pricing, enrolment, crops we cover, the mobile app, API integration or how the AI works. You can also ask a human directly via the contact page.',
  link: '/contact',
  linkLabel: 'Contact the team →',
};

const SUGGESTIONS = [
  'What is ELAI?',
  'How much does it cost?',
  'Which crops do you cover?',
  'How do I enrol my farm?',
  'How does the AI work?',
];

/** Score an entry against user input; returns 0..n relevance. */
function scoreEntry(entry, tokens) {
  let score = 0;
  for (const t of tokens) {
    if (entry.keywords.has(t)) score += 2;
    else if ([...entry.keywords].some((k) => k.startsWith(t) && t.length >= 3)) score += 1;
  }
  // Title phrases carry intent (e.g. "enrol my farm") — weight them higher.
  const titleTokens = tokenize(entry.title);
  for (const t of tokens) {
    if (titleTokens.includes(t)) score += 3;
  }
  return score;
}

export function chatReply(message) {
  const text = String(message || '').trim().slice(0, 500);
  if (!text) return { reply: 'Say a little more — I\u2019m listening.', suggestions: SUGGESTIONS };

  if (GREETING.test(text)) {
    return {
      reply: 'Hello! I\u2019m the ELAI assistant. Ask me about the platform, pricing, crops, enrolment or the app.',
      suggestions: SUGGESTIONS,
    };
  }

  const tokens = tokenize(text);
  const index = buildIndex();
  let best = null;
  let bestScore = 0;
  for (const entry of index) {
    const s = scoreEntry(entry, tokens);
    if (s > bestScore) { bestScore = s; best = entry; }
  }

  if (!best || bestScore < 2) {
    // No confident match — offer FAQ questions as suggestions.
    const faqs = listFaqs(true).slice(0, 3);
    return {
      reply: FALLBACK.reply,
      link: FALLBACK.link,
      linkLabel: FALLBACK.linkLabel,
      suggestions: faqs.length ? faqs.map((f) => f.question) : SUGGESTIONS,
    };
  }

  // Suggest related topics: top 2 other entries that also matched, else defaults.
  const related = index
    .filter((e) => e.id !== best.id)
    .map((e) => ({ e, s: scoreEntry(e, tokens) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 2)
    .map((x) => x.e.title);

  return {
    reply: best.reply,
    link: best.link,
    linkLabel: best.linkLabel,
    suggestions: related.length ? related : SUGGESTIONS,
  };
}