// need = how many levels you must have beaten to unlock the hero
export const HEROES = {
  rusty: { pre: '', need: 0, speed: 200, jump: -420, jumps: 2, info: 'double jump' },
  zippa: { pre: 'z', need: 2, speed: 260, jump: -385, jumps: 2, info: 'runs fast' },
  bruno: { pre: 'b', need: 5, speed: 180, jump: -440, jumps: 1, smash: true, info: 'dash smashes enemies' },
  pip: { pre: 'p', need: 7, speed: 200, jump: -400, jumps: 2, glide: true, info: 'hold jump to glide' }
};

export function chosenHero() {
  try { return localStorage.getItem('rr-hero') || 'rusty'; } catch { return 'rusty'; }
}
