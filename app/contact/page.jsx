import PageChrome from '../../components/PageChrome.jsx';
import NeuralScene from '../../components/three/NeuralScene.jsx';
import WeatherSphere3D from '../../components/three/WeatherSphere3D.jsx';
import ContactForm from '../../components/ContactForm.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Contact ELAI — Free Early Access',
  description: 'Register for a free ELAI demo. Enrol your farm in minutes — full satellite coverage from sowing through to harvest.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <PageChrome
      settings={settings}
      eyebrow="Free early access — open now"
      title="Be among the first to give your farm a brain."
      lead="Enrol your farm in minutes. Full satellite coverage from sowing through to harvest."
      canvas={<div className="three-hero"><WeatherSphere3D /></div>}
    >
      <section className="section">
        <div className="container">
          <ContactForm email={settings.contact_email} />
        </div>
      </section>
      <section className="section" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <p className="section-eyebrow reveal">Always listening</p>
          <h2 className="reveal">Your farm, wrapped in live data.</h2>
          <div className="three-band reveal" style={{ marginTop: 40 }}>
            <WeatherSphere3D />
          </div>
        </div>
      </section>
    </PageChrome>
  );
}
