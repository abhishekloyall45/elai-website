import AdminShell from '../admin-shell.jsx';
import { listPosts } from '../../../lib/db.mjs';
import PostsManager from './posts-manager.jsx';

export const metadata = { title: 'News Posts — ELAI Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function PostsPage() {
  const rows = await listPosts(false);
  return (
    <AdminShell active="/admin/posts">
      <h1>News posts</h1>
      <p className="sub">Articles shown in the &quot;What&apos;s New&quot; section. Published posts also appear in sitemap.xml.</p>
      <PostsManager rows={rows} />
    </AdminShell>
  );
}
