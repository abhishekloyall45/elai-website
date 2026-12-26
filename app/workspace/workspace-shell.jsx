'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const LINKS = [
  { href: '/workspace', label: '📊 Dashboard' },
  { href: '/workspace/farms', label: '🌾 Farms' },
  { href: '/workspace/ranking', label: '🏆 Field Ranking' },
  { href: '/workspace/alerts', label: '🚨 Alerts' },
  { href: '/workspace/activities', label: '📋 Activities' },
  { href: '/workspace/yield', label: '📈 Yield Prediction' },
  { href: '/workspace/reports', label: '📄 Reports & Exports' },
  { href: '/workspace/notifications', label: '🔔 Notifications' },
  { href: '/workspace/team', label: '👥 Team & Roles' },
  { href: '/workspace/integrations', label: '🔌 Integrations & API' },
  { href: '/workspace/advisor', label: '🤖 AI Advisor' },
  { href: '/workspace/profile', label: '👤 Profile & Plan' },
  { href: '/workspace/help', label: '🛟 Help & Support' },
];

export default function WorkspaceShell({ active, user, children }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/v1/auth/logout', { method: 'POST' });
    router.push('/workspace/login');
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/workspace" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/elai-logo.png" alt="ELAI logo" className="brand-logo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/elai-wordmark.png" alt="ELAI" className="brand-wordmark" />
        </Link>
        <nav className="admin-nav" aria-label="Workspace">
          {LINKS.map((l) => {
            const isActive = active === l.href || (l.href !== '/workspace' && pathname?.startsWith(l.href));
            return (
              <Link key={l.href} href={l.href} className={isActive ? 'active' : ''}>
                {l.label}
              </Link>
            );
          })}
          <button onClick={logout} className="btn btn-sm btn-danger" style={{ marginTop: 20, width: '100%' }}>
            Sign out
          </button>
        </nav>
      </aside>
      <main className="admin-main">
        {user && (
          <p className="sub" style={{ marginBottom: 4 }}>
            Signed in as <b style={{ color: 'var(--text)' }}>{user.name || user.email}</b> ({user.email})
          </p>
        )}
        {children}
      </main>
    </div>
  );
}