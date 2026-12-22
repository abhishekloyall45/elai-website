import AdminShell from '../admin-shell.jsx';
import { getSettings } from '../../../lib/db.mjs';
import SettingsForm from './settings-form.jsx';

export const metadata = { title: 'Site Settings — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

const GROUPS = [
  {
    title: 'Brand & Hero',
    keys: [
      ['site_name', 'Site name'],
      ['tagline', 'Tagline'],
      ['hero_headline', 'Hero headline'],
      ['hero_sub', 'Hero sub-headline'],
      ['hero_cta_primary', 'Hero primary CTA label'],
      ['hero_cta_secondary', 'Hero secondary CTA label'],
    ],
  },
  {
    title: 'SEO & AEO',
    hint: 'These values drive the page <title>, meta description, keywords and Open Graph tags. AEO-friendly answers are embedded as FAQPage structured data.',
    keys: [
      ['seo_title', 'SEO title (≤ 60 chars ideal)'],
      ['seo_description', 'Meta description (≤ 160 chars ideal)'],
      ['seo_keywords', 'Meta keywords (comma separated)'],
    ],
  },
  {
    title: 'Contact & Social',
    keys: [
      ['contact_email', 'Contact email'],
      ['company_name', 'Company legal name'],
      ['copyright', 'Copyright line'],
      ['linkedin_url', 'LinkedIn URL'],
      ['youtube_url', 'YouTube URL'],
      ['google_play_url', 'Google Play URL'],
    ],
  },
];

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <AdminShell active="/admin/settings">
      <h1>Site settings &amp; SEO</h1>
      <p className="sub">Every field below is rendered live on the public site.</p>
      {GROUPS.map((g) => (
        <div className="admin-card" key={g.title}>
          <h3>{g.title}</h3>
          {g.hint && <p className="sub" style={{ marginBottom: 16 }}>{g.hint}</p>}
          <SettingsForm group={g.title} keys={g.keys} settings={settings} />
        </div>
      ))}
    </AdminShell>
  );
}
