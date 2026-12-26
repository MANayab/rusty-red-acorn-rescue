// smooth 3D enemies, bosses and collectibles
import * as THREE from 'three';

const ball = new THREE.SphereGeometry(1, 16, 12), dome = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const cube = new THREE.BoxGeometry(2, 2, 2), cone = new THREE.ConeGeometry(1, 2, 12), ring = new THREE.TorusGeometry(1, 0.35, 8, 16);
const mats = new Map();
const mat = (color, glow = 0) => {
  const id = color + ':' + glow;
  if (!mats.has(id)) mats.set(id, new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15, emissive: color, emissiveIntensity: glow }));
  return mats.get(id);
};

let halo;
export function glow(color, size) {
  if (!halo) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    halo = new THREE.CanvasTexture(c);
  }
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, blending: THREE.AdditiveBlending, depthWrite: false }));
  sprite.scale.set(size, size, 1);
  return sprite;
}

// each part: [shape, colour, position, size, z-rotation, glow]
const eyes = (y, z, gap, color = 0xff3355) => [-1, 1].map(s => [ball, color, [s * gap, y, z], [2, 2.4, 1.5], 0, 0.8]);
const pairs = (make) => [-1, 1].flatMap(make);
const PARTS = {
  acorn: [[ball, 0xf08a24, [0, -2, 0], [8, 10, 8]], [cone, 0xf08a24, [0, -11, 0], [4, 3, 4], Math.PI], [dome, 0x8a5a2b, [0, 3, 0], [10, 7, 10]], [cube, 0x6a401c, [0, 11, 0], [1, 2.5, 1], -0.3]],
  heart: [...pairs(s => [[ball, 0xff3355, [s * 4.5, 3, 0], [6.5, 6.5, 5], 0, 0.3]]), [cone, 0xff3355, [0, -5, 0], [9.6, 7, 5], Math.PI, 0.3]],
  key: [[ring, 0xffd23f, [0, 6, 0], [5.5, 5.5, 5.5], 0, 0.4], [cube, 0xffd23f, [0, -5, 0], [1.5, 7, 1.5], 0, 0.4], [cube, 0xffd23f, [4, -10, 0], [3, 1.5, 1.5], 0, 0.4], [cube, 0xffd23f, [3, -5, 0], [2.5, 1.2, 1.5], 0, 0.4]],
  bot: [[cube, 0x9aa7b8, [0, 0, 0], [9, 8, 7]], [dome, 0x9aa7b8, [0, 8, 0], [9, 4, 7]], [ball, 0xff3355, [0, 15, 0], [1.8, 1.8, 1.8], 0, 1], ...eyes(2, 7.5, 3.5), ...pairs(s => [[cube, 0x5b677a, [s * 5, -12, 0], [2.5, 4, 3]]])],
  beetle: [[dome, 0x2fae4a, [0, -10, 0], [13, 12, 10]], [ball, 0x1a1020, [11, -7, 0], [5, 5, 5]], ...eyes(-5, 5, 0, 0xffd23f), ...pairs(s => [0, 1, 2].map(i => [ball, 0x1a1020, [-7 + i * 7, -13, s * 7], [2, 3, 2]]))],
  crab: [[ball, 0xf0642a, [0, -7, 0], [11, 7, 9]], ...pairs(s => [[ball, 0xf0642a, [s * 14, -2, 2], [5, 5, 3]], [ball, 0xffffff, [s * 4, 2, 4], [2.5, 3, 2.5]], [ball, 0x1a1020, [s * 4, 2, 6], [1.2, 1.5, 1.2]], [cube, 0x8f2a1c, [s * 8, -13, 0], [1.5, 3, 4], s * 0.5]])],
  drone: [[ball, 0xffd23f, [0, 0, 0], [10, 8, 9]], [cube, 0x5b677a, [0, 9, 0], [1, 3, 1]], [cube, 0xdfe7f2, [0, 12, 0], [14, 0.6, 2]], ...eyes(0, 8, 4, 0x1a1020)],
  ghost: [[ball, 0xf4f6ff, [0, 3, 0], [11, 11, 9], 0, 0.35], [cone, 0xf4f6ff, [0, -8, 0], [11, 8, 9], Math.PI, 0.35], ...eyes(4, 9, 4, 0x3a2f5a)],
  cog: [[cube, 0x3d5aa8, [0, -3, 0], [8, 8, 6]], [ball, 0x9aa7b8, [0, 9, 0], [7, 6.5, 6]], [cube, 0x22315f, [0, 15, 0], [8, 2.5, 6]], [ball, 0xffd23f, [0, 15, 6], [2, 2, 1]], ...eyes(9, 6, 3), [cone, 0xffb02e, [0, 6, 7], [2.5, 3, 2.5], Math.PI], ...pairs(s => [[cube, 0x5b677a, [s * 11, -2, 0], [2.2, 7, 2.5], s * 0.4], [cube, 0x22315f, [s * 4, -13, 0], [3, 3, 4]]])],
  baron: [[ball, 0x5b677a, [0, -3, 0], [9, 10, 8]], [ball, 0xf4f6ff, [0, 9, 0], [7, 7, 7]], [cone, 0xffb02e, [0, 6, 8], [3, 5, 3], Math.PI], ...eyes(11, 6, 3), ...pairs(s => [[ball, 0x39414f, [s * 13, 0, -2], [9, 4, 3], s * 0.5], [ball, 0xffb02e, [s * 4, -14, 2], [3, 2, 4]]])]
};

export function smoothModel(key) {
  if (!PARTS[key]) return null;
  const group = new THREE.Group();
  for (const [geo, color, pos, size, turn = 0, shine = 0] of PARTS[key]) {
    const m = new THREE.Mesh(geo, mat(color, shine));
    m.position.set(...pos); m.scale.set(...size); m.rotation.z = turn;
    group.add(m);
  }
  if (key === 'key' || key === 'heart') group.add(glow(PARTS[key][0][1], 46));
  return group;
}
