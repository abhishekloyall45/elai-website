import PageChrome from '../../components/PageChrome.jsx';
import WeatherSphere3D from '../../components/three/WeatherSphere3D.jsx';
import { getSettings, listFaqs } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Plans & Pricing — ELAI Crop Intelligence',
  description: 'ELAI pricing: free early access for farms, tailored Enterprise deployments and national-scale Programmes. No hardware, minutes-per-farm enrolment.',
  alternates: { canonical: '/pricing' },
};

const PLANS = [
  {
    name: 'Standard', price: 'Free', unit: 'early access', featured: false,
    tagline: 'Everything a farm needs to see itself from space.',
    features: [
      'Satellite crop monitoring & NDVI trends',
      'Pest & nutrient stress alerts',
      'Field ranking across your cohort',
      'Yield forecast vs actual tracking',
      'Web workspace + mobile browser',
      'CSV exports (farms, alerts, yields, season report)',
    ],
    cta: { href: '/account', label: 'Create free account' },
  },
  {
    name: 'Enterprise', price: 'Tailored', unit: 'private deployment', featured: true,
    tagline: 'The full engine, shaped to one operation.',
    features: [
      'Everything in Standard',
      'Private deployment & your branding',
      'Crop & region model tuning',
      'ERP / procurement / BI integration',
      'API keys & usage monitoring',
      'Team roles & activity log',
      'Dedicated onboarding',
    ],
    cta: { href: '/contact', label: 'Book an enterprise demo →' },
  },
  {
    name: 'Programme', price: 'National', unit: 'scale', featured: false,
    tagline: 'For FPOs, exporters and government programmes.',
    features: [
      'Everything in Enterprise',
      'National-scale farm enrolment',
      'Procurement-grade traceability',
      'Custom API contracts & SLAs',
      'Season-long programme management',
      'Multi-region reporting',
    ],
    cta: { href: '/contact', label: 'Talk to us' },
  },
];

const COMPARISON = [
  ['Satellite monitoring', '✓', '✓', '✓'],
  ['Stress alerts + 48h window', '✓', '✓', '✓'],
  ['Field ranking', '✓', '✓', '✓'],
  ['Yield forecast vs actual', '✓', '✓', '✓'],
  ['CSV exports', '✓', '✓', '✓'],
  ['API access', '—', '✓', '✓'],
  ['Team roles & activity log', '—', '✓', '✓'],
  ['Private deployment & branding', '—', '✓', '✓'],
  ['Model tuning per crop/region', '—', '✓', '✓'],
  ['National-scale enrolment', '—', '—', '✓'],
  ['Custom API contracts & SLAs', '—', '—', '✓'],
];

export default async function PricingPage() {
  const settings = await getSettings();
  const faqs = await listFaqs(true);
  const pricingFaqs = faqs.filter((f) => ['Pricing', 'General', 'Integrations'].includes(f.category)).slice(0, 6);

  return (
    <PageChrome
      settings={settings}
      eyebrow="Plans & pricing"
      title="Free to start. Tailored to scale."
      lead="No hardware, no per-sensor pricing, no surprises. Start free today; move up only when your operation demands it."
      canvas={<div className="three-hero"><WeatherSphere3D /></div>}
    >
      {/* Plan cards */}
      <section className="section">
        <div className="container">
          <div className="plan-grid">
            {PLANS.map((p, i) => (
              <div key={p.name} className={`plan-card reveal reveal-d${Math.min((i % 4) + 1, 4)}${p.featured ? ' featured' : ''}`}>
                {p.featured && <span className="plan-tag">Most popular</span>}
                <div className="plan-name">{p.name}</div>
                <div className="plan-price">{p.price} <span>/ {p.unit}</span></div>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.92rem', margin: 0 }}>{p.tagline}</p>
                <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <a href={p.cta.href} className={`btn ${p.featured ? 'btn-primary' : 'btn-ghost'} btn-sm`}>{p.cta.label}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="section" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <p className="section-eyebrow reveal">Side by side</p>
          <h2 className="reveal">What each plan includes.</h2>
          <div className="reveal" style={{ marginTop: 32, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', minWidth: 560 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-strong)', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>Capability</th>
                  <th style={{ padding: '12px 14px' }}>Standard</th>
                  <th style={{ padding: '12px 14px' }}>Enterprise</th>
                  <th style={{ padding: '12px 14px' }}>Programme</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map(([feature, a, b, c]) => (
                  <tr key={feature} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', color: 'var(--text-dim)' }}>{feature}</td>
                    <td style={{ padding: '12px 14px', color: a === '✓' ? 'var(--green)' : 'var(--text-faint)' }}>{a}</td>
                    <td style={{ padding: '12px 14px', color: b === '✓' ? 'var(--green)' : 'var(--text-faint)' }}>{b}</td>
                    <td style={{ padding: '12px 14px', color: c === '✓' ? 'var(--green)' : 'var(--text-faint)' }}>{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing FAQ */}
      {pricingFaqs.length > 0 && (
        <section className="section">
          <div className="container">
            <p className="section-eyebrow reveal">Questions</p>
            <h2 className="reveal">Before you ask.</h2>
            <div className="faq-list">
              {pricingFaqs.map((f, i) => (
                <details className={`faq-item reveal reveal-d${Math.min((i % 4) + 1, 4)}`} key={f.id} open={i === 0}>
                  <summary>{f.question}</summary>
                  <div className="faq-answer">{f.answer}</div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section" style={{ background: 'var(--bg-2)' }}>
        <div className="container section-cta">
          <h2 className="reveal">The cheapest line item is the one you don't spend.</h2>
          <p className="section-sub reveal">Free early access is open now — enrol your farm in minutes.</p>
          <div className="cta-actions reveal">
            <a href="/account" className="btn btn-primary">Get started free →</a>
            <a href="/contact" className="btn btn-ghost">Talk about Enterprise</a>
          </div>
        </div>
      </section>
    </PageChrome>
  );
}