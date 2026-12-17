'use client';

import CountUp from './CountUp.jsx';

/** Stat card with a cursor-tracking spotlight effect. */
export default function StatCard({ stat, delayClass }) {
  return (
    <article
      className={`stat-card reveal ${delayClass || ''}`}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
    >
      <CountUp value={stat.value} />
      <div className="stat-label">{stat.label}</div>
      {stat.description && <p className="stat-desc">{stat.description}</p>}
    </article>
  );
}