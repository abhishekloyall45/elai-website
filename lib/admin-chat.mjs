import {
  getSettings, listStats, listCaseStudies, listCapabilities, listPosts, listPages, listFaqs, listLeads, listCustomers,
} from './db.mjs';

/**
 * ELAI Admin Assistant — answers questions about the admin panel itself:
 * its sections, what each does, and live counts from the admin-managed data.
 * This bot is specific to admin functionality and admin data only (it does
 * not answer public website / farming questions).
 */

const ADMIN_SECTIONS = [
  {
    href: '/admin', label: 'Dashboard',
    keywords: ['dashboard', 'home', 'overview', 'summary', 'main', 'landing', 'start'],
    desc: 'shows a content overview — how many stats, case studies, capabilities, news posts, CMS pages, FAQs and leads exist, plus the latest leads.',
  },
  {
    href: '/admin/settings', label: 'Site settings & SEO',
    keywords: ['settings', 'setting', 'seo', 'meta', 'title', 'description', 'keywords', 'tagline', 'hero', 'headline', 'contact email', 'company name', 'copyright', 'social', 'linkedin', 'youtube', 'google play'],
    desc: 'edits the site-wide settings: site name, tagline, hero headline/sub, contact email, company name, copyright, social links, and the SEO title/description/keywords.',
  },
  {
    href: '/admin/stats', label: 'Impact stats',
    keywords: ['stats', 'stat', 'impact', 'numbers', 'metrics', 'figures', 'counters'],
    desc: 'manages the impact-stat numbers shown on the site (value, label, description, order, published).',
  },
  {
    href: '/admin/cases', label: 'Case studies',
    keywords: ['case', 'cases', 'case study', 'case studies', 'study', 'studies', 'crop', 'crops', 'region', 'quote', 'testimonial', 'metrics'],
    desc: 'manages the case studies (crop, region, summary, quote, three metrics, image, order, published).',
  },
  {
    href: '/admin/capabilities', label: 'AI capabilities',
    keywords: ['capabilit', 'capabilities', 'capability', 'features', 'feature', 'ai capabilities'],
    desc: 'manages the AI-capability cards (icon, title, description, order, published).',
  },
  {
    href: '/admin/posts', label: 'News posts',
    keywords: ['post', 'posts', 'news', 'blog', 'article', 'articles', 'announcement'],
    desc: 'manages news/blog posts (slug, title, excerpt, body, category, image, published date, published).',
  },
  {
    href: '/admin/pages', label: 'CMS pages',
    keywords: ['page', 'pages', 'cms', 'content page', 'static page'],
    desc: 'manages the CMS pages (slug, title, eyebrow, intro, body, SEO title/description, published).',
  },
  {
    href: '/admin/faqs', label: 'FAQs',
    keywords: ['faq', 'faqs', 'question', 'questions', 'answer', 'answers'],
    desc: 'manages the FAQ entries (question, answer, category, order, published).',
  },
  {
    href: '/admin/leads', label: 'Leads',
    keywords: ['lead', 'leads', 'enquiry', 'enquiries', 'inquiry', 'inquiries', 'contact form', 'submissions', 'messages'],
    desc: 'lists the lead enquiries submitted through the website contact form (name, email, org, phone, message, received time).',
  },
  {
    href: '/admin/users', label: 'Manage Users',
    keywords: ['user', 'users', 'manage users', 'customer', 'customers', 'account', 'accounts', 'registration', 'registrations', 'registered', 'member', 'members'],
    desc: 'lists the customer accounts registered from the public website (/account) — you can reset a user\u2019s password or delete an account from here.',
  },
];

const GENERAL = [
  {
    re: /^(hi|hello|hey|howdy|yo|greetings|hiya)\b[\s!.,?]*$/i,
    reply: 'Hello! I\u2019m the ELAI Admin Assistant. Ask me about the admin panel — for example \u201cHow do I add a case study?\u201d or \u201cHow many leads do I have?\u201d',
  },
  {
    re: /\b(who are you|what are you|are you (a )?(human|person|real|bot|ai))\b/i,
    reply: 'I\u2019m the ELAI Admin Assistant — an AI helper for the admin panel. I can explain what each admin section does and report live counts from your admin-managed content.',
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
  return scored.slice(0, 3).map((x) => x.section);
}

/** Live counts from the admin-managed data tables. */
function liveDataLines() {
  const stats = listStats(false);
  const cases = listCaseStudies(false);
  const caps = listCapabilities(false);
  const posts = listPosts(false);
  const pages = listPages(false);
  const faqs = listFaqs(false);
  const leads = listLeads();
  const customers = listCustomers();
  const settings = getSettings();
  const pub = (arr) => `${arr.filter((x) => x.published).length} published / ${arr.length} total`;
  return [
    `Impact stats: ${pub(stats)}`,
    `Case studies: ${pub(cases)}`,
    `AI capabilities: ${pub(caps)}`,
    `News posts: ${pub(posts)}`,
    `CMS pages: ${pub(pages)}`,
    `FAQs: ${pub(faqs)}`,
    `Lead enquiries: ${leads.length} received`,
    `Registered users: ${customers.length} accounts`,
    `Site settings: ${Object.keys(settings).length} keys configured`,
  ];
}

function sectionLines(sections) {
  return sections.map((s) => `\u2022 ${s.label} (${s.href}) — ${s.desc}`);
}

function suggestionsFor(sections) {
  if (sections.length) {
    return sections.slice(0, 3).map((s) => `What does ${s.label} do?`);
  }
  return ['How many leads do I have?', 'What does Case studies do?', 'How do I add a news post?'];
}

/**
 * Produce an assistant reply for an admin-panel question.
 * @param {string} message the user's prompt
 */
export function adminChatReply(message) {
  const raw = String(message || '').trim().slice(0, 500);
  if (!raw) return { reply: 'Say a little more — I\u2019m listening.', suggestions: suggestionsFor([]) };

  const general = generalReply(raw);
  if (general) return { reply: general, suggestions: suggestionsFor([]) };

  const sections = matchSections(raw);
  const text = raw.toLowerCase();

  // Data / count questions.
  const wantsCounts = /\b(how many|count|number of|total|overview|summary|status|what do i have|what.*exist)\b/i.test(raw);
  if (wantsCounts) {
    const lines = liveDataLines();
    return {
      reply: `Here is your current admin content:\n\n${lines.join('\n')}`,
      suggestions: suggestionsFor(sections),
    };
  }

  // Specific section questions.
  if (sections.length) {
    const top = sections[0];
    const more = sections.length > 1
      ? `\n\nRelated sections: ${sections.slice(1).map((s) => s.label).join(', ')}.`
      : '';
    return {
      reply: `${top.label} (${top.href}) ${top.desc}${more}\n\nOpen it from the left-hand admin menu.`,
      suggestions: suggestionsFor(sections),
    };
  }

  // Listing / navigation questions.
  if (/\b(what|which|list|sections|pages|can you do|help|how do i|where)\b/i.test(raw)) {
    return {
      reply: `The ELAI admin panel has these sections:\n\n${sectionLines(ADMIN_SECTIONS).join('\n')}\n\nAsk me about any section, or \u201cHow many leads do I have?\u201d for live counts.`,
      suggestions: suggestionsFor([]),
    };
  }

  // Fallback — still admin-specific.
  return {
    reply: 'I can help with the admin panel only. Try asking about a section (Dashboard, Site settings & SEO, Impact stats, Case studies, AI capabilities, News posts, CMS pages, FAQs, Leads) or \u201cHow many leads do I have?\u201d',
    suggestions: suggestionsFor([]),
  };
}