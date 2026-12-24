const C = { k:'#1a1020', r:'#d9482b', d:'#8f2a1c', w:'#fff4e0', g:'#2fae4a', y:'#ffd23f', b:'#8a5a2b', o:'#f08a24', s:'#9aa7b8', S:'#5b677a', G:'#5fd35f', e:'#ff3355', t:'#c98a4b', c:'#5a6ea8' };

const head = ['................','..kk......kk....','.kwrk....krwk...','.krrrkkkkrrrk...','.krrrrrrrrrrk...','.kwwkrrrrkwwk...','.kwkkwrrwkkwk...','..kwwwkkwwwk....','...kggggggkk....','..kgggggggkggk..','dkkrrwwrrk.kgk..','rdkrrwwrrk......'];
const legs = {
  idle: ['drkrrrrrrk......','.dkddkkddk......','..kddk.kddk.....','..kkkk.kkkk.....'],
  run:  ['drkrrrrrrk......','.dkdrrrrdk......','.kddk...kddk....','.kkk.....kkk....'],
  jump: ['drkddrrddk......','.dkddkkddk......','..kkk..kkk......','................']
};
const art = {
  idle: [...head, ...legs.idle], run: [...head, ...legs.run], jump: [...head, ...legs.jump],
  bot: ['................','.......e........','.......k........','....kkkkkkk.....','...ksssssssk....','..kssssssssSk...','..kseekskeeSk...','..kseekskeeSk...','..kssssssssSk...','..ksSSSSSSsSk...','..kssssssssSk...','...kkkkkkkkk....','....kSk.kSk.....','...kSSk.kSSk....','..kSSSk.kSSSk...','..kkkkk.kkkkk...'],
  acorn: ['.......k........','......kbk.......','....kkkbkkk.....','...kbtbtbtbk....','..ktbtbtbtbtk...','..kkkkkkkkkkk...','..koooooooook...','..kowooooooOk...','..kowoooooook...','...kooooooook...','...koooooook....','....koooook.....','.....koook......','......kok.......','.......k........','................'],
  heart: ['................','..kkk....kkk....','.keeek..keeek...','keweeekkeeeeek..','kewweeeeeeeeek..','keeeeeeeeeeeek..','keeeeeeeeeeeek..','.keeeeeeeeeek...','..keeeeeeeek....','...keeeeeek.....','....keeeek......','.....keek.......','......kk........'],
  key: ['................','....kkkk........','...kyyyyk.......','..kyyk.yyk......','..kyk...yk......','..kyyk.yyk......','...kyyyyk.......','....kkyk........','......yk........','......ykkk......','......yyyk......','......ykk.......','......yyyk......','......kkkk......'],
  spike: ['................','................','................','................','................','................','................','................','................','...k.......k....','..kwk.....kwk...','..ksk..k..ksk...','.kssk.kwk.kssk..','.ksSk.ksk.ksSk..','kssSSkssSkssSSk.','kkkkkkkkkkkkkkk.'],
  spring: ['................','................','................','................','................','................','................','................','................','.keeeeeeeeeeek..','.kkkkkkkkkkkkk..','...kssssssk.....','....kSSSSk......','...kssssssk.....','....kSSSSk......','..kkkkkkkkkk....'],
  flag: ['...kk...........','...kkSSSSSS.....','...kkSSSSSSS....','...kkSSSSSS.....','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','...kk...........','..kkkk..........','.kkkkkk.........']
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
  block('plank', 32, 14, C.t, '#f0bc78', C.b);
  block('mover', 64, 14, C.s, C.y, C.S);
  const hill = (key, color, r) => paint(scene, key, 320, 200, x => {
    x.fillStyle = color;
    for (const cx of [0, 160, 320]) { x.beginPath(); x.arc(cx, 200, r, Math.PI, 0); x.fill(); }
  });
  hill('far', 'rgba(255,255,255,0.18)', 150);
  hill('near', 'rgba(20,90,70,0.45)', 100);
}
