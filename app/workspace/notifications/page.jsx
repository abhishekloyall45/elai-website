import WorkspaceShell from '../workspace-shell.jsx';
import NotificationsView from './notifications-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Notifications — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function NotificationsPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/notifications" user={session}>
      <NotificationsView />
    </WorkspaceShell>
  );
}