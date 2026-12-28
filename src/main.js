import Phaser from 'phaser';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/jacquard-12/400.css';
import './style.css';
import Title from './scenes/Title.js';
import Creator from './scenes/Creator.js';
import Overworld from './scenes/Overworld.js';
import Town from './scenes/Town.js';
import Boss from './scenes/Boss.js';

if(new URLSearchParams(location.search).has('teacher')){
 import('./teacher.js').then(({teacher})=>teacher());
}else Promise.all([
  document.fonts.load('16px "Jacquard 12"'),
  document.fonts.load('16px "Pixelify Sans"'),
]).catch(() => {}).finally(() => {
  window.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 640,
    height: 360,
    pixelArt: true,
    backgroundColor: '#120d18',
    physics: { default: 'arcade', arcade: { debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [Title, Creator, Overworld, Town, Boss],
  });
});
