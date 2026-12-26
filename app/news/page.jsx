import Link from 'next/link';
import PageChrome from '../../components/PageChrome.jsx';
import HeroField3D from '../../components/three/HeroField3D.jsx';
import YieldBars3D from '../../components/three/YieldBars3D.jsx';
import { getSettings, listPosts } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: "What's New — ELAI News & Updates",
  description: 'Latest from ELAI: product announcements, programme results and crop intelligence insights.',
  alternates: { canonical: '/news' },
};

export default async function NewsIndexPage() {
  const settings = await getSettings();
  const posts = await listPosts(true);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: posts.map((p, i) => ({
      '@type': 'ListItem', position: i + 1, url: `https://elai.app/news/${p.slug}`, name: p.title,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <PageChrome
        settings={settings}
        eyebrow="Latest from ELAI"
        title="more than you think…"
        lead="Announcements, programme results and field intelligence — straight from the platform."
        canvas={<div className="three-hero"><HeroField3D /></div>}
      >
        <section className="section">
          <div className="container">
            {posts.length === 0 ? (
              <p className="section-sub reveal">News is on its way. Check back soon.</p>
            ) : (
              <div className="news-grid">
                {posts.map((p, i) => (
                  <article key={p.id} className={`news-card reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                    <Link href={`/news/${p.slug}`} style={{ display: 'contents' }}>
                      <div className="news-visual">
                        {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" />}
                      </div>
                      <div className="news-body">
                        <span className="news-cat">{p.category || 'Update'}</span>
                        <h3>{p.title}</h3>
                        <p>{p.excerpt}</p>
                        <time className="news-date" dateTime={p.published_at}>
                          {new Date(p.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </time>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">The season in numbers</p>
            <h2 className="reveal">Yields, moving in real time.</h2>
            <div className="three-band reveal" style={{ marginTop: 40 }}>
              <YieldBars3D />
            </div>
          </div>
        </section>
      </PageChrome>
    </>
  );
}
