import PageChrome from '../../components/PageChrome.jsx';
import AccountPanel from './account-panel.jsx';
import { getSettings } from '../../lib/db.mjs';
import { getCustomerSession } from '../../lib/customer-auth.mjs';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Account — ELAI',
  description: 'Log in or create an ELAI account to manage your farm enrolment and satellite crop intelligence.',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const settings = await getSettings();
  const session = await getCustomerSession();

  return (
    <PageChrome
      settings={settings}
      eyebrow="Customer account"
      title={session ? 'Welcome back.' : 'Log in or register.'}
      lead={session
        ? 'You are signed in to your ELAI account.'
        : 'Create an account to enrol your farm, or log in if you already have one.'}
    >
      <section className="section">
        <div className="container prose" style={{ maxWidth: 760, marginBottom: 8 }}>
          <h2 style={{ marginTop: 0 }}>Account vs Workspace — what&apos;s the difference?</h2>
          <p>
            <b>Your account</b> (this page) is your identity: one email and password, used everywhere.
            <b> Your workspace</b> (<a href="/workspace">/workspace</a>) is where you work: your farms,
            field ranking, alerts, activity log and the AI advisor. The same login opens both — you never
            need a second password.
          </p>
        </div>
        <div className="container" style={{ maxWidth: 520 }}>
          <AccountPanel initialSession={session} />
        </div>
      </section>
    </PageChrome>
  );
}