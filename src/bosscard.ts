/**
 * Tarjeta animada de jefe (entrada / apuro / derrota): capas con parallax, el personaje que respira
 * y partículas del mundo, todo por código sobre imágenes quietas (como el menú). Usa el elemento
 * `#bossart` del escenario. Las imágenes van en `assets/art/jefes-escenas/` (ver docs/jefes-cinematicas-arte.md);
 * mientras no existan, el personaje es el retrato pintado del jefe.
 */
import { L } from './i18n';
import { sceneArt, sceneBg } from './art';

export type CardMoment = 'entrada' | 'apuro' | 'derrota';
const KIND: Record<string, string> = { bahia: 'kraken', arrecife: 'cangrejo', helado: 'serpiente', volcan: 'titan', abismo: 'leviatan', naufragios: 'hidra', tormenta: 'tormenta', asedio: 'capitan', mega: 'megabarco' };

/** Frases [es, en] de cada jefe en cada momento (el texto nunca va dentro de la imagen). */
const LINES: Record<string, Record<CardMoment, [string, string]>> = {
  capitan: {
    entrada: ['¡Ese faro será mío antes de que termine la noche!', 'That lighthouse will be mine before the night is over!'],
    apuro: ['¡No permitiré que un simple farero me derrote!', "I won't be beaten by a mere lighthouse keeper!"],
    derrota: ['¡Maldición! ¡Retirada!', 'Curses! Retreat!'],
  },
  kraken: {
    entrada: ['Algo enorme despierta…', 'Something huge awakens…'],
    apuro: ['¡Mis tentáculos!', 'My tentacles!'],
    derrota: ['Hasta la vista, farero…', 'See you, keeper…'],
  },
  cangrejo: {
    entrada: ['¡Inclínense ante el rey!', 'Bow before the king!'],
    apuro: ['¡Mi caparazón!', 'My shell!'],
    derrota: ['¡Mi corona…!', 'My crown…!'],
  },
  serpiente: {
    entrada: ['El invierno llegó al faro.', 'Winter has reached the lighthouse.'],
    apuro: ['¡Se rompen mis cristales!', 'My crystals are breaking!'],
    derrota: ['Me deshago como la nieve…', 'I melt away like snow…'],
  },
  titan: {
    entrada: ['¡La montaña despierta!', 'The mountain awakens!'],
    apuro: ['¡Mi núcleo arde!', 'My core is burning!'],
    derrota: ['Qué frío…', 'So cold…'],
  },
  megabarco: {
    entrada: ['¡Todos los cañones, apunten al faro!', 'All cannons, aim at the lighthouse!'],
    apuro: ['¡Nuestras armas! ¡Se están rompiendo!', 'Our guns! They are breaking!'],
    derrota: ['¡Abandonen el barco!', 'Abandon ship!'],
  },
  hidra: {
    entrada: ['Corta una cabeza… y crecerán otras.', 'Cut one head… and more will grow.'],
    apuro: ['¡Mis cabezas! ¡Todas a la vez no!', 'My heads! Not all at once!'],
    derrota: ['Vuelvo a los pecios…', 'Back to the wrecks…'],
  },
  tormenta: {
    entrada: ['Llegaste al ojo de la tormenta, farero.', 'You reached the eye of the storm, keeper.'],
    apuro: ['¡Mis orbes! ¡El cielo se calma!', 'My orbs! The sky grows calm!'],
    derrota: ['Los siete mares… vuelven a ser tuyos.', 'The seven seas… are yours again.'],
  },
  leviatan: {
    entrada: ['Algo te observa desde la oscuridad.', 'Something watches you from the dark.'],
    apuro: ['¡Mi luz se agota!', 'My light is fading!'],
    derrota: ['La luz se apaga…', 'The light goes out…'],
  },
};

type Fx = 'bubbles' | 'snow' | 'ember';
const THEME: Record<string, { a: string; b: string; col: string; fx: Fx }> = {
  bahia: { a: '#2a8c9c', b: '#5b3a8c', col: '255,255,255', fx: 'bubbles' },
  arrecife: { a: '#1fa89a', b: '#d8566a', col: '255,255,255', fx: 'bubbles' },
  helado: { a: '#7fc8ff', b: '#7b6bd6', col: '235,248,255', fx: 'snow' },
  volcan: { a: '#e8561f', b: '#4a1f2a', col: '255,170,70', fx: 'ember' },
  abismo: { a: '#1c3f8f', b: '#12082e', col: '127,233,255', fx: 'bubbles' },
  naufragios: { a: '#2f8f56', b: '#1d3a2a', col: '200,255,170', fx: 'bubbles' },
  tormenta: { a: '#5a6ad8', b: '#1a1c3c', col: '210,220,255', fx: 'bubbles' },
  mega: { a: '#ff7a3a', b: '#3a2a5c', col: '255,190,110', fx: 'ember' },
  asedio: { a: '#ff9a4a', b: '#5b3a8c', col: '255,200,120', fx: 'ember' },
};

interface P { x: number; y: number; vx: number; vy: number; r: number; ph: number }
let built = false, active = false, fx: Fx = 'bubbles', col = '255,255,255';
let el: HTMLElement, bg: HTMLElement, img: HTMLImageElement, cv: HTMLCanvasElement, quote: HTMLElement, ctx: CanvasRenderingContext2D | null;
let parts: P[] = [], clock = 0, hideIn = 0;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function build() {
  if (built) return;
  built = true;
  el = document.getElementById('bossart')!;
  img = el.querySelector('img')!;
  bg = document.createElement('div'); bg.className = 'bcbg';
  cv = document.createElement('canvas'); cv.className = 'bcfx';
  quote = document.createElement('div'); quote.className = 'bcq';
  el.insertBefore(bg, img);
  el.append(cv, quote);
  ctx = cv.getContext('2d');
}

function spawn(first: boolean): P {
  const w = cv.width, h = cv.height;
  const up = fx !== 'snow';
  return {
    x: Math.random() * w,
    y: first ? Math.random() * h : (up ? h + 6 : -6),
    vx: (Math.random() - 0.5) * (fx === 'snow' ? 14 : 8),
    vy: (up ? -1 : 1) * (fx === 'ember' ? 34 + Math.random() * 40 : 14 + Math.random() * 26) * (h / 300),
    r: (fx === 'ember' ? 1 + Math.random() * 1.8 : 1.4 + Math.random() * 3) * (w / 220),
    ph: Math.random() * 6.28,
  };
}

/** Muestra la tarjeta del jefe de la zona. `fallback` = retrato pintado si aún no hay escena. */
/** `dur` > 0: se oculta sola a esos segundos (apuro y derrota salen en plena partida). */
/** `bgZone` = escenario distinto al de la zona (la Costa usa `fondo-costa` con el jefe de su mundo). */
export function showBossCard(zoneId: string, moment: CardMoment, fallback: string | null, dur = 0, bgZone?: string): boolean {
  build();
  const kind = KIND[zoneId], th = THEME[zoneId];
  if (!kind || !th) return false;
  const scene = sceneArt(kind, moment);
  const url = scene || fallback;
  if (!url) return false;
  img.src = url;
  el.classList.toggle('scene', !!scene);
  el.dataset.m = moment;
  const bgUrl = sceneBg(bgZone || zoneId);
  bg.style.backgroundImage = bgUrl ? `url(${bgUrl})` : '';
  bg.classList.toggle('paint', !!bgUrl);
  el.style.setProperty('--ca', th.a); el.style.setProperty('--cb', th.b);
  const [es, en] = LINES[kind][moment];
  quote.textContent = '«' + L(es, en) + '»';
  fx = th.fx; col = th.col;
  hideIn = dur;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  // Partículas (en pantallas con «reducir movimiento» no hay)
  if (calm()) { active = false; cv.style.display = 'none'; return true; }
  cv.style.display = '';
  cv.width = el.clientWidth || 200; cv.height = el.clientHeight || 250;
  parts = Array.from({ length: 26 }, () => spawn(true));
  clock = 0; active = true;
  return true;
}

export function hideBossCard() {
  if (!built) return;
  el.classList.remove('on'); active = false;
}

/** Avanza y dibuja las partículas (se llama desde el bucle del juego). */
export function tickBossCard(dt: number) {
  if (hideIn > 0) { hideIn -= dt; if (hideIn <= 0) hideBossCard(); }
  if (!active || !ctx) return;
  clock += dt;
  const w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = fx === 'ember' ? 'lighter' : 'source-over';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    p.x += (p.vx + Math.sin(clock * 1.6 + p.ph) * 6) * dt; p.y += p.vy * dt;
    if (p.y < -8 || p.y > h + 8 || p.x < -8 || p.x > w + 8) { parts[i] = spawn(false); continue; }
    const a = fx === 'ember' ? 0.45 + 0.4 * Math.sin(clock * 6 + p.ph) : 0.5;
    ctx.beginPath();
    ctx.fillStyle = `rgba(${col},${Math.max(0.1, a)})`;
    ctx.arc(p.x, p.y, p.r, 0, 6.283);
    ctx.fill();
    if (fx === 'bubbles') { ctx.strokeStyle = `rgba(${col},0.55)`; ctx.lineWidth = 1; ctx.stroke(); }
  }
}
