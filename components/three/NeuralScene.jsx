'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Neural "brain" scene: a rotating icosahedron wireframe core surrounded by
 * orbiting node clusters connected by lines — the AI platform visual.
 */
export default function NeuralScene({ className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera }) => {
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 0, 8);

    const group = new THREE.Group();
    scene.add(group);

    // core icosahedron wireframe
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.5, 1),
      new THREE.MeshBasicMaterial({ color: 0x3ddc84, wireframe: true, transparent: true, opacity: 0.5 })
    );
    group.add(core);

    const coreInner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.1, 0),
      new THREE.MeshBasicMaterial({ color: 0x17a35c, transparent: true, opacity: 0.12 })
    );
    group.add(coreInner);

    // orbiting nodes on 3 shells
    const shells = [
      { r: 2.6, count: 26, size: 0.07, color: 0xb8f36b },
      { r: 3.4, count: 34, size: 0.055, color: 0x3ddc84 },
      { r: 4.3, count: 42, size: 0.045, color: 0x17a35c },
    ];
    const nodes = [];
    for (const sh of shells) {
      for (let i = 0; i < sh.count; i++) {
        const u = Math.random() * 2 - 1;
        const th = Math.random() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const node = new THREE.Mesh(
          new THREE.SphereGeometry(sh.size, 8, 8),
          new THREE.MeshBasicMaterial({ color: sh.color, transparent: true, opacity: 0.9 })
        );
        node.position.set(sh.r * s * Math.cos(th), sh.r * u, sh.r * s * Math.sin(th));
        node.userData = { base: node.position.clone(), speed: 0.2 + Math.random() * 0.5, phase: Math.random() * Math.PI * 2 };
        group.add(node);
        nodes.push(node);
      }
    }

    // connect nearby nodes with lines (recomputed cheaply each frame via BufferGeometry)
    const MAX_LINKS = 220;
    const linkPos = new Float32Array(MAX_LINKS * 6);
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
    const links = new THREE.LineSegments(
      linkGeo,
      new THREE.LineBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending })
    );
    group.add(links);

    function update(t) {
      group.rotation.y = t * 0.12;
      core.rotation.x = t * 0.2;
      coreInner.rotation.y = -t * 0.3;

      // breathe the nodes
      for (const n of nodes) {
        const d = n.userData;
        const s = 1 + Math.sin(t * d.speed + d.phase) * 0.08;
        n.position.copy(d.base).multiplyScalar(s);
      }

      // rebuild links between close nodes
      let li = 0;
      const arr = linkGeo.attributes.position.array;
      outer: for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (li >= MAX_LINKS) break outer;
          const a = nodes[i].position, b = nodes[j].position;
          const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
          const dist2 = dx * dx + dy * dy + dz * dz;
          if (dist2 < 1.4) {
            arr[li * 6] = a.x; arr[li * 6 + 1] = a.y; arr[li * 6 + 2] = a.z;
            arr[li * 6 + 3] = b.x; arr[li * 6 + 4] = b.y; arr[li * 6 + 5] = b.z;
            li++;
          }
        }
      }
      // zero out unused
      for (let k = li * 6; k < arr.length; k++) arr[k] = 0;
      linkGeo.attributes.position.needsUpdate = true;
      linkGeo.setDrawRange(0, li * 2);
    }

    return { update };
  });

  return <div ref={ref} className={`three-canvas ${className}`} role="img" aria-label="Animated 3D neural network representing the ELAI AI platform" />;
}
