import WorkspaceShell from '../workspace-shell.jsx';
import ReportsView from './reports-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Reports & Exports — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function ReportsPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/reports" user={session}>
      <ReportsView />
    </WorkspaceShell>
  );
}