'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ChatWidget from '../../components/ChatWidget.jsx';

const LINKS = [
  { href: '/admin', label: '📊 Dashboard' },
  { href: '/admin/settings', label: '⚙️ Site settings & SEO' },
  { href: '/admin/stats', label: '📈 Impact stats' },
  { href: '/admin/cases', label: '🌾 Case studies' },
  { href: '/admin/capabilities', label: '🧠 AI capabilities' },
  { href: '/admin/posts', label: '📰 News posts' },
  { href: '/admin/pages', label: '📄 CMS pages' },
  { href: '/admin/faqs', label: '❓ FAQs' },
  { href: '/admin/leads', label: '✉️ Leads' },
  { href: '/admin/users', label: '👥 Manage Users' },
];

export default function AdminShell({ active, children }) {
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/" className="brand">
          <img src="/brand/elai-logo.png" alt="ELAI logo" className="brand-logo" />
          <img src="/brand/elai-wordmark.png" alt="ELAI" className="brand-wordmark" />
        </Link>
        <nav className="admin-nav" aria-label="Admin">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={active === l.href.replace('/admin', '') || active === l.href ? 'active' : ''}>
              {l.label}
            </Link>
          ))}
          <button onClick={logout} className="btn btn-sm btn-danger" style={{ marginTop: 20, width: '100%' }}>
            Sign out
          </button>
        </nav>
      </aside>
      <main className="admin-main">{children}</main>
      <ChatWidget mode="admin" />
    </div>
  );
}