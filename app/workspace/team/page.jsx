import WorkspaceShell from '../workspace-shell.jsx';
import TeamView from './team-view.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Team & Roles — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function TeamPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/team" user={session}>
      <TeamView />
    </WorkspaceShell>
  );
}