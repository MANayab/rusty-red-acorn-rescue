import Phaser from 'phaser';
import Screen from './scenes/Screen.js';
import Game from './scenes/Game.js';

// match the phone's shape so there are no side bars
const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
const width = Math.min(860, Math.max(640, Math.round(360 * long / short)));

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width, height: 360, pixelArt: true, transparent: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 900 } } },
  scene: [Screen, Game]
});

