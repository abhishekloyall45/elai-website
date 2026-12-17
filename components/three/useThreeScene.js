'use client';
import { useEffect, useRef } from 'react';

/**
 * Shared three.js scene lifecycle hook.
 * setup(THREE, { renderer, scene, camera, container, dispose }) runs once;
 * the returned object's update(elapsed, delta) is called per frame.
 * Honors prefers-reduced-motion: renders a single static frame.
 * Pauses rendering when the container is off-screen (IntersectionObserver).
 */
export default function useThreeScene(setup) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let raf = 0;
    let visible = true;
    let ctx = null;

    (async () => {
      const THREE = await import('three');
      if (disposed) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const el = renderer.domElement;
      el.setAttribute('aria-hidden', 'true');
      container.appendChild(el);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
      camera.position.set(0, 0, 10);

      function resize() {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);

      const clock = { last: performance.now() };
      let updateFn = null;
      let extraDispose = [];

      const api = {
        THREE, renderer, scene, camera, container,
        onDispose(fn) { extraDispose.push(fn); },
      };

      try {
        const res = setup(THREE, api);
        if (res && typeof res.update === 'function') updateFn = res.update;
      } catch (err) {
        console.error('three scene setup failed', err);
      }

      function frame(now) {
        if (disposed) return;
        const delta = Math.min((now - clock.last) / 1000, 0.1);
        clock.last = now;
        if (visible && updateFn) {
          try { updateFn(now / 1000, delta); } catch (e) { /* keep rendering */ }
        }
        try { renderer.render(scene, camera); } catch (e) { /* context loss */ }
        if (!reduced) raf = requestAnimationFrame(frame);
      }

      // Pause when off-screen to save GPU
      const io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
      }, { rootMargin: '120px' });
      io.observe(container);

      frame(performance.now());

      ctx = {
        dispose() {
          disposed = true;
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          extraDispose.forEach((fn) => { try { fn(); } catch (e) {} });
          scene.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
            }
          });
          renderer.dispose();
          if (el.parentNode) el.parentNode.removeChild(el);
        },
      };
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (ctx) ctx.dispose();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return containerRef;
}
