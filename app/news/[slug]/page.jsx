import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageChrome from '../../../components/PageChrome.jsx';
import HeroField3D from '../../../components/three/HeroField3D.jsx';
import { getSettings, getPostBySlug, listPosts } from '../../../lib/db.mjs';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Post not found — ELAI' };
  return {
    title: `${post.title} — ELAI News`,
    description: post.excerpt || post.title,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: 'article' },
  };
}

export async function generateStaticParams() {
  const posts = await listPosts(true);
  return posts.map((p) => ({ slug: p.slug }));
}

function bodyToParagraphs(body) {
  return String(body || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
}

export default async function NewsArticlePage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const settings = await getSettings();
  const others = (await listPosts(true)).filter((p) => p.id !== post.id).slice(0, 3);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    author: { '@type': 'Organization', name: 'ELAI' },
    publisher: { '@type': 'Organization', name: 'ELAI' },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <PageChrome
        settings={settings}
        eyebrow={post.category || 'Update'}
        title={post.title}
        lead={post.excerpt}
        canvas={<div className="three-hero"><HeroField3D /></div>}
      >
        <section className="section">
          <div className="container prose">
            <p className="prose-date">
              <time dateTime={post.published_at}>
                {new Date(post.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </time>
            </p>
            {bodyToParagraphs(post.body).map((para, i) => <p key={i}>{para}</p>)}
            <p style={{ marginTop: 40 }}>
              <Link href="/news" style={{ color: 'var(--green)' }}>← All news</Link>
            </p>
          </div>
        </section>

        {others.length > 0 && (
          <section className="section" style={{ background: 'var(--bg-2)' }}>
            <div className="container">
              <p className="section-eyebrow reveal">Keep reading</p>
              <div className="news-grid">
                {others.map((p, i) => (
                  <article key={p.id} className={`news-card reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                    <Link href={`/news/${p.slug}`} style={{ display: 'contents' }}>
                      <div className="news-body">
                        <span className="news-cat">{p.category || 'Update'}</span>
                        <h3>{p.title}</h3>
                        <p>{p.excerpt}</p>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </PageChrome>
    </>
  );
}
