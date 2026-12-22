import { setSetting } from '../../../lib/db.mjs';
import { readOnlyResponse, isWritable } from '../../../lib/api-guard';

const ALLOWED_GROUPS = ['Brand & Hero', 'SEO & AEO', 'Contact & Social'];
const ALLOWED_KEYS = new Set([
  'site_name', 'tagline', 'hero_headline', 'hero_sub', 'hero_cta_primary', 'hero_cta_secondary',
  'seo_title', 'seo_description', 'seo_keywords',
  'contact_email', 'company_name', 'copyright', 'linkedin_url', 'youtube_url', 'google_play_url',
]);

export async function POST(req) {
  const { group, values } = await req.json().catch(() => ({}));
  if (!ALLOWED_GROUPS.includes(group) || typeof values !== 'object') {
    return Response.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }
  if (!isWritable()) return readOnlyResponse();
  let count = 0;
  for (const [key, value] of Object.entries(values)) {
    if (ALLOWED_KEYS.has(key)) {
      await setSetting(key, String(value).slice(0, 4000));
      count++;
    }
  }
  return Response.json({ ok: true, updated: count });
}