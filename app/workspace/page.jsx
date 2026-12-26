import WorkspaceShell from './workspace-shell.jsx';
import DashboardView from './dashboard-view.jsx';
import { getCustomerSession } from '../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dashboard — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function WorkspaceDashboard() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace" user={session}>
      <DashboardView />
    </WorkspaceShell>
  );
}