import Phaser from 'phaser';
import { App } from '@capacitor/app';
import Screen from './scenes/Screen.js';
import Game from './scenes/Game.js';

// match the phone's shape so there are no side bars
const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
const width = Math.min(860, Math.max(640, Math.round(360 * long / short)));

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width, height: 360, pixelArt: true, transparent: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 900 } } },
  scene: [Screen, Game]
});

// Android back button: pause, go back a screen, or leave from the main menu
App.addListener('backButton', () => {
  const play = game.scene.getScene('Game'), screen = game.scene.getScene('Screen');
  if (play.scene.isActive()) return play.pause();
  if (screen.type === 'menu') return App.exitApp();
  if (screen.type === 'pause') screen.scene.resume('Game');
  else screen.scene.stop('Game');
  if (screen.type === 'pause') screen.scene.stop();
  else screen.scene.restart({ type: 'menu' });
});
