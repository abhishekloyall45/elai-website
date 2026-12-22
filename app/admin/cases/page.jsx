import AdminShell from '../admin-shell.jsx';
import { listCaseStudies } from '../../../lib/db.mjs';
import CasesManager from './cases-manager.jsx';

export const metadata = { title: 'Case Studies — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function CasesPage() {
  const rows = await listCaseStudies(false);
  return (
    <AdminShell active="/admin/cases">
      <h1>Case studies</h1>
      <p className="sub">Programme stories shown in the &quot;Impact Stories&quot; section — crop, region, metrics, quote.</p>
      <CasesManager rows={rows} />
    </AdminShell>
  );
}
