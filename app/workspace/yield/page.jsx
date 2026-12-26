import WorkspaceShell from '../workspace-shell.jsx';
import YieldView from './yield-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Yield Prediction — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function YieldPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/yield" user={session}>
      <YieldView />
    </WorkspaceShell>
  );
}