import AdminShell from '../admin-shell.jsx';
import { listPages } from '../../../lib/db.mjs';
import PagesManager from './pages-manager.jsx';

export const metadata = { title: 'Pages — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function PagesAdminPage() {
  const rows = await listPages(false);
  return (
    <AdminShell active="/admin/pages">
      <h1>CMS pages</h1>
      <p className="sub">Custom pages served at /&lt;slug&gt;. Body uses blank-line separated paragraphs.</p>
      <PagesManager rows={rows} />
    </AdminShell>
  );
}
