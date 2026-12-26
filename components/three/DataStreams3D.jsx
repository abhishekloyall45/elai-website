'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Data-stream scene: three glowing particle streams flow along sine curves
 * into a rotating wireframe "core" — the data-pipeline visual. Used on the
 * developers page hero and as a section band.
 */
export default function DataStreams3D({ className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera }) => {
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 0, 11);

    const group = new THREE.Group();
    scene.add(group);

    // --- core: nested wireframe icosahedra ---
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshBasicMaterial({ color: 0x3ddc84, wireframe: true, transparent: true, opacity: 0.45 })
    );
    group.add(core);
    const coreInner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshBasicMaterial({ color: 0xb8f36b, transparent: true, opacity: 0.22 })
    );
    group.add(coreInner);

    // --- three streams ---
    const PER = 150;
    const STREAMS = [
      { color: 0x3ddc84, y: 2.6, amp: 1.5, freq: 0.42, speed: 1.0, phase: 0 },
      { color: 0xb8f36b, y: 0.0, amp: 2.1, freq: 0.3, speed: 0.8, phase: 2.1 },
      { color: 0x17a35c, y: -2.6, amp: 1.5, freq: 0.42, speed: 1.15, phase: 4.2 },
    ];
    const dots = [];
    for (const s of STREAMS) {
      const pos = new Float32Array(PER * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: s.color, size: 0.11, transparent: true, opacity: 0.85,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      group.add(pts);
      dots.push({ geo, s });
    }

    // faint guide curves for each stream
    for (const s of STREAMS) {
      const curvePts = [];
      for (let i = 0; i <= 90; i++) {
        const x = -11 + (22 * i) / 90;
        curvePts.push(new THREE.Vector3(x, s.y + Math.sin(x * s.freq + s.phase) * s.amp * 0.4, 0));
      }
      const curveGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
      const line = new THREE.Line(
        curveGeo,
        new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: 0.08 })
      );
      group.add(line);
    }

    // mouse parallax
    const mouse = { x: 0, y: 0 };
    const onMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const SPAN = 22;

    function update(t) {
      core.rotation.y = t * 0.25;
      core.rotation.x = t * 0.12;
      coreInner.rotation.y = -t * 0.4;
      const pulse = 1 + Math.sin(t * 2.2) * 0.06;
      core.scale.setScalar(pulse);

      for (const d of dots) {
        const arr = d.geo.attributes.position.array;
        const s = d.s;
        for (let i = 0; i < PER; i++) {
          // particles travel left -> right, converging toward the core
          const prog = ((i / PER) + t * 0.06 * s.speed) % 1;
          const x = -11 + prog * SPAN;
          const converge = Math.pow(Math.abs(x) / 11, 1.6); // flatten near the core
          const y = s.y * converge + Math.sin(x * s.freq + t * s.speed + s.phase) * s.amp * 0.45 * converge;
          const z = Math.cos(x * 0.5 + s.phase) * 0.8 * converge;
          arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
        }
        d.geo.attributes.position.needsUpdate = true;
      }

      group.rotation.y += (mouse.x * 0.18 - group.rotation.y) * 0.03;
      group.rotation.x += (-mouse.y * 0.12 - group.rotation.x) * 0.03;
    }

    return { update, dispose() { window.removeEventListener('pointermove', onMove); } };
  });

  return <div ref={ref} className={`three-canvas ${className}`} role="img" aria-label="Animated 3D data streams flowing into the ELAI AI core" />;
}