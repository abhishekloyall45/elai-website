import { notFound } from 'next/navigation';
import PageChrome from '../../components/PageChrome.jsx';
import HeroField3D from '../../components/three/HeroField3D.jsx';
import { getSettings, getPageBySlug, listPages, listFaqs } from '../../lib/db.mjs';

export const revalidate = 60;

const RESERVED = new Set(['admin', 'api', 'news', 'app', 'contact', 'privacy', 'terms', 'ai-platform', 'enterprise', 'solutions', 'pricing']);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) return { title: 'Not found — ELAI' };
  return {
    title: page.seo_title || `${page.title} — ELAI`,
    description: page.seo_description || page.intro || '',
    alternates: { canonical: `/${page.slug}` },
  };
}

export async function generateStaticParams() {
  const pages = await listPages(true);
  return pages
    .filter((p) => !RESERVED.has(p.slug))
    .map((p) => ({ slug: p.slug }));
}

function bodyToBlocks(body) {
  return String(body || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
}

export default async function CmsPage({ params }) {
  const { slug } = await params;
  if (RESERVED.has(slug)) notFound();
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  const settings = await getSettings();
  const faqs = slug === 'faq' ? await listFaqs(true) : [];

  return (
    <PageChrome
      settings={settings}
      eyebrow={page.eyebrow}
      title={page.title}
      lead={page.intro}
      canvas={<div className="three-hero"><HeroField3D /></div>}
    >
      {faqs.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="faq-list">
              {faqs.map((f, i) => (
                <details className={`faq-item reveal reveal-d${Math.min((i % 4) + 1, 4)}`} key={f.id} open={i === 0}>
                  <summary>{f.question}</summary>
                  <div className="faq-answer">{f.answer}</div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="section">
        <div className="container prose">
          {bodyToBlocks(page.body).map((block, i) => <p key={i}>{block}</p>)}
        </div>
      </section>
    </PageChrome>
  );
}
