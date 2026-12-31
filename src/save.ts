// Guardado local, misiones diarias y desbloqueo de zonas.
import { SHOP_SIM } from './jestFlag';
import type { MarketSave } from './market';
import { sealBlocking } from './story';
import type { YardSave } from './shipyard';
import { GearSave, freshGear, grant } from './gear';
import { CollSave, migrateColl, FAROS, BULBS, ElemId } from './collection';
import { MPOOL, MKind, ZONES, UNLOCK_WAVE, ACHIEVEMENTS, PERM, LifeStats, LEVELS_PER_WORLD, AchCtx, levelOf } from './data';

export interface Mission {
  kind: MKind;
  goal: number;
  reward: number;
  prog: number;
  claimed: boolean;
}

export interface Save {
  coral: number;
  zone: string;
  zoneBest: Record<string, number>;
  perm: Record<string, number>;
  muted: boolean;
  music: boolean;
  /** Ánimo de la música: calma, puerto, tormenta o codigo (la procedural). */
  mood?: string;
  /** Margen extra arriba por la cámara/muesca (px CSS), Ajustes → CÁMARA. */
  notch?: number;
  runs: number;
  daily: { date: string; list: Mission[]; bonus: boolean };
  stats: LifeStats;
  ach: string[];
  /** Logros cumplidos que el jugador todavía no ha reclamado (su premio se da al tocar RECLAMAR). */
  achClaim?: string[];
  /** Aceite del faro (src/oil.ts). */
  oil?: import('./oil').OilSave;
  tut: number;
  name: string;
  challenge: { date: string; score: number; wave: number; zone: string } | null;
  /** Modo beta de los testers: todo abierto (se activa con #beta en la dirección o tocando 7 veces el título de Ajustes). */
  beta?: boolean;
  /** Fase 3: cuándo abrió el juego por primera vez (ms) y qué fichas del menú ya vio (el menú se abre poco a poco). */
  born?: number;
  menuSeen?: string[];
  /** Historia por sellos: cumplidos y páginas de la Bitácora ya mostradas. */
  story?: { done: string[]; shown: string[] };
  /** Opciones del menú que el juego ya ofreció abrir con «IR AHORA» (una sola vez cada una). */
  menuTold?: string[];
  /** Fareros del gremio que reporté: su chat se me oculta (ids anónimos). */
  hidden?: string[];
  introDone?: boolean;
  /** Gremio (5 dic): en cuál estoy y lo que aporto (ver guild.ts). */
  guild?: import('./guild').GuildSave | null;
  /** Cuándo juró el Código del Farero (reglas de la comunidad) y cuántos regalos mandó a su gremio. */
  oath?: number; giftsSent?: number;
  /** Bando (Liga de Mercaderes / Hermandad Pirata) y la Guerra de las Mareas (faction.ts). */
  side?: import('./faction').SideSave;
  /** Ranking semanal: semana (`2026-W49`) y mejor oleada del Infinito en esa semana. */
  week?: { id: string; best: number };
  /** Cacería semanal (hunt.ts): mejor puntaje de la semana, intentos de hoy y premios cobrados. */
  hunt?: import('./hunt').HuntSave;
  /** Perfil: foto, marco y contadores para desbloquearlos (ver profile.ts). */
  prof?: import('./profile').ProfSave;
  /** Idioma elegido ('es' | 'en'); vacío = el del dispositivo. */
  lang?: string;
  /** Criaturas especiales cuya ficha ya se mostró. */
  seen?: string[];
  /** Experiencia total del farero. */
  xp?: number;
  /** Faro y luz elegidos en la colección. */
  skin?: string; beam?: string;
  /** Premio diario: próximo día de la racha (0-6) y fecha del último reclamado. */
  streak?: { day: number; last: string };
  /** Cofre del faro: momento (ms) desde que junta coral. */
  chestFrom?: number;
  /** Campaña: estrellas por nivel ('mundo-nivel', ej. '0-3'). */
  camp?: Record<string, number>;
  /** Récords de los modos: mejor resultado y estrellas. */
  modes?: Record<string, { best: number; stars: number }>;
  /** Arsenal: equipo conseguido y puesto (ver gear.ts). */
  gear?: GearSave;
  /** Colección: faros, bombillas, elementos y títulos (ver collection.ts). */
  coll?: CollSave;
  /** Mercado del puerto: día y ofertas compradas (ver market.ts). */
  market?: MarketSave;
  /** Astillero de la Travesía: madera y nivel/camino de cada pieza del barco. */
  yard?: YardSave;
  /** Tienda: doblones y compras. */
  shop?: import('./store').ShopSave;
}

/** El build de prueba de la tienda guarda aparte: sus compras simuladas no se mezclan con la partida real. */
const KEY = SHOP_SIM ? 'faro_tormenta_prueba' : 'faro_tormenta_v2';

/** Fecha del día en UTC: misiones, desafío diario, mercado y premio diario cambian a la misma hora para todos. */
export function today(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}
/** Milisegundos hasta que cambia el día (medianoche UTC). */
export function msToNewDay(now = Date.now()) {
  const end = new Date(now); end.setUTCHours(24, 0, 0, 0);
  return end.getTime() - now;
}

function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** Las mismas 3 misiones para todos en un día dado (semilla = fecha). */
export function makeDaily(date: string): Mission[] {
  const r = rng(date);
  const pool = [...MPOOL];
  const out: Mission[] = [];
  for (let i = 0; i < 3; i++) {
    const m = pool.splice(Math.floor(r() * pool.length), 1)[0];
    const g = Math.floor(r() * m.goals.length);
    out.push({ kind: m.kind, goal: m.goals[g], reward: m.rewards[g], prog: 0, claimed: false });
  }
  return out;
}

export function fresh(): Save {
  return {
    coral: 0, zone: 'bahia', zoneBest: {}, perm: {}, muted: false, music: true, runs: 0,
    daily: { date: '', list: [], bonus: false },
    stats: freshStats(), ach: [], tut: 0, name: '', challenge: null,
  };
}

/** Copia de respaldo: el guardado tal como estaba al abrir el juego la última vez que se leyó bien. */
const BAK = KEY + '_respaldo';
/** Si el guardado se dañó, se aparta aquí (no se pisa) y se carga el respaldo. */
const BROKEN = KEY + '_danado';
/** Qué pasó al cargar: 'ok', 'restored' (se recuperó del respaldo) o 'lost' (dañado y sin respaldo). */
export let loadStatus: 'ok' | 'restored' | 'lost' = 'ok';
function readRaw(): string | null {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    try { JSON.parse(raw); localStorage.setItem(BAK, raw); return raw; }
    catch { localStorage.setItem(BROKEN, raw); }
  }
  const bak = localStorage.getItem(BAK);
  if (bak) {
    try { JSON.parse(bak); loadStatus = 'restored'; localStorage.setItem(KEY, bak); return bak; } catch { /* también dañado */ }
  }
  if (raw) loadStatus = 'lost';
  return null;
}

export function load(): Save {
  const s = fresh();
  try {
    const raw = readRaw();
    if (raw) {
      Object.assign(s, JSON.parse(raw));
      s.stats = Object.assign(freshStats(), s.stats || {});
      if (!s.stats.bestWave) s.stats.bestWave = Math.max(0, ...Object.values(s.zoneBest));
      if (s.runs > 0 && !s.tut) s.tut = 99; // jugador existente: sin tutorial
    } else {
      // migrar la versión 1 del prototipo
      const v1 = JSON.parse(localStorage.getItem('faro_tormenta_v1') || 'null');
      if (v1) {
        s.coral = +v1.coral || 0;
        s.zoneBest.bahia = +v1.best || 0;
        const p = v1.perm || {};
        for (const k of ['dmg', 'pearl', 'coral', 'start']) s.perm[k] = +p[k] || 0;
        s.perm.hull = +p.hull || 0;
      }
    }
  } catch { /* sin almacenamiento: se juega igual */ }
  ensureDaily(s);
  if (!s.chestFrom) s.chestFrom = Date.now();
  s.gear = Object.assign(freshGear(), s.gear || {});
  s.coll = migrateColl(s.coll, levelOf(s.xp || 0).lv);
  s.stats.by = s.stats.by || {};
  if (!s.camp) {
    // Jugadores que ya tenían récords: los mundos donde llegaron a la oleada 15 cuentan como superados
    s.camp = {};
    ZONES.forEach((z, i) => { if ((s.zoneBest[z.id] || 0) >= UNLOCK_WAVE) for (let n = 1; n <= LEVELS_PER_WORLD; n++) s.camp![i + '-' + n] = 1; });
  }
  return s;
}

let persisted: (() => void) | null = null;
/** Avisa después de cada guardado (la versión de jest.com sube ahí la partida a la cuenta del jugador). */
export function onPersist(cb: () => void) { persisted = cb; }

export function persist(s: Save) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignorar */ }
  persisted?.();
}

/* ---------- Exportar / importar el progreso (Ajustes) ---------- */
/** El guardado completo como texto, para bajarlo o copiarlo. */
export const exportSave = (s: Save) => JSON.stringify({ juego: 'faro-en-la-tormenta', v: 2, fecha: new Date().toISOString(), save: s });
/** Lee un guardado exportado; devuelve null si no es válido. Al aceptarlo, el actual queda como respaldo. */
export function importSave(text: string): Save | null {
  try {
    const j = JSON.parse(text);
    const s = (j && j.save) || j;
    if (!s || typeof s !== 'object' || typeof s.coral !== 'number' || typeof s.stats !== 'object') return null;
    const cur = localStorage.getItem(KEY);
    if (cur) localStorage.setItem(BAK, cur);
    localStorage.setItem(KEY, JSON.stringify(s));
    return s as Save;
  } catch { return null; }
}

export function ensureDaily(s: Save) {
  const d = today();
  if (s.daily.date !== d) s.daily = { date: d, list: makeDaily(d), bonus: false };
}

export function track(s: Save, kind: MKind, amount: number, isMax = false) {
  ensureDaily(s);
  for (const m of s.daily.list) {
    if (m.kind !== kind || m.claimed) continue;
    m.prog = isMax ? Math.max(m.prog, amount) : m.prog + amount;
  }
}

export const readyMissions = (s: Save) =>
  s.daily.list.filter(m => !m.claimed && m.prog >= m.goal).length +
  (!s.daily.bonus && s.daily.list.every(m => m.claimed) ? 1 : 0);

export function zoneUnlocked(s: Save, i: number) {
  return i === 0 || (s.zoneBest[ZONES[i - 1].id] || 0) >= UNLOCK_WAVE || levelUnlocked(s, i, 1);
}

/* ---------- Campaña ---------- */
/** Beta de pruebas: todo abierto (niveles, mundos, modos, Costa por mundo, Pruebas, Infinito y ranuras del Arsenal).
 *  Solo para testers: main.ts lo enciende con `save.beta` (#beta en la dirección o 7 toques en el título de Ajustes).
 *  Un jugador nuevo empieza con los desbloqueos normales. No toca la partida ni los bots. */
export let UNLOCK_ALL = false;
export function setUnlockAll(on: boolean) { UNLOCK_ALL = on; }
export const starsOf = (s: Save, zi: number, n: number) => s.camp?.[zi + '-' + n] || 0;
/** Un nivel se abre al superar el anterior; el nivel 1 de un mundo, al superar el 10 del anterior. */
export function levelUnlocked(s: Save, zi: number, n: number, real = false): boolean {
  if (UNLOCK_ALL && !real) return true;
  if (zi === 0 && n === 1) return true;
  if (!real && sealBlocking(s, zi, n)) return false;
  return n === 1 ? starsOf(s, zi - 1, LEVELS_PER_WORLD) > 0 : starsOf(s, zi, n - 1) > 0;
}
/** Siguiente nivel por jugar: el primero abierto sin estrellas (o el último si ya están todos). */
export function nextLevel(s: Save) {
  for (let zi = 0; zi < ZONES.length; zi++) for (let n = 1; n <= LEVELS_PER_WORLD; n++)
    if (levelUnlocked(s, zi, n) && !starsOf(s, zi, n)) return { zi, n };
  return { zi: ZONES.length - 1, n: LEVELS_PER_WORLD };
}
/** El modo infinito se abre al superar el primer mundo. */
export const endlessUnlocked = (s: Save) => UNLOCK_ALL || starsOf(s, 0, LEVELS_PER_WORLD) > 0;
export const totalStars = (s: Save) => Object.values(s.camp || {}).reduce((a, b) => a + b, 0);

export function freshStats(): LifeStats {
  return { kills: 0, bosses: 0, elites: 0, puffers: 0, crits: 0, runs: 0, cards: 0, time: 0, bestWave: 0, flashes: 0, dailyDone: 0, noScratch10: false, allTurrets: false, by: {} };
}

export const researchTotal = (s: Save) => PERM.reduce((a, p) => a + (s.perm[p.id] || 0), 0);
// Para logros cuenta el progreso de verdad (aunque esté todo abierto para probar)
export const zonesOpen = (s: Save) => ZONES.filter((_, i) => i === 0 || (s.zoneBest[ZONES[i - 1].id] || 0) >= UNLOCK_WAVE || levelUnlocked(s, i, 1, true)).length;

/** Revisa logros nuevos, da su coral y devuelve los que se acaban de lograr. */
export function achCtx(s: Save): AchCtx {
  const c = s.coll!;
  const tr = Object.values(c.trials);
  return {
    research: researchTotal(s), zones: zonesOpen(s),
    faros: FAROS.filter(f => c.faros[f.id]).length, bulbs: BULBS.filter(b => c.bulbs[b.id]).length,
    bulbMax: Math.max(0, ...BULBS.filter(b => b.id !== 'calida').map(b => c.bulbs[b.id] || 0)),
    rares: c.rares, pearl: c.pf || 0,
    trials: tr.filter(v => v > 0).length, trials3: tr.filter(v => v >= 3).length,
    worldBosses: ZONES.filter((_, i) => (s.camp?.[i + '-' + LEVELS_PER_WORLD] || 0) > 0).length,
    stars: totalStars(s),
    oath: s.oath ? 1 : 0, gifts: s.giftsSent || 0,
  };
}
/** Revisa logros nuevos y devuelve los que se acaban de lograr; quedan por reclamar (no dan nada solos). */
export function checkAchievements(s: Save) {
  const x = achCtx(s);
  const got = [];
  for (const a of ACHIEVEMENTS) {
    if (s.ach.includes(a.id)) continue;
    const [v, g] = a.prog(s.stats, x);
    if (v < g) continue;
    s.ach.push(a.id); (s.achClaim ||= []).push(a.id); got.push(a);
  }
  return got;
}
/** Logros ya reclamados (los que cuentan para los bonos «para siempre»). */
export const claimedAch = (s: Save) => s.ach.filter(id => !(s.achClaim || []).includes(id));
/** Reclama un logro cumplido: da su coral, elementos, reliquia o título. Devuelve el logro o null. */
export function claimAchievement(s: Save, id: string) {
  const i = (s.achClaim || []).indexOf(id);
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (i < 0 || !a) return null;
  s.achClaim!.splice(i, 1);
  s.coral += a.reward;
  if (a.el) for (const [k, n] of Object.entries(a.el)) s.coll!.el[k as ElemId] = (s.coll!.el[k as ElemId] || 0) + n;
  if (a.gear && s.gear) grant(s.gear, a.gear);
  if (a.title && !s.coll!.titles.includes(a.id)) s.coll!.titles.push(a.id);
  return a;
}

/** Zona del desafío diario: rota entre las 3 primeras, igual para todos. */
export function challengeZone(date = today()) {
  let h = 0;
  for (const c of date) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ZONES[h % 3];
}
export function challengeSeed(date = today()) {
  let h = 7;
  for (const c of date) h = (h * 131 + c.charCodeAt(0)) >>> 0;
  return h;
}

/* ---------- Cofre del faro ---------- */
import { chestRate, CHEST_HOURS } from './data';
/** Coral acumulado en el cofre, cuánto falta para llenarse (horas) y si está lleno. */
export function chestState(s: Save, now = Date.now()) {
  const h = Math.max(0, (now - (s.chestFrom || now)) / 3.6e6);
  const rate = chestRate(s.stats.bestWave || 0);
  const coral = Math.floor(Math.min(h, CHEST_HOURS) * rate);
  return { coral, full: h >= CHEST_HOURS, left: Math.max(0, CHEST_HOURS - h), max: Math.floor(CHEST_HOURS * rate) };
}
