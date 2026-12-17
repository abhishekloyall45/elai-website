import PageChrome from '../../components/PageChrome.jsx';
import NeuralScene from '../../components/three/NeuralScene.jsx';
import { getSettings, listCapabilities, listFaqs } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'The ELAI AI Platform — Your Farm Finally Has a Brain',
  description: 'Five AI capabilities, one mind: satellite crop monitoring, deep-learning yield prediction, pest and nutrient stress alerts, field ranking and an easy-integrate API suite.',
  alternates: { canonical: '/ai-platform' },
};

const PIPELINE = [
  ['Ingest', 'Sentinel and commercial satellite passes are ingested per farm boundary — no field visit required.'],
  ['Ground-truth', 'Every model output is checked against ground observations from programmes running since 2020.'],
  ['Model', 'Deep-learning models trained across 100K+ farm variations — geography, crop and soil type.'],
  ['Alert', 'Stress signals are pushed to farms inside the 48-hour window where action actually moves yield.'],
  ['Learn', 'Every acted-on alert feeds back into the model. The brain gets sharper every season.'],
];

export default function AiPlatformPage() {
  const settings = getSettings();
  const caps = listCapabilities(true);
  const faqs = listFaqs(true);

  const svcJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'ELAI AI Platform',
    provider: { '@type': 'Organization', name: 'ELAI' },
    description: 'End-to-end crop intelligence: satellite monitoring, yield prediction and stress alerts.',
    serviceType: 'Crop intelligence platform',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(svcJsonLd) }} />
      <PageChrome
        settings={settings}
        eyebrow="The ELAI AI Platform"
        title="Your farm finally has a brain."
        lead="Ask it anything. Five capabilities, one mind — ground-truthed since 2020, sharpening every season."
        canvas={<div className="three-hero"><NeuralScene /></div>}
      >
        {/* Capabilities */}
        <section className="section">
          <div className="container">
            <p className="section-eyebrow reveal">Five capabilities. One mind.</p>
            <h2 className="reveal">What the brain does.</h2>
            <div className="cap-grid">
              {caps.map((c, i) => (
                <article key={c.id} className={`cap-card reveal reveal-d${Math.min((i % 4) + 1, 4)}`}>
                  <span className="cap-icon" aria-hidden="true">{c.icon}</span>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pipeline */}
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container">
            <p className="section-eyebrow reveal">Under the hood</p>
            <h2 className="reveal">From satellite pass to corrective action.</h2>
            <div className="timeline">
              {PIPELINE.map(([title, body], i) => (
                <div className={`timeline-step reveal reveal-d${Math.min((i % 4) + 1, 4)}`} key={title}>
                  <div className="num">{String(i + 1).padStart(2, '0')}</div>
                  <div><h3>{title}</h3><p>{body}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        {faqs.length > 0 && (
          <section className="section">
            <div className="container">
              <p className="section-eyebrow reveal">Questions</p>
              <h2 className="reveal">Asked by every farmer, once.</h2>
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

        {/* CTA */}
        <section className="section" style={{ background: 'var(--bg-2)' }}>
          <div className="container" style={{ textAlign: 'center' }}>
            <h2 className="reveal" style={{ marginInline: 'auto' }}>One brain. Every field. Every season.</h2>
            <p className="section-sub reveal" style={{ marginInline: 'auto' }}>This is what no other platform on Earth puts in one place.</p>
            <div style={{ marginTop: 32 }} className="reveal">
              <a href="/contact" className="btn btn-primary">Try It Now →</a>
            </div>
          </div>
        </section>
      </PageChrome>
    </>
  );
}
