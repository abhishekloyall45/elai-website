import WorkspaceShell from '../workspace-shell.jsx';
import HelpView from './help-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Help & Support — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function HelpPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/help" user={session}>
      <HelpView />
    </WorkspaceShell>
  );
}