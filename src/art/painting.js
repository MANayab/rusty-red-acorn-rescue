// a layered dusk landscape painted in code, used behind the menus
export function painting(scene) {
  if (scene.textures.exists('painting')) return 'painting';
  const W = 960, H = 360, t = scene.textures.createCanvas('painting', W, H), x = t.getContext();
  const rand = n => Math.abs(Math.sin(n * 91.7) * 43758.5) % 1;
  const fill = (stops, y0, y1) => {
    const g = x.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  };
  x.fillStyle = fill(['#0d1440', '#4a2a78', '#c75a7a', '#ffb26b'], 0, 250); x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff';
  for (let i = 0; i < 110; i++) { x.globalAlpha = rand(i) * 0.8; x.fillRect(rand(i + 1) * W, rand(i + 2) * 120, 1.5, 1.5); }
  x.globalAlpha = 1;
  const sun = x.createRadialGradient(700, 200, 8, 700, 200, 150);
  sun.addColorStop(0, '#fff6d0'); sun.addColorStop(0.15, '#ffd37a'); sun.addColorStop(1, 'rgba(255,170,90,0)');
  x.fillStyle = sun; x.fillRect(0, 0, W, H);
  [['#8a6a9e', '#c58a98', 190, 70], ['#54467c', '#8a6488', 225, 55], ['#2c2e55', '#4a3f66', 262, 40]].forEach(([top, low, base, amp], n) => {
    x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) x.lineTo(px, base - Math.abs(Math.sin(px / (130 - n * 22) + n * 2)) * amp - rand(px + n) * 6);
    x.lineTo(W, H); x.fillStyle = fill([top, low], base - amp, base + 50); x.fill();
  });
  x.fillStyle = fill(['#f0a070', '#3a3a72', '#141a3a'], 272, H); x.fillRect(0, 272, W, H - 272);
  x.fillStyle = 'rgba(255,220,160,0.5)';
  for (let i = 0; i < 40; i++) x.fillRect(640 + rand(i) * 120 - 20, 276 + i * 2, 20 + rand(i + 5) * 50, 1);
  x.fillStyle = '#0c1226';
  for (let i = 0; i < 90; i++) {
    const px = rand(i + 3) * W, edge = Math.abs(px - W / 2) / (W / 2), h = 25 + rand(i + 9) * 90 * edge, base = 300 + rand(i + 4) * 60 * edge;
    if (edge < 0.3) continue;
    for (let k = 0; k < 4; k++) {
      x.beginPath(); x.moveTo(px, base - h + k * h * 0.18);
      x.lineTo(px - h * (0.1 + k * 0.06), base - h * 0.55 + k * h * 0.18);
      x.lineTo(px + h * (0.1 + k * 0.06), base - h * 0.55 + k * h * 0.18); x.fill();
    }
  }
  t.refresh();
  return 'painting';
}
