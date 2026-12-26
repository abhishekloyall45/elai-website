import WorkspaceShell from '../workspace-shell.jsx';
import RankingView from './ranking-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Field Ranking — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function RankingPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/ranking" user={session}>
      <RankingView />
    </WorkspaceShell>
  );
}