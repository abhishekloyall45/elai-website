import WorkspaceShell from '../workspace-shell.jsx';
import ProfileManager from './profile-manager.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Profile — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/profile" user={session}>
      <ProfileManager />
    </WorkspaceShell>
  );
}