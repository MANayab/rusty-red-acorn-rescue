import { read, owned, SHOP } from './options.js';

const best = i => +read('time-' + i, 0);
const all = Array.from({ length: 12 }, (_, i) => i);
const gems = () => all.reduce((sum, i) => sum + [1, 2, 4].filter(bit => +read('mission-' + i, 0) & bit).length, 0);

export const AWARDS = [
  ['First Key', 'finish level 1', () => best(0) > 0],
  ['Boulder Freed', 'beat Captain Cogsworth', () => best(4) > 0],
  ['Eagle Down', 'beat Baron Gearbeak', () => best(7) > 0],
  ['Ember Hero', 'finish level 12', () => best(11) > 0],
  ['Speedster', 'finish any level in 40s', () => all.some(i => best(i) && best(i) <= 40)],
  ['Gem Hunter', 'earn 18 mission gems', () => gems() >= 18],
  ['Marathoner', 'score 5000 in Marathon', () => +read('marathon', 0) >= 5000],
  ['Big Spender', 'buy a shop upgrade', () => SHOP.some(item => owned(item.id))]
];
