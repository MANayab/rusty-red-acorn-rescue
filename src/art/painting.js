// the menu picture, painted from the game's own world: meadow, oaks, acorns, checkered soil
export function painting(scene) {
  if (scene.textures.exists('painting')) return 'painting';
  const W = 960, H = 360, t = scene.textures.createCanvas('painting', W, H), x = t.getContext();
  const disc = (cx, cy, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
  const box = (bx, by, w, h, color) => { x.fillStyle = color; x.fillRect(bx, by, w, h); };
  const sky = x.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#2f8ef0'); sky.addColorStop(1, '#cdf2ff');
  box(0, 0, W, H, sky);
  const sun = x.createRadialGradient(780, 90, 10, 780, 90, 130);
  sun.addColorStop(0, '#fffbe0'); sun.addColorStop(0.2, '#ffe98a'); sun.addColorStop(1, 'rgba(255,233,138,0)');
  box(0, 0, W, H, sun);
  for (const [cx, cy] of [[180, 80], [430, 140], [650, 60], [900, 160]])
    for (const [dx, r] of [[-30, 18], [0, 28], [32, 20]]) disc(cx + dx, cy - r / 3, r, 'rgba(255,255,255,0.9)');
  const hills = (base, amp, len, color) => {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) x.lineTo(px, base - Math.sin(px / len) * amp);
    x.lineTo(W, H); x.fill();
  };
  hills(235, 30, 90, '#a5e3b4');
  // Captain Cogsworth's factory on the far hill
  for (const [fx, h] of [[600, 70], [628, 95], [660, 60]]) { box(fx, 225 - h, 18, h, '#7d7f9a'); box(fx - 3, 225 - h, 24, 8, '#ffb02e'); disc(fx + 14, 208 - h, 10, '#e8eef6'); disc(fx + 30, 196 - h, 14, '#e8eef6'); }
  box(585, 200, 110, 40, '#6b6f7d');
  hills(265, 26, 60, '#62c96b');
  const oak = (ox, s) => {
    box(ox - 14 * s, 320 - 150 * s, 28 * s, 150 * s, '#8a5a2b'); box(ox - 8 * s, 320 - 150 * s, 7 * s, 150 * s, '#a8743c');
    for (const [dx, dy, r] of [[-45, -150, 40], [40, -155, 44], [0, -190, 55], [-20, -140, 42], [25, -135, 36]]) {
      disc(ox + dx * s, 320 + dy * s, r * s, '#2f9a45'); disc(ox + (dx - 8) * s, 320 + (dy - 10) * s, r * s * 0.7, '#4fc25a');
    }
    for (const [dx, dy] of [[-40, -135], [20, -175], [42, -130]]) {
      disc(ox + dx * s, 320 + dy * s, 7 * s, '#f08a24'); box(ox + (dx - 8) * s, 320 + (dy - 10) * s, 16 * s, 6 * s, '#8a5a2b');
    }
  };
  oak(90, 1.25); oak(215, 0.75); oak(870, 1.3); oak(760, 0.7);
  box(690, 286, 30, 34, '#2fae4a'); box(685, 278, 40, 12, '#5fd35f');
  box(0, 318, W, 42, '#d9772f');
  for (let i = 0; i < W; i += 12) for (let j = 328; j < H; j += 12) if ((i + j - 328) % 24 === 0) box(i, j, 12, 12, '#b55a22');
  box(0, 318, W, 10, '#5fd35f');
  t.refresh();
  return 'painting';
}
