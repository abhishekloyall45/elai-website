import AdminShell from '../admin-shell.jsx';
import { listCustomers } from '../../../lib/db.mjs';
import UsersTable from './users-table.jsx';

export const metadata = { title: 'Manage Users — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function UsersAdminPage() {
  const rows = await listCustomers();
  return (
    <AdminShell active="/admin/users">
      <h1>Manage Users</h1>
      <p className="sub">Customer accounts registered from the public website (/account). Manage, reset passwords or remove them.</p>
      <UsersTable rows={rows} />
    </AdminShell>
  );
}