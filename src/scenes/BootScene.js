// Carga los reemplazos opcionales y prepara el arte necesario para la primera escena.
import { buildMenuArt, buildWorldArt } from '../art/ArtFactory.js';
import { buildHumanSheet, ensureHumanAnims, buildEntitySheets, buildPortraits, buildIcons, NIRA, TEO } from '../art/SpriteFactory.js';
import { RouteSystem } from '../systems/RouteSystem.js';
import { WORLDS } from '../systems/SaveSystem.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.add.text(240, 135, 'UMBRA...', { fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#b388ff' }).setOrigin(0.5);
    this.load.json('manifest', 'public/assets/manifest.json');
  }

  create() {
    const m = this.cache.json.get('manifest') || {};
    for (const [key, sprite] of Object.entries(m.sprites || {})) {
      if (sprite.enabled) this.load.spritesheet(key, 'public/assets/' + sprite.file, sprite);
    }
    for (const [key, bg] of Object.entries(m.backgrounds || {})) {
      if (bg.enabled) this.load.image(key, 'public/assets/' + bg.file);
    }
    if (!this.load.list.size) return this.finish();
    this.load.on('loaderror', (f) => console.warn('[UMBRA] no se pudo cargar', f.key, '— se usa el placeholder'));
    this.load.once('complete', () => this.finish());
    this.load.start();
  }

  finish() {
    buildMenuArt(this);
    buildPortraits(this);
    buildIcons(this);
    RouteSystem.watch();
    this.scene.launch('UI');
    const q = new URLSearchParams(location.search).get('start');
    if ([...WORLDS, 'Slots'].includes(q)) {
      this.prepareWorld();
      this.scene.start(q);
    } else {
      this.scene.start('Menu', { prepare: () => this.prepareWorld() });
    }
  }

  prepareWorld() {
    if (this.ready) return;
    buildWorldArt(this);
    buildHumanSheet(this, brotherKey(this), TEO);
    ensureHumanAnims(this, brotherKey(this));
    const lastMark = this.textures.exists('protagonist') ? 0 : 4;
    for (let level = 0; level <= lastMark; level++) {
      const key = playerKey(this, level);
      buildHumanSheet(this, key, NIRA, level);
      ensureHumanAnims(this, key);
    }
    buildEntitySheets(this);
    this.ready = true;
  }
}

export const playerKey = (scene, mark) => (scene.textures.exists('protagonist') ? 'protagonist' : `protagonist_m${mark}`);
export const brotherKey = (scene) => (scene.textures.exists('brother') ? 'brother' : 'brother_gen');
