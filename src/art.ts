// Arte importado: isla, faro, torretas y jefes renderizados desde modelos 3D, fondo del
// menú y retratos de jefes. Si una imagen no carga, el juego usa el dibujo por código.
import menuUrl from '../assets/art/menu-fondo.webp';
import menuFaroUrl from '../assets/art/menu-faro.webp';
import krakenUrl from '../assets/art/jefe-kraken.webp';
import reyUrl from '../assets/art/jefe-rey-cangrejo.webp';
import serpienteUrl from '../assets/art/jefe-serpiente-hielo.webp';
import titanUrl from '../assets/art/jefe-titan-magma.webp';
import leviatanUrl from '../assets/art/jefe-leviatan.webp';
import hidraUrl from '../assets/art/jefe-hidra-kelp.webp';
import tormentaUrl from '../assets/art/jefe-senor-tormenta.webp';

/* Carga del arte (Fase 1): las imágenes son archivos aparte, ya no van dentro del HTML.
   Para que el menú salga rápido, no se piden todas a la vez: se ponen en fila y se bajan de
   a pocas (`LOAD_AT_ONCE`) cuando el menú ya está pintado. Si el juego pide una que aún no
   llegó (`ready()`), se adelanta. Mientras no está, se usa el dibujo por código, como siempre. */
const LOAD_AT_ONCE = 6;
const waiting: HTMLImageElement[] = [];
const srcOf = new WeakMap<HTMLImageElement, string>();
let inFlight = 0, started = false;
function begin(i: HTMLImageElement) {
  const src = srcOf.get(i);
  if (!src) return;
  srcOf.delete(i);
  inFlight++;
  const done = () => { inFlight--; pump(); };
  i.addEventListener('load', done, { once: true });
  i.addEventListener('error', done, { once: true });
  i.src = src;
}
function pump() {
  if (!started) return;
  while (inFlight < LOAD_AT_ONCE && waiting.length) begin(waiting.shift()!);
}
/** Empieza a bajar el arte en fila (main.ts lo llama cuando el menú ya se ve). */
export function startArtLoading() {
  if (started) return;
  started = true;
  pump();
}
/** Cuántas imágenes faltan por bajar (para la barra de carga). */
export const artPending = () => waiting.length + inFlight;
function img(src: string) {
  const i = new Image();
  i.decoding = 'async';
  srcOf.set(i, src);
  waiting.push(i);
  return i;
}

export const menuArt = menuUrl;
export const menuFaroArt = menuFaroUrl;
/** Retrato por zona (id de zona → imagen). Las zonas sin retrato no lo muestran. */
export const bossArt: Record<string, string> = {
  bahia: krakenUrl,
  arrecife: reyUrl,
  helado: serpienteUrl,
  volcan: titanUrl,
  abismo: leviatanUrl,
  naufragios: hidraUrl,
  tormenta: tormentaUrl,
};
export const ready = (i: HTMLImageElement) => {
  if (srcOf.has(i)) { const k = waiting.indexOf(i); if (k >= 0) waiting.splice(k, 1); begin(i); return false; }
  return i.complete && i.naturalWidth > 0;
};

/* ---------- Enemigos renderizados desde modelos 3D ---------- */
import cangrejoUrl from '../assets/art/enemigos/cangrejo.webp';
import medusaUrl from '../assets/art/enemigos/medusa.webp';
import anguilaUrl from '../assets/art/enemigos/anguila.webp';
import pezGloboUrl from '../assets/art/enemigos/pez-globo.webp';
import tortugaUrl from '../assets/art/enemigos/tortuga.webp';
import ermitanoUrl from '../assets/art/enemigos/ermitano.webp';
import sardinaUrl from '../assets/art/enemigos/sardina.webp';
import caballitoUrl from '../assets/art/enemigos/caballito.webp';
import estrellaUrl from '../assets/art/enemigos/estrella.webp';
import langostaUrl from '../assets/art/enemigos/langosta.webp';
import pezLeonUrl from '../assets/art/enemigos/pez-leon.webp';
import narvalUrl from '../assets/art/enemigos/narval.webp';
import focaUrl from '../assets/art/enemigos/foca.webp';
import pezIgneoUrl from '../assets/art/enemigos/pez-igneo.webp';
import tortugaVolcUrl from '../assets/art/enemigos/tortuga-volcanica.webp';
import rapeUrl from '../assets/art/enemigos/rape.webp';
import ghostUrl from '../assets/art/enemigos/medusa-fantasma.webp';
import dragonAlgasUrl from '../assets/art/enemigos/dragon-algas.webp';
import marineroUrl from '../assets/art/enemigos/marinero.webp';
import rayaUrl from '../assets/art/enemigos/raya.webp';
import tiburonUrl from '../assets/art/enemigos/tiburon.webp';
import sheetMeta from '../assets/art/enemigos/meta.json';

export interface Sheet {
  img: HTMLImageElement;
  px: number; dirs: number; frames: number; ox: number; oy: number; ppu: number;
  /** Largo del modelo (1.0) en múltiplos del radio de la criatura. */
  len: number;
  /** Cuadros de animación por segundo. */
  fps: number;
}
// fps pensado para 4 cuadros: las hojas del bestiario v3 traen 6 (clip Idle), así que se escala para que el ciclo dure lo mismo
const mk = (url: string, key: keyof typeof sheetMeta, len: number, fps: number): Sheet => ({ img: img(url), ...sheetMeta[key], len, fps: fps * sheetMeta[key].frames / 4 });
const SHEETS: Record<string, Sheet> = {
  crab: mk(cangrejoUrl, 'cangrejo', 2.8, 6), // Bestiario 01: clip Swim de 1 s en 8 cuadros (6 = 1.5 ciclos/s)
  jelly: mk(medusaUrl, 'medusa', 2.7, 4), // Bestiario 01: fps 4 = el clip Swim a su ritmo (1 ciclo/s)
  mini: mk(medusaUrl, 'medusa', 2.9, 5),
  eel: mk(anguilaUrl, 'anguila', 5.2, 6), // nado en S horneado por código (22 dic): 8 cuadros, ciclo de 0.67 s
  puffer: mk(pezGloboUrl, 'pez-globo', 2.5, 6),
  turtle: mk(tortugaUrl, 'tortuga', 2.8, 4),
  hermit: mk(ermitanoUrl, 'ermitano', 2.9, 6),
  sardine: mk(sardinaUrl, 'sardina', 3.2, 12),
  // Criaturas de los mundos (modelos V2)
  seahorse: mk(caballitoUrl, 'caballito', 2.6, 8),
  star: mk(estrellaUrl, 'estrella', 2.8, 4),
  starlet: mk(estrellaUrl, 'estrella', 2.8, 5),
  lobster: mk(langostaUrl, 'langosta', 3.0, 8),
  lionfish: mk(pezLeonUrl, 'pez-leon', 3.0, 7),
  narwhal: mk(narvalUrl, 'narval', 3.6, 6),
  seal: mk(focaUrl, 'foca', 3.0, 6),
  firefish: mk(pezIgneoUrl, 'pez-igneo', 2.8, 7),
  volturtle: mk(tortugaVolcUrl, 'tortuga-volcanica', 2.9, 4),
  angler: mk(rapeUrl, 'rape', 2.8, 6),
  ghost: mk(ghostUrl, 'medusa-fantasma', 2.7, 5),
  // Mares 6 y 7
  kelpdragon: mk(dragonAlgasUrl, 'dragon-algas', 3.1, 4),
  drowned: mk(marineroUrl, 'marinero', 2.7, 5),
  ray: mk(rayaUrl, 'raya', 3.1, 6),
  shark: mk(tiburonUrl, 'tiburon', 3.5, 5),
};
/** Hoja de sprites lista para un tipo de criatura, o null para usar el dibujo por código. */
/* Bestiario 01 (piloto, 22 dic): hojas de acciones (ataque, golpe y muerte, 10 cuadros; orden en anim.ts) de los
   modelos con clips nuevos. No entran en la fila de carga: cada una se pide la primera vez que su especie sale en una
   partida (`actFor`), así no ocupa memoria si esa criatura no está. Mientras no llega, la postura por código de siempre. */
import accMeta from '../assets/art/enemigos/acciones/meta.json';
import accCangrejoUrl from '../assets/art/enemigos/acciones/cangrejo.webp';
import accMedusaUrl from '../assets/art/enemigos/acciones/medusa.webp';
import accTiburonUrl from '../assets/art/enemigos/acciones/tiburon.webp';
import accDragonUrl from '../assets/art/enemigos/acciones/dragon-algas.webp';
import accB0 from '../assets/art/enemigos/acciones/sardina.webp';
import accB1 from '../assets/art/enemigos/acciones/anguila.webp';
import accB2 from '../assets/art/enemigos/acciones/pez-globo.webp';
import accB3 from '../assets/art/enemigos/acciones/tortuga.webp';
import accB4 from '../assets/art/enemigos/acciones/ermitano.webp';
import accB5 from '../assets/art/enemigos/acciones/caballito.webp';
import accB6 from '../assets/art/enemigos/acciones/estrella.webp';
import accB7 from '../assets/art/enemigos/acciones/langosta.webp';
import accB8 from '../assets/art/enemigos/acciones/pez-leon.webp';
import accB9 from '../assets/art/enemigos/acciones/narval.webp';
import accB10 from '../assets/art/enemigos/acciones/foca.webp';
import accB11 from '../assets/art/enemigos/acciones/pez-igneo.webp';
import accB12 from '../assets/art/enemigos/acciones/tortuga-volcanica.webp';
import accB13 from '../assets/art/enemigos/acciones/rape.webp';
import accB14 from '../assets/art/enemigos/acciones/medusa-fantasma.webp';
import accB15 from '../assets/art/enemigos/acciones/marinero.webp';
import accB16 from '../assets/art/enemigos/acciones/raya.webp';
const ACT_SRC: Record<string, [string, keyof typeof accMeta]> = {
  sardine: [accB0, 'sardina'],
  eel: [accB1, 'anguila'],
  puffer: [accB2, 'pez-globo'],
  turtle: [accB3, 'tortuga'],
  hermit: [accB4, 'ermitano'],
  seahorse: [accB5, 'caballito'],
  star: [accB6, 'estrella'],
  starlet: [accB6, 'estrella'],
  lobster: [accB7, 'langosta'],
  lionfish: [accB8, 'pez-leon'],
  narwhal: [accB9, 'narval'],
  seal: [accB10, 'foca'],
  firefish: [accB11, 'pez-igneo'],
  volturtle: [accB12, 'tortuga-volcanica'],
  angler: [accB13, 'rape'],
  ghost: [accB14, 'medusa-fantasma'],
  drowned: [accB15, 'marinero'],
  ray: [accB16, 'raya'],
  crab: [accCangrejoUrl, 'cangrejo'], jelly: [accMedusaUrl, 'medusa'], mini: [accMedusaUrl, 'medusa'],
  shark: [accTiburonUrl, 'tiburon'], kelpdragon: [accDragonUrl, 'dragon-algas'],
};
/** Hojas cuyo nado es el clip Swim de Bestiario 01 (anim.ts calma su andar por código). Por tipo de hoja, no de criatura. */
export const CLIP_SWIM = new Set(Object.keys(ACT_SRC));
const actSheets = new Map<string, Sheet>();
/** Hoja de acciones de una hoja de criatura (`crab`, `jelly`…), o null si no tiene o aún no llegó (la primera llamada la pide). */
export function resetActionSheets() { actSheets.clear(); }
export function actFor(type: string): Sheet | null {
  const src = ACT_SRC[type];
  if (!src) return null;
  // Caché compartida por modelo. Renovar solo al cambiar de partida.
  let s = actSheets.get(src[1]);
  if (!s) {
    const i = new Image(); i.decoding = 'async'; i.src = src[0];
    s = { img: i, ...accMeta[src[1]], len: SHEETS[type].len, fps: 0 };
    actSheets.set(src[1], s);
  }
  return s.img.complete && s.img.naturalWidth > 0 ? s : null;
}

export function sheetFor(type: string): Sheet | null {
  const s = SHEETS[type] || (type === 'pirate' || type === 'captain' || type === 'raider' || type === 'mega' ? BARCOS[type] : undefined);
  return s && ready(s.img) ? s : null;
}

/* ---------- Fase 2: isla, faro, torretas, red, arpón y jefes (desde modelos 3D) ---------- */
import f2 from '../assets/art/fase2/meta.json';
import islaUrl from '../assets/art/fase2/isla.webp';
import faroUrl from '../assets/art/fase2/faro.webp';
import redUrl from '../assets/art/fase2/red.webp';
import arponUrl from '../assets/art/fase2/arpon.webp';
import tABaseUrl from '../assets/art/fase2/torreta-arponero-base.webp';
import tAUrl from '../assets/art/fase2/torreta-arponero.webp';
import tRBaseUrl from '../assets/art/fase2/torreta-lanzarredes-base.webp';
import tRUrl from '../assets/art/fase2/torreta-lanzarredes.webp';
import tNBaseUrl from '../assets/art/fase2/torreta-ancla-base.webp';
import tNUrl from '../assets/art/fase2/torreta-ancla.webp';
import bKraken from '../assets/art/fase2/jefe-kraken.webp';
import bRey from '../assets/art/fase2/jefe-rey-cangrejo.webp';
import bSerpiente from '../assets/art/fase2/jefe-serpiente-hielo.webp';
import bTitan from '../assets/art/fase2/jefe-titan-magma.webp';
import bLeviatan from '../assets/art/fase2/jefe-leviatan.webp';

/** Imagen fija con su punto de anclaje (o = origen del mundo) en píxeles y su escala:
 *  k = píxeles del juego por píxel de imagen. */
export interface Still { img: HTMLImageElement; w: number; h: number; ox: number; oy: number; k: number; lamp?: number[] }
const still = (url: string, m: { w: number; h: number; o: number[]; lamp?: number[] }, k: number): Still => ({ img: img(url), w: m.w, h: m.h, ox: m.o[0], oy: m.o[1], k, lamp: m.lamp });
export const islaArt = still(islaUrl, f2.isla, 1 / f2.ppu);
export const faroArt = still(faroUrl, f2.faro, 1 / f2.ppu);
/** Faros con modelo propio (`assets/art/fase2/faro-<id>.webp` + su entrada en meta.json, horneados por bake-faros.py; mismo encuadre y ancla de luz que `faroArt`). Los que no tienen son el clásico recoloreado. */
const FARO_URL = import.meta.glob('../assets/art/fase2/faro-*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const FARO_OWN: Record<string, Still> = {};
for (const [k, url] of Object.entries(FARO_URL)) {
  const id = k.split('/').pop()!.replace(/^faro-|\.webp$/g, '');
  const m = (f2 as unknown as Record<string, { w: number; h: number; o: number[]; lamp?: number[] }>)['faro-' + id];
  if (m) FARO_OWN[id] = still(url, m, 1 / f2.ppu);
}
export const faroOwn = (id?: string): Still | null => (id && FARO_OWN[id]) || null;
/** Red: k para un diámetro de 1 px del juego (se multiplica por el diámetro deseado). */
export const redArt = still(redUrl, f2.red, 1 / f2.red.ppu);
/** Arpón: k para un largo de 1 px del juego. */
export const arponArt = still(arponUrl, f2.arpon, 1 / f2.arpon.ppu);

export interface TurretArt { base: HTMLImageElement; head: HTMLImageElement; px: number; dirs: number; frames: number; ox: number; oy: number; k: number }
const tur = (b: string, h: string, m: typeof f2.tA): TurretArt => ({ base: img(b), head: img(h), px: m.px, dirs: m.dirs, frames: m.frames, ox: m.ox, oy: m.oy, k: (40 * m.scale) / m.ppu });
const TURRET_ART = { tA: tur(tABaseUrl, tAUrl, f2.tA), tR: tur(tRBaseUrl, tRUrl, f2.tR), tN: tur(tNBaseUrl, tNUrl, f2.tN) };
export function turretArt(k: 'tA' | 'tR' | 'tN'): TurretArt | null {
  const t = TURRET_ART[k];
  return ready(t.base) && ready(t.head) ? t : null;
}

const BOSS_URL: Record<string, string> = { bahia: bKraken, arrecife: bRey, helado: bSerpiente, volcan: bTitan, abismo: bLeviatan };
const BOSS_SHEETS: Record<string, Sheet> = {};
/** Hoja de sprites del jefe de una zona (se carga solo cuando hace falta). */
export function bossSheet(zone: string): Sheet | null {
  let s = BOSS_SHEETS[zone];
  if (!s) {
    const m = (f2.jefes as Record<string, { px: number; dirs: number; frames: number; ox: number; oy: number; ppu: number }>)[zone];
    if (!m || !BOSS_URL[zone]) return null;
    s = BOSS_SHEETS[zone] = { img: img(BOSS_URL[zone]), ...m, len: 2.7, fps: 5 };
  }
  return ready(s.img) ? s : null;
}

/* ---------- Barcos y objetos de los modos nuevos (desde modelos 3D, ver tools/glb-sprite/bake-barcos.py) ---------- */
import barcosMeta from '../assets/art/barcos/meta.json';
import bGuerraUrl from '../assets/art/barcos/barco-guerra.webp';
import bJugadorUrl from '../assets/art/barcos/barco-jugador.webp';
import bJugadorVelasUrl from '../assets/art/barcos/barco-jugador-velas.webp';
import bJugadorCanonUrl from '../assets/art/barcos/barco-jugador-canon.webp';
import bSuministrosUrl from '../assets/art/barcos/barco-suministros.webp';
import bPirataUrl from '../assets/art/barcos/barco-pirata.webp';
import bCapitanUrl from '../assets/art/barcos/barco-capitan.webp';
import bMegaUrl from '../assets/art/barcos/barco-mega.webp';
import bMegaCascoUrl from '../assets/art/barcos/barco-mega-casco.webp';
import bMegaArmasUrl from '../assets/art/barcos/barco-mega-armas.webp';
import bAbordadorUrl from '../assets/art/barcos/barco-abordador.webp';
import bGaleonUrl from '../assets/art/barcos/barco-galeon.webp';
import fTravesiaUrl from '../assets/art/barcos/faro-travesia.webp';
import oBarrilUrl from '../assets/art/barcos/objeto-barril.webp';
import oRestosUrl from '../assets/art/barcos/objeto-restos.webp';
import oCofreUrl from '../assets/art/barcos/objeto-cofre.webp';

const mkB = (url: string, key: keyof typeof barcosMeta, len: number, fps: number): Sheet => ({ img: img(url), ...barcosMeta[key], len, fps });
/** Barcos y objetos sueltos: len = largo del modelo en píxeles del juego (no en radios). */
const BARCOS: Record<string, Sheet> = {
  // Barco del jugador en 3 capas: casco/cubierta, aparejo (velas que se mecen) y cañón giratorio (se apunta aparte)
  jugador: mkB(bJugadorUrl, 'barco-jugador', 72, 6),
  jugadorVelas: mkB(bJugadorVelasUrl, 'barco-jugador-velas', 72, 3),
  jugadorCanon: mkB(bJugadorCanonUrl, 'barco-jugador-canon', 72, 1),
  suministros: mkB(bSuministrosUrl, 'barco-suministros', 54, 6),
  pirate: mkB(bPirataUrl, 'barco-pirata', 5.6, 1),
  captain: mkB(bCapitanUrl, 'barco-capitan', 5.6, 1),
  raider: mkB(bAbordadorUrl, 'barco-abordador', 2.6, 8),
  barril: mkB(oBarrilUrl, 'objeto-barril', 22, 1),
  restos: mkB(oRestosUrl, 'objeto-restos', 28, 2),
  cofre: mkB(oCofreUrl, 'objeto-cofre', 24, 5),
  guerra: mkB(bGuerraUrl, 'barco-guerra', 64, 6),
  mega: mkB(bMegaUrl, 'barco-mega', 230, 1),
  // Por capas: casco sin armas + cada arma sola (columna = arma en el orden de MEGA.guns), para que las rotas desaparezcan de verdad
  megaCasco: mkB(bMegaCascoUrl, 'barco-mega-casco', 230, 1),
  megaArmas: mkB(bMegaArmasUrl, 'barco-mega-armas', 230, 1),
  // Galeón de la Travesía (2 vistas: rumbo 0 y π; 4 cuadros de velas al viento)
  galeon: mkB(bGaleonUrl, 'barco-galeon', 220, 3),
  // Faro de la Travesía con su muelle (1 vista de frente; 4 cuadros: lente, bandera y espuma)
  faroTv: mkB(fTravesiaUrl, 'faro-travesia', 250, 4),
};
/** Hoja de un barco u objeto, o null (dibujo por código) mientras la imagen no cargue. */
/* ---------- Mega Kraken de la Costa (assets/models/kraken-*.glb → tools/glb-sprite/bake-kraken.py) ---------- */
import krakenMeta from '../assets/art/kraken/meta.json';
import krBodyUrl from '../assets/art/kraken/kraken-mega.webp';
import krTentUrl from '../assets/art/kraken/kraken-tentaculo.webp';
/** Hoja de una fila (cada cuadro una pose). Cuerpo: 0-7 reposo, 8-13 rugido/embestida. Tentáculo: 0-5 vaivén, 6-11 golpe. */
export interface PoseSheet { img: HTMLImageElement; px: number; frames: number; ox: number; oy: number; ppu: number }
const KRAKEN_ART: Record<'body' | 'tent', PoseSheet> = {
  body: { img: img(krBodyUrl), ...krakenMeta['kraken-mega'] },
  tent: { img: img(krTentUrl), ...krakenMeta['kraken-tentaculo'] },
};
export function krakenSheet(k: 'body' | 'tent'): PoseSheet | null { const s = KRAKEN_ART[k]; return s && ready(s.img) ? s : null; }

/* ---------- Jefes épicos (assets/models/jefe-*.glb → tools/glb-sprite/bake-jefes.py): hojas con filas = capas ---------- */
import jefesMeta from '../assets/art/jefes/meta.json';
const JEFE_URL = import.meta.glob('../assets/art/jefes/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
export interface LayerSheet extends PoseSheet { rows: Record<string, [number, number]> }
const JEFE_ART: Record<string, LayerSheet> = {};
for (const [k, m] of Object.entries(jefesMeta as unknown as Record<string, { px: number; ox: number; oy: number; ppu: number; rows: Record<string, [number, number]> }>)) {
  const url = JEFE_URL[`../assets/art/jefes/${k}.webp`];
  if (url) JEFE_ART[k] = { img: img(url), px: m.px, frames: 0, ox: m.ox, oy: m.oy, ppu: m.ppu, rows: m.rows as Record<string, [number, number]> };
}
/** cangrejo, serpiente, anillo, titan, leviatan, senuelo. */
export function jefeSheet(k: string): LayerSheet | null { const s = JEFE_ART[k]; return s && ready(s.img) ? s : null; }

export function boatSheet(k: string): Sheet | null {
  const s = BARCOS[k];
  return s && ready(s.img) ? s : null;
}

/* ---------- Decoración de la Bahía (modelos deco-*.glb, ver tools/glb-sprite/bake-deco.py) ---------- */
import decoMeta from '../assets/art/deco/meta.json';
import dBoyaUrl from '../assets/art/deco/deco-boya.webp';
import dRocasUrl from '../assets/art/deco/deco-rocas.webp';
import dRedUrl from '../assets/art/deco/deco-red.webp';
import dMuelleUrl from '../assets/art/deco/deco-muelle.webp';
import dNasaUrl from '../assets/art/deco/deco-nasa.webp';
import dBoteUrl from '../assets/art/deco/deco-bote-hundido.webp';

const mkD = (url: string, key: keyof typeof decoMeta, len: number, fps: number): Sheet => ({ img: img(url), ...decoMeta[key], len, fps });
/** len = tamaño del modelo en píxeles del juego. */
const DECO: Record<string, Sheet> = {
  boya: mkD(dBoyaUrl, 'deco-boya', 22, 3),
  rocas: mkD(dRocasUrl, 'deco-rocas', 40, 1),
  red: mkD(dRedUrl, 'deco-red', 36, 2),
  muelle: mkD(dMuelleUrl, 'deco-muelle', 46, 1),
  nasa: mkD(dNasaUrl, 'deco-nasa', 20, 1),
  bote: mkD(dBoteUrl, 'deco-bote-hundido', 38, 1.5),
};
/** Hoja de un adorno de la Bahía, o null (no se dibuja) mientras la imagen no cargue. */
export function decoSheet(k: string): Sheet | null {
  const s = DECO[k];
  return s && ready(s.img) ? s : null;
}

/* ---------- Modo Costa (modelos costa-*.glb y arma-*.glb, ver tools/glb-sprite/bake-costa.py) ---------- */
import costaMeta from '../assets/art/costa/meta.json';
import cMuralla from '../assets/art/costa/costa-muralla.webp';
import cHueco from '../assets/art/costa/costa-hueco.webp';
import cAntorcha from '../assets/art/costa/costa-antorcha.webp';
import wCanonB from '../assets/art/costa/arma-canon-base.webp';
import wCanon from '../assets/art/costa/arma-canon.webp';
import wBallestaB from '../assets/art/costa/arma-ballesta-base.webp';
import wBallesta from '../assets/art/costa/arma-ballesta.webp';
import wMorteroB from '../assets/art/costa/arma-mortero-base.webp';
import wMortero from '../assets/art/costa/arma-mortero.webp';
import wLuzB from '../assets/art/costa/arma-luz-base.webp';
import wLuz from '../assets/art/costa/arma-luz.webp';

type PieceMeta = { w: number; h: number; ppu: number; o: number[] };
/** Pieza fija: k = píxeles del juego por unidad del modelo / ppu de la imagen. */
const piece = (url: string, m: PieceMeta, units: number): Still => ({ img: img(url), w: m.w, h: m.h, ox: m.o[0], oy: m.o[1], k: units / m.ppu });
const CM = costaMeta as unknown as Record<string, PieceMeta & { px: number; dirs: number; frames: number; ox: number; oy: number; ppu: number }>;
/** Tamaños en píxeles del juego por unidad del modelo. */
export const costaArt = {
  muralla: piece(cMuralla, CM['costa-muralla'], 64),
  hueco: piece(cHueco, CM['costa-hueco'], 40),
  antorcha: piece(cAntorcha, CM['costa-antorcha'], 20),
};
export function costaPiece(k: keyof typeof costaArt): Still | null { const s = costaArt[k]; return ready(s.img) ? s : null; }

/* ---------- Costa pintada (ChatGPT, ver docs/costa-pintado.md): muralla 1080×360, suelo 1080×1280, rompeolas 1080×160 ---------- */
import pMuralla from '../assets/art/costa/pintado-muralla.webp';
import pSuelo from '../assets/art/costa/pintado-suelo.webp';
import pRompeolas from '../assets/art/costa/pintado-rompeolas.webp';
const PAINT = { muralla: { img: img(pMuralla), w: 1080, h: 360 }, suelo: { img: img(pSuelo), w: 1080, h: 1280 }, rompeolas: { img: img(pRompeolas), w: 1080, h: 160 } };
/** Pieza pintada de la Costa (null mientras no cargue; entonces se usa el escenario por código). */
export function costaPaint(k: keyof typeof PAINT): { img: HTMLImageElement; w: number; h: number } | null { const s = PAINT[k]; return ready(s.img) ? s : null; }

const wep = (b: string, h: string, key: string, len: number): TurretArt => { const m = CM[key]; return { base: img(b), head: img(h), px: m.px, dirs: m.dirs, frames: m.frames, ox: m.ox, oy: m.oy, k: len / m.ppu }; };
const WEAPON_ART: Record<string, TurretArt> = {
  canon: wep(wCanonB, wCanon, 'arma-canon', 36),
  ballesta: wep(wBallestaB, wBallesta, 'arma-ballesta', 38),
  mortero: wep(wMorteroB, wMortero, 'arma-mortero', 25),
  luz: wep(wLuzB, wLuz, 'arma-luz', 36),
};
/** Formas evolucionadas (nivel 4+): `arma-<arma>-<rama>.webp` + `-base.webp` horneadas por bake-costa.py desde `arma-<arma>-<rama>.glb`. Si no existen, se usa la forma base. */
const EVO_URL = import.meta.glob('../assets/art/costa/arma-*-[12]*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const EVO_ART: Record<string, TurretArt> = {};
for (const w of ['canon', 'ballesta', 'mortero', 'luz']) for (const br of [1, 2]) {
  const key = `arma-${w}-${br}`, head = EVO_URL[`../assets/art/costa/${key}.webp`], base = EVO_URL[`../assets/art/costa/${key}-base.webp`];
  const K = ({ canon: 27, ballesta: 29, mortero: 26, luz: 28 } as Record<string, number>)[w];
  if (head && base && CM[key]) EVO_ART[`${w}-${br}`] = wep(base, head, key, K);
  // Forma final (nivel 6): arma-<arma>-<rama>-max
  const mk = `${key}-max`, mh = EVO_URL[`../assets/art/costa/${mk}.webp`], mb = EVO_URL[`../assets/art/costa/${mk}-base.webp`];
  if (mh && mb && CM[mk]) EVO_ART[`${w}-${br}-max`] = wep(mb, mh, mk, K);
}
/** ¿Hay arte propio para la forma evolucionada de esta arma? (si no, se dibuja la base con un distintivo) */
export const hasEvoArt = (id: string, br: number) => !!EVO_ART[`${id}-${br}`];
/** ¿Hay forma final (nivel 6) pintada/modelada para esta rama? */
export const hasMaxArt = (id: string, br: number) => !!EVO_ART[`${id}-${br}-max`];
/** Arte de un arma del Modo Costa (base fija + cabeza en 16 direcciones × 4 cuadros), o null mientras no cargue. Con `br` > 0 prefiere su forma evolucionada. */
export function weaponArt(id: string, br = 0, max = false): TurretArt | null {
  const t = (br && max && EVO_ART[`${id}-${br}-max`]) || (br && EVO_ART[`${id}-${br}`]) || WEAPON_ART[id];
  return t && ready(t.base) && ready(t.head) ? t : null;
}

/* ---------- Botones de habilidad en 3D (ChatGPT, ver docs/botones-3d.md) ---------- */
import bDestello from '../assets/art/botones/boton-destello.webp';
import bBuque from '../assets/art/botones/boton-buque.webp';
import bAndanada from '../assets/art/botones/boton-andanada.webp';
/** Imágenes de los botones del Destello, el Buque y la Andanada. */
export const BUTTON_ART: Record<string, string> = { flash: bDestello, fleetbtn: bBuque, volley: bAndanada };

/* ---------- Íconos del Arsenal (ChatGPT, ver docs/arsenal-arte.md) ---------- */
import gi_gear_ancla from '../assets/art/arsenal/gear-ancla.webp';
import gi_gear_andanada from '../assets/art/arsenal/gear-andanada.webp';
import gi_gear_barril from '../assets/art/arsenal/gear-barril.webp';
import gi_gear_brea from '../assets/art/arsenal/gear-brea.webp';
import gi_gear_brujula from '../assets/art/arsenal/gear-brujula.webp';
import gi_gear_buque from '../assets/art/arsenal/gear-buque.webp';
import gi_gear_caracola from '../assets/art/arsenal/gear-caracola.webp';
import gi_gear_cofre from '../assets/art/arsenal/gear-cofre.webp';
import gi_gear_escama_hielo from '../assets/art/arsenal/gear-escama-hielo.webp';
import gi_gear_farol from '../assets/art/arsenal/gear-farol.webp';
import gi_gear_lente from '../assets/art/arsenal/gear-lente.webp';
import gi_gear_llama from '../assets/art/arsenal/gear-llama.webp';
import gi_gear_nacar from '../assets/art/arsenal/gear-nacar.webp';
import gi_gear_nucleo_magma from '../assets/art/arsenal/gear-nucleo-magma.webp';
import gi_gear_ojo_kraken from '../assets/art/arsenal/gear-ojo-kraken.webp';
import gi_gear_p_ballesta from '../assets/art/arsenal/gear-p-ballesta.webp';
import gi_gear_p_canon from '../assets/art/arsenal/gear-p-canon.webp';
import gi_gear_p_luz from '../assets/art/arsenal/gear-p-luz.webp';
import gi_gear_p_mortero from '../assets/art/arsenal/gear-p-mortero.webp';
import gi_gear_perla from '../assets/art/arsenal/gear-perla.webp';
import gi_gear_perla_abismo from '../assets/art/arsenal/gear-perla-abismo.webp';
import gi_gear_pinza_rey from '../assets/art/arsenal/gear-pinza-rey.webp';
import gi_gear_red from '../assets/art/arsenal/gear-red.webp';
import gi_gear_sacos from '../assets/art/arsenal/gear-sacos.webp';
import gi_gear_timon from '../assets/art/arsenal/gear-timon.webp';
import bBarril from '../assets/art/botones/boton-barril.webp';
import bRed from '../assets/art/botones/boton-red.webp';
BUTTON_ART.barril = bBarril; BUTTON_ART.red = bRed;
/** Ícono de cada pieza de equipo (id → url). Si falta, el Arsenal usa el emoji. */
export const GEAR_ART: Record<string, string> = { 'ancla': gi_gear_ancla, 'andanada': gi_gear_andanada, 'barril': gi_gear_barril, 'brea': gi_gear_brea, 'brujula': gi_gear_brujula, 'buque': gi_gear_buque, 'caracola': gi_gear_caracola, 'cofre': gi_gear_cofre, 'escama-hielo': gi_gear_escama_hielo, 'farol': gi_gear_farol, 'lente': gi_gear_lente, 'llama': gi_gear_llama, 'nacar': gi_gear_nacar, 'nucleo-magma': gi_gear_nucleo_magma, 'ojo-kraken': gi_gear_ojo_kraken, 'p-ballesta': gi_gear_p_ballesta, 'p-canon': gi_gear_p_canon, 'p-luz': gi_gear_p_luz, 'p-mortero': gi_gear_p_mortero, 'perla': gi_gear_perla, 'perla-abismo': gi_gear_perla_abismo, 'pinza-rey': gi_gear_pinza_rey, 'red': gi_gear_red, 'sacos': gi_gear_sacos, 'timon': gi_gear_timon };
// Las piezas que no están en la lista de arriba (p. ej. las reliquias de logros) se cargan solas si existe assets/art/arsenal/gear-<id>.webp.
const gearFiles = import.meta.glob('../assets/art/arsenal/gear-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
for (const [k, v] of Object.entries(gearFiles)) { const id = k.split('/').pop()!.replace(/^gear-|\.webp$/g, ''); if (!GEAR_ART[id]) GEAR_ART[id] = v; }
/** Etiqueta <img> del ícono de una pieza, o su emoji si no hay imagen. */
export const gearIcon = (id: string, emoji: string, size = 36) => (GEAR_ART[id] || (id.startsWith('c-') && BLESS_ART[id.slice(2)])) ? `<img src="${GEAR_ART[id] || BLESS_ART[id.slice(2)]}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:middle">` : emoji;

/* ---------- Bendiciones (ChatGPT, ver docs/bendiciones-arte.md) ---------- */
// Se cargan las que existan en assets/art/bendiciones/bless-<id>.webp; las que falten usan el emoji.
const blessFiles = import.meta.glob('../assets/art/bendiciones/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const BLESS_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(blessFiles)) BLESS_ART[k.split('/').pop()!.replace(/^bless-|\.webp$/g, '')] = v;

/* ---------- Perfil (ChatGPT, ver docs/perfil-arte.md) ---------- */
// av-<id>.webp = foto de perfil (círculo), fr-<id>.webp = marco (aro con el centro transparente). Lo que falte se dibuja por código.
const profFiles = import.meta.glob('../assets/art/perfil/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const commFiles = import.meta.glob('../assets/art/comunidad/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
/** Gremios y chat: `gremio-<id>` (emblemas) y `sticker-<id>`. */
export const COMM_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(commFiles)) COMM_ART[k.split('/').pop()!.replace(/\.webp$/, '')] = v;
const facFiles = import.meta.glob('../assets/art/bandos/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
/** Bandos: `bando-<id>`, `rango-<m|p><1-5>`, `carta-<id>` (docs/bandos-arte.md). */
export const FACTION_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(facFiles)) FACTION_ART[k.split('/').pop()!.replace(/\.webp$/, '')] = v;
export const PROF_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(profFiles)) PROF_ART[k.split('/').pop()!.replace(/\.webp$/, '')] = v;

/* ---------- Investigación (ChatGPT, ver docs/investigacion-arte.md) ---------- */
// perm-<id>.webp para cada nodo, rama-<0|1|2>.webp para las pestañas y coral.webp para la moneda; lo que falte usa el SVG.
const resFiles = import.meta.glob('../assets/art/investigacion/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const RES_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(resFiles)) RES_ART[k.split('/').pop()!.replace(/\.webp$/, '')] = v;

/* ---------- Logros (ChatGPT, ver docs/logros-arte.md) ---------- */
// ach-<id>.webp por logro; si falta, medalla dibujada por código.
const achFiles = import.meta.glob('../assets/art/logros/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const ACH_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(achFiles)) ACH_ART[k.split('/').pop()!.replace(/^ach-|\.webp$/g, '')] = v;

/* ---------- Colección: bombillas y elementos (ChatGPT, ver docs/coleccion-arte.md) ---------- */
const bulbFiles = import.meta.glob('../assets/art/coleccion/bulb-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const elemFiles = import.meta.glob('../assets/art/coleccion/el-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const BULB_ART: Record<string, string> = {};
export const ELEM_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(bulbFiles)) BULB_ART[k.split('/').pop()!.replace(/^bulb-|\.webp$/g, '')] = v;
for (const [k, v] of Object.entries(elemFiles)) ELEM_ART[k.split('/').pop()!.replace(/^el-|\.webp$/g, '')] = v;

/* ---------- Interfaz (ChatGPT, ver docs/interfaz-arte.md) ---------- */
// menu-<id>.webp (íconos del menú), modo-<id>.webp (emblemas de los modos) y rib-<color>-l/c/r.webp (cintas de los títulos).
const uiFiles = import.meta.glob('../assets/art/ui/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const UI_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(uiFiles)) UI_ART[k.split('/').pop()!.replace(/\.webp$/, '')] = v;
// La moneda de coral nueva (ui/coral.webp), si existe, reemplaza a la de investigación en todo el juego.
if (UI_ART.coral) RES_ART.coral = UI_ART.coral;

/* ---------- Íconos de interfaz que reemplazan a los emoji (ChatGPT, docs/arte-pendiente-beta.md) ----------
   ui/ic-<nombre>.webp, ui/kind-<clase>.webp y otros de ui/. Mientras falte la imagen, queda el emoji. */
const EMO_ART: [string, string][] = [
  ['🔒', 'ic-candado'], ['🎁', 'ic-regalo'], ['🏆', 'ic-trofeo'], ['🎖', 'ic-medalla'], ['⚔', 'ic-espadas'], ['🗺', 'ic-mapa'],
  ['🎯', 'ic-objetivo'], ['☠', 'ic-calavera'], ['👑', 'ic-corona'], ['⚓', 'ic-ancla'], ['📦', 'ic-caja'], ['👆', 'ic-dedo'],
  ['🌊', 'ic-ola'], ['📖', 'ic-libro'], ['⚡', 'ic-rayo'], ['💔', 'ic-corazon-roto'], ['🥇', 'ic-oro'], ['🥈', 'ic-plata'], ['🥉', 'ic-bronce'],
  ['🧭', 'ic-brujula'], ['🛠', 'ic-timon'], ['🧰', 'ic-provisiones'], ['📜', 'ic-plano'], ['⚪', 'perla'], ['🪸', 'coral'], ['⭐', 'estrella'],
  ['🗼', 'menu-pruebas'], ['🎮', 'menu-modos'], ['🛡', 'kind-blindados'], ['💨', 'kind-rapidos'], ['🫧', 'kind-enjambre'],
  ['🏰', 'modo-costa'], ['⛵', 'modo-travesia'], ['🏴', 'modo-asedio'], ['♾', 'modo-endless'],
];
const EMO_ON = EMO_ART.filter(([, k]) => UI_ART[k]);
const EMO_RE = EMO_ON.length ? new RegExp('(' + EMO_ON.map(([e]) => e).join('|') + ')\uFE0F?', 'gu') : null;
const EMO_URL: Record<string, string> = Object.fromEntries(EMO_ON.map(([e, k]) => [e, UI_ART[k]]));
/** Cambia en un texto HTML los emoji que ya tienen ícono pintado por su imagen. */
export const emo = (html: string) => EMO_RE ? html.replace(EMO_RE, (_m, e: string) => `<img class="ico" src="${EMO_URL[e]}" alt="">`) : html;
/** Lo mismo sobre una pantalla ya armada (recorre sus textos). */
export function iconize(root: HTMLElement) {
  if (!EMO_RE) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits: Text[] = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) { EMO_RE.lastIndex = 0; if (EMO_RE.test(n.nodeValue || '')) hits.push(n as Text); }
  for (const n of hits) {
    const span = document.createElement('span');
    span.innerHTML = emo((n.nodeValue || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!)));
    n.replaceWith(...Array.from(span.childNodes));
  }
}

/* ---------- Bestiario: retratos de las criaturas nuevas (ChatGPT, 512 px, assets/art/catalogo/) ---------- */
const bestFiles = import.meta.glob('../assets/art/catalogo/enemigo-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const BEST_FILE: Record<string, string> = {
  caballito: 'seahorse', estrella: 'star', langosta: 'lobster', 'pez-leon': 'lionfish', narval: 'narwhal', foca: 'seal',
  'pez-igneo': 'firefish', 'tortuga-volcanica': 'volturtle', rape: 'angler', 'medusa-fantasma': 'ghost',
  'dragon-algas': 'kelpdragon', marinero: 'drowned', raya: 'ray', tiburon: 'shark',
  // Básicas y barcos pirata (retratos pendientes, ver docs/bestiario-retratos.md)
  cangrejo: 'crab', medusa: 'jelly', sardina: 'sardine', anguila: 'eel', 'pez-globo': 'puffer', tortuga: 'turtle', ermitano: 'hermit',
  pirata: 'pirate', abordador: 'raider', megabarco: 'mega', capitan: 'captain',
};
export const BEST_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(bestFiles)) {
  const id = BEST_FILE[k.split('/').pop()!.replace(/^enemigo-|\.webp$/g, '')];
  if (id) BEST_ART[id] = v;
}

/* ---------- Mejoras y pestañas de la barra inferior (ChatGPT, 128 px, assets/art/mejoras/) ----------
   up-<id>.webp (una por mejora de DEFS), tab-0..3.webp (Luz, Muralla, Mareas, Isla); la perla es ui/perla.webp.
   Si falta alguna se dibuja el ícono SVG de icons.ts. */
const upFiles = import.meta.glob('../assets/art/mejoras/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const UP_ART: Record<string, string> = {};
for (const [k, v] of Object.entries(upFiles)) UP_ART[k.split('/').pop()!.replace(/\.webp$/, '')] = v;

/* ---------- Íconos pintados de las armas de la Costa (ChatGPT, docs/armas-iconos-arte.md, assets/art/armas/) ----------
   wi-<arma>.webp (forma base), wi-<arma>-<1|2>.webp (formas evolucionadas), wi-libre.webp (hueco por abrir) y wi-bloq.webp (hueco bloqueado).
   Si falta alguno, la tarjeta y el árbol de ramas dibujan el modelo 3D horneado. */
const wiFiles = import.meta.glob('../assets/art/armas/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const WI_IMG: Record<string, HTMLImageElement> = {};
for (const [k, v] of Object.entries(wiFiles)) WI_IMG[k.split('/').pop()!.replace(/\.webp$/, '').replace(/^wi-/, '')] = img(v);
/** Ícono pintado de un arma (id = `canon`, `canon-1`, `libre`, `bloq`...), o null si no existe o no ha cargado. */
export function weaponIcon(id: string): HTMLImageElement | null { const i = WI_IMG[id]; return i && ready(i) ? i : null; }
/** ¿Existe el archivo de ese ícono? (aunque aún no haya cargado) */
export const hasWeaponIcon = (id: string) => !!WI_IMG[id];

/* ---------- Escenas de jefes (tarjeta animada, ver docs/jefes-cinematicas-arte.md) ---------- */
// Personajes recortados `<jefe>-<entrada|apuro|derrota>.webp` y escenarios `fondo-<mundo>.webp`; si no existen, la tarjeta usa el retrato pintado.
const SCENE_URL = import.meta.glob('../assets/art/jefes-escenas/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const sceneFile = (name: string) => SCENE_URL[`../assets/art/jefes-escenas/${name}.webp`] || null;
export const sceneArt = (kind: string, moment: string) => sceneFile(`${kind}-${moment}`);
export const sceneBg = (zoneId: string) => sceneFile(`fondo-${zoneId}`);

/* ---------- Travesía «Ruta de entrega» (ver docs/travesia-arte.md): muelles, faro de cerca, galeón, obstáculos ---------- */
const TV_URL = import.meta.glob('../assets/art/travesia/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const TV_IMG: Record<string, HTMLImageElement> = {};
/** Imagen de la Travesía por nombre (`muelle-bahia`, `galeon-cruce`…); null mientras no cargue o si no existe. */
export function tvArt(name: string): HTMLImageElement | null {
  const u = TV_URL[`../assets/art/travesia/${name}.webp`];
  if (!u) return null;
  const i = TV_IMG[name] ||= img(u);
  return ready(i) ? i : null;
}
/** URL de una imagen de la Travesía (botones del HUD). */
export const tvUrl = (name: string) => TV_URL[`../assets/art/travesia/${name}.webp`] || null;
