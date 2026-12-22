import AdminShell from '../admin-shell.jsx';
import { listFaqs } from '../../../lib/db.mjs';
import FaqsManager from './faqs-manager.jsx';

export const metadata = { title: 'FAQs — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function FaqsAdminPage() {
  const rows = await listFaqs(false);
  return (
    <AdminShell active="/admin/faqs">
      <h1>FAQs</h1>
      <p className="sub">Shown on the homepage FAQ section and emitted as FAQPage structured data for search engines.</p>
      <FaqsManager rows={rows} />
    </AdminShell>
  );
}
