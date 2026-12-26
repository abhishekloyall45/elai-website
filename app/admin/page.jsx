import AdminShell from './admin-shell.jsx';
import {
  getSettings, listStats, listCaseStudies, listCapabilities, listPosts, listLeads, listCustomers,
} from '../../lib/db.mjs';

export const metadata = { title: 'Admin Dashboard — ELAI', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminIndex() {
  const settings = await getSettings();
  const stats = await listStats(false);
  const cases = await listCaseStudies(false);
  const caps = await listCapabilities(false);
  const posts = await listPosts(false);
  const leads = await listLeads();
  const customers = await listCustomers();

  return (
    <AdminShell active="dashboard">
      <h1>Dashboard</h1>
      <p className="sub">Complete content control for the ELAI website. All changes go live immediately.</p>

      <div className="admin-card">
        <h3>Content overview</h3>
        <div className="table-scroll"><table className="admin-table">
          <tbody>
            <tr><td><a href="/admin/stats" style={{ color: 'var(--green)' }}>Impact stats</a></td><td>{stats.length} entries ({stats.filter(s => s.published).length} published)</td></tr>
            <tr><td><a href="/admin/cases" style={{ color: 'var(--green)' }}>Case studies</a></td><td>{cases.length} entries ({cases.filter(s => s.published).length} published)</td></tr>
            <tr><td><a href="/admin/capabilities" style={{ color: 'var(--green)' }}>AI capabilities</a></td><td>{caps.length} entries ({caps.filter(s => s.published).length} published)</td></tr>
            <tr><td><a href="/admin/posts" style={{ color: 'var(--green)' }}>News posts</a></td><td>{posts.length} entries ({posts.filter(s => s.published).length} published)</td></tr>
            <tr><td><a href="/admin/leads" style={{ color: 'var(--green)' }}>Lead enquiries</a></td><td>{leads.length} received</td></tr>
            <tr><td><a href="/admin/users" style={{ color: 'var(--green)' }}>Registered users</a></td><td>{customers.length} accounts</td></tr>
            <tr><td><a href="/admin/settings" style={{ color: 'var(--green)' }}>Site settings &amp; SEO</a></td><td>{Object.keys(settings).length} settings</td></tr>
          </tbody>
        </table></div>
      </div>

      {leads.length > 0 && (
        <div className="admin-card">
          <h3>Latest leads</h3>
          <div className="table-scroll"><table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Org</th><th>Received</th></tr></thead>
            <tbody>
              {leads.slice(0, 5).map((l) => (
                <tr key={l.id}><td>{l.name}</td><td>{l.email}</td><td>{l.org || '—'}</td><td>{l.created_at}</td></tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}
    </AdminShell>
  );
}