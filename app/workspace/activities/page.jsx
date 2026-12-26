import WorkspaceShell from '../workspace-shell.jsx';
import ActivitiesManager from './activities-manager.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Activities — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function ActivitiesPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/activities" user={session}>
      <ActivitiesManager />
    </WorkspaceShell>
  );
}