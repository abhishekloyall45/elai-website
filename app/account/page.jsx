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
        <div className="container" style={{ maxWidth: 520 }}>
          <AccountPanel initialSession={session} />
        </div>
      </section>
    </PageChrome>
  );
}