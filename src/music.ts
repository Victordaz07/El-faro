// Música: pistas grabadas por ánimo (Calma / Puerto / Tormenta, hechas con Suno para el juego, en public/music)
// y, de respaldo o si el jugador la elige, la música procedural de siempre: acordes de fondo, arpegio y,
// con un jefe en pantalla, bajo y percusión, todo generado con Web Audio.
import { audioContext, rainUnderMusic } from './audio';
import { MUSIC_FILES } from './musicList';

type Level = 0 | 1 | 2; // 0 menú, 1 partida, 2 jefe

// La menor: Am – F – C – G (frecuencias de las fundamentales)
const PROG = [
  [220.0, 261.63, 329.63], // Am
  [174.61, 220.0, 261.63], // F
  [196.0, 261.63, 329.63], // C (inversión)
  [196.0, 246.94, 293.66], // G
];
const BASS = [110, 87.31, 130.81, 98];

let ac: AudioContext | null = null;
let out: GainNode | null = null;
let timer = 0;
let level: Level = 0;
let enabled = true;
let step = 0;
let nextT = 0;

function bpm() { return level === 2 ? 128 : level === 1 ? 96 : 72; }

export function setMusicEnabled(on: boolean) {
  enabled = on;
  procGain();
  if (rout && ac) rout.gain.setTargetAtTime(on ? REAL_VOL : 0, ac.currentTime, 0.3);
}

/** Solo música procedural (uso interno y respaldo). */
export function setMusicLevel(l: Level) { level = l; }

export function startMusic() {
  ac = audioContext();
  if (!ac || timer) return;
  out = ac.createGain();
  out.gain.value = enabled && !cur ? 0.32 : 0;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2600;
  out.connect(lp).connect(ac.destination);
  nextT = ac.currentTime + 0.1;
  timer = window.setInterval(schedule, 60);
  rout = ac.createGain();
  rout.gain.value = enabled ? REAL_VOL : 0;
  rout.connect(ac.destination);
  window.setInterval(watch, 250);
  apply();
}

function note(f: number, t: number, dur: number, type: OscillatorType, vol: number, attack = 0.02) {
  if (!ac || !out) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function kick(t: number) {
  if (!ac || !out) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + 0.25);
}

let hatBuf: AudioBuffer | null = null;
function hat(t: number, vol: number) {
  if (!ac || !out) return;
  if (!hatBuf) {
    hatBuf = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
    const d = hatBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = hatBuf;
  f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  s.connect(f).connect(g).connect(out);
  s.start(t); s.stop(t + 0.06);
}

/** Programa notas con un poco de anticipación (8 pasos por compás). */
function schedule() {
  if (!ac || !enabled || cur) { if (ac) nextT = ac.currentTime + 0.1; return; }
  const stepDur = 60 / bpm() / 2;
  while (nextT < ac.currentTime + 0.25) {
    const bar = Math.floor(step / 8) % PROG.length, s = step % 8, ch = PROG[bar];
    // Acordes de fondo al empezar cada compás
    if (s === 0) for (const f of ch) { note(f, nextT, stepDur * 8.5, 'triangle', 0.045, 0.4); note(f * 1.004, nextT, stepDur * 8.5, 'sine', 0.035, 0.6); }
    // Arpegio
    if (level >= 1) {
      const pat = [0, 1, 2, 1, 0, 2, 1, 2];
      const f = ch[pat[s]] * (s % 4 === 3 ? 2 : 1) * 2;
      note(f, nextT, stepDur * 0.9, level === 2 ? 'sawtooth' : 'square', level === 2 ? 0.018 : 0.014);
    } else if (s === 4) {
      note(ch[2] * 2, nextT, stepDur * 3, 'sine', 0.025, 0.05);
    }
    // Jefe: bajo, bombo y platillos
    if (level === 2) {
      if (s % 2 === 0) note(BASS[bar], nextT, stepDur * 1.6, 'sawtooth', 0.06);
      if (s % 4 === 0) kick(nextT);
      hat(nextT, s % 2 ? 0.05 : 0.025);
    } else if (level === 1 && s === 0) {
      note(BASS[bar], nextT, stepDur * 7, 'sine', 0.07, 0.1);
    }
    nextT += stepDur;
    step++;
  }
}

/* ---------- Pistas grabadas ---------- */
export type Mood = 'retro' | 'calma' | 'puerto' | 'tormenta' | 'codigo';
/** 'retro' = banda sonora 8 bits low-poly (dic 2026, la completa: menú, taller, mundos, modos y jefes); es la de siempre por defecto. */
export const MOODS: Mood[] = ['retro', 'calma', 'puerto', 'tormenta', 'codigo'];
/** Volumen de las pistas grabadas (vienen igualadas a -16 LUFS). */
const REAL_VOL = 0.5;
/** Segundos del fundido al cambiar de pista y al empezar otra vuelta del bucle. */
const XF = 2.5;

type Voice = { el: HTMLAudioElement; g: GainNode; src: MediaElementAudioSourceNode; key: string; loop: boolean; next: boolean; dead: boolean };
let rout: GainNode | null = null;
let mood: Mood = 'retro';
/** Lo que pidió el juego: pistas a probar en orden ('*' = seguir con la que suena), nivel procedural de respaldo y si es un jingle. */
let want: { ids: string[]; level: Level; jingle: boolean } = { ids: ['menu'], level: 0, jingle: false };
let cur: Voice | null = null;
/** En pausa: la partida queda callada debajo y suena la pista de pausa (o la de la partida, más bajita). */
let paused: Voice | null = null, pauseOn = false;
const failed = new Set<string>();

export function setMood(m: Mood) { mood = m; failed.clear(); apply(true); }
export function getMood() { return mood; }
/** ¿Existe la pista `id` en el ánimo actual? */
export function hasTrack(id: string) { return mood !== 'codigo' && !!MUSIC_FILES[mood + '-' + id]; }

/** Pide música: la primera pista de `ids` que exista en el ánimo elegido; si ninguna, la procedural de `level`.
 *  `'*'` en la lista = si ya suena una pista grabada, seguir con ella (p. ej., un jefe sin pista propia). */
export function playMusic(ids: string[], level: Level) {
  if (!want.jingle && want.level === level && want.ids.join() === ids.join()) return;
  want = { ids, level, jingle: false };
  apply();
}
/** Jingle corto (victoria / derrota): suena una vez y después silencio. Si no hay, se pasa a `then`. */
export function playJingle(id: string, then: string[] = ['menu']) {
  if (!hasTrack(id)) { playMusic(then, 0); return; }
  want = { ids: [id], level: 0, jingle: true };
  apply(true);
}
/** Pausa de la partida. */
export function setMusicPaused(p: boolean) {
  if (p === pauseOn || !ac) return;
  pauseOn = p;
  const t = ac.currentTime;
  if (p) {
    if (cur && hasTrack('pausa')) {
      paused = cur; cur = null;
      fade(paused.g, 0, 0.6); const el = paused.el; window.setTimeout(() => { if (pauseOn) el.pause(); }, 700);
      cur = voice(pick('pausa'), 'pausa', true, 0.55);
    } else if (cur) cur.g.gain.setTargetAtTime(0.35, t, 0.2);
    else if (out) out.gain.setTargetAtTime(enabled ? 0.12 : 0, t, 0.2);
  } else {
    if (paused) {
      if (cur) kill(cur);
      cur = paused; paused = null;
      cur.el.play().catch(() => {}); fade(cur.g, 1, 0.8);
    } else if (cur) cur.g.gain.setTargetAtTime(1, t, 0.3);
    procGain();
  }
}

function procGain() { rainUnderMusic(enabled); if (out && ac) out.gain.setTargetAtTime(enabled && !cur && !want.jingle ? (pauseOn ? 0.12 : 0.32) : 0, ac.currentTime, 0.4); }
/** Silencio (la música se apaga con un fundido; p. ej., mientras se apaga el faro al perder). */
export function musicSilence() { want = { ids: [], level: 0, jingle: true }; apply(true); }
function fade(g: GainNode, to: number, sec: number) {
  if (!ac) return;
  const t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + sec);
}
/** Archivo a tocar para una pista (si tiene versiones, una al azar). */
function pick(id: string) {
  const fs = (MUSIC_FILES[mood + '-' + id] || []).filter(f => !failed.has(f));
  return fs.length ? fs[Math.floor(Math.random() * fs.length)] : '';
}
function voice(file: string, key: string, loop: boolean, vol = 1): Voice | null {
  if (!ac || !rout || !file) return null;
  const el = new Audio();
  el.src = './music/' + file + '.mp4';
  el.preload = 'auto';
  el.crossOrigin = 'anonymous';
  const src = ac.createMediaElementSource(el), g = ac.createGain();
  g.gain.value = 0;
  src.connect(g).connect(rout);
  const v: Voice = { el, g, src, key, loop, next: false, dead: false };
  el.addEventListener('error', () => { failed.add(file); if (cur === v) { kill(v); cur = null; apply(true); } });
  el.addEventListener('ended', () => { if (!v.loop) { kill(v); if (cur === v) cur = null; procGain(); } });
  el.play().then(() => fade(g, vol, XF * 0.6)).catch(() => {});
  return v;
}
function kill(v: Voice, sec = XF) {
  if (v.dead) return;
  v.dead = true;
  fade(v.g, 0, sec);
  window.setTimeout(() => { v.el.pause(); v.el.removeAttribute('src'); v.el.load(); try { v.src.disconnect(); v.g.disconnect(); } catch { /* ya desconectado */ } }, sec * 1000 + 100);
}
/** Elige qué suena según lo pedido y el ánimo. */
function apply(force = false) {
  if (!ac || !rout) return;
  let id = '';
  if (mood !== 'codigo') for (const c of want.ids) {
    if (c === '*') { if (cur && !cur.dead && cur.key !== 'pausa') { id = cur.key; break; } continue; }
    if (MUSIC_FILES[mood + '-' + c] && pick(c)) { id = c; break; }
  }
  if (paused && !pauseOn) paused = null;
  if (id && cur && !cur.dead && cur.key === id && !force) { procGain(); return; }
  if (pauseOn && paused) { kill(paused, 0.3); paused = null; }
  if (cur) { kill(cur); cur = null; }
  level = want.level;
  if (id) cur = voice(pick(id), id, !want.jingle);
  procGain();
}
/** Bucles: antes de que termine la vuelta empieza otra (o la otra versión) con un fundido. */
function watch() {
  const v = cur;
  if (!v || v.dead || !v.loop || v.next || pauseOn) return;
  const d = v.el.duration;
  if (!isFinite(d) || d <= 0 || d - v.el.currentTime > XF + 0.3) return;
  v.next = true;
  kill(v);
  cur = voice(pick(v.key) || v.el.src.split('/').pop()!.replace('.mp4', ''), v.key, true);
}
