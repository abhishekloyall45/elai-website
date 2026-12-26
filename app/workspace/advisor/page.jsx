import WorkspaceShell from '../workspace-shell.jsx';
import AdvisorChat from './advisor-chat.jsx';
import { getCustomerSession } from '../../../lib/customer-auth.mjs';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'AI Farm Advisor — ELAI Workspace',
  robots: { index: false, follow: false },
};

export default async function AdvisorPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/workspace/login');
  return (
    <WorkspaceShell active="/workspace/advisor" user={session}>
      <AdvisorChat />
    </WorkspaceShell>
  );
}