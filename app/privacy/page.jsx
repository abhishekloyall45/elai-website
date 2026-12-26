import PageChrome from '../../components/PageChrome.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 3600;

export const metadata = {
  title: 'Privacy Policy — ELAI',
  description: 'How ELAI collects, uses and protects your data.',
  alternates: { canonical: '/privacy' },
};

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <PageChrome settings={settings} eyebrow="Legal" title="Privacy Policy" lead="How ELAI collects, uses and protects your data.">
      <section className="section">
        <div className="container prose">
          <h2>What we collect</h2>
          <p>
            When you register for ELAI we collect the details you provide — name, email, organisation and any
            information about your crops and acreage — plus the geospatial data of enrolled farm boundaries, which
            is derived from satellite imagery and processed automatically.
          </p>
          <h2>Cookies</h2>
          <p>
            ELAI uses strictly necessary cookies for authentication only: a signed session cookie that keeps you
            logged in to your account and workspace. We do not use advertising, tracking or third-party profiling
            cookies, and we do not sell personal data.
          </p>
          <h2>Data ownership</h2>
          <p>
            Your farm boundaries and field data belong to you. ELAI processes them to deliver monitoring, alerts and
            yield predictions for your programme, and uses aggregated, anonymised observations to improve the
            deep-learning models for every customer. We never sell personal data or farm-level data to third
            parties. You may export your data or request deletion at any time — deleting your account from the
            workspace profile page removes your profile, farms, alerts and activity immediately.
          </p>
          <h2>How we use it</h2>
          <p>
            Farm and imagery data is used to produce monitoring, alerts and yield predictions for your programme.
            Aggregated, anonymised observations improve the deep-learning models for every customer.
          </p>
          <h2>Retention &amp; security</h2>
          <p>
            Account and farm data is retained for the duration of your programme plus up to 12 months to fulfil
            contractual and legal obligations; you can shorten this by requesting deletion, which is actioned within
            30 days. Authentication logs are kept for 12 months. Access is role-limited, encrypted in transit, and
            audited.
          </p>
          <h2>Your rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal data at any time by writing to{' '}
            <a href={`mailto:${settings.contact_email || 'info@elai.app'}`}>{settings.contact_email || 'info@elai.app'}</a>.
          </p>
          <h2>Changes</h2>
          <p>
            Material changes to this policy will be announced on this page and, where appropriate, by email to
            registered users.
          </p>
        </div>
      </section>
    </PageChrome>
  );
}
