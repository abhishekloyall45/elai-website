import AdminShell from '../admin-shell.jsx';
import { listStats } from '../../../lib/db.mjs';
import StatsManager from './stats-manager.jsx';

export const metadata = { title: 'Impact Stats — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  const rows = await listStats(false);
  return (
    <AdminShell active="/admin/stats">
      <h1>Impact stats</h1>
      <p className="sub">The big number cards on the homepage &quot;Impact&quot; section. Order controls display sequence.</p>
      <StatsManager rows={rows} />
    </AdminShell>
  );
}
