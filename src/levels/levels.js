// # ground  = plank  o acorn  ^ spike  S spring  E Bolt-Bot
// / \\ slopes  L low log (slide)  V beetle  Z drone  R crab
// C checkpoint  M moving platform  H heart  K key  P start
export const LEVELS = [
  { name: 'Clover Climb', sky: [0x3aa0ff, 0xc8f0ff], tile: 'soil0', map: [
    '',
    '                                                   ooo',
    '                       ooo',
    '              ooo                    oo           =====',
    '                      =====                                    o o',
    '                                    ====                       H',
    '         ooo ====                            ooo              ====',
    '        ====            o o o                                            ',
    ' P            E              E     C    ^^   E          S   E          K  ',
    '#################   #############   #######################   ##############',
    '#################   #############   #######################   ##############'
  ]},
  { name: 'Glimmer Grotto', sky: [0x0d0b2a, 0x3b2a66], tile: 'soil1', map: [
    '',
    '',
    '                     ooo                                  ooo',
    '                                          H',
    '                    =====                ===             =====',
    '            ooo                  ooo                                   oo',
    '           ====                              ====                     ====',
    '      oo                 M           M                 M',
    ' P          ^^     E           E   C       E   ^^^           E    S      K ',
    '#######   #########  ####     ##########     #############      ###########',
    '#######   #########  ####     ##########     #############      ###########'
  ]}
];

// new opening stretch, joined onto the front of each level
const INTRO = [
  '', '', '', '',
  '                  Z',
  '        oooo                    ooo',
  '',
  String.raw`      /####\ `,
  String.raw`  P  /######\   B    V        L       R`,
  '########################################',
  '########################################'
];
for (const level of LEVELS)
  level.map = level.map.map((row, j) => INTRO[j].padEnd(40) + row.replace('P', ' '));

// B secret bush (press down on it)  > sled starts  < sled ends
const join = (a, b) => Array.from({ length: 11 }, (_, j) => (a[j] || '').padEnd(40) + (b[j] || ''));
const forest = { name: 'Giant Forest', sky: [0x06140f, 0x1f4a34], tile: 'soil2', trunks: true, map: join([
  '', '', '',
  '                     ooo',
  '                    ====      ooo',
  '           ooo               =====',
  '          ====',
  '     o                                oo',
  '  P        B      E        C    R',
  '################   ################  ###',
  '################   ################  ###'
], [
  '', '', '',
  '          oooo',
  '         ======        H',
  '                      ====      oo',
  '    ====      ooo              ====',
  '',
  '     V     Z        S   E     ^^     K',
  '#################  #####################',
  '#################  #####################'
]) };
const frost = { name: 'Frostbite Slopes', sky: [0x5b86c9, 0xe8f6ff], tile: 'soil3', map: join([
  '', '', '', '', '', '',
  '                                ooo',
  '                            ooo',
  '  P     B     E    C   >',
  '################################   #####',
  '################################   #####'
], [
  '', '', '', '', '', '',
  '       ooo           ooo          ooo',
  '',
  '        ^^                   ^^    < K',
  '######################   ###############',
  '######################   ###############'
]) };
LEVELS.splice(1, 0, forest, frost);

// F falling rock  | boss arena entrance
const rocks = Array(130).fill(' ');
for (const i of [52, 68, 90, 108]) rocks[i] = 'F';
LEVELS[3].map[1] = rocks.join('');

LEVELS.push({ name: 'Cogworks Factory', sky: [0x2a1a22, 0xa0522d], tile: 'soil4', map: join(join([
  '', '', '',
  '                     ooo',
  '',
  '           ooo       ===',
  '          ====                   ooo',
  '                        M',
  '  P        B   ^^              E   S',
  '##################     #################',
  '##################     #################'
], [
  '', '', '',
  '         ooo                  H',
  '',
  '        =====        ooo',
  '                    ====',
  '',
  '    R       ^^    Z       E        C',
  '##############   #######################',
  '##############   #######################'
]).map(r => r.padEnd(80)), []).map((r, j) => r.slice(0, 80) +
  (j === 8 ? '|'.padEnd(28) : j > 8 ? '#'.repeat(28) : '')) });

// T secret pipe: placed on the first clear stretch of ground in each level
for (const level of LEVELS) {
  const [air, row, floor] = [level.map[7], level.map[8], level.map[9]];
  const clear = i => [i - 1, i, i + 1].every(c => (air[c] || ' ') === ' ' && (row[c] || ' ') === ' ' && floor[c] === '#');
  for (let i = 12; i < row.length; i++) if (clear(i)) {
    level.map[8] = row.padEnd(i).slice(0, i) + 'T' + row.slice(i + 1);
    break;
  }
}

// world 2: added after the loops above, so B and T are placed by hand
const extra = (name, sky, tile, a, b, c) => ({ name, sky, tile, map: join(join(a, b).map(r => r.padEnd(80)), []).map((r, j) => r.slice(0, 80) + (c[j] || '')) });
const ground = s => [s, s];
const A = ['', '', '', '', '         ooo', '        ====       ooo', '                  ====        ooo', '     o                       ====', '  P      B     E    T      R        S', ...ground('##############   #######################')];
const B = ['', '', '          Z', '', '              ooo          H', '                          ===', '       ooo          M', '      ====                      ooo', '                E         V    C', ...ground('###########    #############   #########')];
const C = ['', '', '', '            oooo', '           ======      Z', '', '      ooo              ooo', '     ====             ====', '  R       L     V   ^^      E     K', ...ground('########################################')];
LEVELS.push(
  extra('Ember Dunes', [0xd9603a, 0xffd9a0], 'soil0', A, B, C),
  extra('Moonlit Marsh', [0x101a3a, 0x3f6a6a], 'soil2', B, A, C),
  extra('Aurora Peak', [0x1b1146, 0x46b59a], 'soil3', A.map((r, j) => j === 8 ? '  P      B     E    T      V        S' : r), B, C)
);

// the final level ends in Baron Gearbeak's arena
LEVELS[7].map = LEVELS[7].map.map((row, j) => j > 8 ? row : row.padEnd(120).slice(0, 85) + (j === 8 ? 'C  |' : ''));

// world 3, with G = chasing ghost
const D = ['', '', '', '            ooo', '                        G', '          ====      ooo', '                   =====', '    ooo                        ====', '         B    ^^        E      S', ...ground('################   ########   ##########')];
const E = ['', '', '                 G', '         ooo                  H', '        ====             ooo', '                        ====', '     H         oooo', '              ======    M', '        T     R     V          ^^  C', ...ground('#########   ##################   #######')];
const place = (row, col, ch) => row.padEnd(120).slice(0, col) + ch + row.padEnd(120).slice(col + 1);
for (const [name, sky, a, b, c] of [
  ['Ashfall Road', [0x2b0f14, 0xb04a2a], D, E, D],
  ['Lava Lanterns', [0x14060a, 0x6e1f1f], E, D, B],
  ['Shadow Spires', [0x0a0a1f, 0x3a2f5a], D, B, E],
  ['Ember Throne', [0x300808, 0xd06020], E, D, E]
]) {
  const level = extra(name, sky, 'soil5', a, b, c);
  level.map[8] = place(place(level.map[8], 2, 'P'), 117, 'K');
  LEVELS.push(level);
}

// power-ups: Q shield, N acorn magnet, J spring boots, each on the first clear spot after a point
for (const level of LEVELS) for (const [ch, from] of [['Q', 26], ['N', 48], ['J', 66]]) {
  const [air, row, floor] = [level.map[7], level.map[8], level.map[9]];
  for (let i = from; i < 78; i++) if ([i - 1, i, i + 1].every(c => (air[c] || ' ') === ' ' && (row[c] || ' ') === ' ' && floor[c] === '#')) {
    level.map[8] = row.padEnd(i).slice(0, i) + ch + row.slice(i + 1);
    break;
  }
}

export const MARATHON = 99;
// a new random course every run: a safe opening section, then seven mixed ones
export function marathon() {
  const parts = [A, ...Array.from({ length: 7 }, () => [A, B, C, D, E][Math.floor(Math.random() * 5)])];
  const map = Array.from({ length: 11 }, (_, j) => parts.map(part => (part[j] || '').replace(/[PK]/g, ' ').padEnd(40).slice(0, 40)).join(''));
  const put = (col, ch) => { map[8] = map[8].slice(0, col) + ch + map[8].slice(col + 1); };
  put(2, 'P');
  put(317, 'K');
  return { name: 'Marathon', sky: [0x123a6a, 0xffb27a], tile: 'soil0', map };
}

// Moonlit Marsh starts with section B, which has no start point of its own
const marsh = LEVELS[6].map[8].replace('P', ' ');
LEVELS[6].map[8] = marsh.slice(0, 2) + 'P' + marsh.slice(3);

// unlimited stages: stage N is always the same course, and gets longer and busier as N grows
const WORLDS = [['soil0', 0x3aa0ff, 0xc8f0ff], ['soil3', 0x5b86c9, 0xe8f6ff], ['soil1', 0x0d0b2a, 0x3b2a66], ['soil4', 0x2a1a22, 0xa0522d], ['soil2', 0x06140f, 0x1f4a34], ['soil5', 0x300808, 0xd06020]];
export function endless(stage) {
  let seed = stage * 7919;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const count = 3 + Math.min(5, Math.floor(stage / 4));
  const parts = [A, ...Array.from({ length: count - 1 }, () => [A, B, C, D, E][Math.floor(rand() * 5)])];
  const map = Array.from({ length: 11 }, (_, j) => parts.map(part => (part[j] || '').replace(/[PK]/g, ' ').padEnd(40).slice(0, 40)).join(''));
  const put = (j, i, ch) => { map[j] = map[j].slice(0, i) + ch + map[j].slice(i + 1); };
  put(8, 2, 'P');
  put(8, count * 40 - 3, 'K');
  // extra enemies, with new kinds joining at later stages
  const kinds = ['E', 'V', 'R', 'Z', 'G'].slice(0, 2 + Math.min(3, Math.floor(stage / 3)));
  for (let added = 0, tries = 0; added < Math.min(2 + stage, 24) && tries < 600; tries++) {
    const i = 24 + Math.floor(rand() * (count * 40 - 32)), kind = kinds[Math.floor(rand() * kinds.length)];
    const j = kind === 'Z' || kind === 'G' ? 5 : 8;
    if (map[9][i] !== '#' || [-2, -1, 0, 1, 2].some(d => map[j][i + d] !== ' ')) continue;
    put(j, i, kind);
    added++;
  }
  // every tenth stage swaps the key for a boss arena
  if (stage % 10 === 0) {
    put(8, count * 40 - 3, ' ');
    for (let j = 0; j < 11; j++) map[j] += (j === 8 ? 'C  |' : j > 8 ? '####' : '    ') + (j > 8 ? '#' : ' ').repeat(28);
  }
  const [tile, top, bottom] = WORLDS[(stage - 1) % WORLDS.length];
  return { name: `Endless ${stage}`, sky: [top, bottom], tile, map };
}

// ---- Levels 6-12: each has its own recipe of 16-column pieces, longer and harder as you go ----
const FULL = '################';
const piece = (floor, rows = {}) => ({ floor, rows });
const PIECES = {
  start: piece(FULL, { 8: '  P    ooo' }),
  stairs: piece(FULL, { 5: '          ooo', 6: '     ooo  ===', 7: '    ====' }),
  pit: piece('######    ######', { 6: '      ooo' }),
  pits: piece('####   ###   ###', { 6: '    ooo   ooo' }),
  spikes: piece(FULL, { 6: '      ooo', 8: '      ^^^' }),
  stones: piece('###          ###', { 6: '    oo   oo', 8: '    ==   ==' }),
  logs: piece(FULL, { 8: '    L      L' }),
  spring: piece(FULL, { 3: '     ooooo', 4: '     ======', 8: '   S' }),
  hill: piece(FULL, { 5: '      oooo', 7: '     /####\\', 8: '    /######\\' }),
  rocks: piece(FULL, { 1: '   F    F    F', 8: '      o    o' }),
  drones: piece(FULL, { 5: '    Z       Z', 8: '        ^^' }),
  guards: piece(FULL, { 8: '    E     R     ' }),
  beetles: piece(FULL, { 8: '     V     V' }),
  ghosts: piece(FULL, { 4: '      ooo', 5: '        G      G', 6: '     ====' }),
  sled: piece('#########  #####', { 6: '     ooo ooo', 8: ' >    ^^      <' }),
  secret: piece(FULL, { 8: '    B      T' }),
  rest: piece(FULL, { 8: '   C   H  Q' }),
  bonus: piece(FULL, { 6: '     ooooo', 8: '    N     J' }),
  end: piece(FULL, { 8: '          K' }),
  arena: piece('################################', { 8: 'C  |' })
};
const RECIPES = [
  'stairs spikes beetles secret rest hill pit drones bonus',
  'stones guards logs bonus rest stones ghosts pits secret spikes',
  'sled drones secret rest spring rocks pit guards bonus stones arena',
  'rocks logs spikes guards bonus rest pits rocks ghosts secret drones',
  'stones drones stones secret rest spring ghosts stones spikes bonus logs pits',
  'spring ghosts logs hill bonus rest ghosts stones pits rocks secret drones guards',
  'guards sled rest stones rocks secret ghosts logs pits bonus drones stones ghosts spikes'
];
RECIPES.forEach((recipe, n) => {
  const names = ['start', ...recipe.split(' ')];
  if (names[names.length - 1] !== 'arena') names.push('end');
  LEVELS[n + 5].map = Array.from({ length: 11 }, (_, j) => names.map(name => {
    const { floor, rows } = PIECES[name];
    return (j > 8 ? floor : rows[j] || '').padEnd(floor.length);
  }).join(''));
});
