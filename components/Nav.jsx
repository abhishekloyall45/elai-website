'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Nav({ links, cta }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          ELAI<span className="dot">.</span>
        </Link>
        <button
          className="nav-burger"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >☰</button>
        <nav className={`nav-links${open ? ' open' : ''}`} aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          {cta && (
            <Link href={cta.href} className="nav-cta" onClick={() => setOpen(false)}>
              {cta.label}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}