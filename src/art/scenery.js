// themed 3D backdrop: scenery, ground plants and drifting particles
import * as THREE from 'three';
import { glow as halo } from './models.js';

const THEMES = {
  soil0: { kind: 'tree', a: 0x4fbf5a, b: 0x8a5a2b, deco: [0x6ee06a, 0xff7ab0, 0xffe14d], bit: 0xffd1e8, fall: 0.3, hill: 0x7fd07a },
  soil1: { kind: 'crystal', a: 0x8f7bff, b: 0x3fd6ff, deco: [0x6fe0ff, 0xb48cff], bit: 0xc8ff7a, fall: -0.15, hill: 0x2c2358 },
  soil2: { kind: 'tree', a: 0x2f7a3a, b: 0x4a3020, deco: [0x4f9a3f, 0xd9482b], bit: 0xc9a13f, fall: 0.6, hill: 0x1d4630 },
  soil3: { kind: 'pine', a: 0x3f7f86, b: 0xffffff, deco: [0xffffff, 0xbfe3ff], bit: 0xffffff, fall: 0.8, hill: 0xd5e9fb },
  soil4: { kind: 'chimney', a: 0x6b5560, b: 0xffb02e, deco: [0x9aa7b8, 0xffb02e], bit: 0xffc34d, fall: -0.7, hill: 0x4a3038 },
  soil5: { kind: 'volcano', a: 0x3a1820, b: 0xff6a2a, deco: [0xff6a2a, 0x8a2a1a], bit: 0xff8a3a, fall: -0.9, hill: 0x2a0f14 }
};

export function buildScenery(world, level, W, rich) {
  const t = THEMES[level.tile], group = new THREE.Group(), owned = [];
  world.add(group);
  const keep = thing => (owned.push(thing), thing);
  const mat = (color, extra) => keep(new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra }));
  const glow = color => keep(new THREE.MeshBasicMaterial({ color }));
  const width = level.map[9].length * 32 + 2200;
  const rand = (i, n) => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;

  // gradient sky
  const paint = document.createElement('canvas');
  paint.width = 2; paint.height = 256;
  const g = paint.getContext('2d'), grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#' + level.sky[0].toString(16).padStart(6, '0'));
  grad.addColorStop(0.75, '#' + level.sky[1].toString(16).padStart(6, '0'));
  g.fillStyle = grad; g.fillRect(0, 0, 2, 256);
  const sky = keep(new THREE.CanvasTexture(paint));
  sky.colorSpace = THREE.SRGBColorSpace;
  world.background = sky;

  const many = (geo, material, count, place) => {
    const mesh = new THREE.InstancedMesh(keep(geo), material, count), o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
      place(o, i); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    }
    mesh.frustumCulled = false;
    group.add(mesh);
  };

  // far rolling hills
  many(new THREE.SphereGeometry(260, 10, 6), mat(t.hill), Math.ceil(width / 330), (o, i) => {
    o.position.set(i * 330 - 300, -450 + rand(i, 1) * 60, -900);
    o.scale.set(1.3, 0.8 + rand(i, 2) * 0.6, 0.5);
  });

  // middle layer, different in every world
  const n = Math.ceil(width / 210), x = i => i * 210 - 200 + rand(i, 3) * 90, z = i => -260 - rand(i, 4) * 220;
  const layer = (geo, material, y, size) => many(geo, material, n, (o, i) => {
    const s = 0.7 + rand(i, 5) * 0.7;
    o.position.set(x(i), -300 + y * s, z(i));
    o.scale.setScalar(s * (size || 1));
  });
  if (t.kind === 'tree') {
    layer(new THREE.CylinderGeometry(9, 15, 130, 6), mat(t.b), 55);
    layer(new THREE.IcosahedronGeometry(68, 1), mat(t.a), 150);
    layer(new THREE.IcosahedronGeometry(42, 1), mat(t.a), 212);
  } else if (t.kind === 'pine') {
    layer(new THREE.ConeGeometry(70, 130, 7), mat(t.a), 60);
    layer(new THREE.ConeGeometry(52, 110, 7), mat(t.a), 125);
    layer(new THREE.ConeGeometry(30, 62, 7), mat(t.b), 182);
  } else if (t.kind === 'crystal') {
    layer(new THREE.OctahedronGeometry(50).scale(0.7, 2.4, 0.7), mat(t.a, { emissive: t.a, emissiveIntensity: 0.3 }), 60);
    many(new THREE.OctahedronGeometry(26).scale(0.7, 2, 0.7), glow(t.b), n, (o, i) => { o.position.set(x(i) + 70, -270, z(i) + 60); o.rotation.z = rand(i, 6) - 0.5; });
    many(new THREE.ConeGeometry(34, 150, 6), mat(t.hill), n * 2, (o, i) => { o.position.set(i * 105, -20, -300 - rand(i, 7) * 100); o.rotation.z = Math.PI; o.scale.y = 0.4 + rand(i, 8); });
  } else if (t.kind === 'chimney') {
    layer(new THREE.CylinderGeometry(26, 36, 240, 8), mat(t.a), 110);
    layer(new THREE.TorusGeometry(30, 8, 6, 12), mat(t.b), 232);
  } else {
    layer(new THREE.ConeGeometry(130, 220, 8, 1, true), mat(t.a, { side: THREE.DoubleSide }), 90);
    layer(new THREE.SphereGeometry(26, 8, 6), glow(t.b), 196);
  }

  // small plants and pebbles on top of the ground, behind the player
  const spots = [...level.map[9]].flatMap((c, i) => c === '#' && !'#/\\'.includes(level.map[8][i] || ' ') ? [i] : []);
  if (rich && spots.length) t.deco.forEach((color, d) => many(new THREE.ConeGeometry(5, 14, 5), mat(color), spots.length, (o, k) => {
    o.position.set(spots[k] * 32 + rand(k, d + 9) * 30, -290, -16 - rand(k, d + 12) * 20);
    o.scale.setScalar(0.5 + rand(k, d + 15) * 0.7);
  }));

  // drifting petals, leaves, snow or embers around the camera
  const count = rich ? 90 : 0, pos = new Float32Array(count * 3), span = W + 200;
  for (let i = 0; i < count; i++) pos.set([rand(i, 20) * span, -rand(i, 21) * 380, -rand(i, 22) * 220 + 40], i * 3);
  const geo = keep(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dots = new THREE.Points(geo, keep(new THREE.PointsMaterial({ color: t.bit, size: 4, sizeAttenuation: false })));
  dots.frustumCulled = false;
  group.add(dots);

  // a soft sun (or moon) that stays in the sky as you run
  const sun = halo(t.kind === 'crystal' ? 0x9fb4ff : 0xffe9a0, 280);
  sun.material.opacity = 0.6;
  sun.material.fog = false;
  group.add(sun);
  keep(sun.material);

  return {
    update(time, cx) {
      sun.position.set(cx + W * 0.42, -30, -700);
      for (let i = 0; i < count; i++) {
        let px = pos[i * 3] + Math.sin(time / 700 + i) * 0.4 - 0.15, py = pos[i * 3 + 1] - t.fall * (0.6 + rand(i, 23));
        if (py < -380) py = 0;
        if (py > 0) py = -380;
        pos[i * 3] = (px + span) % span;
        pos[i * 3 + 1] = py;
      }
      geo.attributes.position.needsUpdate = true;
      dots.position.x = cx - span / 2;
    },
    dispose() { owned.forEach(thing => thing.dispose()); }
  };
}
