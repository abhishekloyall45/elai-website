import AdminShell from '../admin-shell.jsx';
import { listCapabilities } from '../../../lib/db.mjs';
import CapabilitiesManager from './capabilities-manager.jsx';

export const metadata = { title: 'AI Capabilities — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function CapabilitiesPage() {
  const rows = await listCapabilities(false);
  return (
    <AdminShell active="/admin/capabilities">
      <h1>AI capabilities</h1>
      <p className="sub">The &quot;Five capabilities. One mind.&quot; cards in the AI Platform section.</p>
      <CapabilitiesManager rows={rows} />
    </AdminShell>
  );
}
