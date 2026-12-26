// smooth, jointed 3D heroes built from simple shapes
import * as THREE from 'three';

const LOOKS = {
  '': { fur: 0xc8461f, dark: 0x4a1d12, light: 0xfff1dc, scarf: 0x1f9e4a, tail: [0xc8461f, 0xe8a06a], ear: 4.5 },
  z: { fur: 0xf0a62a, dark: 0x6a3a10, light: 0xfff6e4, scarf: 0x2f6fd0, tail: [0xf0a62a, 0xf0a62a, 0xfff6e4], ear: 7 },
  b: { fur: 0x8d98a8, dark: 0x4a5262, light: 0xc9d0da, scarf: 0xc8402a },
  p: { fur: 0x7656c8, dark: 0x3d2a72, light: 0xe6d9ff, scarf: 0xf5c63a }
};
const ball = new THREE.SphereGeometry(1, 20, 14), cone = new THREE.ConeGeometry(1, 2, 12), limb = new THREE.CapsuleGeometry(1, 2, 4, 10);
const rock = new THREE.DodecahedronGeometry(1, 0), ring = new THREE.TorusGeometry(1, 0.32, 8, 20);

export function heroModel(pre) {
  const c = LOOKS[pre] || LOOKS[''], root = new THREE.Group(), legs = [], arms = [], tail = [];
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: pre === 'b' ? 0.95 : 0.7, flatShading: pre === 'b' });
  const add = (parent, geo, color, pos, scale) => {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(...pos); m.scale.set(...scale); parent.add(m);
    return m;
  };
  const joint = (x, y, z, list) => { const j = new THREE.Group(); j.position.set(x, y, z); root.add(j); list.push(j); return j; };
  for (const side of [-1, 1]) {
    add(joint(0, -8, side * 4, legs), limb, c.dark, [0, -4, 0], [2.4, 2, 2.4]);
    add(joint(1, 0, side * 7, arms), limb, pre === 'p' ? c.fur : c.dark, [0, -3, 0], pre === 'p' ? [3.5, 2.2, 1.2] : [1.9, 1.8, 1.9]);
  }
  add(root, pre === 'b' ? rock : ball, c.fur, [0, -3, 0], pre === 'b' ? [11, 10, 10] : [7, 8, 7]);
  add(root, ball, c.light, [3.5, -4, 0], [4.5, 5.5, 4.5]);
  const head = new THREE.Group();
  head.position.set(1, 8, 0); root.add(head);
  add(head, pre === 'b' ? rock : ball, c.fur, [0, 0, 0], [8.5, 7.5, 8.5]);
  for (const side of [-1, 1]) {
    add(head, ball, c.light, [6.2, 1, side * 3.6], [2.4, 2.8, 2.6]);
    add(head, ball, 0x140c10, [8.3, 1.1, side * 3.6], [0.9, 1.5, 1.2]);
    add(head, ball, 0xffffff, [9.1, 1.8, side * 3.3], [0.35, 0.45, 0.4]);
    if (c.ear) {
      add(head, cone, c.fur, [-1, 7.5, side * 5.5], [3.2, c.ear / 1.4, 3.2]).rotation.x = side * 0.35;
      add(head, cone, c.light, [0.6, 7, side * 5.4], [1.8, c.ear / 2.2, 1.8]).rotation.x = side * 0.35;
    } else if (pre === 'p') add(head, cone, c.dark, [-1, 7.5, side * 5], [2, 2.8, 2]).rotation.x = side * 0.6;
  }
  if (pre === 'p') add(head, cone, 0xf5a623, [9, -2, 0], [1.8, 2.2, 1.8]).rotation.z = -Math.PI / 2;
  else if (c.ear) {
    add(head, ball, c.light, [7, -2.6, 0], [3.8, 2.8, 4]);
    add(head, ball, 0x1a1014, [10.6, -1.6, 0], [1.2, 1, 1.5]);
  }
  add(root, ring, c.scarf, [0.5, 2.5, 0], [6, 6, 4.5]).rotation.x = Math.PI / 2;
  if (c.tail) for (let i = 0; i < 6; i++) {
    const r = 3.6 - Math.abs(i - 2.5) * 0.5;
    tail.push(add(root, ball, c.tail[i % c.tail.length], [-7 - i * 2.8, -6 + i * 1.6, 0], [r, r, r]));
  }

  root.userData.animate = (time, state, facingLeft) => {
    const swing = state.run ? Math.sin(time / 65) : 0;
    legs.forEach((leg, i) => { leg.rotation.z = state.air ? 0.7 - i * 0.3 : swing * (i ? -0.9 : 0.9); });
    arms.forEach((arm, i) => { arm.rotation.z = state.air ? 2.2 : swing * (i ? 0.8 : -0.8) + 0.25; });
    tail.forEach((part, i) => { part.position.z = Math.sin(time / 200 - i * 0.6) * i * 0.7; });
    head.position.y = 8 + (state.run ? Math.abs(swing) : Math.sin(time / 400) * 0.6);
    root.rotation.set(0, facingLeft ? Math.PI + 0.6 : -0.6, state.slide ? 0.9 : state.hurt ? 0.4 : state.run ? -0.12 : 0);
  };
  return root;
}

// a still picture of a hero for the menus
let studio;
export function heroPortrait(scene, pre) {
  const key = 'portrait-' + pre;
  if (scene.textures.exists(key)) return key;
  studio ||= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  studio.setSize(192, 192);
  const world = new THREE.Scene(), camera = new THREE.OrthographicCamera(-20, 20, 20, -20, 1, 500), model = heroModel(pre);
  model.userData.animate(0, {}, false);
  const sun = new THREE.DirectionalLight(0xfff2d8, 2);
  sun.position.set(1, 1.5, 1);
  world.add(model, sun, new THREE.HemisphereLight(0xffffff, 0x445577, 1.6));
  camera.position.set(-1, 1, 100);
  studio.render(world, camera);
  const picture = scene.textures.createCanvas(key, 192, 192);
  picture.getContext().drawImage(studio.domElement, 0, 0);
  picture.refresh();
  return key;
}
