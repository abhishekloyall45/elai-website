import PageChrome from '../../components/PageChrome.jsx';
import HeroField3D from '../../components/three/HeroField3D.jsx';
import FieldTerrain3D from '../../components/three/FieldTerrain3D.jsx';
import YieldBars3D from '../../components/three/YieldBars3D.jsx';
import Reveal from '../../components/Reveal.jsx';
import ContactForm from '../../components/ContactForm.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'The ELAI App — Crop Intelligence in Your Pocket',
  description: 'The ELAI mobile app puts satellite crop monitoring, stress alerts and field ranking in your pocket. Free early access — enrol your farm in minutes.',
  alternates: { canonical: '/app' },
};

const STEPS = [
  { n: '01', title: 'Enrol your farm', body: 'Onboarding takes minutes per farm. No hardware, no field visits — your boundary is drawn from satellite imagery alone.' },
  { n: '02', title: 'Baseline before sowing', body: 'A full data layer is ready before the season even starts: soil context, historical NDVI, weather exposure and yield potential.' },
  { n: '03', title: 'Watch the season unfold', body: 'Continuous monitoring from sowing through to harvest. Canopy health, growth stage and stress signals update as often as the satellite passes.' },
  { n: '04', title: 'Act inside the 48-hour window', body: 'When an alert fires — thrips, fungal damage, nitrogen depletion — you act before the damage spreads. That is where the 38% yield gap is won.' },
];

const FEATURES = [
  ['🛰️', 'Live field view', 'Every enrolled farm on one ranked map. NDVI trends, growth stage and risk status at a glance.'],
  ['🚨', 'Instant stress alerts', 'Pest and nutrient stress flagged weeks before it hits the ledger — pushed to your phone.'],
  ['📈', 'Yield prediction', 'Deep-learning models ground-truthed since 2020 across 100K+ farm variations.'],
  ['🏆', 'Field ranking', 'One trustworthy view of every farm in your cohort. Grower conversations change overnight.'],
  ['🔌', 'API suite', 'Easy-integrate endpoints for your ERP, procurement and BI stack. Field to fryer, one source of truth.'],
  ['🌍', 'Multi-crop', 'Proven on potato, white onion, rice and maize — with groundnut and wheat programmes live now.'],
];

export default async function AppPage() {
  const settings = await getSettings();

  const appJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'ELAI',
    operatingSystem: 'Android',
    applicationCategory: 'BusinessApplication',
    description: 'Satellite crop monitoring, stress alerts and yield prediction in your pocket.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <PageChrome
        settings={settings}
        eyebrow="The ELAI App"
        title="Corrective action isn't a scramble anymore."
        lead="Your farm finally has a brain — and it fits in your pocket. Satellite intelligence, stress alerts and yield prediction, live from sowing to harvest."
        canvas={<div className="three-hero"><HeroField3D /></div>}
      >
        {/* App mock + features */}
        <section className="section">
          <div className="container">
            <div className="split">
              <div className="reveal" style={{ display: 'flex', justifyContent: 'center' }}>
                <div className="phone" role="img" aria-label="ELAI mobile app showing live field monitoring">
                  <div className="phone-screen">
                    <div className="phone-status"><span>9:41</span><span>📶 📡 🔋</span></div>
                    <div className="phone-body">
                      <div className="phone-app-title">ELAI<span style={{ color: 'var(--green)' }}>.</span></div>
                      <div className="phone-card">
                        <div className="k">Avg NDVI — your farms</div>
                        <div className="v">0.78 ▲</div>
                        <div className="bar"><i style={{ width: '78%' }} /></div>
                      </div>
                      <div className="phone-card">
                        <div className="k">Active alerts</div>
                        <div className="phone-alert"><span className="dot" style={{ background: 'var(--danger)' }} /> Nitrogen stress — Farm 12, act within 48h</div>
                        <div className="phone-alert"><span className="dot" style={{ background: 'var(--amber)' }} /> Canopy thinning — Farm 07</div>
                      </div>
                      <div className="phone-card">
                        <div className="k">Yield forecast</div>
                        <div className="v">40.9 t/ha</div>
                        <div className="bar"><i style={{ width: '88%' }} /></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <p className="section-eyebrow reveal">Five capabilities. One mind.</p>
                <h2 className="reveal">Everything the satellite sees, on your phone.</h2>
                <div className="feature-list" style={{ marginTop: 28 }}>
                  {FEATURES.map(([icon, title, body], i) => (
                    <div className={`feature-item reveal reveal-d${Math.min((i % 4) + 1, 4)}`} key={title}>
                      <span className="fi-icon" aria-hidden="true">{icon}</span>
                      <div><h4>{title}</h4><p>{body}</p></div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 28 }} className="reveal">
                  {settings.google_play_url ? (
                    <a href={settings.google_play_url} className="store-badge" target="_blank" rel="noopener noreferrer">
                      <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>▶</span>
                      <span><span className="small">Get it on</span><span className="big">Google Play</span></span>
                    </a>
                  ) : (
                    <span className="store-badge store-badge-soon" aria-label="Google Play listing coming soon">
                      <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>▶</span>
                      <span><span className="small">Google Play</span><span className="big">Coming soon</span></span>
                    </span>
                  )}
                  <p style={{ color: 'var(--text-faint)', fontSize: '0.85rem', marginTop: 10 }}>
                    The Android app is in store review. The web workspace works on any phone browser today —{' '}
                    <a href="/workspace/login" style={{ color: 'var(--green)' }}>sign in here</a>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works timeline */}
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">How it works</p>
            <h2 className="reveal">From enrolment to harvest, in four steps.</h2>
            <div className="timeline">
              {STEPS.map((s, i) => (
                <div className={`timeline-step reveal reveal-d${Math.min((i % 4) + 1, 4)}`} key={s.n}>
                  <div className="num">{s.n}</div>
                  <div><h3>{s.title}</h3><p>{s.body}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* NDVI terrain band */}
        <section className="section">
          <div className="container">
            <p className="section-eyebrow reveal">See what the satellite sees</p>
            <h2 className="reveal">NDVI, rendered live.</h2>
            <p className="section-sub reveal">Every enrolled field is continuously scanned. This is what crop-health intelligence looks like as a living landscape — drag-free, always moving.</p>
            <div className="three-band reveal" style={{ marginTop: 40 }}>
              <FieldTerrain3D />
            </div>
          </div>
        </section>

        {/* Yield ranking bars band */}
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">Field ranking</p>
            <h2 className="reveal">Every field, ranked in three dimensions.</h2>
            <p className="section-sub reveal">One trustworthy view of your whole cohort — each bar is a field, rising and falling with the season.</p>
            <div className="three-band reveal" style={{ marginTop: 40 }}>
              <YieldBars3D />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container section-cta">
            <p className="section-eyebrow reveal">Free early access — open now</p>
            <h2 className="reveal">Enrol your farm in minutes.</h2>
            <p className="section-sub reveal">Full satellite coverage from sowing through to harvest, on the platform already validated across potato, onion, rice and maize.</p>
            <div className="cta-actions reveal">
              <a href="/contact" className="btn btn-primary">Register for a free demo →</a>
            </div>
          </div>
        </section>
      </PageChrome>
    </>
  );
}
