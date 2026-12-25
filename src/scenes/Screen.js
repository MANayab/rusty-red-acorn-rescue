import Phaser from 'phaser';
import { makeArt } from '../art/art.js';
import { startAudio, soundOn, toggleSound } from '../audio/sound.js';

export default class Screen extends Phaser.Scene {
  constructor() { super('Screen'); }

  create(data) {
    makeArt(this);
    const type = data.type || 'menu';
    const cx = this.scale.width / 2;
    this.add.rectangle(cx, 180, cx * 2, 360, 0x14102a, type === 'pause' ? 0.75 : 1);
    let best = 0, unlocked = 0;
    try { best = +localStorage.getItem('rr-best') || 0; unlocked = +localStorage.getItem('rr-level') || 0; } catch {}
    const text = (y, s, size) => this.add.text(cx, y, s, { fontFamily: 'monospace', fontSize: size + 'px', color: '#ffd23f' }).setOrigin(0.5);
    const button = (y, label, fn) => text(y, `[ ${label} ]`, 24).setColor('#ffffff').setPadding(16, 6)
      .setInteractive().on('pointerdown', () => { startAudio(); fn(); });
    const play = (level, score = 0) => { this.scene.stop('Game'); this.scene.start('Game', { level, score }); };
    const titles = { menu: 'RUSTY RED: ACORN RESCUE', pause: 'PAUSED', over: 'GAME OVER', settings: 'SETTINGS', done: 'LEVEL COMPLETE!', win: 'ACORNS RESCUED!' };

    text(28, 'NAYAB GAMES', 20).setColor('#7fe0ff');
    text(70, titles[type], 34);
    text(115, type === 'menu' ? `High score ${best}` : type === 'settings' ? '' : `Score ${data.score}`, 18);
    if (type === 'menu') {
      this.add.image(cx, 155, 'idle').setScale(1.5);
      button(200, 'PLAY', () => play(0));
      if (unlocked > 0) button(240, 'CONTINUE', () => play(unlocked));
      button(280, 'SETTINGS', () => this.scene.restart({ type: 'settings' }));
      if (unlocked >= 2) {
        let hero = 'rusty';
        try { hero = localStorage.getItem('rr-hero') || hero; } catch {}
        button(320, `HERO: ${hero.toUpperCase()}`, () => {
          try { localStorage.setItem('rr-hero', hero === 'zippa' ? 'rusty' : 'zippa'); } catch {}
          this.scene.restart({ type: 'menu' });
        });
      }
      return;
    }
    if (type === 'settings') {
      const s = button(180, '', () => { toggleSound(); label(); });
      const label = () => s.setText(`[ SOUND: ${soundOn() ? 'ON' : 'OFF'} ]`);
      label();
      let sure = false;
      const r = button(235, 'RESET PROGRESS', () => {
        if (!sure) { sure = true; r.setText('[ TAP AGAIN TO ERASE ]'); return; }
        try { localStorage.removeItem('rr-best'); localStorage.removeItem('rr-level'); localStorage.removeItem('rr-hero'); } catch {}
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
