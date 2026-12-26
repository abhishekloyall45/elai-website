import WorkspaceShell from '../workspace-shell.jsx';
import AlertsManager from './alerts-manager.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Alerts — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function AlertsPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/alerts" user={session}>
      <AlertsManager />
    </WorkspaceShell>
  );
}