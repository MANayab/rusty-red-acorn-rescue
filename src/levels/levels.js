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
