// Web Audio local. Música, ambiente y efectos comparten una salida con silencio general.
import { CODAS, frequency, measure, THEMES } from './Score.js';

const MUSIC = [0.78, 0.37, 0];
const STEPS = {
  Home: [118, 650, 0.07],
  Forest: [82, 2600, 0.105],
  Sanctuary: [165, 1250, 0.065],
};

function gain(ctx, output, volume) {
  const node = ctx.createGain();
  node.gain.value = volume;
  node.connect(output);
  return node;
}

function fade(param, value, now, seconds) {
  param.cancelScheduledValues(now);
  param.setTargetAtTime(value, now, seconds);
}

function connectPan(source, output, pan) {
  const ctx = source.context;
  if (!pan || !ctx.createStereoPanner) return source.connect(output);
  const stereo = ctx.createStereoPanner();
  stereo.pan.value = pan;
  source.connect(stereo);
  stereo.connect(output);
}

// Frecuencia inicial, final, duración, onda y volumen de los efectos simples.
const TONES = {
  select: [520, 700, 0.07, 'square', 0.05],
  confirm: [440, 880, 0.12, 'square', 0.07],
  back: [500, 300, 0.09, 'square', 0.05],
  error: [180, 120, 0.15, 'sawtooth', 0.07],
  pick: [660, 1320, 0.25, 'triangle', 0.1],
  restore: [300, 900, 0.5, 'sine', 0.1],
  door: [110, 70, 0.3, 'square', 0.08],
};

class AudioSys {
  enabled = true;
  ready = false;
  theme = 'Menu';
  level = 1;
  musicMode = 0;
  dialogue = false;
  timer = null;

  // El primer gesto también funciona al entrar directamente en un capítulo.
  listen(game) {
    const unlock = () => this.init();
    const visibility = () => {
      if (!this.ready) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else unlock();
    };
    window.addEventListener('keydown', unlock, true);
    window.addEventListener('pointerdown', unlock, true);
    document.addEventListener('visibilitychange', visibility);
    game.events.once('destroy', () => {
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('visibilitychange', visibility);
      this.dispose();
    });
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.buildMixer();
      this.ready = true;
      this.restart();
    } catch (error) {
      console.warn('[UMBRA] audio no disponible', error);
      this.dispose();
    }
  }

  buildMixer() {
    const c = this.ctx;
    this.master = gain(c, c.destination, this.enabled ? 0.55 : 0);
    this.music = gain(c, this.master, this.musicVolume());
    this.delay = c.createDelay(1);
    this.delay.delayTime.value = 0.34;
    const feedback = gain(c, this.delay, 0.22);
    this.delay.connect(feedback);
    this.delay.connect(this.music);
    this.send = gain(c, this.delay, 0.32);
    this.noiseBuf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
    const samples = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  dispose() {
    clearTimeout(this.timer);
    this.timer = null;
    this.ready = false;
    this.ctx?.close().catch(() => {});
    this.voices = null;
    this.ctx = null;
  }

  setEnabled(value) {
    this.enabled = value;
    if (!this.ready) return;
    fade(this.master.gain, value ? 0.55 : 0, this.ctx.currentTime, 0.008);
    this.restart();
  }

  musicVolume() {
    return MUSIC[this.musicMode] * (this.dialogue ? 0.48 : 1);
  }

  mix(dialogue) {
    this.dialogue = dialogue;
    const seconds = dialogue || this.musicMode === 2 ? 0.06 : 0.2;
    if (this.ready) fade(this.music.gain, this.musicVolume(), this.ctx.currentTime, seconds);
  }

  cycleMusic() {
    this.musicMode = (this.musicMode + 1) % MUSIC.length;
    this.mix(this.dialogue);
    if (this.musicMode === 0 && this.enabled && this.ready) this.restart();
  }

  setScene(theme, level) {
    if (!Object.hasOwn(THEMES, theme)) return;
    const changed = theme !== this.theme;
    this.theme = theme;
    this.level = level;
    if (changed) this.restart();
  }

  setLevel(level) {
    this.level = level;
  }

  restart() {
    clearTimeout(this.timer);
    this.timer = null;
    this.lastStep = null;
    this.index = 0;
    if (!this.ready) return;
    if (this.voices) fade(this.voices.gain, 0, this.ctx.currentTime, 0.09);
    if (!this.enabled) return;
    this.voices = gain(this.ctx, this.music, 1);
    this.voices.connect(this.send);
    this.next = this.ctx.currentTime + 0.035;
    this.schedule();
  }

  // Programar solo el próximo tramo evita ráfagas al volver de una pestaña inactiva.
  schedule() {
    const now = this.ctx.currentTime;
    if (this.next < now) this.next = now + 0.025;
    if (this.next <= now + 0.16) {
      const { notes, beat } = measure(this.theme, this.index, this.level);
      if (this.musicMode !== 2) {
        for (const note of notes) this.playNote(this.next, ...note);
      }
      this.ambience(this.index, this.next);
      this.index++;
      this.next += beat;
    }
    this.timer = setTimeout(() => this.schedule(), 95);
  }

  phrase(pitches) {
    if (!this.ready || !this.enabled || this.musicMode === 2) return;
    const start = this.ctx.currentTime + 0.02;
    pitches.forEach((pitch, i) => this.playNote(start + i * 0.36, pitch, 'sine', 0.17, 2, 0));
    this.next = start + pitches.length * 0.36 + 1;
  }

  coda() {
    if (Object.hasOwn(CODAS, this.theme)) this.phrase(CODAS[this.theme]);
  }

  playNote(time, midi, wave, peak, duration, pan) {
    const c = this.ctx;
    const oscillator = c.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.value = frequency(midi);
    const envelope = c.createGain();
    const attack = midi < 55 ? 0.18 : 0.018;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(peak, time + attack);
    envelope.gain.exponentialRampToValueAtTime(peak * 0.28, time + duration * 0.42);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope);
    connectPan(envelope, this.voices, pan);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
  }

  ambience(index, time) {
    if (this.theme === 'Home') {
      if (Math.random() < 0.55) this.noise(0.08, 2300, 1, 0.045, -0.12, time);
      if (index % 4 === 0) this.noise(1.9, 330, 0.7, 0.07, -0.1, time);
    } else if (this.theme === 'Forest' && index % 5 === 0) {
      this.noise(2.4, 820 - this.level * 140, 1.4, 0.115, index % 2 ? -0.55 : 0.55, time);
    } else if (this.theme === 'Sanctuary' && index % 8 === 3) {
      this.noise(1.8, 1100, 12, 0.095, 0.44, time);
    }
  }

  footstep(player, moving) {
    if (!this.ready || !this.enabled || !moving) {
      this.lastStep = null;
      return;
    }
    const { x, y } = player;
    if (!this.lastStep) this.lastStep = { x, y };
    const distance = Math.hypot(x - this.lastStep.x, y - this.lastStep.y);
    if (distance < 16) return;
    this.lastStep.x = x;
    this.lastStep.y = y;
    const [pitch, surface, volume] = STEPS[this.theme] || STEPS.Home;
    this.tone(pitch, pitch * 0.55, 0.084, 'sine', 0.047);
    this.noise(0.082, surface, 1.2, volume, 0.08);
  }

  // —— efectos ——
  tone(f1, f2, dur, type = 'square', vol = 0.1) {
    if (!this.ready || !this.enabled) return;
    const c = this.ctx,
      t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  noise(dur, freq, q, vol, pan = 0, time) {
    if (!this.ready || !this.enabled) return;
    const c = this.ctx,
      t = time ?? c.currentTime,
      s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.4);
    g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f);
    f.connect(g);
    connectPan(g, this.master, pan);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  }

  sfx(name) {
    if (Object.hasOwn(TONES, name)) return this.tone(...TONES[name]);
    switch (name) {
      case 'lose':
        this.tone(700, 80, 0.7, 'sawtooth', 0.09);
        this.noise(0.7, 900, 1, 0.12);
        break;
      case 'magic':
        this.tone(120, 900, 0.5, 'sawtooth', 0.07);
        this.tone(240, 1500, 0.6, 'sine', 0.07);
        this.noise(0.6, 1800, 2, 0.12);
        break;
      case 'morph':
        this.tone(80, 40, 1.0, 'sawtooth', 0.12);
        this.noise(1, 400, 0.7, 0.14);
        break;
      case 'break':
        this.noise(0.5, 2500, 0.8, 0.2);
        this.tone(300, 60, 0.4, 'square', 0.08);
        break;
    }
  }
  blip(pitch = 1) {
    this.tone(260 * pitch, 240 * pitch, 0.035, 'triangle', 0.034);
  }
  whisper() {
    this.noise(1.4 + Math.random(), 2200 + Math.random() * 1500, 6, 0.09, Math.random() * 2 - 1);
  }
}

export const AudioSystem = new AudioSys();
