import { painting } from './painting.js';
// frosted-glass look: translucent panels with a light edge (no live blur, so it stays fast)
export function panel(g, x, y, w, h, alpha = 0.14) {
  const r = Math.min(14, h / 2);
  g.fillStyle(0x000000, 0.22).fillRoundedRect(x + 2, y + 4, w, h, r);
  g.fillStyle(0xffffff, alpha).fillRoundedRect(x, y, w, h, r);
  g.fillStyle(0xffffff, 0.09).fillRoundedRect(x + 3, y + 2, w - 6, h * 0.42, Math.min(r, h * 0.2));
  g.lineStyle(1.5, 0xffffff, 0.45).strokeRoundedRect(x, y, w, h, r);
}

export function backdrop(scene, cx) {
  const art = scene.add.image(cx, 180, painting(scene));
  scene.tweens.add({ targets: art, scale: 1.08, duration: 14000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.add.rectangle(cx, 180, cx * 2, 360, 0x080a20, 0.35);
  if (!scene.textures.exists('orb')) {
    const t = scene.textures.createCanvas('orb', 128, 128), x = t.getContext();
    const glow = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = glow; x.fillRect(0, 0, 128, 128); t.refresh();
  }
  for (let i = 0; i < 22; i++) {
    const fly = scene.add.image((i * 137) % (cx * 2), 120 + (i * 61) % 230, 'orb').setTint(0xffe58a).setScale(0.05 + (i % 3) * 0.02);
    scene.tweens.add({ targets: fly, x: fly.x + 30 - (i % 2) * 60, y: fly.y - 25, alpha: 0.1, duration: 1500 + (i % 5) * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
