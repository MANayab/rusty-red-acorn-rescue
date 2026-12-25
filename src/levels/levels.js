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
  String.raw`  P  /######\        V        L       R`,
  '########################################',
  '########################################'
];
for (const level of LEVELS)
  level.map = level.map.map((row, j) => INTRO[j].padEnd(40) + row.replace('P', ' '));
