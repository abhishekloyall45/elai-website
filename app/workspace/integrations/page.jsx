import WorkspaceShell from '../workspace-shell.jsx';
import IntegrationsView from './integrations-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Integrations & API — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function IntegrationsPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/integrations" user={session}>
      <IntegrationsView />
    </WorkspaceShell>
  );
}