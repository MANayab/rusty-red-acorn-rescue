import Phaser from 'phaser';
import { LEVELS, MARATHON } from '../levels/levels.js';
import { HEROES, chosenHero } from '../entities/heroes.js';
import { DIFFICULTY, SIZES, MISSIONS, read, write, SHOP, owned } from '../entities/options.js';
import { AWARDS } from '../entities/awards.js';
import { HISTORY } from '../levels/history.js';
import { panel, backdrop } from '../art/glass.js';
import { sfx } from '../audio/sound.js';
import { heroPortrait } from '../art/animals3d.js';
import { makeArt } from '../art/art.js';
import { startAudio, soundOn, toggleSound, setMusic } from '../audio/sound.js';

const STORY = {
  0: 'Captain Cogsworth has caged Bruno Boulder\nand taken the golden keys.\n\nFind the keys and set him free!',
  5: 'Bruno is free! But the Captain worked for\nBaron Gearbeak, a robot eagle.\n\nThe Baron has flown to Aurora Peak with the\nGreat Golden Acorn. Win it back!',
  8: 'The Baron fled, but his ghost machines\nhaunt the Ember Lands.\n\nChase them out for good!'
};

export default class Screen extends Phaser.Scene {
  constructor() { super('Screen'); }

  // glass panels follow their buttons, even when a label changes
  update() {
    this.glass.clear();
    for (const b of this.buttons) {
      const r = b.getBounds();
      panel(this.glass, r.x, r.y + 2, r.width, r.height - 4);
    }
  }

  // the 3D hero picture, gently bobbing; falls back to pixel art without WebGL
  hero3d(x, y, scale) {
    const pre = (HEROES[chosenHero()] || HEROES.rusty).pre;
    let picture;
    try { picture = this.add.image(x, y, heroPortrait(this, pre)).setScale(scale); } catch { picture = this.add.image(x, y, pre + 'idle'); }
    this.tweens.add({ targets: picture, y: y - 5, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return picture;
  }

  create(data) {
    makeArt(this);
    const type = this.type = data.type || 'menu';
    const cx = this.scale.width / 2;
    if (type === 'menu') setMusic(0);
    if (type === 'pause') this.add.rectangle(cx, 180, cx * 2, 360, 0x0b1030, 0.6);
    else { backdrop(this, cx); this.cameras.main.fadeIn(180); }
    this.glass = this.add.graphics();
    this.buttons = [];
    let best = 0, unlocked = 0;
    try { best = +localStorage.getItem('rr-best') || 0; unlocked = +localStorage.getItem('rr-level') || 0; } catch {}
    // anyone who already beat level 8 gets world 3 straight away
    if (read('time-7', 0)) unlocked = Math.max(unlocked, 8);
    const text = (y, s, size) => this.add.text(cx, y, s, { fontFamily: 'sans-serif', fontStyle: 'bold', fontSize: size + 'px', color: '#ffd23f', stroke: '#1a1030', strokeThickness: size > 16 ? 4 : 3, shadow: { offsetY: 2, color: '#000a', blur: 6, fill: true } }).setOrigin(0.5);
    const button = (y, label, fn) => { const b = text(y, label, 21).setColor('#ffffff').setPadding(16, 6)
      .setInteractive().on('pointerdown', () => { startAudio(); sfx.pickup(); fn(); }); this.buttons.push(b); return b; };
    const play = (level, score = 0) => {
      this.scene.stop('Game');
      if (HISTORY[level] && ['menu', 'levels', 'done'].includes(type)) return this.scene.restart({ type: 'story', level, score });
      this.scene.start('Game', { level, score });
    };
    const titles = { menu: 'RUSTY RED: ACORN RESCUE', pause: 'PAUSED', over: 'GAME OVER', settings: 'SETTINGS', levels: 'CHOOSE A LEVEL', story: 'A TRUE STORY', help: 'HOW TO PLAY', shop: 'ACORN SHOP', stats: 'DASHBOARD', awards: 'AWARDS', marathon: 'MARATHON COMPLETE!', done: 'LEVEL COMPLETE!', win: 'ACORNS RESCUED!' };

    text(28, 'NAYAB GAMES', 20).setColor('#7fe0ff');
    text(70, titles[type], 34);
    text(115, type === 'menu' ? `High score ${best}` : type === 'shop' ? `Your acorns: ${read('bank', 0)}` : ['settings', 'levels', 'story', 'help', 'awards', 'stats'].includes(type) ? '' : `Score ${data.score}`, 18);
    if (type === 'menu') {
      this.hero3d(cx, 155, 0.36);
      button(200, 'PLAY', () => play(0)).setX(cx - 110);
      const stage = +read('stage', 0);
      button(200, `${(stage + 1) % 10 ? 'ENDLESS' : 'BOSS STAGE'} ${stage + 1}`, () => play(100 + stage)).setX(cx + 90);
      // a small reward for coming back each day, a bit bigger for each day in a row
      const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), last = +read('day', 0);
      if (day > last) {
        const streak = day === last + 1 ? Math.min(7, +read('streak', 0) + 1) : 1, gift = 40 + streak * 10;
        write('day', day); write('streak', streak); write('bank', +read('bank', 0) + gift);
        text(350, `Daily bonus: +${gift} acorns (day ${streak})`, 13).setColor('#7fe0ff');
      }
      button(240, 'LEVELS', () => this.scene.restart({ type: 'levels' }));
      button(30, 'SHOP', () => this.scene.restart({ type: 'shop' })).setX(70).setFontSize(20);
      button(30, 'AWARDS', () => this.scene.restart({ type: 'awards' })).setX(cx * 2 - 140).setFontSize(20);
      button(30, 'STATS', () => this.scene.restart({ type: 'stats' })).setX(170).setFontSize(18);
      button(30, '?', () => this.scene.restart({ type: 'help' })).setX(cx * 2 - 40);
      button(280, 'SETTINGS', () => this.scene.restart({ type: 'settings' }));
      const mine = Object.keys(HEROES).filter(name => unlocked >= HEROES[name].need);
      if (mine.length > 1) {
        const hero = chosenHero(), now = HEROES[hero] || HEROES.rusty;
        button(320, `HERO: ${hero.toUpperCase()} (${now.info})`, () => {
          try { localStorage.setItem('rr-hero', mine[(mine.indexOf(hero) + 1) % mine.length]); } catch {}
          this.scene.restart({ type: 'menu' });
        }).setFontSize(18);
      }
      return;
    }
    if (type === 'levels') {
      LEVELS.forEach((level, i) => {
        let time = 0;
        try { time = +localStorage.getItem('rr-time-' + i) || 0; } catch {}
        const y = 125 + (i % 4) * 46, cx2 = cx + (Math.floor(i / 4) - 1) * Math.min(260, cx * 2 / 3);
        if (i > unlocked) { text(y, `${i + 1}. LOCKED`, 16).setX(cx2).setColor('#777777'); return; }
        const stars = !time ? 0 : time <= 40 ? 3 : time <= 70 ? 2 : 1;
        const best = time ? `\n${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} ${time}s` : '';
        const bits = +read('mission-' + i, 0);
        const gems = time ? ' ' + [0, 1, 2].map(n => bits & (1 << n) ? '◆' : '◇').join('') : '';
        button(y, `${i + 1}. ${level.name}${best}${gems}`, () => play(i)).setFontSize(12).setAlign('center').setX(cx2);
      });
      button(325, 'BACK', () => this.scene.restart({ type: 'menu' })).setX(cx - 130);
      button(325, `MARATHON  best ${read('marathon', 0)}`, () => play(MARATHON)).setX(cx + 90).setFontSize(18);
      return;
    }
    if (type === 'settings') {
      const row = (y, label, fn) => button(y, label, () => { fn(); this.scene.restart({ type: 'settings' }); }).setFontSize(20);
      const cycle = (key, list, now) => write(key, list[(list.indexOf(now) + 1) % list.length]);
      const deep = read('3d', 'on'), mode = read('difficulty', 'normal'), size = read('buttons', 'normal');
      row(115, `SOUND: ${soundOn() ? 'ON' : 'OFF'}`, toggleSound);
      row(155, `3D GRAPHICS: ${deep === 'on' ? 'HIGH' : deep.toUpperCase()}`, () => cycle('3d', ['on', 'low', 'off'], deep));
      row(195, `DIFFICULTY: ${mode.toUpperCase()}`, () => cycle('difficulty', Object.keys(DIFFICULTY), mode));
      row(235, `TOUCH BUTTONS: ${size.toUpperCase()}`, () => cycle('buttons', Object.keys(SIZES), size));
      let sure = false;
      const r = button(275, 'RESET PROGRESS', () => {
        if (!sure) { sure = true; r.setText('TAP AGAIN TO ERASE'); return; }
        try {
          ['best', 'level', 'hero', 'bank', 'marathon', 'stage', 'day', 'streak', ...SHOP.map(item => 'up-' + item.id)].forEach(k => localStorage.removeItem('rr-' + k));
          LEVELS.forEach((_, i) => ['time-', 'mission-'].forEach(k => localStorage.removeItem('rr-' + k + i)));
        } catch {}
        r.setText('ERASED');
      }).setFontSize(20);
      button(320, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (data.missions && (type === 'done' || type === 'win'))
      data.missions.forEach((done, i) => text(285 + i * 22, `${done ? '◆' : '◇'} ${MISSIONS[i]}`, 16));
    if (type === 'shop') {
      SHOP.forEach((item, i) => {
        const have = owned(item.id), full = have >= item.max, bank = +read('bank', 0);
        const label = `${item.label} ${have}/${item.max}  ${full ? 'MAX' : item.price + ' acorns'}`;
        button(160 + i * 46, label, () => {
          if (full || bank < item.price) return;
          write('bank', bank - item.price);
          write('up-' + item.id, have + 1);
          this.scene.restart({ type: 'shop' });
        }).setFontSize(18).setColor(!full && bank >= item.price ? '#ffffff' : '#777777');
      });
      text(295, 'Finish a level to bank the acorns you collect.', 14);
      button(330, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (type === 'awards') {
      const got = AWARDS.map(award => award[2]());
      text(112, `${got.filter(Boolean).length} of ${AWARDS.length} earned`, 16);
      AWARDS.forEach(([name, how], i) => {
        const x = cx + (i < 4 ? -160 : 160), y = 150 + (i % 4) * 42;
        text(y, `${got[i] ? '★' : '☆'} ${name}\n${how}`, 13).setX(x).setAlign('center').setColor(got[i] ? '#ffd23f' : '#888888');
      });
      button(330, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (type === 'stats') {
      const all = LEVELS.map((_, i) => i);
      const done = all.filter(i => +read('time-' + i, 0)).length;
      const gems = all.reduce((sum, i) => sum + [1, 2, 4].filter(bit => +read('mission-' + i, 0) & bit).length, 0);
      const awards = AWARDS.filter(award => award[2]()).length;
      const cards = [
        ['HIGH SCORE', best], ['MARATHON', read('marathon', 0)], ['ENDLESS STAGE', read('stage', 0)], ['ACORN BANK', read('bank', 0)],
        ['LEVELS', `${done}/${LEVELS.length}`, done / LEVELS.length], ['MISSION GEMS', `${gems}/${LEVELS.length * 3}`, gems / LEVELS.length / 3],
        ['AWARDS', `${awards}/${AWARDS.length}`, awards / AWARDS.length], ['DAY STREAK', read('streak', 0)]
      ];
      cards.forEach(([name, value, part], i) => {
        const x = cx + (i % 4 - 1.5) * 150, y = i < 4 ? 185 : 265;
        const back = this.add.graphics();
        panel(back, -70, -36, 140, 72, 0.14);
        if (part !== undefined) back.fillStyle(0xffffff, 0.2).fillRect(-55, 26, 110, 5).fillStyle(0x3dffa8, 1).fillRect(-55, 26, 110 * part, 5);
        const number = text(10, `${value}`, 24).setX(0);
        const card = this.add.container(x, y + 50, [back, text(-18, name, 12).setX(0).setColor('#9fe8ff'), number]).setAlpha(0);
        this.tweens.add({ targets: card, y, alpha: 1, delay: 120 + i * 80, duration: 450, ease: 'Back.out' });
        const [total, rest] = `${value}`.split('/');
        this.tweens.addCounter({ from: 0, to: +total, delay: 200 + i * 80, duration: 900, onUpdate: tween => number.setText(Math.round(tween.getValue()) + (rest ? '/' + rest : '')) });
      });
      const hero = this.hero3d(cx, 118, 0.3);
      hero.x = -60;
      this.tweens.add({ targets: hero, x: cx, duration: 800, ease: 'Back.out' });
      button(320, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (type === 'help') {
      text(180, [
        '◀ ▶  run          JUMP  press again to double jump',
        'DASH  burst    THROW  acorns    ▼  slide',
        'Jump on enemies. Power-ups help you out.',
        'Grab the golden key to finish a level.',
        'Press ▼ on bushes and pipes to find secrets.'
      ].join('\n\n'), 16).setColor('#ffffff').setAlign('center');
      text(285, 'A game by NAYAB GAMES', 14).setColor('#7fe0ff');
      button(325, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (type === 'story') {
      const wrap = { width: Math.min(560, cx * 2 - 40) };
      text(155, HISTORY[data.level], 16).setColor('#ffffff').setAlign('center').setWordWrapWidth(wrap.width);
      if (STORY[data.level]) text(245, STORY[data.level].replace(/\n+/g, ' '), 13).setAlign('center').setWordWrapWidth(wrap.width);
      button(300, 'START', () => play(data.level, data.score));
      return;
    }
    if (type === 'win') text(145, 'The forest is safe again. Thank you, hero!', 16);
    if (type === 'pause') {
      button(158, 'RESUME', () => { this.scene.resume('Game'); this.scene.stop(); });
      button(199, 'RESTART LEVEL', () => play(data.level));
    }
    if (type === 'over') button(180, 'RETRY', () => play(data.level));
    if (type === 'done') button(180, 'NEXT LEVEL', () => play(data.level + 1, data.score));
    button(240, 'MAIN MENU', () => { this.scene.stop('Game'); this.scene.restart({ type: 'menu' }); });
  }
}
