import AdminShell from '../admin-shell.jsx';
import { listLeads } from '../../../lib/db.mjs';
import LeadsTable from './leads-table.jsx';

export const metadata = { title: 'Leads — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function LeadsPage() {
  const rows = await listLeads();
  return (
    <AdminShell active="/admin/leads">
      <h1>Lead enquiries</h1>
      <p className="sub">Every submission from the public &quot;Register for a free demo&quot; form.</p>
      <LeadsTable rows={rows} />
    </AdminShell>
  );
}
