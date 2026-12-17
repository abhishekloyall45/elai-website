'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Field terrain scene: a rolling NDVI-style height field rendered as a
 * colored wireframe mesh with a scanning plane sweeping across it.
 * Used on the app page and case-study sections.
 */
export default function FieldTerrain3D({ className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera }) => {
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 5.2, 9.5);
    camera.lookAt(0, 0, -1);

    const SEG = 64, SIZE = 22;
    const geo = new THREE.PlaneGeometry(SIZE, SIZE * 0.72, SEG, SEG);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, wireframe: true, transparent: true, opacity: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2.15;
    scene.add(mesh);

    // solid underlay for depth
    const under = new THREE.Mesh(
      new THREE.PlaneGeometry(SIZE, SIZE * 0.72),
      new THREE.MeshBasicMaterial({ color: 0x08130d, transparent: true, opacity: 0.85 })
    );
    under.rotation.x = -Math.PI / 2.15;
    under.position.y = -0.06;
    scene.add(under);

    // scan plane sweeping across
    const scan = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, SIZE * 0.8),
      new THREE.MeshBasicMaterial({ color: 0xb8f36b, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
    );
    scan.rotation.x = -Math.PI / 2.15;
    scan.position.y = 0.02;
    scene.add(scan);

    const posAttr = geo.attributes.position;
    const colAttr = geo.attributes.color;
    const low = new THREE.Color('#0f3d26');
    const mid = new THREE.Color('#17a35c');
    const high = new THREE.Color('#b8f36b');
    const tmp = new THREE.Color();

    function update(t) {
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.array[i * 3];
        const y = posAttr.array[i * 3 + 1]; // plane local y = world z after rotation
        const h =
          Math.sin(x * 0.45 + t * 0.7) * 0.5 +
          Math.cos(y * 0.55 + t * 0.5) * 0.45 +
          Math.sin((x + y) * 0.3 + t * 0.35) * 0.35;
        posAttr.array[i * 3 + 2] = h;
        const n = (h + 1.4) / 2.8; // 0..1
        if (n < 0.5) tmp.copy(low).lerp(mid, n * 2);
        else tmp.copy(mid).lerp(high, (n - 0.5) * 2);
        colAttr.array[i * 3] = tmp.r;
        colAttr.array[i * 3 + 1] = tmp.g;
        colAttr.array[i * 3 + 2] = tmp.b;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // sweep the scan line
      const sweep = ((t * 0.22) % 1 - 0.5) * SIZE;
      scan.position.x = sweep;
      scan.material.opacity = 0.35 + Math.sin(t * 3) * 0.15;
    }

    return { update };
  });

  return <div ref={ref} className={`three-canvas ${className}`} role="img" aria-label="Animated 3D terrain visualising satellite NDVI crop health data" />;
}
