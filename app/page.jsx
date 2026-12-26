import Link from 'next/link';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import Reveal from '../components/Reveal.jsx';
import HeroCanvas from '../components/HeroCanvas.jsx';
import StatCard from '../components/StatCard.jsx';
import Globe3D from '../components/Globe3D.jsx';
import ContactForm from '../components/ContactForm.jsx';
import HeroField3D from '../components/three/HeroField3D.jsx';
import NeuralScene from '../components/three/NeuralScene.jsx';
import FieldTerrain3D from '../components/three/FieldTerrain3D.jsx';
import TiltCard from '../components/three/TiltCard.jsx';
import { getSiteData } from '../lib/site-data.mjs';
import { PUBLIC_LINKS, PUBLIC_CTA } from '../lib/nav-links.js';
import { listFaqs } from '../lib/db.mjs';

export const revalidate = 60;

// Farm locations for the 3D globe (lat, lon) — matches case study regions
const FARM_MARKERS = [
  { lat: 30.0, lon: 31.2, label: 'Egypt — Potato' },
  { lat: 25.8, lon: 68.9, label: 'Sanghar — Onion' },
  { lat: 17.4, lon: 78.4, label: 'Telangana — Rice' },
  { lat: 22.3, lon: 71.6, label: 'Gujarat — Groundnut' },
  { lat: 48.7, lon: 19.4, label: 'Slovakia — Maize' },
  { lat: 31.5, lon: 74.3, label: 'Punjab — Wheat' },
];

function jsonLd(data) {
  return { __html: JSON.stringify(data) };
}

export default async function Home() {
  const { settings, stats, cases, caps, posts } = await getSiteData();
  const faqs = await listFaqs(true);

  const navLinks = PUBLIC_LINKS;

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ELAI',
    legalName: settings.company_name || 'ELAI Agritech Pvt. Ltd.',
    url: 'https://elai.app',
    email: settings.contact_email || 'info@elai.app',
    sameAs: [settings.linkedin_url, settings.youtube_url].filter(Boolean),
    slogan: settings.tagline,
    description: settings.seo_description,
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (faqs.length ? faqs : [
      {
        question: 'What is ELAI?',
        answer: 'ELAI is an end-to-end crop intelligence platform. It combines satellite crop monitoring, deep-learning yield prediction and pest & nutrient stress alerts into a single platform trusted since 2020.',
      },
      {
        question: 'How early does ELAI detect crop stress?',
        answer: 'ELAI flags chip-quality and yield risk up to 45 days ahead of harvest. Top farms act on stress alerts within a median of 48 hours — before damage spreads.',
      },
      {
        question: 'Which crops has ELAI been proven on?',
        answer: 'Potato (Egypt), white onion (Sanghar), rice (Telangana), maize (Slovakia), plus active groundnut and wheat programmes. Farm models have been tested across 100K+ variations of geography, crop and soil type.',
      },
      {
        question: 'How do I enrol my farm?',
        answer: 'Free early access is open now — register for a demo through the contact form on this page and your farm is onboarded in minutes with a full data layer ready before the season starts.',
      },
    ]).map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'ELAI',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Android, Web',
    description: settings.seo_description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free early access' },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(orgJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(softwareJsonLd)} />

      <Nav links={navLinks} cta={PUBLIC_CTA} />

      <main id="hero">
        {/* ---------- HERO ---------- */}
        <section className="hero" aria-label="Introduction">
          <HeroCanvas />
          <div className="three-hero"><HeroField3D /></div>
          <div className="hero-content container">
            <span className="hero-eyebrow">End-to-end crop intelligence — field to fryer</span>
            <h1>{settings.hero_headline || 'more than you think…'}</h1>
            <p className="lead">{settings.hero_sub}</p>
            <div className="hero-actions">
              <a href="/contact" className="btn btn-primary">{settings.hero_cta_primary || 'Try It Now'}</a>
              <a href="/ai-platform" className="btn btn-ghost">{settings.hero_cta_secondary || 'See how it works'}</a>
            </div>
          </div>
          <span className="scroll-hint" aria-hidden="true">Scroll to explore ↓</span>
        </section>

        {/* ---------- MARQUEE ---------- */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <span key={k}>
                Cloud-aware monitoring &nbsp;·&nbsp; Deep-learning model, ground-truthed since 2020 &nbsp;·&nbsp;
                Easy-integrate API suite &nbsp;·&nbsp; Quality proven before yield prediction &nbsp;·&nbsp;
                One source of truth, field to fryer &nbsp;·&nbsp;
              </span>
            ))}
          </div>
        </div>

        {/* ---------- IMPACT STATS ---------- */}
        <section id="impact" className="section">
          <div className="container">
            <p className="section-eyebrow reveal">Proven on the ground</p>
            <h2 className="reveal">The numbers other platforms simply can&apos;t show you.</h2>
            <div className="stats-grid">
              {stats.map((s, i) => (
                <StatCard key={s.id} stat={s} delayClass={`reveal-d${Math.min(i + 1, 4)}`} />
              ))}
            </div>
          </div>
        </section>
        {/* ---------- CASE STUDIES ---------- */}
        <section id="cases" className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">Field-proven, season after season</p>
            <h2 className="reveal">Innovative. Proven. Elai.</h2>
            <p className="section-sub reveal">
              Meet the farms where ELAI already changed the outcome, one crop at a time.
            </p>
            <div className="case-list">
              {cases.map((c, i) => (
                <article key={c.id} className={`case-card reveal ${i % 2 ? 'reveal-d1' : ''}`}>
                  <div className="case-body">
                    <span className="case-eyebrow">{c.eyebrow}</span>
                    <h3>{c.title}</h3>
                    <p className="case-summary">{c.summary}</p>
                    {c.quote && (
                      <blockquote className="case-quote">
                        &ldquo;{c.quote}&rdquo;
                        {c.quote_author && <cite>— {c.quote_author}</cite>}
                      </blockquote>
                    )}
                    <div className="case-metrics">
                      {c.metric_1_value && <div className="case-metric"><b>{c.metric_1_value}</b><span>{c.metric_1_label}</span></div>}
                      {c.metric_2_value && <div className="case-metric"><b>{c.metric_2_value}</b><span>{c.metric_2_label}</span></div>}
                      {c.metric_3_value && <div className="case-metric"><b>{c.metric_3_value}</b><span>{c.metric_3_label}</span></div>}
                    </div>
                  </div>
                  <div className="case-visual">
                    <span className={`case-status ${c.status}`}>{c.status === 'proven' ? '✓ Proven' : '● Enrolment open'}</span>
                    {c.image_url ? (
                      <img src={c.image_url} alt={`${c.crop} programme in ${c.region} monitored by ELAI satellite intelligence`} loading="lazy" />
                    ) : (
                      <FieldPattern crop={c.crop} region={c.region} />
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- AI PLATFORM ---------- */}
        <section id="ai" className="section">
          <div className="container">
            <p className="section-eyebrow reveal">The ELAI AI Platform</p>
            <h2 className="reveal">Your farm finally has a brain.</h2>
            <p className="section-sub reveal">Five capabilities. One mind. Ask it anything.</p>
            <div className="three-band reveal" style={{ marginTop: 40 }}>
              <NeuralScene />
            </div>
            <div className="cap-grid">
              {caps.map((c, i) => (
                <TiltCard key={c.id} className={`reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                  <article className="cap-card">
                    <span className="cap-icon" aria-hidden="true">{c.icon}</span>
                    <h3>{c.title}</h3>
                    <p>{c.description}</p>
                  </article>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>
        {/* ---------- ENTERPRISE + GLOBE ---------- */}
        <section id="enterprise" className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">Introducing</p>
            <h2 className="reveal">Elai Enterprise — it&apos;s Elai. but more, or less, that depends on you.</h2>
            <div className="split" style={{ marginTop: 48 }}>
              <div className="reveal">
                <p className="section-sub" style={{ marginTop: 0 }}>
                  Your private deployment of Elai — every satellite capability, tuned to your crops,
                  your workflows and your data. The same deep-learning engine behind 100K+ tested farm
                  model variations — re-tooled, re-branded and wired into your business.
                </p>
                <div className="feature-list">
                  <div className="feature-item">
                    <span className="fi-icon" aria-hidden="true">🌍</span>
                    <div><h4>Your crops &amp; geographies</h4><p>Models re-weighted for your crop mix, soils and regions — from a single estate to a national programme.</p></div>
                  </div>
                  <div className="feature-item">
                    <span className="fi-icon" aria-hidden="true">🎨</span>
                    <div><h4>Your workflows &amp; branding</h4><p>Your terminology, KPIs, languages and logo. Alerts route to the right team, on the channels you already use.</p></div>
                  </div>
                  <div className="feature-item">
                    <span className="fi-icon" aria-hidden="true">🔌</span>
                    <div><h4>Your data &amp; systems</h4><p>It plugs into your ERP, procurement, dealer network and BI — it lives inside your stack, not beside it.</p></div>
                  </div>
                </div>
                <div style={{ marginTop: 28 }}>
                  <a href="/enterprise" className="btn btn-primary">Book an enterprise demo →</a>
                </div>
              </div>
              <div className="reveal reveal-d2">
                <div className="console" role="img" aria-label="Estate console showing live monitoring metrics">
                  <div className="console-head">
                    <span className="c-dot" style={{ background: '#ff6b6b' }} />
                    <span className="c-dot" style={{ background: '#ffc857' }} />
                    <span className="c-dot" style={{ background: '#3ddc84' }} />
                    <span className="console-title">ESTATE CONSOLE</span>
                    <span className="console-live">LIVE</span>
                  </div>
                  <div className="console-row"><span className="k">Acres watched</span><span className="v">48,210</span></div>
                  <div className="console-row"><span className="k">Active alerts</span><span className="v">7</span></div>
                  <div className="console-row"><span className="k">Avg NDVI</span><span className="v">0.78</span></div>
                  <div className="console-row"><span className="k">Yield trend</span><span className="v">▲ +12.4%</span></div>
                  <div className="console-bar"><i style={{ width: '78%' }} /></div>
                  <div className="console-bar"><i style={{ width: '62%' }} /></div>
                  <div className="console-bar"><i style={{ width: '88%' }} /></div>
                </div>
                <Globe3D markers={FARM_MARKERS} />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- NEWS ---------- */}
        <section id="news" className="section">
          <div className="container">
            <p className="section-eyebrow reveal">Latest from ELAI</p>
            <h2 className="reveal">more than you think…</h2>
            <p className="section-sub reveal"><Link href="/news" style={{ color: 'var(--green)' }}>View all news →</Link></p>
            <div className="news-grid">
              {posts.map((p, i) => (
                <article key={p.id} className={`news-card reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                  <div className="news-visual">
                    {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" />}
                  </div>
                  <div className="news-body">
                    <span className="news-cat">{p.category}</span>
                    <h3>{p.title}</h3>
                    <p>{p.excerpt}</p>
                    <time className="news-date" dateTime={p.published_at}>
                      {new Date(p.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </time>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CONTACT ---------- */}
        <section id="contact" className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">Free early access — open now</p>
            <h2 className="reveal">Be among the first to give your farm a brain.</h2>
            <p className="section-sub reveal">Enrol your farm in minutes. Full satellite coverage from sowing through to harvest.</p>
            <ContactForm email={settings.contact_email} />
          </div>
        </section>
      </main>

      <Footer settings={settings} />
      <Reveal />
    </>
  );
}

/** Decorative SVG field pattern used when a case study has no image */
function FieldPattern({ crop, region }) {
  return (
    <>
      <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
        style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="fg" cx="70%" cy="30%">
            <stop offset="0%" stopColor="rgba(61,220,132,0.25)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#fg)" />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={200 + (i - 6) * 8} y1={110} x2={200 + (i - 6) * 90} y2={320}
            stroke="rgba(61,220,132,0.18)" strokeWidth="1" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={130 + i * i * 8 + i * 14} x2="400" y2={130 + i * i * 8 + i * 14}
            stroke="rgba(61,220,132,0.10)" strokeWidth="1" />
        ))}
        <circle cx="290" cy="70" r="26" fill="none" stroke="rgba(184,243,107,0.5)" strokeWidth="1.5" strokeDasharray="4 5" />
        <circle cx="290" cy="70" r="4" fill="#b8f36b" />
      </svg>
      <div className="field-pattern-label">
        {(crop || 'FIELD').toUpperCase()} · {(region || '').toUpperCase()}
      </div>
    </>
  );
}