'use client';

import { useEffect, useRef, useState } from 'react';

/** Animated count-up for stat values, triggered on scroll into view. */
export default function CountUp({ value }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { setDisplay(value); return; }

    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || started.current) return;
      started.current = true;
      io.disconnect();
      // Parse leading number from strings like "1,000+", "48 hrs", "40.9"
      const m = String(value).match(/^([^\d]*)([\d.,]+)(.*)$/);
      if (!m) { setDisplay(value); return; }
      const [, prefix, numStr, suffix] = m;
      const target = parseFloat(numStr.replace(/,/g, ''));
      const decimals = (numStr.split('.')[1] || '').length;
      const dur = 1400;
      const t0 = performance.now();
      function tick(now) {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = target * eased;
        setDisplay(`${prefix}${cur.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`);
        if (p < 1) requestAnimationFrame(tick);
        else setDisplay(value);
      }
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return <span ref={ref} className="stat-value">{display}</span>;
}