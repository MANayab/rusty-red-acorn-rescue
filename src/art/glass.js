import { painting } from './painting.js';
// frosted-glass look: translucent panels with a light edge (no live blur, so it stays fast)
export function panel(g, x, y, w, h, alpha = 0.14) {
  const r = Math.min(14, h / 2);
  g.fillStyle(0x000000, 0.22).fillRoundedRect(x + 2, y + 4, w, h, r);
  g.fillStyle(0x101838, 0.5).fillRoundedRect(x, y, w, h, r);
  g.fillStyle(0xffffff, alpha).fillRoundedRect(x, y, w, h, r);
  g.fillStyle(0xffffff, 0.09).fillRoundedRect(x + 3, y + 2, w - 6, h * 0.42, Math.min(r, h * 0.2));
  g.lineStyle(1.5, 0xffffff, 0.45).strokeRoundedRect(x, y, w, h, r);
}

export function backdrop(scene, cx) {
  const art = scene.add.image(cx, 180, painting(scene));
  scene.tweens.add({ targets: art, scale: 1.08, duration: 14000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.add.rectangle(cx, 180, cx * 2, 360, 0x0a1430, 0.22);
  if (!scene.textures.exists('orb')) {
    const t = scene.textures.createCanvas('orb', 128, 128), x = t.getContext();
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    t.refresh();
  }
  // leaves drifting down across the menu
  for (let i = 0; i < 18; i++) {
    const leaf = scene.add.image((i * 149) % (cx * 2), -20, 'orb').setTint([0x7be36a, 0xffb13d, 0x3fae4a][i % 3]).setScale(0.13, 0.06);
    scene.tweens.add({ targets: leaf, y: 380, x: leaf.x + 80 - (i % 3) * 60, angle: 540, duration: 5000 + (i % 6) * 900, delay: i * 350, repeat: -1 });
  }
}
