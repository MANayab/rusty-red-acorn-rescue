// 2.5D view: Phaser still runs the game, three.js draws the world in 3D behind its HUD
import * as THREE from 'three';
import { smoothModel, glow } from './models.js';
import { heroModel } from './animals3d.js';
import { buildScenery } from './scenery.js';
import { read } from '../entities/options.js';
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
    return new THREE.Mesh(geo, lambert({ color: [0x5fd35f, 0x8fb4ff, 0x3f8f3f, 0xffffff, 0xffb02e, 0xff6a2a][key.slice(5)] }));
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
  const smooth = smoothModel(key);
  if (smooth) return smooth;
  if (!cache.has(key)) cache.set(key, voxels(scene, key));
  if (/^(shield|magnet|boots)$/.test(key)) { const item = cache.get(key).clone(); item.add(glow(0x7fe0ff, 50)); return item; }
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

  const rich = read('3d', 'on') !== 'low';
  const scenery = buildScenery(world, level, W, rich);

  // soft round shadows on whatever ground is below each character
  const shadows = new Map(), disc = new THREE.CircleGeometry(13, 12).rotateX(-Math.PI / 2);
  const dark = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false });
  const floorUnder = o => {
    const col = Math.floor(o.x / 32);
    for (let j = Math.max(0, Math.floor((o.y - 8) / 32)); j < 11; j++)
      if ('#='.includes(level.map[j]?.[col] || ' ')) return j * 32 + 8;
    return null;
  };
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

  let frame = 0;
  const draw = time => {
    frame++;
    Object.assign(renderer.domElement.style, { left: ui.offsetLeft + 'px', top: ui.offsetTop + 'px', width: ui.style.width, height: ui.style.height });
    const seen = new Set();
    for (const o of game.children.list) {
      if (!o.texture || o.type === 'Text') continue;
      const key = keyOf(o);
      if (o.scrollFactorX === 0) { if (flat.test(key)) cam.ignore(o); continue; }
      cam.ignore(o);
      let m = live.get(o);
      if (o === game.player && !m) {
        m = heroModel(game.hero.pre);
        live.set(o, m);
        world.add(m);
      }
      if (o === game.player) m.userData.key = key;
      if (!m || m.userData.key !== key) {
        if (m) world.remove(m);
        m = model(game, o);
        m.userData.key = key;
        live.set(o, m);
        world.add(m);
      }
      seen.add(o);
      if (/^(z|b|p)?(idle|run|run2|jump|slide|hurt)$|^(bot|beetle|drone|crab|cog|baron|ghost)$/.test(key)) {
        let shade = shadows.get(o);
        if (!shade) { shadows.set(o, shade = new THREE.Mesh(disc, dark)); world.add(shade); }
        const ground = game.inRoom ? 296 : floorUnder(o);
        shade.visible = ground !== null;
        const size = Math.max(0.35, 1 - (ground - o.y) / 260) * Math.abs(o.scaleX);
        shade.position.set(o.x, -ground + 1, 4);
        shade.scale.set(size, 1, size * 0.7);
      }
      m.position.set(o.x, -o.y, o === game.player ? 6 : 0);
      m.scale.set(o.scaleX * (o.flipX ? -1 : 1), o.scaleY, o.scaleX);
      m.visible = o.visible && o.alpha > 0.5;
      if (/^(acorn|key|heart|shield|magnet|boots)$/.test(key)) m.rotation.y = time / 350 + o.x;
      if (key === 'gear') m.rotation.z = time / 80;
      if (key === 'drone') m.rotation.y = time / 60;
      if (o === game.player) {
        const body = o.body, air = !(body.blocked.down || body.touching.down || game.onSlope);
        m.scale.set(o.scaleX, o.scaleY * (/slide$/.test(key) ? 0.75 : 1), o.scaleX);
        m.position.y -= /slide$/.test(key) ? 4 : 0;
        // little puffs of dust while running
        if (!air && Math.abs(body.velocity.x) > 120 && frame % 6 === 0) {
          const puff = new THREE.Mesh(spark, new THREE.MeshBasicMaterial({ color: 0xf1e2c0, transparent: true, opacity: 0.7 }));
          puff.position.set(o.x - Math.sign(body.velocity.x) * 10, -o.y - 13, 8);
          world.add(puff);
          sparks.push({ m: puff, vx: -Math.sign(body.velocity.x), vy: 1.2, life: 16 });
        }
        m.userData.animate(time, { air, run: !air && Math.abs(body.velocity.x) > 30, slide: /slide$/.test(key), hurt: /hurt$/.test(key) }, o.flipX);
      }
      if (/^(bot|beetle|crab)$/.test(key)) m.rotation.z = Math.sin(time / 110 + o.x / 20) * 0.1;
      if (key === 'ghost') m.position.y += Math.sin(time / 220 + o.x) * 4;
    }
    for (const [o, m] of live) if (!seen.has(o)) {
      const key = m.userData.key;
      if (/^(acorn|key|heart)$/.test(key)) burst(m.position, 0xffd23f);
      if (/^(bot|beetle|drone|crab|cog|baron|ghost)$/.test(key)) burst(m.position, 0xff6644);
      world.remove(m);
      live.delete(o);
      world.remove(shadows.get(o) || new THREE.Object3D());
      shadows.delete(o);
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
    scenery.update(time, cx);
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
    scenery.dispose(); disc.dispose(); dark.dispose();
  });
}
