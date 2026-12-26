// 2.5D view: Phaser still runs the game, three.js draws the world in 3D behind its HUD
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

let renderer;
const cache = new Map();
const keyOf = o => (o.displayTexture || o.texture).key;
const flat = /^(sky|far|near|clouds|trunks)/;
const lambert = opts => new THREE.MeshLambertMaterial(opts);

// turns a pixel-art texture into a chunky voxel model
function voxels(scene, key) {
  const src = scene.textures.get(key).getSourceImage();
  const data = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  const parts = [];
  for (let y = 0; y < src.height; y += 2) for (let x = 0; x < src.width; x += 2) {
    const i = (y * src.width + x) * 4;
    if (data[i + 3] < 128) continue;
    const dark = data[i] + data[i + 1] + data[i + 2] < 90;
    const box = new THREE.BoxGeometry(2, 2, dark ? 6 : 10).translate(x + 1 - src.width / 2, src.height / 2 - y - 1, 0);
    const c = new THREE.Color().setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, THREE.SRGBColorSpace);
    box.setAttribute('color', new THREE.Float32BufferAttribute(Array(box.attributes.position.count).fill([c.r, c.g, c.b]).flat(), 3));
    parts.push(box);
  }
  if (!parts.length) return new THREE.Object3D();
  return new THREE.Mesh(mergeGeometries(parts), lambert({ vertexColors: true }));
}

function block(scene, o) {
  const key = keyOf(o), w = o.width, h = o.height;
  if (key.startsWith('slope')) {
    const s = new THREE.Shape().moveTo(-16, -16).lineTo(16, -16).lineTo(16, 16);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 64, bevelEnabled: false }).translate(0, 0, -40);
    return new THREE.Mesh(geo, lambert({ color: key === 'slope0' ? 0x5fd35f : 0x8fb4ff }));
  }
  const map = new THREE.CanvasTexture(scene.textures.get(key).getSourceImage());
  map.magFilter = THREE.NearestFilter;
  map.colorSpace = THREE.SRGBColorSpace;
  const depth = key === 'trunk' ? 32 : 64;
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, depth).translate(0, 0, key === 'trunk' ? 0 : -8), lambert({ map }));
}

function model(scene, o) {
  const key = keyOf(o);
  if (/^(soil|slope|plank|mover|trunk)/.test(key)) {
    const id = 'block-' + key + o.height;
    if (!cache.has(id)) cache.set(id, block(scene, o));
    return cache.get(id).clone();
  }
  if (!cache.has(key)) cache.set(key, voxels(scene, key));
  return cache.get(key).clone();
}

export function make3D(game, level) {
  const host = game.game.canvas.parentNode, ui = game.game.canvas, W = game.scale.width, cam = game.cameras.main;
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.domElement.style.position = 'absolute';
    host.style.position = ui.style.position = 'relative';
    ui.style.zIndex = 1;
    host.prepend(renderer.domElement);
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(W, 360, false);
  renderer.domElement.style.display = 'block';

  const world = new THREE.Scene();
  world.background = new THREE.Color(level.sky[1]);
  world.fog = new THREE.Fog(level.sky[1], 900, 2000);
  world.add(new THREE.HemisphereLight(0xffffff, 0x554466, 2));
  const sun = new THREE.DirectionalLight(0xfff0cc, 1.6);
  sun.position.set(-1, 2, 1.5);
  world.add(sun);

  // scenery: trees in the forest, mountains or pillars elsewhere
  const colors = { soil0: 0x4fb85a, soil1: 0x45367a, soil2: 0x3b291c, soil3: 0xdcefff, soil4: 0x5a4650, soil5: 0x4a1c22 };
  const shape = level.trunks ? new THREE.CylinderGeometry(35, 50, 900, 8) : new THREE.ConeGeometry(180, 320, 6);
  const paint = lambert({ color: colors[level.tile], flatShading: true });
  for (let x = 0, i = 0; x < level.map[9].length * 32 + 2000; x += 230, i++) {
    const m = new THREE.Mesh(shape, paint);
    m.position.set(x, -340 + (i % 3) * 30, -350 - (i % 2) * 200);
    world.add(m);
  }

  const camera = new THREE.PerspectiveCamera(30, W / 360, 10, 3000);
  const live = new Map(), sparks = [], spark = new THREE.BoxGeometry(5, 5, 5);

  const burst = (p, color) => {
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(spark, new THREE.MeshBasicMaterial({ color }));
      m.position.copy(p);
      world.add(m);
      sparks.push({ m, vx: Math.cos(i * 0.8) * 3, vy: Math.sin(i * 0.8) * 3 + 2, life: 25 });
    }
  };

  const draw = time => {
    Object.assign(renderer.domElement.style, { left: ui.offsetLeft + 'px', top: ui.offsetTop + 'px', width: ui.style.width, height: ui.style.height });
    const seen = new Set();
    for (const o of game.children.list) {
      if (!o.texture || o.type === 'Text') continue;
      const key = keyOf(o);
      if (o.scrollFactorX === 0) { if (flat.test(key)) cam.ignore(o); continue; }
      cam.ignore(o);
      let m = live.get(o);
      if (!m || m.userData.key !== key) {
        if (m) world.remove(m);
        m = model(game, o);
        m.userData.key = key;
        live.set(o, m);
        world.add(m);
      }
      seen.add(o);
      m.position.set(o.x, -o.y, o === game.player ? 6 : 0);
      m.scale.set(o.scaleX * (o.flipX ? -1 : 1), o.scaleY, o.scaleX);
      m.visible = o.visible && o.alpha > 0.5;
      if (/^(acorn|key|heart|shield|magnet|boots)$/.test(key)) m.rotation.y = time / 350 + o.x;
      if (key === 'gear') m.rotation.z = time / 80;
      if (o === game.player) m.rotation.y = o.flipX ? -0.4 : 0.4;
    }
    for (const [o, m] of live) if (!seen.has(o)) {
      const key = m.userData.key;
      if (/^(acorn|key|heart)$/.test(key)) burst(m.position, 0xffd23f);
      if (/^(bot|beetle|drone|crab|cog|baron|ghost)$/.test(key)) burst(m.position, 0xff6644);
      world.remove(m);
      live.delete(o);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.m.position.x += s.vx; s.m.position.y += s.vy; s.vy -= 0.25;
      if (--s.life <= 0) { world.remove(s.m); s.m.material.dispose(); sparks.splice(i, 1); }
    }
    const cx = cam.scrollX + W / 2;
    camera.position.set(cx, -110, 680);
    camera.lookAt(cx, -180, 0);
    if (cam.shakeEffect.isRunning) camera.position.x += (Math.random() - 0.5) * 14;
    renderer.render(world, camera);
  };

  const safeDraw = time => {
    try { draw(time); } catch (error) {
      console.error(error);
      game.events.off('postupdate', safeDraw);
      renderer.domElement.style.display = 'none';
      for (const o of game.children.list) o.cameraFilter = 0;
    }
  };
  game.events.on('postupdate', safeDraw);
  game.events.once('shutdown', () => {
    game.events.off('postupdate', safeDraw);
    renderer.domElement.style.display = 'none';
  });
}
