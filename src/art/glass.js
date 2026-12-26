// frosted-glass look: translucent panels with a light edge (no live blur, so it stays fast)
export function panel(g, x, y, w, h, alpha = 0.14) {
  const r = Math.min(14, h / 2);
  g.fillStyle(0x000000, 0.22).fillRoundedRect(x + 2, y + 4, w, h, r);
  g.fillStyle(0xffffff, alpha).fillRoundedRect(x, y, w, h, r);
  g.fillStyle(0xffffff, 0.09).fillRoundedRect(x + 3, y + 2, w - 6, h * 0.42, Math.min(r, h * 0.2));
  g.lineStyle(1.5, 0xffffff, 0.45).strokeRoundedRect(x, y, w, h, r);
}

export function backdrop(scene, cx) {
  scene.add.graphics().fillGradientStyle(0x0b1030, 0x2a1458, 0x0f3b57, 0x3a1040).fillRect(0, 0, cx * 2, 360);
  if (!scene.textures.exists('orb')) {
    const t = scene.textures.createCanvas('orb', 128, 128), x = t.getContext();
    const glow = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = glow; x.fillRect(0, 0, 128, 128); t.refresh();
  }
  [0x37d6ff, 0xff5fa2, 0xffb13d, 0x7d5fff, 0x3dffa8].forEach((color, i) => {
    const orb = scene.add.image(cx * (0.15 + i * 0.42), 60 + (i * 97) % 260, 'orb').setTint(color).setAlpha(0.32).setScale(1.6 + (i % 3) * 0.6);
    scene.tweens.add({ targets: orb, x: orb.x + 60 - (i % 2) * 120, y: orb.y + 40, duration: 4000 + i * 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });
}
