import PageChrome from '../../components/PageChrome.jsx';
import NeuralScene from '../../components/three/NeuralScene.jsx';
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
      canvas={<div className="three-hero"><NeuralScene /></div>}
    >
      <section className="section">
        <div className="container">
          <ContactForm email={settings.contact_email} />
        </div>
      </section>
    </PageChrome>
  );
}
