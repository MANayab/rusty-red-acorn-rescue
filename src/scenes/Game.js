import Phaser from 'phaser';
import { LEVELS, MARATHON, marathon, endless } from '../levels/levels.js';
import { makeSky } from '../art/art.js';
import { HEROES, chosenHero } from '../entities/heroes.js';
import { DIFFICULTY, SIZES, read, write, owned } from '../entities/options.js';
import { panel } from '../art/glass.js';
import { make3D } from '../art/view3d.js';
import { sfx, setMusic } from '../audio/sound.js';

// first-level tips, shown when the player gets close to each thing
const TIPS = {
  P: 'Hold ▶ to run. Tap JUMP twice to double jump.',
  T: 'Stand on the pipe and press ▼ for a secret.',
  B: 'This bush hides a secret too: press ▼.',
  V: 'Jump on enemies to defeat them.',
  L: 'Hold ▼ to slide under the log.',
  Q: 'Shield: it blocks one hit.',
  C: 'Checkpoint: you restart from this flag.'
};

export default class Game extends Phaser.Scene {
  constructor() { super('Game'); }

  create({ level, score }) {
    const L = level >= 100 ? endless(level - 99) : level === MARATHON ? marathon() : LEVELS[level];
    const mode = DIFFICULTY[read('difficulty', 'normal')] || DIFFICULTY.normal;
    const size = SIZES[read('buttons', 'normal')] || 1;
    setMusic(level % 5);
    // pause when the app goes to the background
    const autoPause = () => { if (this.scene.isActive()) this.pause(); };
    this.game.events.on('hidden', autoPause);
    this.events.once('shutdown', () => this.game.events.off('hidden', autoPause));
    const W = this.scale.width;
    Object.assign(this, { level, score, acorns: 0, hp: 3, lives: 3, time0: 0, jumps: 0, safeUntil: 0, dashUntil: 0, dashReady: 0, was: {}, ended: false });
    this.slopes = []; this.boss = null; this.arenaX = 0; this.fighting = false;
    this.hero = HEROES[chosenHero()] || HEROES.rusty;
    Object.assign(this, { hp: mode.hp + owned('heart'), maxHp: mode.hp + owned('heart'), lives: mode.lives + owned('life'), powerTime: 10000 + 5000 * owned('power'), foe: mode.foe * (1 + (level >= 100 ? Math.min(0.5, (level - 99) * 0.02) : level === MARATHON ? 0 : level * 0.045)), damaged: false, missions: null });
    Object.assign(this, { shield: false, magnetUntil: 0, bootsUntil: 0 });
    Object.assign(this, { combo: 0, comboUntil: 0, throwReady: 0 });
    this.shots = this.physics.add.group({ allowGravity: false });
    this.rocks = this.physics.add.group({ allowGravity: false });
    this.gears = this.physics.add.group({ allowGravity: false }); this.logs = []; this.bushes = []; this.inRoom = false; this.sledFrom = this.sledTo = -1; this.ground = new Set();
    const width = Math.max(...L.map.map(r => r.length)) * 32;
    makeSky(this, 'sky' + level, L.sky);
    this.add.tileSprite(0, 0, W, 360, 'sky' + level).setOrigin(0).setScrollFactor(0);
    this.clouds = this.add.tileSprite(0, 40, W, 100, 'clouds').setOrigin(0).setScrollFactor(0).setVisible(level === 0 || level === 2);
    this.far = this.add.tileSprite(0, L.trunks ? 0 : 160, W, L.trunks ? 360 : 200, L.trunks ? 'trunks' : 'far').setOrigin(0).setScrollFactor(0);
    this.near = this.add.tileSprite(0, 180, W, 200, 'near').setOrigin(0).setScrollFactor(0);

    const still = () => this.physics.add.staticGroup();
    const solid = still(), items = still(), spikes = still(), springs = still(), flags = still();
    const movers = this.physics.add.group({ allowGravity: false, immovable: true });
    this.enemies = this.physics.add.group();
    L.map.forEach((row, j) => [...row].forEach((ch, i) => {
      const x = i * 32 + 16, y = j * 32 + 24;
      if (ch === '#' || ch === '=') this.ground.add(i + ',' + j);
      if (ch === '/' || ch === '\\') {
        this.add.image(x, y, 'slope' + L.tile.slice(-1)).setFlipX(ch !== '/');
        this.slopes.push({ left: x - 16, top: y - 16, up: ch === '/' });
      }
      if (ch === 'L') {
        const log = this.add.tileSprite(x, y - 240, 32, 480, 'trunk');
        solid.add(log); this.logs.push(log);
      }
      if (ch === 'V') this.enemies.create(x, y, 'beetle').setData('kind', 'beetle').body.setSize(24, 16).setOffset(4, 16);
      if (ch === 'R') this.enemies.create(x, y, 'crab').setData('kind', 'crab').body.setSize(28, 16).setOffset(2, 16);
      if (ch === 'Z') {
        const d = this.enemies.create(x, y, 'drone').setData({ kind: 'drone', x, y });
        d.body.setSize(24, 16).setOffset(4, 8).allowGravity = false;
      }
      if (ch === 'F') this.rocks.create(x, y, 'rock').setData({ x, y });
      if (ch === '|') this.arenaX = i * 32;
      if (ch === '>') this.sledFrom = x;
      if (ch === '<') this.sledTo = x;
      if (ch === 'B') this.bushes.push(this.add.image(x, y, 'bush'));
      if (ch === 'T') this.bushes.push(this.add.image(x, y, 'pipe'));
      if (ch === 'G') {
        const g = this.enemies.create(x, y, 'ghost').setData('kind', 'ghost');
        g.body.setSize(22, 22).setOffset(4, 6).allowGravity = false;
      }
      if (ch === 'Q') items.create(x, y, 'shield');
      if (ch === 'N') items.create(x, y, 'magnet');
      if (ch === 'J') items.create(x, y, 'boots');
      if (ch === '#') solid.create(x, y, L.map[j - 1]?.[i] === '#' ? L.tile + 'deep' : L.tile);
      if (ch === '=') solid.create(x, y - 9, 'plank');
      if (ch === 'o') items.create(x, y, 'acorn');
      if (ch === 'H') items.create(x, y, 'heart');
      if (ch === 'K') items.create(x, y, 'key');
      if (ch === '^') spikes.create(x, y, 'spike').body.setSize(28, 12).setOffset(2, 20);
      if (ch === 'S') springs.create(x, y, 'spring').body.setSize(28, 14).setOffset(2, 18);
      if (ch === 'C') flags.create(x, y, 'flag');
      if (ch === 'M') movers.create(x, y - 9, 'mover').setData('x', x);
      if (ch === 'E') this.enemies.create(x, y, 'bot').setVelocityX(-50).body.setSize(22, 26).setOffset(4, 6);
      if (ch === 'P') this.spawn = { x, y };
    }));

    for (const gap of L.map[9].matchAll(/ +/g)) {
      const n = gap[0].length;
      if (n > 4 || gap.index + n >= L.map[9].length) continue;
      for (let i = 0; i < 3; i++) items.create((gap.index + n * i / 2) * 32, i === 1 ? 180 : 216, 'acorn');
    }
    // the secret room sits far off to the right of the level
    this.levelWidth = width;
    this.roomX = width + 1200;
    // room 0 is behind the bush, room 1 is down the pipe
    this.exits = [0, 1].map(n => {
      const x0 = this.roomX + n * 1000;
      for (let i = 0; i < 20; i++) {
        const x = x0 + i * 32 + 16;
        solid.create(x, 312, L.tile); solid.create(x, 344, L.tile + 'deep');
        if (i < 3 || i > 15) continue;
        if (n === 0) for (const y of [184, 248, 280]) items.create(x, y, 'acorn');
        else items.create(x, 250 - Math.abs(Math.sin((i - 3) * Math.PI / 4)) * 90, 'acorn');
      }
      if (n === 1) for (const i of [7, 11]) items.create(x0 + i * 32 + 16, 280, 'heart');
      return this.add.image(x0 + 592, 280, n ? 'pipe' : 'bush');
    });
    this.physics.world.setBounds(0, 0, width, 500);
    const p = this.player = this.physics.add.sprite(this.spawn.x, this.spawn.y, this.hero.pre + 'idle');
    p.body.setSize(20, 28).setOffset(4, 4).setMaxVelocity(360, 600);
    p.setCollideWorldBounds(true);
    this.sledImage = this.add.image(0, 0, 'sled').setScale(1.4).setVisible(false);
    this.cameras.main.setBounds(0, 0, width, 360).startFollow(p, true, 0.15, 0.15);

    this.physics.add.collider(p, solid);
    this.physics.add.collider(p, movers);
    this.physics.add.collider(this.enemies, solid);
    this.physics.add.overlap(p, items, (_, item) => this.collect(item));
    this.physics.add.overlap(p, spikes, () => this.hurt());
    this.physics.add.overlap(p, springs, () => { if (p.body.velocity.y >= 0) { p.setVelocityY(-600); this.jumps = 1; sfx.bounce(); } });
    this.physics.add.overlap(p, flags, (_, f) => { this.spawn = { x: f.x, y: f.y }; f.setTint(0x55ff55); });
    this.physics.add.overlap(p, this.enemies, (_, e) => {
      if ((this.hero.smash && this.time.now < this.dashUntil) || (p.body.velocity.y > 50 && p.y < e.y - 8)) { this.defeat(e); p.setVelocityY(-460); this.jumps = 1; sfx.bounce(); }
      else this.hurt();
    });
    this.movers = movers;
    this.physics.add.overlap(this.shots, this.enemies, (shot, e) => { shot.destroy(); this.defeat(e); });
    this.physics.add.collider(this.shots, solid, shot => shot.destroy());
    this.solid = solid; this.items = items;
    this.physics.add.overlap(p, this.rocks, () => this.hurt());
    this.physics.add.overlap(p, this.gears, () => this.hurt());

    this.hud = this.add.text(8, 6, '', { fontFamily: 'monospace', fontSize: '16px', color: '#fff', stroke: '#000', strokeThickness: 4 }).setScrollFactor(0);
    const hudStyle = { fontFamily: 'monospace', fontSize: '20px', color: '#fff', stroke: '#000', strokeThickness: 4 };
    this.hearts = this.add.text(210 * size + 42, 332, '', { ...hudStyle, color: '#ff3355' }).setScrollFactor(0).setDepth(9);
    this.add.image(W - 135 * size - 105, 344, (this.hero.pre) + 'idle').setScrollFactor(0).setDepth(9);
    this.livesText = this.add.text(W - 135 * size - 87, 332, '', hudStyle).setScrollFactor(0).setDepth(9);
    const banner = this.add.text(W / 2, 135, level >= 100 ? L.name.toUpperCase() : level === MARATHON ? 'MARATHON' : `LEVEL ${level + 1}\n${L.name}`, { ...hudStyle, fontSize: '28px', align: 'center' }).setOrigin(0.5).setScrollFactor(0).setDepth(9);
    this.tweens.add({ targets: banner, alpha: 0, delay: 1400, duration: 500 });
    let flat = false;
    try { flat = localStorage.getItem('rr-3d') === 'off'; } catch {}
    if (!flat) try { make3D(this, L); } catch (error) { console.error(error); }
    this.bubble = this.add.circle(0, 0, 22, 0x66ccff, 0.3).setStrokeStyle(2, 0xffffff).setVisible(false);
    this.tipUntil = 0;
    this.tips = level !== 0 ? [] : [...L.map[8]].flatMap((ch, i) => TIPS[ch] ? [{ x: i * 32 + 16, text: TIPS[ch] }] : []);
    this.tip = this.add.text(W / 2, 70, '', { fontFamily: 'monospace', fontSize: '15px', color: '#fff', backgroundColor: '#000a', padding: { x: 10, y: 6 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9).setVisible(false);
    this.hudGlass = this.add.graphics().setScrollFactor(0).setDepth(8);
    this.hud.setDepth(9);
    this.hudSize = '';
    this.input.addPointer(3);
    this.buttons = [['left', 50 * size, 345 - 35 * size, '◀'], ['right', 130 * size, 345 - 35 * size, '▶'], ['jump', W - 50 * size, 345 - 40 * size, 'JUMP'], ['dash', W - 135 * size, 345 - 20 * size, 'DASH'], ['throw', W - 125 * size, 345 - 100 * size, 'THROW'], ['down', 210 * size, 345 - 20 * size, '▼']].map(([id, x, y, label]) => {
      this.add.circle(x, y, 34 * size, 0xffffff, 0.16).setStrokeStyle(2, 0xffffff, 0.6).setScrollFactor(0).setDepth(9);
      this.add.text(x, y, label, { fontFamily: 'monospace', fontSize: '16px' }).setOrigin(0.5).setScrollFactor(0).setDepth(9);
      return { id, x, y, r: 42 * size };
    });
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,DOWN,A,D,S,UP,W,SPACE,SHIFT,P,X');
    this.add.text(W - 40, 8, 'II', { fontSize: '22px', backgroundColor: '#0008', padding: { x: 10, y: 4 } })
      .setScrollFactor(0).setInteractive().on('pointerdown', () => this.pause());
  }

  pause() {
    this.scene.pause();
    this.scene.launch('Screen', { type: 'pause', level: this.level, score: this.score });
    this.scene.bringToTop('Screen');
  }

  save() {
    try {
      localStorage.setItem('rr-best', Math.max(this.score, +localStorage.getItem('rr-best') || 0));
    } catch {}
  }

  finish(type) {
    this.ended = true;
    this.save();
    if (this.level === MARATHON) write('marathon', Math.max(this.score, +read('marathon', 0)));
    write('bank', +read('bank', 0) + this.acorns);
    this.scene.pause();
    this.scene.launch('Screen', { type, level: this.level, score: this.score, missions: this.missions });
    this.scene.bringToTop('Screen');
  }

  collect(item) {
    const kind = item.texture.key;
    item.destroy();
    if (['shield', 'magnet', 'boots'].includes(kind)) {
      if (kind === 'shield') this.shield = true;
      if (kind === 'magnet') this.magnetUntil = this.time.now + this.powerTime;
      if (kind === 'boots') this.bootsUntil = this.time.now + this.powerTime;
      this.popup(item.x, item.y, kind.toUpperCase() + '!');
      sfx.win();
      return;
    }
    if (kind === 'key') {
      this.score += 1000 + Math.max(0, 120 - Math.floor(this.time0 / 1000)) * 10;
      sfx.win();
      if (this.level === MARATHON) return this.finish('marathon');
      if (this.level >= 100) {
        write('stage', Math.max(this.level - 99, +read('stage', 0)));
        return this.finish('done');
      }
      try {
        const seconds = Math.max(1, Math.floor(this.time0 / 1000)), id = 'rr-time-' + this.level;
        localStorage.setItem(id, Math.min(seconds, +localStorage.getItem(id) || seconds));
      } catch {}
      this.missions = [true, this.acorns >= 30, !this.damaged];
      const bits = this.missions.reduce((sum, done, i) => sum | (done << i), 0);
      write('mission-' + this.level, bits | +read('mission-' + this.level, 0));
      const last = this.level === LEVELS.length - 1;
      try { localStorage.setItem('rr-level', Math.min(LEVELS.length - 1, Math.max(this.level + 1, +localStorage.getItem('rr-level') || 0))); } catch {}
      this.finish(last ? 'win' : 'done');
      return;
    }
    this.popup(item.x, item.y, kind === 'heart' ? '+♥' : '+50');
    if (kind === 'heart') this.hp = Math.min(this.maxHp, this.hp + 1);
    else { this.acorns++; this.score += 50; }
    sfx.pickup();
  }

  hurt(fell) {
    if (this.ended || (!fell && this.time.now < this.safeUntil)) return;
    this.safeUntil = this.time.now + 1500;
    if (this.shield && !fell) { this.shield = false; sfx.bounce(); return; }
    sfx.hurt();
    this.cameras.main.shake(200, 0.012);
    this.damaged = true;
    this.hp--;
    if (this.hp <= 0) {
      this.lives--; this.hp = this.maxHp;
      if (this.lives <= 0) return this.finish('over');
      fell = true;
    }
    if (fell) this.player.body.reset(this.spawn.x, this.spawn.y);
    else this.player.setVelocityY(-300);
  }

  warp() {
    const near = o => Math.abs(o.x - this.player.x) < 24 && Math.abs(o.y - this.player.y) < 24;
    const door = this.inRoom ? (near(this.exit) && this.back) : this.bushes.find(near);
    if (!door) return false;
    const cam = this.cameras.main, W = this.scale.width;
    this.inRoom = !this.inRoom;
    if (this.inRoom) {
      const n = door.texture.key === 'pipe' ? 1 : 0, rx = this.roomX + n * 1000;
      this.exit = this.exits[n];
      this.back = { x: door.x, y: door.y };
      this.physics.world.setBounds(rx, 0, 640, 500);
      cam.setBounds(rx - (W - 640) / 2, 0, W, 360);
      this.player.body.reset(rx + 48, 270);
    } else {
      this.physics.world.setBounds(0, 0, this.levelWidth, 500);
      cam.setBounds(0, 0, this.levelWidth, 360);
      this.player.body.reset(door.x, door.y);
    }
    cam.centerOn(this.player.x, 180);
    sfx.win();
    return true;
  }

  startBoss() {
    this.final = this.level === 7 || (this.level >= 100 && (this.level - 99) % 20 === 0);
    const x = this.arenaX, W = this.scale.width, p = this.player;
    this.fighting = true;
    sfx.roar();
    setMusic(5);
    this.spawn = { x: x + 60, y: 280 };
    this.physics.world.setBounds(x, 0, W, 500);
    this.cameras.main.setBounds(x, 0, W, 360);
    const b = this.boss = this.physics.add.sprite(x + W - 180, 200, this.final ? 'baron' : 'cog').setScale(2);
    b.body.setSize(24, 28).setOffset(4, 4);
    b.setCollideWorldBounds(true);
    Object.assign(b, { hp: (this.final ? 10 : 8) + (this.level >= 100 ? Math.min(6, Math.floor((this.level - 99) / 10) - 1) : 0), mode: -1, next: 0, act: 0, dir: -1, safe: 0 });
    const friend = this.add.image(x + W - 50, 272, this.final || this.level >= 100 ? 'acorn' : 'bruno').setScale(1.5);
    const cage = this.add.image(x + W - 50, 272, 'cage').setScale(1.7);
    this.physics.add.collider(b, this.solid);
    this.physics.add.overlap(p, b, () => {
      if (p.body.velocity.y > 0 && p.body.bottom < b.body.top + 24) {
        p.setVelocityY(-480); this.jumps = 1; sfx.bounce();
        if (this.time.now < b.safe) return;
        b.safe = this.time.now + 900;
        this.score += 500;
        sfx.bossHit();
        this.cameras.main.shake(250, 0.015);
        this.popup(b.x, b.y - 30, '+500');
        if (--b.hp > 0) return;
        setMusic(this.level % 5);
        b.destroy(); this.boss = null; cage.destroy(); friend.y -= 8;
        this.gears.clear(true, true);
        this.items.create(x + W / 2, 216, 'key');
        sfx.win();
      } else if (this.time.now > b.safe) this.hurt();
    });
  }

  // three patterns in turn: charge, hop, then hover and drop gears
  think2(time) {
    const b = this.boss, p = this.player, fast = (b.hp <= 4 ? 1.3 : 1) * this.foe;
    if (time > b.next) { b.mode = (b.mode + 1) % 3; b.next = time + 3600; b.body.allowGravity = b.mode !== 2; }
    if (b.body.blocked.left) b.dir = 1;
    if (b.body.blocked.right) b.dir = -1;
    const toward = Math.sign(p.x - b.x);
    if (b.mode === 0) b.setVelocityX(b.dir * 190 * fast);
    if (b.mode === 1 && b.body.blocked.down) {
      b.setVelocityX(0);
      if (time > b.act) { b.setVelocity(toward * 150 * fast, -430); b.act = time + 1000; }
    }
    if (b.mode === 2) {
      b.setVelocity(toward * 80 * fast, (170 - b.y) * 3);
      if (time > b.act) { for (const side of this.final ? [-90, 0, 90] : [0]) this.gears.create(b.x, b.y + 24, 'gear').setVelocity(side, 200 * fast); b.act = time + 700 / fast; }
    }
    b.setFlipX(toward < 0).setAlpha(time < b.safe && Math.floor(time / 80) % 2 ? 0.4 : 1);
  }

  // arcade physics has no slopes, so lift the player onto them by hand
  popup(x, y, label) {
    const t = this.add.text(x, y, label, { fontFamily: 'monospace', fontSize: '16px', color: '#ffd23f', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);
    this.tweens.add({ targets: t, y: y - 36, alpha: 0, duration: 600, onComplete: () => t.destroy() });
  }

  // quick defeats in a row are worth more
  defeat(e) {
    this.combo = this.time.now < this.comboUntil ? Math.min(5, this.combo + 1) : 1;
    this.comboUntil = this.time.now + 3000;
    const points = 200 * this.combo;
    this.score += points;
    this.popup(e.x, e.y - 20, this.combo > 1 ? `COMBO x${this.combo}  +${points}` : `+${points}`);
    e.destroy();
    sfx.pickup();
  }

  climb() {
    const b = this.player.body;
    let ground = Infinity;
    for (const s of this.slopes) {
      if (b.right <= s.left || b.left >= s.left + 32) continue;
      const rise = Phaser.Math.Clamp(s.up ? b.right - s.left : s.left + 32 - b.left, 0, 32);
      const y = s.top + 32 - rise;
      if (b.bottom < s.top + 44) ground = Math.min(ground, y);
    }
    const on = b.velocity.y >= 0 && b.bottom >= ground - (this.onSlope ? 10 : 0) && ground < Infinity;
    if (on) { b.position.y = ground - b.height; b.velocity.y = 0; }
    return (this.onSlope = on);
  }

  think(e, time) {
    if (e.y > 450) return e.destroy();
    const kind = e.getData('kind');
    let dir = e.getData('dir') || -1;
    if (kind === 'ghost') {
      const dx = this.player.x - e.x, near = Math.abs(dx) < 260 ? 1 : 0;
      dir = Math.sign(dx) || 1;
      e.setVelocity(near * dir * 55 * this.foe, near * Math.sign(this.player.y - e.y) * 35);
    } else if (kind === 'drone') {
      if (Math.abs(e.x - e.getData('x')) > 80) dir = e.x > e.getData('x') ? -1 : 1;
      e.setVelocity(dir * 60 * this.foe, (e.getData('y') + Math.sin(time / 300) * 30 - e.y) * 8);
    } else {
      if (e.body.blocked.left) dir = 1;
      if (e.body.blocked.right) dir = -1;
      const floor = e.body.blocked.down;
      if (kind === 'crab' && floor) {
        const i = Math.floor((e.body.center.x + dir * 18) / 32), j = Math.floor((e.body.bottom - 4) / 32);
        if (!this.ground.has(i + ',' + j)) dir = -dir;
      }
      e.setVelocityX(dir * (kind === 'crab' ? 40 : 50) * this.foe);
      if (kind === 'beetle' && floor && time > (e.getData('hop') || 0)) { e.setVelocityY(-330); e.setData('hop', time + 1400); }
    }
    e.setData('dir', dir).setFlipX(dir === 1);
  }

  update(time, delta) {
    if (this.ended) return;
    this.time0 += delta;
    const p = this.player, k = this.keys, held = {};
    const pointers = this.input.manager.pointers.filter(q => q.isDown);
    for (const b of this.buttons) held[b.id] = pointers.some(q => Phaser.Math.Distance.Between(q.x, q.y, b.x, b.y) < b.r);
    held.left ||= k.LEFT.isDown || k.A.isDown;
    held.right ||= k.RIGHT.isDown || k.D.isDown;
    held.jump ||= k.SPACE.isDown || k.UP.isDown || k.W.isDown;
    held.dash ||= k.SHIFT.isDown;
    held.throw ||= k.X.isDown;
    if (held.throw && !this.was.throw && time > this.throwReady) {
      this.throwReady = time + 450;
      const shot = this.shots.create(p.x, p.y, 'acorn').setScale(0.6).setVelocityX(p.flipX ? -430 : 430);
      this.time.delayedCall(700, () => shot.destroy());
      sfx.jump();
    }
    if (Phaser.Input.Keyboard.JustDown(k.P)) return this.pause();

    held.down ||= k.DOWN.isDown || k.S.isDown;
    const floor = this.climb() || p.body.blocked.down || p.body.touching.down;
    const under = this.logs.some(l => p.body.right > l.x - 16 && p.body.left < l.x + 16);
    const sled = p.x > this.sledFrom && p.x < this.sledTo;
    if (floor && held.down && !this.was.down && this.warp()) { this.was = held; return; }
    const slide = !sled && floor && (held.down || under);
    p.body.setSize(20, slide ? 14 : 28, false).setOffset(4, slide ? 18 : 4);
    const move = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (move) p.setFlipX(move < 0);
    if (held.dash && !this.was.dash && time > this.dashReady) { this.dashUntil = time + 180; this.dashReady = time + 700; sfx.jump(); }
    if (sled) { p.setVelocityX(300); p.setFlipX(false); }
    else if (slide) p.setVelocityX(p.flipX ? -220 : 220);
    else if (time < this.dashUntil) p.setVelocityX(p.flipX ? -360 : 360);
    else {
      const target = move * this.hero.speed;
      const change = (move ? 900 : 1200) * delta / 1000;
      const vx = p.body.velocity.x;
      p.setVelocityX(vx + Phaser.Math.Clamp(target - vx, -change, change));
    }
    if (floor) this.jumps = 0;
    if (floor && this.airTime > 250) {
      p.setScale(1.25, 0.8);
      for (const side of [-1, 1]) {
        const d = this.add.image(p.x, p.y + 14, 'dust');
        this.tweens.add({ targets: d, x: p.x + side * 24, alpha: 0, duration: 300, onComplete: () => d.destroy() });
      }
    }
    this.airTime = floor ? 0 : (this.airTime || 0) + delta;
    if (!under && held.jump && !this.was.jump && (floor || this.jumps < this.hero.jumps)) {
      p.setVelocityY(this.hero.jump * (time < this.bootsUntil ? 1.25 : 1));
      this.jumps = floor ? 1 : this.jumps + 1;
      p.setScale(0.8, 1.2);
      sfx.jump();
    }
    if (!held.jump && this.was.jump && p.body.velocity.y < -150) p.setVelocityY(-150);
    if (this.hero.glide && held.jump && !floor && p.body.velocity.y > 70) p.setVelocityY(70);
    this.bubble.setPosition(p.x, p.y).setVisible(this.shield);
    if (time < this.magnetUntil) for (const item of this.items.getChildren()) {
      if (item.texture.key !== 'acorn' || Phaser.Math.Distance.Between(item.x, item.y, p.x, p.y) > 130) continue;
      item.x += (p.x - item.x) * 0.15; item.y += (p.y - item.y) * 0.15;
      item.refreshBody();
    }
    const next = this.tips.find(t => Math.abs(t.x - p.x) < 80);
    if (next && !this.inRoom) {
      this.tip.setText(next.text).setVisible(true);
      this.tipUntil = time + 2500;
    } else if (time > this.tipUntil || this.inRoom) this.tip.setVisible(false);
    this.was = held;
    this.sledImage.setPosition(p.x, p.y + 6).setVisible(sled);

    p.setScale(Phaser.Math.Linear(p.scaleX, 1, 0.15), Phaser.Math.Linear(p.scaleY, 1, 0.15));
    p.setTexture(this.hero.pre + (time < this.safeUntil - 1100 ? 'hurt' : slide ? 'slide' : !floor ? 'jump' : move ? ['run', 'idle', 'run2', 'idle'][Math.floor(time / 90) % 4] : 'idle'));
    p.setAlpha(time < this.safeUntil && Math.floor(time / 80) % 2 ? 0.4 : 1);
    if (p.y > 420) this.hurt(true);

    this.enemies.getChildren().forEach(e => this.think(e, time));
    this.movers.getChildren().forEach(m => {
      if (m.x > m.getData('x') + 48) m.setData('dir', -1);
      if (m.x < m.getData('x') - 48) m.setData('dir', 1);
      m.setVelocityX((m.getData('dir') || 1) * 50);
    });
    this.rocks.getChildren().forEach(r => {
      if (!r.body.allowGravity && Math.abs(p.x - r.x) < 70) r.body.allowGravity = true;
      if (r.y > 420) { r.body.allowGravity = false; r.body.reset(r.getData('x'), r.getData('y')); }
    });
    this.gears.getChildren().forEach(g => { g.angle += 8; if (g.y > 340) g.destroy(); });
    if (this.arenaX && !this.fighting && !this.inRoom && p.x > this.arenaX + 60) this.startBoss();
    if (this.boss) this.think2(time);
    this.clouds.tilePositionX = time * 0.008 + this.cameras.main.scrollX * 0.08;
    this.far.tilePositionX = this.cameras.main.scrollX * 0.15;
    this.near.tilePositionX = this.cameras.main.scrollX * 0.4;
    const active = [this.shield && 'SHIELD', time < this.magnetUntil && `MAGNET ${Math.ceil((this.magnetUntil - time) / 1000)}`, time < this.bootsUntil && `BOOTS ${Math.ceil((this.bootsUntil - time) / 1000)}`].filter(Boolean).join('  ');
    this.hearts.setText('♥'.repeat(this.hp));
    this.livesText.setText('x' + this.lives);
    this.hud.setText(`SCORE ${this.score}  ACORNS ${this.acorns}/30  TIME ${Math.floor(this.time0 / 1000)}${this.boss ? '  BOSS ' + this.boss.hp : ''}`);
    if (active) this.hud.setText(this.hud.text + '\n' + active);
    const hudSize = `${Math.ceil(this.hud.width)}x${Math.ceil(this.hud.height)}`;
    if (hudSize !== this.hudSize) {
      this.hudSize = hudSize;
      this.hudGlass.clear();
      panel(this.hudGlass, 3, 2, this.hud.width + 12, this.hud.height + 8, 0.12);
    }
  }
}
