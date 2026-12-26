// Workspace login page — customer sign-in for the authenticated app (spec §8)
import WorkspaceLogin from './login-form.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Sign in — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function WorkspaceLoginPage() {
  const session = await getCustomerSession();
  if (session) redirect('/workspace');
  return <WorkspaceLogin />;
}