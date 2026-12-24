import Phaser from 'phaser';
import Screen from './scenes/Screen.js';
import Game from './scenes/Game.js';

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 640, height: 360, pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 900 } } },
  scene: [Screen, Game]
});
