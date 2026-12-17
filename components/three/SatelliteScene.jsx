'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Satellite orbit scene: a low-poly earth sphere with a wireframe shell,
 * an orbiting satellite, ground farm markers with pulse rings and
 * connecting scan beams. Used on the enterprise page / homepage.
 */
export default function SatelliteScene({ markers = [], className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera }) => {
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 1.6, 7.4);
    camera.lookAt(0, 0, 0);

    const group = new THREE.Group();
    scene.add(group);

    // --- core sphere (dark) ---
    const R = 2.1;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(R, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x08130d, transparent: true, opacity: 0.92 })
    );
    group.add(core);

    // --- wireframe shell ---
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.002, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0x17a35c, wireframe: true, transparent: true, opacity: 0.16 })
    );
    group.add(shell);

    // --- point cloud on sphere surface ---
    const N = 900;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const r = R * 1.01;
      const s = Math.sqrt(1 - u * u);
      pos[i * 3] = r * s * Math.cos(theta);
      pos[i * 3 + 1] = r * u;
      pos[i * 3 + 2] = r * s * Math.sin(theta);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x3ddc84, size: 0.035, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    group.add(new THREE.Points(pGeo, pMat));

    // --- atmosphere glow (backside sphere) ---
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.14, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x17a35c, transparent: true, opacity: 0.07, side: THREE.BackSide })
    );
    scene.add(glow);

    // --- lat/lon -> 3D helper ---
    function ll(lat, lon, r) {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
    }

    // --- farm markers + beams ---
    const markerMeshes = [];
    for (const m of markers) {
      const v = ll(m.lat, m.lon, R * 1.015);
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xb8f36b })
      );
      dot.position.copy(v);
      group.add(dot);
      markerMeshes.push(dot);

      // pulse ring on the surface
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.06, 0.085, 24),
        new THREE.MeshBasicMaterial({ color: 0xb8f36b, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
      );
      ring.position.copy(v.clone().multiplyScalar(1.002));
      ring.lookAt(0, 0, 0);
      group.add(ring);
      markerMeshes.push(ring);

      // beam to orbit altitude
      const beamGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.9, 6);
      const beam = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.35 })
      );
      beam.position.copy(v.clone().multiplyScalar(1.22));
      beam.lookAt(0, 0, 0);
      beam.rotateX(Math.PI / 2);
      group.add(beam);
    }

    // --- orbit ring + satellite ---
    const orbitR = R * 1.55;
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(orbitR, 0.006, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.25 })
    );
    orbit.rotation.x = Math.PI / 2.35;
    scene.add(orbit);

    const satBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.09, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xb8f36b })
    );
    const panelMat = new THREE.MeshBasicMaterial({ color: 0x17a35c, transparent: true, opacity: 0.8 });
    const panelL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.09), panelMat);
    panelL.position.x = -0.17;
    const panelR = panelL.clone();
    panelR.position.x = 0.17;
    const sat = new THREE.Group();
    sat.add(satBody, panelL, panelR);
    scene.add(sat);

    // starfield backdrop
    const STARS = 500;
    const starPos = new Float32Array(STARS * 3);
    for (let i = 0; i < STARS; i++) {
      const r = 30 + Math.random() * 40;
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      starPos[i * 3] = r * s * Math.cos(th);
      starPos[i * 3 + 1] = r * u;
      starPos[i * 3 + 2] = r * s * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x9db3a6, size: 0.09, transparent: true, opacity: 0.5 }));
    scene.add(stars);

    // drag to rotate
    let dragging = false, lastX = 0, velY = 0.0035;
    const el = renderer.domElement;
    el.style.cursor = 'grab';
    const down = (e) => { dragging = true; lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0; el.style.cursor = 'grabbing'; };
    const move = (e) => {
      if (!dragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      velY = (x - lastX) * 0.0008 + 0.0035;
      lastX = x;
    };
    const up = () => { dragging = false; el.style.cursor = 'grab'; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    function update(t) {
      if (!dragging) velY += (0.0035 - velY) * 0.02;
      group.rotation.y += velY;
      stars.rotation.y += 0.00012;

      // satellite travels the orbit
      const a = t * 0.45;
      const incl = Math.PI / 2.35;
      sat.position.set(
        Math.cos(a) * orbitR,
        Math.sin(a) * orbitR * Math.cos(incl) * 0.9,
        Math.sin(a) * orbitR * Math.sin(incl)
      );
      sat.lookAt(0, 0, 0);

      // pulse marker rings
      const pulse = (Math.sin(t * 2.4) + 1) / 2;
      for (let i = 1; i < markerMeshes.length; i += 2) {
        const ring = markerMeshes[i];
        const s = 1 + pulse * 1.6;
        ring.scale.set(s, s, 1);
        ring.material.opacity = 0.6 * (1 - pulse * 0.8);
      }
    }

    return {
      update,
      dispose() {
        el.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      },
    };
  });

  return <div ref={ref} className={`three-canvas ${className}`} role="img" aria-label="Interactive 3D globe showing ELAI satellite monitoring farm locations worldwide" />;
}
