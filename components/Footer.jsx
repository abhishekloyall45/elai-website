import Link from 'next/link';

export default function Footer({ settings }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: 14 }}>
              <img src="/brand/elai-logo.png" alt="ELAI logo" className="brand-logo" />
              <img src="/brand/elai-wordmark.png" alt="ELAI" className="brand-wordmark" />
            </div>
            <p style={{ color: 'var(--text-dim)', maxWidth: 340, fontSize: '0.95rem' }}>
              {settings.tagline || 'End-to-end satellite crop intelligence — from sowing to harvest.'}
            </p>
            <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
              {settings.linkedin_url && <a href={settings.linkedin_url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline' }}>LinkedIn ↗</a>}
              {settings.youtube_url && <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline' }}>YouTube ↗</a>}
            </div>
          </div>
          <div>
            <h4>Platform</h4>
            <Link href="/#impact">Impact</Link>
            <Link href="/solutions">Crop Solutions</Link>
            <Link href="/app">The App</Link>
            <Link href="/ai-platform">AI Platform</Link>
            <Link href="/enterprise">Enterprise</Link>
            <Link href="/pricing">Pricing</Link>
          </div>
          <div>
            <h4>Company</h4>
            <Link href="/news">What&apos;s New</Link>
            <Link href="/about">About</Link>
            <Link href="/data-security">Data Security</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/account">My Account</Link>
            <Link href="/workspace">Workspace</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Use</Link>
            <Link href="/developers">API &amp; Developers</Link>
          </div>
          <div>
            <h4>Get in touch</h4>
            <a href={`mailto:${settings.contact_email || 'info@elai.app'}`}>✉️ {settings.contact_email || 'info@elai.app'}</a>
            <span style={{ color: 'var(--text-faint)', fontSize: '0.9rem' }}>{settings.company_name || 'ELAI Agritech Pvt. Ltd.'}</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{settings.copyright || `© ${new Date().getFullYear()} ELAI Agritech Pvt. Ltd. All rights reserved.`}</span>
          <span>Field to fryer. One source of truth.</span>
        </div>
      </div>
    </footer>
  );
}