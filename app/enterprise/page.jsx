import PageChrome from '../../components/PageChrome.jsx';
import SatelliteScene from '../../components/three/SatelliteScene.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Elai Enterprise — Your Private Deployment of Elai',
  description: 'Elai Enterprise is your private deployment of Elai — every satellite capability, tuned to your crops, your workflows and your data. Book an enterprise demo.',
  alternates: { canonical: '/enterprise' },
};

const FARM_MARKERS = [
  { lat: 30.0, lon: 31.2 },
  { lat: 25.8, lon: 68.9 },
  { lat: 17.4, lon: 78.4 },
  { lat: 22.3, lon: 71.6 },
  { lat: 48.7, lon: 19.4 },
  { lat: 31.5, lon: 74.3 },
];

const TAILOR = [
  ['🌍', 'Your crops & geographies', 'Models re-weighted for your crop mix, soils and regions — from a single estate to a national programme.'],
  ['🎨', 'Your workflows & branding', 'Your terminology, KPIs, languages and logo. Alerts route to the right team, on the channels you already use.'],
  ['🔌', 'Your data & systems', 'It plugs into your ERP, procurement, dealer network and BI — it lives inside your stack, not beside it.'],
  ['🔒', 'Your deployment', 'Deployed with your team, your branding, your stack. Not handed over as a generic login.'],
];

const PLANS = [
  {
    name: 'Standard Elai', price: 'Free', unit: 'early access', featured: false,
    features: ['Satellite crop monitoring', 'Stress alerts', 'Field ranking', 'Mobile app access', 'Multi-farm view'],
    cta: { href: '/contact', label: 'Get started free' },
  },
  {
    name: 'Elai Enterprise', price: 'Tailored', unit: 'deployment', featured: true,
    features: ['Everything in Standard', 'Private deployment', 'Crop & region model tuning', 'Your branding & workflows', 'ERP / BI integration', 'Dedicated onboarding'],
    cta: { href: '/contact', label: 'Book an enterprise demo →' },
  },
  {
    name: 'Programme', price: 'National', unit: 'scale', featured: false,
    features: ['Everything in Enterprise', 'National-scale enrolment', 'Procurement-grade reporting', 'Custom API contracts', 'Season-long programmes'],
    cta: { href: '/contact', label: 'Talk to us' },
  },
];

export default function EnterprisePage() {
  const settings = getSettings();

  return (
    <PageChrome
      settings={settings}
      eyebrow="Introducing"
      title="Elai Enterprise"
      lead="It's your private deployment of Elai — every satellite capability, tuned to your crops, your workflows and your data."
      canvas={<div className="three-hero"><SatelliteScene markers={FARM_MARKERS} /></div>}
    >
      {/* What is it */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow reveal">The idea behind it</p>
          <h2 className="reveal">It's Elai at full power — shaped to one operation. Yours.</h2>
          <p className="section-sub reveal">
            The same satellite brain that watches 100K+ farms a week — re-tooled, re-branded and wired into your business.
          </p>
          <div className="cap-grid" style={{ marginTop: 48 }}>
            {TAILOR.map(([icon, title, body], i) => (
              <article key={title} className={`cap-card reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                <span className="cap-icon" aria-hidden="true">{icon}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Live globe */}
      <section className="section" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="split">
            <div className="reveal">
              <p className="section-eyebrow">Estate console · live</p>
              <h2>Acres watched, from anywhere on Earth.</h2>
              <p className="section-sub" style={{ marginTop: 18 }}>
                Enterprise deployments watch tens of thousands of acres continuously. Drag the globe — every glowing marker is a programme ELAI already runs or is onboarding now.
              </p>
              <div className="console" style={{ marginTop: 28 }} role="img" aria-label="Estate console showing live monitoring metrics">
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
              </div>
            </div>
            <div className="reveal reveal-d2">
              <div className="three-band" style={{ height: 560 }}>
                <SatelliteScene markers={FARM_MARKERS} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow reveal">Make Elai yours</p>
          <h2 className="reveal">It's Elai. but more — or less — that depends on you.</h2>
          <div className="plan-grid">
            {PLANS.map((p, i) => (
              <div key={p.name} className={`plan-card reveal reveal-d${Math.min((i % 4) + 1, 4)}${p.featured ? ' featured' : ''}`}>
                {p.featured && <span className="plan-tag">Most popular</span>}
                <div className="plan-name">{p.name}</div>
                <div className="plan-price">{p.price} <span>/ {p.unit}</span></div>
                <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <a href={p.cta.href} className={`btn ${p.featured ? 'btn-primary' : 'btn-ghost'} btn-sm`} style={{ alignSelf: 'flex-start' }}>{p.cta.label}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ background: 'var(--bg-2)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="reveal" style={{ marginInline: 'auto' }}>Deployed with your team. Not handed over as a login.</h2>
          <div style={{ marginTop: 32 }} className="reveal">
            <a href="/contact" className="btn btn-primary">Book an enterprise demo →</a>
          </div>
        </div>
      </section>
    </PageChrome>
  );
}
