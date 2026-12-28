import { listPosts, listPages } from '../lib/db.mjs';

const RESERVED = new Set(['admin', 'api', 'news', 'app', 'contact', 'privacy', 'terms', 'ai-platform', 'enterprise', 'solutions', 'pricing']);

export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://elai.app';
  const now = new Date();

  const staticRoutes = [
    { path: '', priority: 1, changeFrequency: 'weekly' },
    { path: '/app', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/solutions', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/ai-platform', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/enterprise', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/pricing', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/news', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/contact', priority: 0.8, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  ].map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const posts = (await listPosts(true)).map((p) => {
    const d = new Date(p.published_at);
    return {
      url: `${base}/news/${p.slug}`,
      lastModified: isNaN(d.getTime()) ? now : d,
      changeFrequency: 'monthly',
      priority: 0.6,
    };
  });

  const pages = (await listPages(true))
    .filter((p) => !RESERVED.has(p.slug))
    .map((p) => ({
      url: `${base}/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    }));

  return [...staticRoutes, ...posts, ...pages];
}