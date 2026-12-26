'use client';

import CountUp from './CountUp.jsx';

/** Stat card with a cursor-tracking spotlight + CSS-3D tilt effect. */
export default function StatCard({ stat, delayClass }) {
  function onMove(e) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-6px)`;
  }

  function onLeave(e) {
    e.currentTarget.style.transform = '';
  }

  return (
    <article
      className={`stat-card reveal ${delayClass || ''}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <CountUp value={stat.value} />
      <div className="stat-label">{stat.label}</div>
      {stat.description && <p className="stat-desc">{stat.description}</p>}
    </article>
  );
}