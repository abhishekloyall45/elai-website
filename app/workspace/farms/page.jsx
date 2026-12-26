import WorkspaceShell from '../workspace-shell.jsx';
import FarmsManager from './farms-manager.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Farms — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function FarmsPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/farms" user={session}>
      <FarmsManager />
    </WorkspaceShell>
  );
}