'use client';
import useThreeScene from './useThreeScene.js';

/**
 * Weather sphere: a translucent globe with tilted orbit rings of particles,
 * a pulsing core and a sweeping scan band — used on the contact page hero
 * and the news index.
 */
export default function WeatherSphere3D({ className = '' }) {
  const ref = useThreeScene((THREE, { renderer, scene, camera }) => {
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 0.6, 8.6);

    const group = new THREE.Group();
    scene.add(group);

    // translucent shell + inner core
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x17a35c, wireframe: true, transparent: true, opacity: 0.12 })
    );
    group.add(shell);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x0d2417, transparent: true, opacity: 0.9 })
    );
    group.add(core);

    // three tilted particle rings
    const rings = [];
    const ringDefs = [
      { r: 3.1, count: 90, color: 0x3ddc84, tilt: 0.5, speed: 0.35 },
      { r: 3.8, count: 110, color: 0xb8f36b, tilt: -0.9, speed: -0.25 },
      { r: 4.5, count: 130, color: 0x17a35c, tilt: 1.35, speed: 0.18 },
    ];
    for (const def of ringDefs) {
      const pos = new Float32Array(def.count * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: def.color, size: 0.07, transparent: true, opacity: 0.8,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      const holder = new THREE.Group();
      holder.rotation.x = def.tilt;
      holder.rotation.z = def.tilt * 0.4;
      holder.add(pts);
      group.add(holder);
      rings.push({ geo, def });
    }

    // scan band sweeping vertically through the sphere
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xb8f36b, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })
    );
    band.rotation.x = Math.PI / 2;
    group.add(band);

    // drag to rotate
    let dragging = false, lastX = 0, velY = 0.003;
    const el = renderer.domElement;
    el.style.cursor = 'grab';
    const down = (e) => { dragging = true; lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0; el.style.cursor = 'grabbing'; };
    const move = (e) => {
      if (!dragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      velY = (x - lastX) * 0.0008 + 0.003;
      lastX = x;
    };
    const up = () => { dragging = false; el.style.cursor = 'grab'; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    function update(t) {
      if (!dragging) velY += (0.003 - velY) * 0.02;
      group.rotation.y += velY;

      core.scale.setScalar(1 + Math.sin(t * 1.8) * 0.05);

      // orbit particles along their rings
      for (const r of rings) {
        const arr = r.geo.attributes.position.array;
        const { r: rad, count, speed } = r.def;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + t * speed;
          const wobble = Math.sin(a * 3 + t * 0.8) * 0.12;
          arr[i * 3] = Math.cos(a) * (rad + wobble);
          arr[i * 3 + 1] = 0;
          arr[i * 3 + 2] = Math.sin(a) * (rad + wobble);
        }
        r.geo.attributes.position.needsUpdate = true;
      }

      // scan band travels up and down, fading at the poles
      const y = Math.sin(t * 0.7) * 2.0;
      band.position.y = y;
      const rr = Math.sqrt(Math.max(0.05, 1 - (y / 2.25) ** 2));
      band.scale.set(rr, rr, 1);
      band.material.opacity = 0.25 + Math.abs(Math.cos(t * 0.7)) * 0.25;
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

  return <div ref={ref} className={`three-canvas ${className}`} role="img" aria-label="Interactive 3D weather sphere with orbiting data rings" />;
}