import PageChrome from '../../components/PageChrome.jsx';
import HeroField3D from '../../components/three/HeroField3D.jsx';
import FieldTerrain3D from '../../components/three/FieldTerrain3D.jsx';
import TiltCard from '../../components/three/TiltCard.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Crop Solutions — Potato, Onion, Rice, Maize, Groundnut, Wheat | ELAI',
  description: 'Satellite crop intelligence proven crop by crop: potato in Egypt, white onion in Sanghar, rice in Telangana, maize in Slovakia — with groundnut and wheat programmes live now.',
  alternates: { canonical: '/solutions' },
};

const CROPS = [
  {
    icon: '🥔', name: 'Potato', status: 'Proven',
    region: 'Egypt',
    headline: 'Chip quality, proven 45 days before harvest.',
    body: 'In the Agroland Egypt programme, ELAI monitored 9 farms and flagged nutrient and chip-colour risk weeks before harvest. Average yield reached 40.9 t/ha, and every corrective action was traced back to a specific satellite alert — quality control became something proven rather than assumed.',
    points: ['Chip-colour risk flagged ahead of harvest', 'Nutrient stress caught at first signal', 'Every action traced to an alert for procurement'],
    href: '/news/egypt-potato-poc-results',
  },
  {
    icon: '🧅', name: 'White Onion', status: 'Proven',
    region: 'Sanghar, Pakistan',
    headline: 'Thrips caught weeks before the ledger.',
    body: 'Over 170 onion farms monitored in the Sanghar programme. ELAI caught thrips and fungal damage on the lowest-performing farm weeks before it appeared in the ledger — later confirmed on the ground. Top farms out-yielded it 2.5×, and harvest-day detection was off by 2–3 days on average.',
    points: ['Pest pressure flagged inside the 48-hour window', 'Field ranking exposed the 2.5× yield spread', 'Tightest harvest-day accuracy on the platform'],
    href: '/news/sanghar-onion-thrips-detection',
  },
  {
    icon: '🌾', name: 'Rice', status: 'Proven',
    region: 'Telangana, India',
    headline: 'The 38% yield differentiator.',
    body: 'Across 83 farms in the Keshavaram cohort, ELAI flagged nitrogen depletion weeks before anyone could see it in the leaves. Farms that acted within 48 hours brought in 38% more rice than farms that didn\'t — and one ranked view changed grower conversations overnight.',
    points: ['Nitrogen depletion flagged weeks early', '38% uplift for farms acting inside 48 hours', 'Cohort-wide ranking aligned growers and buyers'],
    href: '/news/telangana-rice-38-percent',
  },
  {
    icon: '🌽', name: 'Maize', status: 'Proven',
    region: 'Slovakia',
    headline: 'Fungal risk caught at exactly the right moment.',
    body: 'In the 2024 Slovakia season, ELAI monitored 426 hectares across 2 fields through 26 intervals. The model flagged elevated fungal disease risk exactly at grain fill — the growth stage when fungicide timing actually works. The affected field closed 22% behind the top field.',
    points: ['Growth-stage-aware risk timing', 'Drought and heat stress tracked together', '22% yield gap explained, not guessed'],
    href: '/news',
  },
  {
    icon: '🥜', name: 'Groundnut', status: 'Onboarding',
    region: 'Gujarat, India',
    headline: 'Kharif 2026 — enrol now, baseline first.',
    body: 'Supplier farms are being enrolled for the groundnut kharif cycle, with a full data layer — soil context, historical NDVI, weather exposure — in place before the season starts. Onboarding took minutes per farm.',
    points: ['Pre-season baseline before sowing', 'Minutes-per-farm enrolment', 'Kharif 2026 cycle live'],
    href: '/contact',
  },
  {
    icon: '🌿', name: 'Wheat', status: 'Onboarding',
    region: 'Rabi season',
    headline: 'Season-one intelligence from day one.',
    body: 'Enrol wheat fields to build the season-one baseline from day one — full satellite coverage from sowing through to harvest, on the same platform already validated across potato, onion and rice.',
    points: ['Full-season satellite coverage', 'Same proven alert engine', 'Rabi 2026 enrolment open'],
    href: '/contact',
  },
];

const JOURNEY = [
  ['Enrol', 'Your boundary is drawn from satellite imagery alone. Bulk-enrol hundreds of farms from a list — no hardware, no field visits.'],
  ['Baseline', 'Before the season starts, every field has soil context, historical NDVI, weather exposure and yield potential.'],
  ['Monitor', 'NDVI trends, growth stage and cloud-aware cadence update as often as the satellite passes.'],
  ['Alert', 'Stress signals carry a response window. Status, field notes and photos track every action.'],
  ['Prove', 'Actual yields are recorded against forecasts. Ranking, exports and season reports close the loop.'],
];

export default async function SolutionsPage() {
  const settings = await getSettings();

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: CROPS.map((c, i) => ({
      '@type': 'ListItem', position: i + 1,
      name: `${c.name} — ${c.status} (${c.region})`,
      description: c.headline,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <PageChrome
        settings={settings}
        eyebrow="Crop solutions"
        title="Proven crop by crop. Season by season."
        lead="Every crop behaves differently. ELAI's models are ground-truthed per crop, per geography — here is what that looks like in the fields."
        canvas={<div className="three-hero"><HeroField3D /></div>}
      >
        {/* Crop grid */}
        <section className="section">
          <div className="container">
            <p className="section-eyebrow reveal">The portfolio</p>
            <h2 className="reveal">Six crops. One engine.</h2>
            <p className="section-sub reveal">Four programmes proven to harvest; two onboarding now. Each card links to the full programme story.</p>
            <div className="cap-grid" style={{ marginTop: 48 }}>
              {CROPS.map((c, i) => (
                <TiltCard key={c.name} className={`reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                  <article className="cap-card">
                    <span className="cap-icon" aria-hidden="true">{c.icon}</span>
                    <h3>{c.name} <span style={{ fontSize: '0.72rem', color: c.status === 'Proven' ? 'var(--green)' : 'var(--amber, #ffc857)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>· {c.status}</span></h3>
                    <p style={{ color: 'var(--text-faint)', fontSize: '0.8rem', marginBottom: 8 }}>{c.region}</p>
                    <p style={{ fontWeight: 600, marginBottom: 8 }}>{c.headline}</p>
                    <p>{c.body}</p>
                    <ul style={{ margin: '12px 0 0', paddingLeft: 18, color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                      {c.points.map((pt) => <li key={pt} style={{ marginBottom: 4 }}>{pt}</li>)}
                    </ul>
                    <p style={{ marginTop: 14 }}>
                      <a href={c.href} style={{ color: 'var(--green)' }}>Read the programme story →</a>
                    </p>
                  </article>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* Journey */}
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">The season loop</p>
            <h2 className="reveal">Enrol → baseline → monitor → alert → prove.</h2>
            <div className="timeline" style={{ marginTop: 40 }}>
              {JOURNEY.map(([title, body], i) => (
                <div className={`timeline-step reveal reveal-d${Math.min((i % 4) + 1, 4)}`} key={title}>
                  <div className="num">{String(i + 1).padStart(2, '0')}</div>
                  <div><h3>{title}</h3><p>{body}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Terrain band + CTA */}
        <section className="section">
          <div className="container">
            <p className="section-eyebrow reveal">See it live</p>
            <h2 className="reveal">This is what crop health looks like in three dimensions.</h2>
            <div className="three-band reveal" style={{ marginTop: 40 }}>
              <FieldTerrain3D />
            </div>
            <div className="section-cta" style={{ marginTop: 56 }}>
              <h2 className="reveal">Your crop, your season, your brain.</h2>
              <div className="cta-actions reveal">
                <a href="/contact" className="btn btn-primary">Enrol your farm →</a>
                <a href="/enterprise" className="btn btn-ghost">Talk about Enterprise</a>
              </div>
            </div>
          </div>
        </section>
      </PageChrome>
    </>
  );
}