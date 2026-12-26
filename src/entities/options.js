export const DIFFICULTY = { easy: { hp: 5, lives: 5, foe: 0.8 }, normal: { hp: 3, lives: 3, foe: 1 }, hard: { hp: 2, lives: 2, foe: 1.4 } };
export const SIZES = { small: 0.85, normal: 1, large: 1.2 };
export const MISSIONS = ['Finish the level', 'Collect 30 acorns', 'Take no damage'];

export function read(key, fallback) {
  try { return localStorage.getItem('rr-' + key) || fallback; } catch { return fallback; }
}
export function write(key, value) {
  try { localStorage.setItem('rr-' + key, value); } catch {}
}

export const SHOP = [
  { id: 'heart', label: 'Extra heart', price: 150, max: 2 },
  { id: 'life', label: 'Extra life', price: 100, max: 3 },
  { id: 'power', label: 'Power-ups last +5s', price: 120, max: 2 }
];
export const owned = id => +read('up-' + id, 0);
