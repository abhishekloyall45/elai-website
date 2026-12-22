import {
  getSettings, listStats, listCaseStudies, listCapabilities, listPosts, listPages, listFaqs, listLeads, listCustomers,
} from './db.mjs';

/**
 * ELAI Admin Assistant — answers questions about the admin panel specifically:
 * per-section live counts, recent items, user lookups, and section explanations.
 * This bot is specific to admin functionality and admin data only (it does
 * not answer public website / farming questions).
 */

const ADMIN_SECTIONS = [
  {
    key: 'dashboard', href: '/admin', label: 'Dashboard',
    keywords: ['dashboard', 'home', 'overview', 'summary', 'main', 'landing', 'start'],
    desc: 'shows a content overview — how many stats, case studies, capabilities, news posts, CMS pages, FAQs, users and leads exist, plus the latest leads.',
  },
  {
    key: 'settings', href: '/admin/settings', label: 'Site settings & SEO',
    keywords: ['settings', 'setting', 'seo', 'meta', 'tagline', 'hero', 'headline', 'contact email', 'company name', 'copyright', 'social', 'linkedin', 'youtube', 'google play'],
    desc: 'edits the site-wide settings: site name, tagline, hero headline/sub, contact email, company name, copyright, social links, and the SEO title/description/keywords.',
    count: async () => { const s = await getSettings(); return { total: Object.keys(s).length, published: null, noun: 'settings' }; },
  },
  {
    key: 'stats', href: '/admin/stats', label: 'Impact stats',
    keywords: ['stats', 'stat', 'impact', 'numbers', 'metrics', 'figures', 'counters'],
    desc: 'manages the impact-stat numbers shown on the site (value, label, description, order, published).',
    count: async () => { const r = await listStats(false); return { total: r.length, published: r.filter((x) => x.published).length, noun: 'impact stats' }; },
  },
  {
    key: 'cases', href: '/admin/cases', label: 'Case studies',
    keywords: ['case', 'cases', 'case study', 'case studies', 'study', 'studies', 'crop', 'crops', 'region', 'quote', 'testimonial'],
    desc: 'manages the case studies (crop, region, summary, quote, three metrics, image, order, published).',
    count: async () => { const r = await listCaseStudies(false); return { total: r.length, published: r.filter((x) => x.published).length, noun: 'case studies' }; },
    recent: async () => (await listCaseStudies(false)).slice(0, 3).map((x) => `${x.crop || 'Untitled'} — ${x.region || 'no region'}`),
  },
  {
    key: 'capabilities', href: '/admin/capabilities', label: 'AI capabilities',
    keywords: ['capabilit', 'capabilities', 'capability', 'features', 'feature'],
    desc: 'manages the AI-capability cards (icon, title, description, order, published).',
    count: async () => { const r = await listCapabilities(false); return { total: r.length, published: r.filter((x) => x.published).length, noun: 'AI capabilities' }; },
    recent: async () => (await listCapabilities(false)).slice(0, 3).map((x) => x.title || 'Untitled'),
  },
  {
    key: 'posts', href: '/admin/posts', label: 'News posts',
    keywords: ['post', 'posts', 'news', 'blog', 'article', 'articles', 'announcement'],
    desc: 'manages news/blog posts (slug, title, excerpt, body, category, image, published date, published).',
    count: async () => { const r = await listPosts(false); return { total: r.length, published: r.filter((x) => x.published).length, noun: 'news posts' }; },
    recent: async () => (await listPosts(false)).slice(0, 3).map((x) => x.title || 'Untitled'),
  },
  {
    key: 'pages', href: '/admin/pages', label: 'CMS pages',
    keywords: ['page', 'pages', 'cms', 'content page', 'static page'],
    desc: 'manages the CMS pages (slug, title, eyebrow, intro, body, SEO title/description, published).',
    count: async () => { const r = await listPages(false); return { total: r.length, published: r.filter((x) => x.published).length, noun: 'CMS pages' }; },
    recent: async () => (await listPages(false)).slice(0, 3).map((x) => x.title || 'Untitled'),
  },
  {
    key: 'faqs', href: '/admin/faqs', label: 'FAQs',
    keywords: ['faq', 'faqs', 'question', 'questions', 'answer', 'answers'],
    desc: 'manages the FAQ entries (question, answer, category, order, published).',
    count: async () => { const r = await listFaqs(false); return { total: r.length, published: r.filter((x) => x.published).length, noun: 'FAQs' }; },
    recent: async () => (await listFaqs(false)).slice(0, 3).map((x) => x.question || 'Untitled'),
  },
  {
    key: 'leads', href: '/admin/leads', label: 'Leads',
    keywords: ['lead', 'leads', 'enquiry', 'enquiries', 'inquiry', 'inquiries', 'contact form', 'submissions', 'messages'],
    desc: 'lists the lead enquiries submitted through the website contact form (name, email, org, phone, message, received time).',
    count: async () => ({ total: (await listLeads()).length, published: null, noun: 'lead enquiries' }),
    recent: async () => (await listLeads()).slice(0, 3).map((x) => `${x.name || 'Unknown'} (${x.email || 'no email'})`),
  },
  {
    key: 'users', href: '/admin/users', label: 'Manage Users',
    keywords: ['user', 'users', 'manage users', 'customer', 'customers', 'account', 'accounts', 'registration', 'registrations', 'registered', 'member', 'members'],
    desc: 'lists the customer accounts registered from the public website (/account) — you can create users, rename them, reset passwords, enable/disable or delete accounts from here.',
    count: async () => ({ total: (await listCustomers()).length, published: null, noun: 'registered users' }),
    recent: async () => (await listCustomers()).slice(0, 3).map((x) => `${x.name || 'No name'} (${x.email})`),
  },
];

const SECTION_BY_KEY = Object.fromEntries(ADMIN_SECTIONS.map((s) => [s.key, s]));

const GENERAL = [
  {
    re: /^(hi|hello|hey|howdy|yo|greetings|hiya)\b[\s!.,?]*$/i,
    reply: 'Hello! I\u2019m the ELAI Admin Assistant. Ask me anything specific about the admin panel — for example \u201cHow many case studies are published?\u201d, \u201cShow me recent leads\u201d or \u201cDoes user john@example.com exist?\u201d',
  },
  {
    re: /\b(who are you|what are you|are you (a )?(human|person|real|bot|ai))\b/i,
    reply: 'I\u2019m the ELAI Admin Assistant — an AI helper for the admin panel. I answer specific questions about admin sections and live admin data: counts, recent items, user lookups and more.',
  },
  {
    re: /^(bye|goodbye|good bye|see you|see ya|gtg|good\s?night)\b[\s!.,?]*$/i,
    reply: 'Goodbye! Come back anytime you need help with the admin panel.',
  },
  {
    re: /\b(thank you|thanks|thankyou)\b/i,
    reply: 'You\u2019re welcome! Anything else about the admin panel I can help with?',
  },
];

function generalReply(message) {
  for (const rule of GENERAL) {
    if (rule.re.test(message)) return rule.reply;
  }
  return null;
}

/** Match a message to one or more admin sections by keyword. */
function matchSections(message) {
  const text = String(message || '').toLowerCase();
  const tokens = text.split(/[^a-z0-9]+/).filter(Boolean);
  const scored = ADMIN_SECTIONS.map((s) => {
    let score = 0;
    for (const kw of s.keywords) {
      if (text.includes(kw)) score += kw.includes(' ') ? 3 : 2;
    }
    for (const t of tokens) {
      for (const kw of s.keywords) {
        if (kw.startsWith(t) && t.length >= 3) score += 1;
      }
    }
    return { section: s, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  return scored.map((x) => x.section);
}

async function countLine(section) {
  const c = await section.count();
  if (c.published === null || c.published === undefined) {
    return `${c.noun.charAt(0).toUpperCase() + c.noun.slice(1)}: ${c.total} total.`;
  }
  return `${c.noun.charAt(0).toUpperCase() + c.noun.slice(1)}: ${c.published} published / ${c.total} total.`;
}

async function recentLines(section) {
  if (typeof section.recent !== 'function') return null;
  const items = await section.recent();
  if (!items.length) return null;
  return items.map((x) => `\u2022 ${x}`).join('\n');
}

function suggestionsFor(sections) {
  if (sections.length) {
    const s = sections[0];
    const out = [`How many ${s.label.toLowerCase()} are there?`];
    if (typeof s.recent === 'function') out.push(`Show me recent ${s.key === 'users' ? 'users' : s.label.toLowerCase()}`);
    out.push(`What does ${s.label} do?`);
    return out;
  }
  return ['How many leads do I have?', 'Show me recent users', 'What does Case studies do?'];
}

async function overviewReply() {
  const lines = await Promise.all(
    ADMIN_SECTIONS.filter((s) => s.key !== 'dashboard').map(countLine)
  );
  return {
    reply: `Here is your current admin content:\n\n${lines.join('\n')}\n\nAsk me about any section for specifics — e.g. \u201cHow many case studies are published?\u201d or \u201cShow me recent leads\u201d.`,
    suggestions: suggestionsFor([]),
  };
}

/** Look up a specific user by email or name mentioned in the message. */
async function userLookupReply(message) {
  const emailMatch = message.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
  const customers = await listCustomers();
  let found = null;
  if (emailMatch) {
    found = customers.find((c) => String(c.email).toLowerCase() === emailMatch[0].toLowerCase());
  }
  if (!found) {
    const lower = message.toLowerCase();
    found = customers.find((c) => c.name && String(c.name).length >= 3 && lower.includes(String(c.name).toLowerCase()));
  }
  if (!found) return null;
  const status = found.active === 0 ? 'Disabled (cannot log in)' : 'Active';
  return {
    reply: `User found:\n\n\u2022 Email: ${found.email}\n\u2022 Name: ${found.name || '—'}\n\u2022 Status: ${status}\n\u2022 Registered: ${(found.created_at || '').slice(0, 16)}\n\nManage this account (rename, reset password, enable/disable, delete) at /admin/users.`,
    suggestions: ['Show me recent users', 'How many registered users are there?', 'What does Manage Users do?'],
  };
}

/**
 * Produce an assistant reply for an admin-panel question.
 * @param {string} message the user's prompt
 */
export async function adminChatReply(message) {
  const raw = String(message || '').trim().slice(0, 500);
  if (!raw) return { reply: 'Say a little more — I\u2019m listening.', suggestions: suggestionsFor([]) };

  const general = generalReply(raw);
  if (general) return { reply: general, suggestions: suggestionsFor([]) };

  const text = raw.toLowerCase();
  const sections = matchSections(raw);
  const top = sections[0] || null;

  // User lookup: an email or known name in the message.
  if (/\b(user|account|customer|member|login|exists|find|look up|lookup)\b/i.test(raw) || raw.includes('@')) {
    const lookup = await userLookupReply(raw);
    if (lookup) return lookup;
  }

  // Recent / latest items.
  if (/\b(recent|latest|newest|last|most recent)\b/i.test(raw) && top && typeof top.recent === 'function') {
    const recent = await recentLines(top);
    if (recent) {
      return {
        reply: `Most recent ${top.key === 'users' ? 'users' : top.label.toLowerCase()}:\n\n${recent}\n\nManage them at ${top.href}.`,
        suggestions: suggestionsFor(sections),
      };
    }
  }

  // Count questions about a specific section.
  if (/\b(how many|count|number of|total)\b/i.test(raw) && top && typeof top.count === 'function') {
    return {
      reply: `${await countLine(top)}\n\nManage them at ${top.href}.`,
      suggestions: suggestionsFor(sections),
    };
  }

  // Overview / all counts.
  if (/\b(overview|summary|status|what do i have|everything|all content|all data)\b/i.test(raw) && !top) {
    return overviewReply();
  }
  if (/\b(how many|count|number of|total)\b/i.test(raw) && !top) {
    return overviewReply();
  }

  // "What does X do" / section explanation.
  if (top && (/\b(what|which|where|how do i|explain|describe|does)\b/i.test(raw) || sections.length === 1)) {
    const more = sections.length > 1
      ? `\n\nRelated sections: ${sections.slice(1, 3).map((s) => s.label).join(', ')}.`
      : '';
    return {
      reply: `${top.label} (${top.href}) ${top.desc}${more}\n\nOpen it from the left-hand admin menu.`,
      suggestions: suggestionsFor(sections),
    };
  }

  // Listing / navigation questions.
  if (/\b(what|which|list|sections|pages|can you do|help|how do i|where)\b/i.test(raw)) {
    return {
      reply: `The ELAI admin panel has these sections:\n\n${ADMIN_SECTIONS.map((s) => `\u2022 ${s.label} (${s.href}) — ${s.desc}`).join('\n')}\n\nAsk me about any section, or \u201cHow many leads do I have?\u201d for live counts.`,
      suggestions: suggestionsFor([]),
    };
  }

  // Fallback — still admin-specific.
  return {
    reply: 'I can help with the admin panel only. Try asking something specific, e.g. \u201cHow many case studies are published?\u201d, \u201cShow me recent leads\u201d, \u201cDoes user john@example.com exist?\u201d or \u201cWhat does Manage Users do?\u201d',
    suggestions: suggestionsFor([]),
  };
}