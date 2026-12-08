// Colección del farero (lógica pura, sin DOM): faros con efectos que se ganan en las Pruebas del faro,
// bombillas que se fabrican con elementos que sueltan las criaturas de cada mapa, y bonos permanentes de logros.
import type { Bonus } from './gear';
import { SKINS, BEAMS, ZONES, ACHIEVEMENTS } from './data';
import type { EType } from './game';
import { localize } from './i18n';

/* ---------- Bonos ---------- */
/** Bono de colección: los de gear.ts más los propios de la luz. */
export type CBonus = Bonus & Partial<Record<'ck' | 'cf' | 'chain' | 'splash' | 'burn' | 'slow', number>>;
export const CB_KEYS = ['dmg', 'spd', 'hp', 'cc', 'rng', 'pk', 'fcd', 'arm', 'tur', 'tap', 'rep', 'ck', 'cf', 'chain', 'splash', 'burn', 'slow'] as const;
export type CBKey = typeof CB_KEYS[number];
export const emptyCB = (): Record<CBKey, number> => Object.fromEntries(CB_KEYS.map(k => [k, 0])) as Record<CBKey, number>;
export const MAX_LV = 3;
/** Lo bueno crece con el nivel (×1, ×1.5, ×2); lo malo se queda igual. */
const lvMul = (lv: number) => 1 + 0.5 * (Math.max(1, lv) - 1);

/* ---------- Elementos ---------- */
export type ElemId = 'espuma' | 'nacar' | 'hielo' | 'brasa' | 'tinta' | 'chispa' | 'espina' | 'cuerno' | 'lava' | 'farolillo' | 'perlanegra' | 'kelp' | 'nube' | 'farol' | 'diente';
export interface ElemDef { id: ElemId; name: string; icon: string; rare: boolean; zi: number; from?: EType; col: string; }
export const ELEMENTS: ElemDef[] = [
  { id: 'espuma', name: 'Sal de espuma', icon: '🫧', rare: false, zi: 0, col: '#bfefff' },
  { id: 'nacar', name: 'Nácar', icon: '🐚', rare: false, zi: 1, col: '#ffc9d9' },
  { id: 'hielo', name: 'Cristal de hielo', icon: '🧊', rare: false, zi: 2, col: '#cde9ff' },
  { id: 'brasa', name: 'Brasa marina', icon: '🔥', rare: false, zi: 3, col: '#ff9a52' },
  { id: 'tinta', name: 'Tinta abisal', icon: '🦑', rare: false, zi: 4, col: '#b49bff' },
  { id: 'chispa', name: 'Chispa de anguila', icon: '⚡', rare: true, zi: 0, from: 'eel', col: '#8affb0' },
  { id: 'espina', name: 'Espina de pez león', icon: '📍', rare: true, zi: 1, from: 'lionfish', col: '#ff8c6b' },
  { id: 'cuerno', name: 'Cuerno de narval', icon: '🦄', rare: true, zi: 2, from: 'narwhal', col: '#e6f4ff' },
  { id: 'lava', name: 'Corazón de lava', icon: '🌋', rare: true, zi: 3, from: 'volturtle', col: '#ff6a2e' },
  { id: 'farolillo', name: 'Farolillo de rape', icon: '🏮', rare: true, zi: 4, from: 'angler', col: '#5ee7ff' },
  { id: 'kelp', name: 'Hebra de kelp', icon: '🌿', rare: false, zi: 5, col: '#9fd88a' },
  { id: 'nube', name: 'Agua de tormenta', icon: '⛈️', rare: false, zi: 6, col: '#c3ccff' },
  { id: 'farol', name: 'Farol del ahogado', icon: '🪔', rare: true, zi: 5, from: 'drowned', col: '#d8ff8a' },
  { id: 'diente', name: 'Diente de tiburón', icon: '🦷', rare: true, zi: 6, from: 'shark', col: '#e6ecff' },
  { id: 'perlanegra', name: 'Perla negra', icon: '⚫', rare: true, zi: -1, col: '#9aa0c8' },
];
localize(ELEMENTS, ['name']);
export const elemDef = (id: string) => ELEMENTS.find(e => e.id === id);
/** Probabilidades de caída: el elemento común del mapa con cualquier baja, el raro solo de su criatura, y los jefes sueltan más. */
export const DROP = { common: 0.004, rare: 0.015, bossCommon: 2, bossRare: 0.35, bossPearl: 0.12, elite: 0.06 };

/** Decide qué elementos suelta una baja (lo usa game.ts). `r` es el azar; zi el mundo. */
export function rollDrop(type: EType, zi: number, elite: boolean, r: () => number, k = 1): ElemId[] {
  const out: ElemId[] = [];
  const common = ELEMENTS.find(e => !e.rare && e.zi === zi);
  const rare = ELEMENTS.find(e => e.rare && e.zi === zi);
  if (type === 'boss' || type === 'captain') {
    if (common) for (let i = 0; i < DROP.bossCommon; i++) out.push(common.id);
    if (rare && r() < DROP.bossRare) out.push(rare.id);
    if (r() < DROP.bossPearl) out.push('perlanegra');
    return out;
  }
  if (common && r() < (elite ? DROP.elite : DROP.common) * k) out.push(common.id);
  const own = ELEMENTS.find(e => e.from === type);
  if (own && own.zi <= zi && r() < DROP.rare * k) out.push(own.id);
  return out;
}

/* ---------- Faros ---------- */
export interface TrialDef {
  zi: number;
  /** Criatura que hay que hundir y cuántas en la prueba de nivel 1 (crece con el nivel). */
  type: EType; n: number;
  /** Terminar con al menos esta parte de la vida (0 = sin condición). */
  hpMin?: number;
}
export interface FaroDef { id: string; good: CBonus; bad: CBonus; trial?: TrialDef; }
/** Efectos de cada faro (el aspecto está en SKINS de data.ts). */
export const FAROS: FaroDef[] = [
  { id: 'clasico', good: {}, bad: {} },
  { id: 'marino', good: { rng: 0.1 }, bad: { dmg: -0.05 }, trial: { zi: 0, type: 'eel', n: 14 } },
  { id: 'esmeralda', good: { pk: 0.14 }, bad: { hp: -0.08 }, trial: { zi: 0, type: 'seahorse', n: 10 } },
  { id: 'granito', good: { hp: 0.18, rep: 0.4 }, bad: { dmg: -0.08 }, trial: { zi: 0, type: 'turtle', n: 10, hpMin: 0.5 } },
  { id: 'coral', good: { arm: 0.05, hp: 0.08 }, bad: { spd: -0.07 }, trial: { zi: 1, type: 'lobster', n: 10 } },
  { id: 'nocturno', good: { cc: 0.04, cf: 0.25 }, bad: { spd: -0.05 }, trial: { zi: 1, type: 'lionfish', n: 14 } },
  { id: 'mercante', good: { ck: 0.2, pk: 0.06 }, bad: { spd: -0.06 }, trial: { zi: 1, type: 'puffer', n: 12 } },
  { id: 'aurora', good: { spd: 0.1 }, bad: { rng: -0.08 }, trial: { zi: 2, type: 'narwhal', n: 10 } },
  { id: 'arsenal', good: { tur: 0.2 }, bad: { dmg: -0.07 }, trial: { zi: 2, type: 'seal', n: 14 } },
  { id: 'solar', good: { dmg: 0.1 }, bad: { hp: -0.1 }, trial: { zi: 3, type: 'firefish', n: 14 } },
  { id: 'tormenta', good: { fcd: 0.15, tap: 0.2 }, bad: { hp: -0.06 }, trial: { zi: 3, type: 'volturtle', n: 8 } },
  { id: 'abisal', good: { dmg: 0.08, rng: 0.06 }, bad: { pk: -0.12 }, trial: { zi: 4, type: 'angler', n: 10, hpMin: 0.3 } },
];
/** Nombre en plural de las criaturas que pide cada prueba [español, inglés]. */
export const TRIAL_NAMES: Partial<Record<EType, [string, string]>> = {
  eel: ['anguilas', 'eels'], seahorse: ['caballitos', 'seahorses'], turtle: ['tortugas', 'turtles'], lobster: ['langostas', 'lobsters'],
  lionfish: ['peces león', 'lionfish'], puffer: ['peces globo', 'pufferfish'], narwhal: ['narvales', 'narwhals'], seal: ['focas', 'seals'],
  firefish: ['peces ígneos', 'firefish'], volturtle: ['tortugas volcánicas', 'volcanic turtles'], angler: ['rapes', 'anglerfish'],
};
export const faroDef = (id: string) => FAROS.find(f => f.id === id);
/** Oleada de dificultad con la que empieza la prueba de nivel 1 en cada mundo (medido con `npm run sim:trials`). */
export const TRIAL_START = [13, 9, 10, 13, 14, 14, 15];
/** Datos de la prueba según su nivel 1-3: oleadas, oleada de dificultad de inicio, meta y jefe final. */
export function trialSpec(f: FaroDef, tier: number) {
  const T = f.trial!, t = Math.max(1, Math.min(MAX_LV, tier));
  return {
    zi: T.zi, type: T.type, hpMin: T.hpMin || 0,
    n: Math.round(T.n * (1 + 0.5 * (t - 1))),
    waves: 5 + t,
    start: TRIAL_START[T.zi] + (t - 1) * 3,
    /** Nivel 1-2: mini jefe (una versión enorme de la criatura); nivel 3: el jefe del mundo. */
    boss: t >= 3 ? 'boss' as const : 'mini' as const,
  };
}

/* ---------- Bombillas ---------- */
export type Recipe = Partial<Record<ElemId, number>>;
export interface BulbDef { id: string; good: CBonus; bad: CBonus; recipe?: Recipe; }
/** Efectos y receta de nivel 1 de cada bombilla (el color está en BEAMS de data.ts). */
export const BULBS: BulbDef[] = [
  { id: 'calida', good: {}, bad: {} },
  { id: 'turquesa', good: { spd: 0.08, chain: 0.06 }, bad: { dmg: -0.05 }, recipe: { espuma: 5 } },
  { id: 'rosa', good: { splash: 0.3 }, bad: { rng: -0.15 }, recipe: { nacar: 5, espuma: 2 } },
  { id: 'verde', good: { burn: 0.25 }, bad: { spd: -0.06 }, recipe: { brasa: 5 } },
  { id: 'helada', good: { slow: 0.5 }, bad: { dmg: -0.08 }, recipe: { hielo: 5, cuerno: 1 } },
  { id: 'violeta', good: { rng: 0.2, dmg: 0.1 }, bad: { spd: -0.15 }, recipe: { tinta: 5, farolillo: 1 } },
  { id: 'relampago', good: { chain: 0.2 }, bad: { dmg: -0.1 }, recipe: { espuma: 4, chispa: 2 } },
  { id: 'prisma', good: { cc: 0.05, cf: 0.3 }, bad: { rng: -0.08 }, recipe: { hielo: 3, nacar: 3, espina: 1 } },
  { id: 'magma', good: { dmg: 0.18, splash: 0.15 }, bad: { spd: -0.12, rng: -0.1 }, recipe: { brasa: 4, lava: 2 } },
  { id: 'perla', good: { dmg: 0.06, spd: 0.06, pk: 0.06 }, bad: {}, recipe: { perlanegra: 2, tinta: 4, espuma: 4 } },
];
export const bulbDef = (id: string) => BULBS.find(b => b.id === id);
/** Receta para fabricar (nivel 1) o subir al nivel `lv`: los comunes ×1, ×1.8, ×3 y los raros ×1, ×2, ×3. */
export function recipeFor(b: BulbDef, lv: number): Recipe {
  const out: Recipe = {};
  const k = lv <= 1 ? 1 : lv === 2 ? 1.8 : 3;
  for (const [id, n] of Object.entries(b.recipe || {})) out[id as ElemId] = elemDef(id)!.rare ? n! * Math.min(3, lv) : Math.ceil(n! * k);
  return out;
}

/* ---------- Guardado ---------- */
export interface CollSave {
  /** Nivel de cada faro y bombilla conseguidos (1-3). */
  faros: Record<string, number>;
  bulbs: Record<string, number>;
  /** Elementos guardados. */
  el: Partial<Record<ElemId, number>>;
  /** Total de elementos raros juntados (para logros). */
  rares: number;
  /** Perlas negras encontradas en total. */
  pf?: number;
  titles: string[];
  title?: string;
  /** Mejor nivel de prueba superado por faro. */
  trials: Record<string, number>;
}
export const freshColl = (): CollSave => ({ faros: { clasico: 1 }, bulbs: { calida: 1 }, el: {}, rares: 0, titles: [], trials: {} });

export function canPay(c: CollSave, r: Recipe) { return Object.entries(r).every(([id, n]) => (c.el[id as ElemId] || 0) >= (n || 0)); }
/** Fabrica o sube una bombilla pagando su receta. */
export function craftBulb(c: CollSave, id: string) {
  const b = bulbDef(id), lv = c.bulbs[id] || 0;
  if (!b || lv >= MAX_LV) return false;
  const r = recipeFor(b, lv + 1);
  if (!canPay(c, r)) return false;
  for (const [k, n] of Object.entries(r)) c.el[k as ElemId] = (c.el[k as ElemId] || 0) - (n || 0);
  c.bulbs[id] = lv + 1;
  return true;
}
export function addElems(c: CollSave, ids: ElemId[]) {
  for (const id of ids) { c.el[id] = (c.el[id] || 0) + 1; if (elemDef(id)?.rare) c.rares++; if (id === 'perlanegra') c.pf = (c.pf || 0) + 1; }
}
/** Superar la prueba de un faro en el nivel `tier`: da el faro o lo sube. */
export function winTrial(c: CollSave, id: string, tier: number) {
  const before = c.faros[id] || 0;
  c.trials[id] = Math.max(c.trials[id] || 0, tier);
  c.faros[id] = Math.max(before, tier);
  return c.faros[id] > before;
}
export const nextTier = (c: CollSave, id: string) => Math.min(MAX_LV, (c.trials[id] || 0) + 1);

/* ---------- Bono total ---------- */
function addFx(b: Record<CBKey, number>, fx: CBonus, k = 1) { for (const [key, v] of Object.entries(fx)) b[key as CBKey] += (v || 0) * k; }
export function faroFx(id: string, lv: number) { const b = emptyCB(), f = faroDef(id); if (f) { addFx(b, f.good, lvMul(lv)); addFx(b, f.bad); } return b; }
export function bulbFx(id: string, lv: number) { const b = emptyCB(), f = bulbDef(id); if (f) { addFx(b, f.good, lvMul(lv)); addFx(b, f.bad); } return b; }
/** Bonos permanentes de los logros conseguidos. */
export function achFx(ach: string[]) { const b = emptyCB(); for (const a of ACHIEVEMENTS) if (a.fx && ach.includes(a.id)) addFx(b, a.fx); return b; }
/** Todo lo que la colección aporta a una partida: faro puesto, bombilla puesta y logros. */
export function collBonus(c: CollSave | undefined, faro: string | undefined, bulb: string | undefined, ach: string[]) {
  const b = emptyCB();
  if (!c) return b;
  const f = faro && c.faros[faro] ? faro : 'clasico', u = bulb && c.bulbs[bulb] ? bulb : 'calida';
  for (const x of [faroFx(f, c.faros[f] || 1), bulbFx(u, c.bulbs[u] || 1), achFx(ach)]) for (const k of CB_KEYS) b[k] += x[k];
  return b;
}

/** Texto corto de un bono: "+10% alcance", "−5% daño". `L` traduce. */
const FX_NAME: Record<CBKey, [string, string]> = {
  dmg: ['daño', 'damage'], spd: ['cadencia', 'fire rate'], hp: ['vida', 'health'], cc: ['crítico', 'crit'], rng: ['alcance', 'range'],
  pk: ['perlas', 'pearls'], fcd: ['recarga del Destello', 'Flash cooldown'], arm: ['armadura', 'armor'], tur: ['daño de torretas', 'turret damage'],
  tap: ['daño de toque', 'tap damage'], rep: ['reparación/s', 'repair/s'], ck: ['coral', 'coral'], cf: ['daño crítico', 'crit damage'],
  chain: ['rebote', 'bounce'], splash: ['daño en área', 'splash damage'], burn: ['quemadura', 'burn'], slow: ['frena', 'slow'],
};
export function fxLines(fx: Record<CBKey, number>, en: boolean) {
  const out: { txt: string; good: boolean }[] = [];
  for (const k of CB_KEYS) {
    const v = fx[k];
    if (!v) continue;
    const good = k === 'fcd' ? v > 0 : v > 0;
    const name = FX_NAME[k][en ? 1 : 0];
    let txt: string;
    if (k === 'rep') txt = `${v > 0 ? '+' : '−'}${Math.abs(Math.round(v * 10) / 10)} ${name}`;
    else if (k === 'fcd') txt = `${v > 0 ? '−' : '+'}${Math.round(Math.abs(v) * 100)}% ${name}`;
    else if (k === 'slow') txt = en ? `hits slow by ${Math.round(v * 100)}%` : `${name} ${Math.round(v * 100)}% al golpear`;
    else txt = `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}% ${name}`;
    out.push({ txt, good });
  }
  return out;
}

/** Migra el guardado viejo: los faros y luces que ya tenías por nivel de farero quedan en nivel 1. */
export function migrateColl(c: CollSave | undefined, fareroLv: number): CollSave {
  const out = Object.assign(freshColl(), c || {});
  if (!c) {
    for (const k of SKINS) if (k.lv <= fareroLv && faroDef(k.id)) out.faros[k.id] = Math.max(out.faros[k.id] || 0, 1);
    for (const k of BEAMS) if (k.lv <= fareroLv && bulbDef(k.id)) out.bulbs[k.id] = Math.max(out.bulbs[k.id] || 0, 1);
  }
  return out;
}
export const zoneName = (zi: number) => (zi >= 0 ? ZONES[zi].name : '');
