'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Hero scene: an undulating "crop field" point grid rendered as a three.js
 * point cloud with a wireframe overlay, plus drifting satellite particles.
 * Mouse parallax tilts the camera. Static frame under reduced motion.
 */
export default function HeroField3D({ className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera, container }) => {
    renderer.setClearColor(0x000000, 0);

    // ---------- field point grid ----------
    const COLS = 110, ROWS = 60, SPREAD = 46;
    const positions = new Float32Array(COLS * ROWS * 3);
    const colors = new Float32Array(COLS * ROWS * 3);
    const cA = new THREE.Color('#17a35c');
    const cB = new THREE.Color('#b8f36b');
    const tmp = new THREE.Color();
    let p = 0;
    for (let i = 0; i < COLS; i++) {
      for (let j = 0; j < ROWS; j++) {
        const x = (i / (COLS - 1) - 0.5) * SPREAD;
        const z = (j / (ROWS - 1) - 0.5) * SPREAD * 0.6;
        positions[p] = x; positions[p + 1] = 0; positions[p + 2] = z;
        tmp.copy(cA).lerp(cB, Math.random() * 0.6);
        colors[p] = tmp.r; colors[p + 1] = tmp.g; colors[p + 2] = tmp.b;
        p += 3;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.07, vertexColors: true, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // faint wireframe plane under the points
    const wireGeo = new THREE.PlaneGeometry(SPREAD, SPREAD * 0.6, 44, 24);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x17a35c, wireframe: true, transparent: true, opacity: 0.05 });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    wire.rotation.x = -Math.PI / 2;
    scene.add(wire);

    // ---------- satellite particles ----------
    const SATS = 90;
    const satPos = new Float32Array(SATS * 3);
    const satData = [];
    for (let i = 0; i < SATS; i++) {
      satData.push({
        x: (Math.random() - 0.5) * SPREAD,
        y: 1.5 + Math.random() * 7,
        z: (Math.random() - 0.5) * SPREAD * 0.6,
        speed: 0.15 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    const satGeo = new THREE.BufferGeometry();
    satGeo.setAttribute('position', new THREE.BufferAttribute(satPos, 3));
    const satMat = new THREE.PointsMaterial({
      color: 0xb8f36b, size: 0.12, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const sats = new THREE.Points(satGeo, satMat);
    scene.add(sats);

    // ---------- scan ring ----------
    const ringGeo = new THREE.RingGeometry(0.96, 1, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    scene.add(ring);

    camera.position.set(0, 7.5, 16);
    camera.lookAt(0, 0, -4);

    // mouse parallax
    const mouse = { x: 0, y: 0 };
    const onMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const posAttr = geo.attributes.position;
    const wireAttr = wireGeo.attributes.position;
    const satAttr = satGeo.attributes.position;

    function update(t) {
      // waves on the field
      for (let i = 0; i < posAttr.count; i++) {
        const x = positions[i * 3];
        const z = positions[i * 3 + 2];
        const y =
          Math.sin(x * 0.32 + t * 0.9) * 0.55 +
          Math.cos(z * 0.42 + t * 0.7) * 0.45 +
          Math.sin((x + z) * 0.18 + t * 0.5) * 0.35;
        posAttr.array[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;
      // mirror the same wave onto the wireframe (plane rotated: local y -> world z)
      for (let i = 0; i < wireAttr.count; i++) {
        const x = wireGeo.attributes.position.array[i * 3];
        const zLocal = wireGeo.attributes.position.array[i * 3 + 1];
        const z = -zLocal; // rotation.x = -PI/2 maps local +y to world -z... keep symmetric wave
        const y =
          Math.sin(x * 0.32 + t * 0.9) * 0.55 +
          Math.cos(z * 0.42 + t * 0.7) * 0.45 +
          Math.sin((x + z) * 0.18 + t * 0.5) * 0.35;
        wireAttr.array[i * 3 + 2] = y; // plane local z is world y after rotation
      }
      wireAttr.needsUpdate = true;

      // satellites drift
      for (let i = 0; i < SATS; i++) {
        const s = satData[i];
        satAttr.array[i * 3] = s.x + Math.sin(t * s.speed + s.phase) * 1.4;
        satAttr.array[i * 3 + 1] = s.y + Math.sin(t * 0.6 + s.phase) * 0.5;
        satAttr.array[i * 3 + 2] = s.z + Math.cos(t * s.speed * 0.8 + s.phase) * 1.4;
      }
      satAttr.needsUpdate = true;

      // expanding scan ring
      const rs = 1 + ((t * 2.2) % 14);
      ring.scale.set(rs, rs, 1);
      ringMat.opacity = 0.35 * (1 - ((t * 2.2) % 14) / 14);

      // camera parallax
      camera.position.x += (mouse.x * 2.2 - camera.position.x) * 0.04;
      camera.position.y += (7.5 - mouse.y * 1.4 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.5, -4);
    }

    return {
      update,
      dispose() { window.removeEventListener('pointermove', onMove); },
    };
  });

  return <div ref={ref} className={`three-canvas ${className}`} aria-hidden="true" />;
}
