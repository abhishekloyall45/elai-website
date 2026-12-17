'use client';
import { useEffect, useRef } from 'react';

/**
 * Dependency-free 3D wireframe globe rendered on canvas 2D.
 * Rotating sphere of lat/long points with highlighted "farm" markers,
 * orbit ring and slow auto-rotation. Drag to spin. Honors reduced motion.
 */
export default function Globe3D({ markers = [] }) {
  const ref = useRef(null);
  const drag = useRef({ active: false, lastX: 0, rotY: 0, velY: 0.0035 });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, w, h, dpr, t = 0;
    const st = drag.current;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // sphere point cloud: lat bands
    const pts = [];
    const LAT_BANDS = 13, LON_STEPS = 28;
    for (let i = 1; i < LAT_BANDS; i++) {
      const lat = -Math.PI / 2 + (Math.PI * i) / LAT_BANDS;
      for (let j = 0; j < LON_STEPS; j++) {
        const lon = (Math.PI * 2 * j) / LON_STEPS;
        pts.push([lat, lon]);
      }
    }

    function project(lat, lon, rotY, R, cx, cy) {
      const x = Math.cos(lat) * Math.cos(lon + rotY);
      const z = Math.cos(lat) * Math.sin(lon + rotY);
      const y = Math.sin(lat);
      // slight tilt
      const tilt = 0.35;
      const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
      const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      return { sx: cx + x * R, sy: cy - y2 * R, depth: z2 };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const R = Math.min(w, h) * 0.36;
      const rotY = st.rotY;

      // back hemisphere glow
      const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.35);
      g.addColorStop(0, 'rgba(23,163,92,0.10)');
      g.addColorStop(1, 'rgba(23,163,92,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // sphere points
      for (const [lat, lon] of pts) {
        const p = project(lat, lon, rotY, R, cx, cy);
        const front = p.depth > 0;
        const a = front ? 0.14 + p.depth * 0.5 : 0.04;
        ctx.fillStyle = `rgba(61,220,132,${a})`;
        const r = front ? 1.4 + p.depth * 1.2 : 0.8;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2); ctx.fill();
      }

      // wireframe latitude rings (front arcs only)
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        const lat = -Math.PI / 2 + (Math.PI * i) / 6;
        ctx.strokeStyle = 'rgba(61,220,132,0.10)';
        ctx.beginPath();
        let started = false;
        for (let j = 0; j <= 64; j++) {
          const lon = (Math.PI * 2 * j) / 64;
          const p = project(lat, lon, rotY, R, cx, cy);
          if (p.depth > -0.1) {
            if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
            else ctx.lineTo(p.sx, p.sy);
          } else started = false;
        }
        ctx.stroke();
      }

      // farm markers (given lat/lon in degrees)
      for (const m of markers) {
        const lat = (m.lat * Math.PI) / 180;
        const lon = (m.lon * Math.PI) / 180;
        const p = project(lat, lon, rotY, R, cx, cy);
        if (p.depth > -0.05) {
          const pulse = reduced ? 1 : (Math.sin(t * 0.003 + m.lat) + 1) / 2;
          ctx.fillStyle = `rgba(184,243,107,${0.5 + pulse * 0.5})`;
          ctx.beginPath(); ctx.arc(p.sx, p.sy, 3 + pulse * 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(184,243,107,${0.25 - pulse * 0.15})`;
          ctx.beginPath(); ctx.arc(p.sx, p.sy, 6 + pulse * 8, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // orbit ring with satellite
      const orbitR = R * 1.28;
      ctx.strokeStyle = 'rgba(61,220,132,0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, orbitR, orbitR * 0.32, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      const sa = reduced ? 0.8 : t * 0.0009;
      const ox = cx + Math.cos(sa) * orbitR * Math.cos(-0.35) - Math.sin(sa) * orbitR * 0.32 * Math.sin(-0.35);
      const oy = cy + Math.cos(sa) * orbitR * Math.sin(-0.35) + Math.sin(sa) * orbitR * 0.32 * Math.cos(-0.35);
      ctx.fillStyle = '#b8f36b';
      ctx.beginPath(); ctx.arc(ox, oy, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(184,243,107,0.25)';
      ctx.beginPath(); ctx.arc(ox, oy, 8, 0, Math.PI * 2); ctx.fill();

      st.rotY += st.velY;
      st.velY *= 0.995; // decay drag momentum
      if (Math.abs(st.velY - 0.0035) < 0.0004) st.velY = 0.0035;
      t += 16;
      if (!reduced) raf = requestAnimationFrame(draw);
    }

    const onDown = (e) => { st.active = true; st.lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0; };
    const onMove = (e) => {
      if (!st.active) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      st.rotY += (x - st.lastX) * 0.005;
      st.velY = (x - st.lastX) * 0.0006 + 0.0035;
      st.lastX = x;
    };
    const onUp = () => { st.active = false; };
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    canvas.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('touchstart', onDown);
      canvas.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [markers]);

  return (
    <div className="globe-wrap">
      <canvas ref={ref} role="img" aria-label="Rotating 3D globe showing ELAI farm monitoring locations across Egypt, India, Slovakia and beyond" />
      <span className="globe-caption">🛰️ Live field network · drag to rotate</span>
    </div>
  );
}