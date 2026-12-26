const C = { k:'#1a1020', r:'#d9482b', d:'#8f2a1c', w:'#fff4e0', g:'#2fae4a', y:'#ffd23f', b:'#8a5a2b', o:'#f08a24', s:'#9aa7b8', S:'#5b677a', G:'#5fd35f', e:'#ff3355', t:'#c98a4b', c:'#5a6ea8' };

const head = ['................','..kk......kk....','.kwrk....krwk...','.krrrkkkkrrrk...','.krrrrrrrrrrk...','.kwwkrrrrkwwk...','.kwkkwrrwkkwk...','..kwwwkkwwwk....','...kggggggkk....','..kgggggggkggk..','dkkrrwwrrk.kgk..','rdkrrwwrrk......'];
const legs = {
  idle: ['drkrrrrrrk......','.dkddkkddk......','..kddk.kddk.....','..kkkk.kkkk.....'],
  run:  ['drkrrrrrrk......','.dkdrrrrdk......','.kddk...kddk....','.kkk.....kkk....'],
  jump: ['drkddrrddk......','.dkddkkddk......','..kkk..kkk......','................']
};
const art = {
  idle: [...head, ...legs.idle], run: [...head, ...legs.run], jump: [...head, ...legs.jump],
  run2: [...head, 'drkrrrrrrk......', '.dkdrrrrdk......', '....kddkk.......', '.....kkk........'],
  slide: ['................', '................', '................', '................', '................', '................', '................', '................', '................', '.........kk..kk.', '........kwrkkrwk', '.......krrrrrrrk', 'dd.....kwkrrkwk.', 'rrdkkkkggwwwwk..', '.drrrrrggkkkk...', '..kkddkkkddkk...'],
  beetle: ['................', '................', '................', '................', '................', '................', '................', '.....k....k.....', '......kkkk......', '....kkGGGGkk....', '...kGGgGGgGGk...', '..kGGGgGGgGGGk..', '..kgggggggggwk..', '...kkkkkkkkkk...', '..kyk.kyk.kyk...', '.kk...kk...kk...'],
  drone: ['................', '................', '................', '.kkkkk....kkkk..', '....kkkkkkk.....', '.......k........', '....kkkkkkk.....', '...kyyyyyyyk....', '..kyykekkekyk...', '..kyyyyyyyyyk...', '...kSSSSSSSk....', '....kkkkkkk.....'],
  crab: ['................', '................', '................', '................', '................', '................', '................', '.kk........kk...', 'kook......kook..', '.ko..k..k..ok...', '..k.keekeek.k...', '...kooooooook...', '..koorooooroook.', '..kooooooooook..', '..kkkkkkkkkkk...', '.kk.kk..kk.kk...'],
  bush: [...Array(7).fill('................'), '.....kkkk.......', '...kkGGGGkkk....', '..kGGgGGGGGGk...', '.kGgGGGeGgGGGk..', 'kGGGGgGGGGGgGGk.', 'kgGeGGGGgGGGGGk.', 'kggggGgggGGeggk.', 'kgggggggggggggk.', '.kkkkkkkkkkkkk..'],
  sled: [...Array(11).fill('................'), '...............k', 'kkkkkkkkkkkkkkk.', 'kttttttttttttk..', '..k........k....', 'kyyyyyyyyyyyyyk.'],
  cog: ['....kkkkkkk.....', '...kccccccck....', '...kccyyyccck...', '..kkkkkkkkkkkk..', '..ksssssssssk...', '..kseeksskeeyy..', '..kssssssssyyyy.', '..kSsssssssyk...', '.kkSSSSSSSSkk...', 'kSkccyccycckSk..', 'kSkccccccccckSk.', 'kk.kccyccyck.kk.', '...kcccccccck...', '....kSk..kSk....', '...kSSk..kSSk...', '..kkkkk..kkkkk..'],
  bruno: [...Array(3).fill('................'), '.....kkkkkk.....', '...kkSSSSSSkk...', '..kSSssssssSSk..', '.kSsssssssssSSk.', '.kswkssswksssSk.', 'kSskksssskksssSk', 'kSssssssssssssSk', 'kSsssskkkkssssSk', 'kSSsssssssssSSSk', '.kSSssssssssSSk.', '..kSSSSSSSSSSk..', '...kkkkkkkkkk...', '................'],
  cage: Array.from({ length: 16 }, (_, j) => j < 2 || j > 13 ? 'yyyyyyyyyyyyyyyy' : 'y..y..y..y..y..y'),
  rock: [...Array(2).fill('................'), '.....kkkkk......', '...kkcccccck....', '..kccwcccccck...', '..kcwcccccccck..', '.kccccccccSccck.', '.kcccccccSSccck.', '..kccccccccccck.', '..kccSccccccck..', '...kcccccccck...', '....kkccccck....', '......kkcck.....', '........kk......', '................', '................'],
  gear: [...Array(4).fill('................'), '......kkk.......', '...kk.ksk.kk....', '...ksssssssk....', '....ksSSSsk.....', '..kksSkkkSskk...', '..kssSk.kSssk...', '....ksSSSsk.....', '...ksssssssk....', '...kk.ksk.kk....', '......kkk.......'],
  hurt: [...head.slice(0, 5), '.kkkkrrrrkkkk...', '.kwkwrwwrkwkw...', '..kwwwkkwwwk....', '...kggggggkk....', 'd.kgggggggkggk..', 'dkkrrwwrrk.kgk..', '.dkrrwwrrk......', '..drrrrrrk......', '.kddkkkkddk.....', 'kddk....kddk....', 'kkk......kkk....'],
  baron: ['......kkkk......', '....kkwwwwkk....', '...kwwwwwwwwk...', '...kweekwweek...', '...kwwwwyyyywk..', '....kwwyyyyyyk..', 'k..kkSSSkkkyk..k', 'kkkSSSSSSSSSkkkk', 'kSSSSsyyssSSSSSk', 'kSSkSsyyssSkSSk.', 'kSk.kSssssSk.kSk', 'kk..kSSSSSSk..kk', '.....kkkkkk.....', '.....kyk.kyk....', '....kyyk.kyyk...', '...kkkkk.kkkkk..'],
  ghost: [...Array(2).fill('................'), '.....kkkkk......', '...kkwwwwwkk....', '..kwwwwwwwwwk...', '..kwkkwwwkkwk...', '.kwwkewwwkewwk..', '.kwwwwwwwwwwwk..', '.kwwwwkkkwwwwk..', '.kwwwwkkkwwwwk..', '.kwwwwwwwwwwwk..', '.kwwwwwwwwwwwk..', '.kwkwwkwwkwwkk..', '.kk.kk.kk.kk.k..', '................', '................'],
  shield: ['................', '..kkkkkkkkkkk...', '..kccccwcccck...', '..kccccwcccck...', '..kccccwcccck...', '..kwwwwwwwwwk...', '..kccccwcccck...', '..kccccwcccck...', '...kcccwccck....', '...kcccwccck....', '....kccwcck.....', '.....kcwck......', '......kkk.......', '................', '................', '................'],
  magnet: ['................', '....kkkkkk......', '..kkeeeeeekk....', '.keeeeeeeeeek...', '.keeekkkkeeek...', 'keeek....keeek..', 'keeek....keeek..', 'keeek....keeek..', 'keeek....keeek..', 'kwwwk....kwwwk..', 'kwwwk....kwwwk..', 'kkkkk....kkkkk..', '................', '................', '................', '................'],
  boots: ['................', '...kkkkk........', '...kyyyk........', '...kyyyk........', '...kyyyk........', '...kyyyk........', '...kyyyykkkk....', '...kyyyyyyyyk...', '...kyyyyyyyyk...', '...kkkkkkkkkk...', '....kSk..kSk....', '...kSk..kSk.....', '....kSk..kSk....', '...kkkkkkkkkk...', '................', '................'],
  bot: ['................','.......e........','.......k........','....kkkkkkk.....','...ksssssssk....','..kssssssssSk...','..kseekskeeSk...','..kseekskeeSk...','..kssssssssSk...','..ksSSSSSSsSk...','..kssssssssSk...','...kkkkkkkkk....','....kSk.kSk.....','...kSSk.kSSk....','..kSSSk.kSSSk...','..kkkkk.kkkkk...'],
  acorn: ['.......k........','......kbk.......','....kkkbkkk.....','...kbtbtbtbk....','..ktbtbtbtbtk...','..kkkkkkkkkkk...','..koooooooook...','..kowooooooOk...','..kowoooooook...','...kooooooook...','...koooooook....','....koooook.....','.....koook......','......kok.......','.......k........','................'],
  heart: ['................','..kkk....kkk....','.keeek..keeek...','keweeekkeeeeek..','kewweeeeeeeeek..','keeeeeeeeeeeek..','keeeeeeeeeeeek..','.keeeeeeeeeek...','..keeeeeeeek....','...keeeeeek.....','....keeeek......','.....keek.......','......kk........'],
  key: ['................','....kkkk........','...kyyyyk.......','..kyyk.yyk......','..kyk...yk......','..kyyk.yyk......','...kyyyyk.......','....kkyk........','......yk........','......ykkk......','......yyyk......','......ykk.......','......yyyk......','......kkkk......'],
  spike: ['................','................','................','................','................','................','................','................','................','...k.......k....','..kwk.....kwk...','..ksk..k..ksk...','.kssk.kwk.kssk..','.ksSk.ksk.ksSk..','kssSSkssSkssSSk.','kkkkkkkkkkkkkkk.'],
  spring: ['................','................','................','................','................','................','................','................','................','.keeeeeeeeeeek..','.kkkkkkkkkkkkk..','...kssssssk.....','....kSSSSk......','...kssssssk.....','....kSSSSk......','..kkkkkkkkkk....'],
  flag: ['...kk...........','...kkSSSSSS.....','...kkSSSSSSS....','...kkSSSSSS.....','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','..kkkk..........','.kkkkkk.........']
};

function slope(x, fill, top) {
  for (let i = 0; i < 32; i += 2) {
    x.fillStyle = fill; x.fillRect(i, 30 - i, 2, i + 2);
    x.fillStyle = top; x.fillRect(i, 30 - i, 2, 6);
  }
}

// Zippa gets her own head: tall ears and wide cheek fur
const zhead = ['.kk........kk...','.krk......krk...','.krwk....kwrk...','.krrrkkkkrrrk...','.krrrrrrrrrrk...','.krkkrrrrkkrk...','kwwkwrrrrwkwwk..','.kwwwwkkwwwwk...','..kkwwwwwwkk....','...kggggggk.kk..','..kgggggggkkwrk.','dkkrrwwrrk.krrk.'];

// Bruno is a broad boulder, Pip is a big-eyed owl
const bhead = ['................', '....kkkkkkk.....', '..kkrrrrrrrkk...', '.krrdrrrrrrrrk..', '.krrrrrrrrdrrk..', 'krkkkrrrrkkkrrk.', 'krwkrrrrrrwkrrk.', 'krrrrkkkkrrrrrk.', 'krrdrrrrrrrrdrk.', '.kggggggggggkk..', 'krkgggggggggkrk.', 'ddkrrwwrrrrkddk.'];
const phead = ['.k.........k....', '.kk.......kk....', '.krrkkkkkrrk....', '.krrrrrrrrrk....', 'kwwwkrrrkwwwk...', 'kwkwkrrrkwkwk...', 'kwwwkyyykwwwk...', '.kkkrryrrkkk....', '...kggggggk.....', '..kgggggggkgk...', '.kdkrrwwrrkdk...', 'kddkrwwwwrkddk..'];
const others = {
  z: { head: zhead, colors: { r: '#f5b82e', d: '#b8721a', g: '#3a7bd5' } },
  b: { head: bhead, colors: { r: '#9aa7b8', d: '#5b677a', g: '#d9482b' } },
  p: { head: phead, colors: { r: '#7a5bd5', d: '#4a3590', g: '#ffd23f' } }
};

function paint(scene, key, w, h, draw) {
  const t = scene.textures.createCanvas(key, w, h);
  draw(t.getContext()); t.refresh();
}

export function makeArt(scene) {
  if (scene.textures.exists('idle')) return;
  for (const [key, rows] of Object.entries(art)) paint(scene, key, 32, 32, x => rows.forEach((row, j) => [...row].forEach((ch, i) => {
    const col = C[ch.toLowerCase()] || C[ch];
    if (col) { x.fillStyle = col; x.fillRect(i * 2, j * 2, 2, 2); }
  })));
  const block = (key, w, h, base, top, speck) => paint(scene, key, w, h, x => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    x.fillStyle = speck;
    for (let i = 0; i < w; i += 8) for (let j = 0; j < h; j += 8) if ((i + j) % 16 === 0) x.fillRect(i, j, 8, 8);
    if (top) { x.fillStyle = top; x.fillRect(0, 0, w, 6); }
    if (!key.startsWith('soil')) { x.fillStyle = C.k; x.fillRect(0, h - 2, w, 2); }
  });
  block('soil0', 32, 32, '#d9772f', C.G, '#b55a22');
  block('soil1', 32, 32, '#3d4a7a', '#8fb4ff', '#2c365c');
  block('soil0deep', 32, 32, '#d9772f', null, '#b55a22');
  block('soil1deep', 32, 32, '#3d4a7a', null, '#2c365c');
  paint(scene, 'slope0', 32, 32, x => slope(x, '#d9772f', C.G));
  paint(scene, 'slope1', 32, 32, x => slope(x, '#3d4a7a', '#8fb4ff'));
  for (const [n, fill, top] of [[2, '#4a3320', '#3f8f3f'], [3, '#8fc4ea', '#ffffff'], [4, '#6b6f7d', '#ffb02e'], [5, '#3a2028', '#ff6a2a']])
    paint(scene, 'slope' + n, 32, 32, x => slope(x, fill, top));
  paint(scene, 'trunk', 32, 32, x => {
    x.fillStyle = C.b; x.fillRect(0, 0, 32, 32);
    x.fillStyle = C.t; x.fillRect(6, 0, 6, 32); x.fillRect(20, 8, 4, 16);
    x.fillStyle = C.k; x.fillRect(0, 0, 2, 32); x.fillRect(30, 0, 2, 32);
  });
  block('soil2', 32, 32, '#4a3320', '#3f8f3f', '#352415');
  block('soil2deep', 32, 32, '#4a3320', null, '#352415');
  block('soil3', 32, 32, '#8fc4ea', '#ffffff', '#6da9d6');
  block('soil3deep', 32, 32, '#8fc4ea', null, '#6da9d6');
  paint(scene, 'trunks', 320, 360, x => {
    for (const [l, w] of [[20, 70], [150, 40], [230, 60]]) {
      x.fillStyle = '#2a1c14'; x.fillRect(l, 0, w, 360);
      x.fillStyle = '#3b291c'; x.fillRect(l + 8, 0, w / 5, 360);
    }
  });
  for (const [pre, hero] of Object.entries(others)) for (const key of ['idle', 'run', 'run2', 'jump', 'slide', 'hurt']) {
    const rows = key === 'slide' ? art[key] : [...hero.head, ...art[key].slice(12)];
    paint(scene, pre + key, 32, 32, x => rows.forEach((row, j) => [...row].forEach((ch, i) => {
      const col = hero.colors[ch] || C[ch];
      if (col) { x.fillStyle = col; x.fillRect(i * 2, j * 2, 2, 2); }
    })));
  }
  block('soil4', 32, 32, '#6b6f7d', '#ffb02e', '#50535e');
  block('soil4deep', 32, 32, '#6b6f7d', null, '#50535e');
  paint(scene, 'pipe', 32, 32, x => {
    x.fillStyle = C.k; x.fillRect(0, 0, 32, 12); x.fillRect(2, 12, 28, 20);
    x.fillStyle = C.g; x.fillRect(2, 2, 28, 8); x.fillRect(4, 12, 24, 20);
    x.fillStyle = C.G; x.fillRect(6, 2, 6, 8); x.fillRect(8, 12, 4, 20);
  });
  paint(scene, 'clouds', 320, 100, x => {
    x.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy] of [[40, 40], [180, 66], [260, 26]])
      for (const [dx, dy, w] of [[8, 0, 32], [0, 8, 52], [4, 16, 44]]) x.fillRect(cx + dx, cy + dy, w, 8);
  });
  paint(scene, 'dust', 8, 8, x => { x.fillStyle = C.w; x.fillRect(2, 0, 4, 8); x.fillRect(0, 2, 8, 4); });
  block('soil5', 32, 32, '#3a2028', '#ff6a2a', '#24121a');
  block('soil5deep', 32, 32, '#3a2028', null, '#24121a');
  block('plank', 32, 14, C.t, '#f0bc78', C.b);
  block('mover', 64, 14, C.s, C.y, C.S);
  const hill = (key, color, r) => paint(scene, key, 320, 200, x => {
    x.fillStyle = color;
    for (const cx of [0, 160, 320]) { x.beginPath(); x.arc(cx, 200, r, Math.PI, 0); x.fill(); }
  });
  hill('far', 'rgba(255,255,255,0.18)', 150);
  hill('near', 'rgba(20,90,70,0.45)', 100);
}

// 16-bit style sky: two colours blended with an ordered (Bayer) dither
export function makeSky(scene, key, [top, bottom]) {
  if (scene.textures.exists(key)) return;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rgb = (n, m, t) => [16, 8, 0].map(s => Math.round(((n >> s) & 255) * (1 - t) + ((m >> s) & 255) * t));
  paint(scene, key, 8, 360, x => {
    for (let j = 0; j < 180; j++) for (let i = 0; i < 4; i++) {
      const v = j / 180 * 12;
      const band = Math.floor(v) + (v % 1 > (bayer[(j % 4) * 4 + i] + 0.5) / 16 ? 1 : 0);
      x.fillStyle = `rgb(${rgb(top, bottom, band / 12)})`;
      x.fillRect(i * 2, j * 2, 2, 2);
    }
  });
}
