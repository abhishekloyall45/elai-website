'use client';
import { useEffect, useRef } from 'react';

/**
 * Animated "field scan" hero background: a perspective grid of crop rows
 * with a sweeping satellite scan line and twinkling sensor points.
 * Pure canvas 2D — no dependencies, honors prefers-reduced-motion.
 */
export default function HeroCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, w, h, dpr;
    let t = 0;

    // sensor points scattered in "field space"
    const pts = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(),
      phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 1.2,
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const horizon = h * 0.42;
      const vpx = w / 2;

      // perspective field rows (converging lines)
      ctx.lineWidth = 1;
      const rows = 26;
      for (let i = -rows; i <= rows; i++) {
        const spread = i / rows;
        const x0 = vpx + spread * w * 1.6;
        const alpha = 0.05 + 0.1 * (1 - Math.abs(spread));
        ctx.strokeStyle = `rgba(61,220,132,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(vpx + spread * 30, horizon);
        ctx.lineTo(x0, h + 40);
        ctx.stroke();
      }
      // horizontal depth lines
      for (let j = 1; j <= 14; j++) {
        const p = j / 14;
        const y = horizon + Math.pow(p, 2.2) * (h - horizon);
        const alpha = 0.03 + p * 0.09;
        ctx.strokeStyle = `rgba(61,220,132,${alpha})`;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // sweeping satellite scan band
      if (!reduced) {
        const sweep = ((t * 0.00022) % 1.4) - 0.2;
        const sy = horizon + sweep * (h - horizon);
        const grad = ctx.createLinearGradient(0, sy - 60, 0, sy + 60);
        grad.addColorStop(0, 'rgba(61,220,132,0)');
        grad.addColorStop(0.5, 'rgba(61,220,132,0.10)');
        grad.addColorStop(1, 'rgba(61,220,132,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, sy - 60, w, 120);
      }

      // twinkling sensor points in the lower field
      for (const p of pts) {
        const py = horizon + p.y * (h - horizon) * 0.96;
        const px = p.x * w;
        const tw = reduced ? 0.5 : (Math.sin(t * 0.001 * p.speed + p.phase) + 1) / 2;
        const a = 0.08 + tw * 0.5;
        const r = 1 + tw * 1.6;
        ctx.fillStyle = `rgba(184,243,107,${a})`;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }

      t += 16;
      if (!reduced) raf = requestAnimationFrame(draw);
    }

    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}