'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Yield bars: a grid of 3D bars rising and falling like an equaliser —
 * the "field ranking / yield" visual. Used on the app page and news index.
 */
export default function YieldBars3D({ className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera }) => {
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 6.5, 13);
    camera.lookAt(0, 1, 0);

    const COLS = 14, ROWS = 7, GAP = 1.15;
    const geo = new THREE.BoxGeometry(0.62, 1, 0.62);
    geo.translate(0, 0.5, 0); // grow upward from the base
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75 });
    const bars = new THREE.InstancedMesh(geo, mat, COLS * ROWS);
    bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const colors = new Float32Array(COLS * ROWS * 3);
    const low = new THREE.Color('#0f3d26');
    const high = new THREE.Color('#b8f36b');
    const tmp = new THREE.Color();
    const seeds = [];
    let idx = 0;
    for (let i = 0; i < COLS; i++) {
      for (let j = 0; j < ROWS; j++) {
        seeds.push({ phase: Math.random() * Math.PI * 2, speed: 0.5 + Math.random() * 0.9 });
        tmp.copy(low).lerp(high, Math.random());
        colors[idx * 3] = tmp.r; colors[idx * 3 + 1] = tmp.g; colors[idx * 3 + 2] = tmp.b;
        idx++;
      }
    }
    geo.setAttribute('color', new THREE.InstancedBufferAttribute(colors, 3));
    mat.vertexColors = true;
    scene.add(bars);

    // base grid plane
    const grid = new THREE.GridHelper(COLS * GAP, COLS, 0x17a35c, 0x0d2417);
    grid.material.transparent = true;
    grid.material.opacity = 0.18;
    grid.position.y = -0.01;
    scene.add(grid);

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();

    function update(t) {
      idx = 0;
      for (let i = 0; i < COLS; i++) {
        for (let j = 0; j < ROWS; j++) {
          const s = seeds[idx];
          const h =
            0.8 +
            Math.abs(Math.sin(i * 0.5 + t * s.speed + s.phase)) * 2.6 +
            Math.abs(Math.cos(j * 0.7 - t * s.speed * 0.6)) * 1.2;
          pos.set((i - (COLS - 1) / 2) * GAP, 0, (j - (ROWS - 1) / 2) * GAP);
          scl.set(1, h, 1);
          m.compose(pos, q, scl);
          bars.setMatrixAt(idx, m);
          idx++;
        }
      }
      bars.instanceMatrix.needsUpdate = true;
    }

    return { update };
  });

  return <div ref={ref} className={`three-canvas ${className}`} role="img" aria-label="Animated 3D bar field representing crop yield rankings" />;
}