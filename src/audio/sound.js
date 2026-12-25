let ctx, timer, step = 0;
let on = true;
try { on = localStorage.getItem('rr-sound') !== 'off'; } catch {}

function tone(freq, end, dur, type = 'square', vol = 0.08) {
  if (!on || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(end, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur);
}

export const sfx = {
  jump: () => tone(260, 620, 0.15),
  bounce: () => tone(180, 900, 0.2),
  pickup: () => tone(880, 1400, 0.09),
  hurt: () => tone(400, 60, 0.35, 'sawtooth'),
  bossHit: () => { tone(120, 40, 0.3, 'sawtooth', 0.2); tone(900, 200, 0.15); },
  roar: () => { tone(70, 160, 0.7, 'sawtooth', 0.2); tone(75, 150, 0.7, 'square', 0.1); },
  win: () => tone(440, 1320, 0.6, 'triangle', 0.2)
};

const tune = [523,0,659,784,659,0,587,0, 494,0,587,740,587,0,523,0, 440,523,659,0,587,523,494,0, 523,0,392,0,523,0,0,0];

export function startAudio() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  timer ||= setInterval(() => {
    const n = tune[step++ % tune.length];
    if (n && !document.hidden) {
      tone(n, n, 0.16, 'square', 0.03);
      if (step % 4 === 1) tone(n / 4, n / 4, 0.3, 'triangle', 0.08);
    }
  }, 170);
}

export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  try { localStorage.setItem('rr-sound', on ? 'on' : 'off'); } catch {}
}
