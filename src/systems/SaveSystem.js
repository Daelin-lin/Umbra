// Tres ranuras independientes en localStorage.
import { GameState } from '../state/GameState.js';
import { MEMORIES } from '../data/memories.js';
import { ENDINGS } from '../data/endings.js';

export const WORLDS = ['Home', 'Forest', 'Sanctuary'];
const KEY = (n) => `umbra_slot_${n}`;
const ENDINGS_KEY = 'umbra_endings_seen';
export const SLOTS = [1, 2, 3];
export const CHAPTERS = { 1: 'El hogar', 2: 'El bosque de las sombras', 3: 'El santuario' };

export const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function safe(fn, fallback = null) {
  try { return fn(); }
  catch (error) {
    console.warn('[UMBRA] localStorage:', error);
    return fallback;
  }
}

function write(key, value) {
  return safe(() => {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  }, false);
}

const record = (value) => value && typeof value === 'object' && !Array.isArray(value);

function validPosition({ pos, scene }) {
  if (pos === null) return true;
  const width = scene === 'Forest' ? 960 : 480;
  const within = (v, limit) => Number.isFinite(v) && v >= 0 && v <= limit;
  return within(pos?.x, width) && within(pos?.y, 270);
}

function validProgress(d) {
  if (![d.corruption, d.bond, d.truthPoints].every((v) => Number.isSafeInteger(v) && v >= 0)) return false;
  if (!Number.isFinite(d.playtime) || d.playtime < 0 || typeof d.truth !== 'boolean') return false;
  if (typeof d.savedAt !== 'string' || !Number.isFinite(Date.parse(d.savedAt))) return false;
  if (![d.flags, d.decisions, d.memories].every(record) || !Array.isArray(d.lostOrder)) return false;
  if (!Object.values(d.decisions).every((v) => v === true)) return false;
  return Object.entries(d.flags).every(([key, value]) =>
    key === 'anchor' ? ['voz', 'promesa', 'other', 'none'].includes(value) : typeof value === 'boolean'
  );
}

function validMemories({memories, lostOrder}) {
  if (Object.keys(memories).length !== MEMORIES.length) return false;
  const lost = new Set(lostOrder);
  if (lost.size !== lostOrder.length) return false;
  if (!lostOrder.every(id => typeof id === 'string' && memories[id] === 'lost')) return false;
  return MEMORIES.every(({ id }) => memories[id] === (lost.has(id) ? 'lost' : 'kept'));
}

function parseSlot(raw) {
  const d = JSON.parse(raw);
  if (!record(d) || !WORLDS.includes(d.scene) || !Number.isInteger(d.chapter)) return null;
  const destination = WORLDS[d.chapter - 1];
  // Las partidas antiguas podían conservar la posición del mapa anterior.
  if (d.scene !== destination) {
    if (!destination || WORLDS.indexOf(d.scene) !== d.chapter - 2) return null;
    d.scene = destination;
    d.pos = null;
  }
  return validPosition(d) && validProgress(d) && validMemories(d) ? d : null;
}

export const SaveSystem = {
  read(n) { return safe(() => parseSlot(this.raw(n))); },
  exists(n) { return this.raw(n) != null; },
  raw(n) { return SLOTS.includes(n) ? safe(() => localStorage.getItem(KEY(n))) ?? null : null; },

  save(n) {
    if (!SLOTS.includes(n)) return false;
    const world = GameState.world;
    const data = { ...GameState.data, savedAt: new Date().toISOString() };
    if (world?.player && world.scene.key === data.scene) {
      data.pos = { x: Math.round(world.player.x), y: Math.round(world.player.y) };
    }
    if (!write(KEY(n), data)) return false;
    GameState.activeSlot = n;
    Object.assign(GameState.data, { savedAt: data.savedAt, pos: data.pos });
    return true;
  },
  load(n) {
    const d = this.read(n);
    if (!d) return false;
    GameState.load(d);
    GameState.activeSlot = n;
    return true;
  },
  delete(n) {
    if (!SLOTS.includes(n) || !write(KEY(n), null)) return false;
    if (GameState.activeSlot === n) GameState.activeSlot = null;
    return true;
  },
  autosave() { if (GameState.activeSlot && !GameState.testMode) this.save(GameState.activeSlot); },

  list() { return SLOTS.map(slot => ({ slot, data: this.read(slot) })); },
  latest() {
    const saved = this.list().filter(slot => slot.data);
    return saved.sort((a, b) => b.data.savedAt.localeCompare(a.data.savedAt))[0] || null;
  },

  summary(d) {
    if (!d) return null;
    const {chapter, playtime, corruption, bond, lostOrder, savedAt} = d;
    return {
      chapter: `Cap. ${chapter}: ${CHAPTERS[chapter]}`,
      time: fmtTime(playtime),
      corruption, bond, kept: MEMORIES.length - lostOrder.length,
      date: new Date(savedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }),
    };
  },

  // Finales ya vistos (para el menú)
  endingsSeen() {
    const ids = safe(() => JSON.parse(localStorage.getItem(ENDINGS_KEY)));
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter(id => typeof id === 'string' && Object.hasOwn(ENDINGS, id)))];
  },
  markEnding(id) {
    const seen = this.endingsSeen();
    if (!seen.includes(id)) write(ENDINGS_KEY, [...seen, id]);
  },
};
