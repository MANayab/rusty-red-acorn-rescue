import Phaser from 'phaser';
import { LEVELS } from '../levels/levels.js';
import { HEROES, chosenHero } from '../entities/heroes.js';
import { makeArt } from '../art/art.js';
import { startAudio, soundOn, toggleSound, setMusic } from '../audio/sound.js';

export default class Screen extends Phaser.Scene {
  constructor() { super('Screen'); }

  create(data) {
    makeArt(this);
    const type = data.type || 'menu';
    const cx = this.scale.width / 2;
    if (type === 'menu') setMusic(0);
    this.add.rectangle(cx, 180, cx * 2, 360, 0x14102a, type === 'pause' ? 0.75 : 1);
    let best = 0, unlocked = 0;
    try { best = +localStorage.getItem('rr-best') || 0; unlocked = +localStorage.getItem('rr-level') || 0; } catch {}
    const text = (y, s, size) => this.add.text(cx, y, s, { fontFamily: 'monospace', fontSize: size + 'px', color: '#ffd23f' }).setOrigin(0.5);
    const button = (y, label, fn) => text(y, `[ ${label} ]`, 24).setColor('#ffffff').setPadding(16, 6)
      .setInteractive().on('pointerdown', () => { startAudio(); fn(); });
    const play = (level, score = 0) => { this.scene.stop('Game'); this.scene.start('Game', { level, score }); };
    const titles = { menu: 'RUSTY RED: ACORN RESCUE', pause: 'PAUSED', over: 'GAME OVER', settings: 'SETTINGS', levels: 'CHOOSE A LEVEL', done: 'LEVEL COMPLETE!', win: 'ACORNS RESCUED!' };

    text(28, 'NAYAB GAMES', 20).setColor('#7fe0ff');
    text(70, titles[type], 34);
    text(115, type === 'menu' ? `High score ${best}` : type === 'settings' || type === 'levels' ? '' : `Score ${data.score}`, 18);
    if (type === 'menu') {
      this.add.image(cx, 155, (HEROES[chosenHero()] || HEROES.rusty).pre + 'idle').setScale(1.5);
      button(200, 'PLAY', () => play(0));
      button(240, 'LEVELS', () => this.scene.restart({ type: 'levels' }));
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
        const y = 125 + (i % 4) * 46, cx2 = cx + (i < 4 ? -160 : 160);
        if (i > unlocked) { text(y, `${i + 1}. LOCKED`, 16).setX(cx2).setColor('#777777'); return; }
        const stars = !time ? 0 : time <= 40 ? 3 : time <= 70 ? 2 : 1;
        const best = time ? `  ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} ${time}s` : '';
        button(y, `${i + 1}. ${level.name}${best}`, () => play(i)).setFontSize(14).setX(cx2);
      });
      button(325, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (type === 'settings') {
      const s = button(180, '', () => { toggleSound(); label(); });
      const label = () => s.setText(`[ SOUND: ${soundOn() ? 'ON' : 'OFF'} ]`);
      label();
      let deep = true;
      try { deep = localStorage.getItem('rr-3d') !== 'off'; } catch {}
      button(128, `3D GRAPHICS: ${deep ? 'ON' : 'OFF'}`, () => {
        try { localStorage.setItem('rr-3d', deep ? 'off' : 'on'); } catch {}
        this.scene.restart({ type: 'settings' });
      });
      let sure = false;
      const r = button(235, 'RESET PROGRESS', () => {
        if (!sure) { sure = true; r.setText('[ TAP AGAIN TO ERASE ]'); return; }
        try { localStorage.removeItem('rr-best'); localStorage.removeItem('rr-level'); localStorage.removeItem('rr-hero'); LEVELS.forEach((_, i) => localStorage.removeItem('rr-time-' + i)); } catch {}
        r.setText('[ ERASED ]');
      });
      button(300, 'BACK', () => this.scene.restart({ type: 'menu' }));
      return;
    }
    if (type === 'pause') button(180, 'RESUME', () => { this.scene.resume('Game'); this.scene.stop(); });
    if (type === 'over') button(180, 'RETRY', () => play(data.level));
    if (type === 'done') button(180, 'NEXT LEVEL', () => play(data.level + 1, data.score));
    button(240, 'MAIN MENU', () => { this.scene.stop('Game'); this.scene.restart({ type: 'menu' }); });
  }
}
