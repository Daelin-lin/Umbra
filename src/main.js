// UMBRA: El pacto de las sombras — punto de entrada.
import { AudioSystem } from './systems/AudioSystem.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import SlotsScene from './scenes/SlotsScene.js';
import HomeScene from './scenes/HomeScene.js';
import ForestScene from './scenes/ForestScene.js';
import SanctuaryScene from './scenes/SanctuaryScene.js';
import EndingScene from './scenes/EndingScene.js';
import UIScene from './scenes/UIScene.js';
import { GameState } from './state/GameState.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 480,
  height: 270,
  backgroundColor: '#07040c',
  pixelArt: true,
  render: { maxTextures: 8, batchSize: 512 },
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false, useTree: false } },
  input: { gamepad: false },
  scene: [BootScene, MenuScene, SlotsScene, HomeScene, ForestScene, SanctuaryScene, EndingScene, UIScene],
};

async function start() {
  try { await document.fonts.load('8px "Press Start 2P"'); } catch { /* sigue con la fuente de respaldo */ }
  window.UMBRA = new Phaser.Game(config);
  AudioSystem.listen(window.UMBRA);
  window.UMBRA_STATE = GameState; // útil para depurar desde la consola del navegador
}
start().catch(error => {
  console.error(error);
  const notice = document.getElementById('aviso');
  notice.textContent = 'No se pudo iniciar UMBRA. Recarga la página y verifica los recursos locales.';
  notice.style.display = 'flex';
});
