import PageChrome from '../../components/PageChrome.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 3600;

export const metadata = {
  title: 'Terms of Use — ELAI',
  description: 'The terms under which the ELAI platform is provided.',
  alternates: { canonical: '/terms' },
};

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <PageChrome settings={settings} eyebrow="Legal" title="Terms of Use" lead="The terms under which the ELAI platform is provided.">
      <section className="section">
        <div className="container prose">
          <h2>The service</h2>
          <p>
            ELAI provides satellite-derived crop intelligence: monitoring, alerts and yield prediction. During early
            access the platform is provided free of charge; commercial terms apply to paid deployments and are agreed
            per contract.
          </p>
          <h2>Your responsibilities</h2>
          <p>
            You agree to provide accurate farm boundaries, to use alerts as decision support rather than as the sole
            basis for agronomic action, and to keep your account credentials confidential.
          </p>
          <h2>Accuracy &amp; limitations</h2>
          <p>
            Satellite-derived insights are model outputs. While ground-truthed since 2020, they carry inherent
            uncertainty — cloud cover, sensor resolution and field heterogeneity all affect accuracy. Optical passes
            blocked by cloud fall back to the most recent clear observation, and alert confidence reflects the
            freshness of the underlying imagery. ELAI is decision support, not a guarantee of yield.
          </p>
          <h2>Availability</h2>
          <p>
            We target continuous availability but do not guarantee uninterrupted service. Scheduled maintenance is
            announced in advance where possible.
          </p>
          <h2>Liability</h2>
          <p>
            To the maximum extent permitted by law, ELAI's aggregate liability arising from the service is limited to
            the fees paid for it. Nothing in these terms limits liability that cannot lawfully be excluded.
          </p>
          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${settings.contact_email || 'info@elai.app'}`}>{settings.contact_email || 'info@elai.app'}</a>.
          </p>
        </div>
      </section>
    </PageChrome>
  );
}
