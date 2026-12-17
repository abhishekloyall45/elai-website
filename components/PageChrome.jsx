import Nav from './Nav.jsx';
import Footer from './Footer.jsx';
import Reveal from './Reveal.jsx';
import { PUBLIC_LINKS, PUBLIC_CTA } from '../lib/nav-links.js';

/** Shared chrome for all public pages: nav, page hero, footer, reveal observer. */
export default function PageChrome({ children, eyebrow, title, lead, settings, canvas }) {
  return (
    <>
      <Nav links={PUBLIC_LINKS} cta={PUBLIC_CTA} />
      <main>
        <section className="page-hero" aria-label={typeof title === 'string' ? title : undefined}>
          {canvas}
          <div className="container page-hero-inner">
            {eyebrow && <span className="hero-eyebrow">{eyebrow}</span>}
            <h1>{title}</h1>
            {lead && <p className="lead">{lead}</p>}
          </div>
        </section>
        {children}
      </main>
      <Footer settings={settings} />
      <Reveal />
    </>
  );
}
