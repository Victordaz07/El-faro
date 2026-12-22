// Perfil del jugador (dic 2026): foto de perfil (avatar) y marco que se ganan jugando. Lógica pura (sin DOM).
// Cada pieza tiene una condición; `profileCtx()` en main.ts junta del guardado lo que hace falta para revisarlas.
import { localize, L } from './i18n';

export interface ProfSave {
  av: string; fr: string;
  /** Misiones diarias reclamadas y días de premio diario cobrados (para desbloquear piezas). */
  mis: number; days: number;
  /** Piezas ya vistas (las demás desbloqueadas salen con NUEVO). */
  seen: string[];
  /** Piezas de las que ya se avisó al volver al menú. */
  told?: string[];
  /** Casa de Mareas (prueba): aspectos de adorno del faro y del barco, aparte del combate (ver casa.ts). */
  look?: import('./casa').LookSave;
}
export const freshProf = (): ProfSave => ({ av: 'farero', fr: 'madera', mis: 0, days: 0, seen: ['av-farero', 'av-farera', 'fr-madera'] });

/** Lo que el perfil necesita saber del progreso. */
export interface ProfCtx {
  lv: number; stars: number; mis: number; days: number; runs: number; achs: number;
  /** Jefes de mundo vencidos (índice del mundo 0-6). */
  bosses: number[]; midSea: number[];
  /** Niveles de la campaña ganados en cada mundo (0-10, índice del mundo). Opcional: solo lo usan las metas de Siete mares. */
  cleared?: number[];
  /** Modos ganados al menos una vez. */
  modes: string[];
  kills: number;
  /** Reputación en cada bando (rango 1-5 según `RANK_REP` de faction.ts). */
  rank: { mercader: number; pirata: number };
}

type Need =
  | { k: 'start' } | { k: 'lv'; n: number } | { k: 'stars'; n: number } | { k: 'mis'; n: number } | { k: 'days'; n: number }
  | { k: 'boss'; n: number } | { k: 'allBoss' } | { k: 'midSea'; n: number } | { k: 'seven' } | { k: 'mode'; id: string } | { k: 'achs'; n: number } | { k: 'kills'; n: number } | { k: 'runs'; n: number }
  | { k: 'rank'; side: 'mercader' | 'pirata'; n: number };

export interface ProfItem { id: string; kind: 'av' | 'fr'; name: string; icon: string; col: string; need: Need }

/** Fotos de perfil: personajes y criaturas del juego. `col` = fondo del círculo mientras no haya pintura. */
export const AVATARS: ProfItem[] = [
  { id: 'farero', kind: 'av', name: 'El farero', icon: '🧔', col: '#2a5a7a', need: { k: 'start' } },
  { id: 'farera', kind: 'av', name: 'La farera', icon: '👩', col: '#2a5a7a', need: { k: 'start' } },
  { id: 'gaviota', kind: 'av', name: 'Gaviota', icon: '🕊️', col: '#3a6a8a', need: { k: 'runs', n: 3 } },
  { id: 'caballito', kind: 'av', name: 'Caballito de mar', icon: '🐴', col: '#2c7a72', need: { k: 'mis', n: 5 } },
  { id: 'medusa', kind: 'av', name: 'Medusa', icon: '🪼', col: '#5a3a8a', need: { k: 'lv', n: 5 } },
  { id: 'marinero', kind: 'av', name: 'Marinero', icon: '⛵', col: '#2a4a7a', need: { k: 'mode', id: 'travesia' } },
  { id: 'vigia', kind: 'av', name: 'Vigía de la muralla', icon: '🏰', col: '#4a5a6a', need: { k: 'mode', id: 'costa' } },
  { id: 'pirata', kind: 'av', name: 'Capitán pirata', icon: '🏴‍☠️', col: '#5a2a2a', need: { k: 'mode', id: 'asedio' } },
  { id: 'narval', kind: 'av', name: 'Narval', icon: '🦄', col: '#3a7a9a', need: { k: 'stars', n: 40 } },
  { id: 'perla', kind: 'av', name: 'Perla negra', icon: '⚫', col: '#2a2a3a', need: { k: 'days', n: 7 } },
  { id: 'anguila', kind: 'av', name: 'Anguila eléctrica', icon: '⚡', col: '#2a4a5a', need: { k: 'kills', n: 5000 } },
  { id: 'kraken', kind: 'av', name: 'Kraken', icon: '🐙', col: '#6a2a4a', need: { k: 'boss', n: 0 } },
  { id: 'cangrejo', kind: 'av', name: 'Rey Cangrejo', icon: '🦀', col: '#8a3a2a', need: { k: 'boss', n: 1 } },
  { id: 'serpiente', kind: 'av', name: 'Serpiente de Hielo', icon: '🐍', col: '#3a7aaa', need: { k: 'boss', n: 2 } },
  { id: 'titan', kind: 'av', name: 'Titán de Magma', icon: '🌋', col: '#8a4a1a', need: { k: 'boss', n: 3 } },
  { id: 'leviatan', kind: 'av', name: 'Leviatán', icon: '🐉', col: '#2a3a6a', need: { k: 'boss', n: 4 } },
  { id: 'almirante', kind: 'av', name: 'Almirante Dorado', icon: '⚓', col: '#1e3a6e', need: { k: 'rank', side: 'mercader', n: 5 } },
  { id: 'azote', kind: 'av', name: 'Azote de los Mares', icon: '☠️', col: '#4a1416', need: { k: 'rank', side: 'pirata', n: 5 } },
];

/** Marcos: el aro alrededor de la foto. `col` = color del aro mientras no haya pintura. */
export const FRAMES: ProfItem[] = [
  { id: 'madera', kind: 'fr', name: 'Madera de muelle', icon: '🪵', col: '#8a6a44', need: { k: 'start' } },
  { id: 'cuerda', kind: 'fr', name: 'Cuerda de barco', icon: '🪢', col: '#c2a070', need: { k: 'lv', n: 3 } },
  { id: 'coral', kind: 'fr', name: 'Coral', icon: '🪸', col: '#ff8a7a', need: { k: 'mis', n: 15 } },
  { id: 'faro', kind: 'fr', name: 'Luz del faro', icon: '🏮', col: '#ffe9a8', need: { k: 'stars', n: 20 } },
  { id: 'hielo', kind: 'fr', name: 'Hielo', icon: '❄️', col: '#a8e6ff', need: { k: 'boss', n: 2 } },
  { id: 'lava', kind: 'fr', name: 'Lava', icon: '🔥', col: '#ff6a2a', need: { k: 'boss', n: 3 } },
  { id: 'abismo', kind: 'fr', name: 'Abismo', icon: '🌌', col: '#7a5aff', need: { k: 'boss', n: 4 } },
  { id: 'pirata', kind: 'fr', name: 'Bandera pirata', icon: '☠️', col: '#3a3a44', need: { k: 'mode', id: 'asedio' } },
  { id: 'liga', kind: 'fr', name: 'Liga de Mercaderes', icon: '⚓', col: '#d9a441', need: { k: 'rank', side: 'mercader', n: 3 } },
  { id: 'hermandad', kind: 'fr', name: 'Hermandad Pirata', icon: '☠️', col: '#b3262a', need: { k: 'rank', side: 'pirata', n: 3 } },
  { id: 'medallas', kind: 'fr', name: 'Medallas', icon: '🏅', col: '#7ff0e0', need: { k: 'achs', n: 20 } },
  { id: 'tormenta', kind: 'fr', name: 'Ojo de la tormenta', icon: '🌀', col: '#3fd7c4', need: { k: 'allBoss' } },
];
localize(AVATARS, ['name']);
localize(FRAMES, ['name']);

// El identificador de cada par permanece estable en guardados y clasificaciones.
export const SEA_SETS = [
  ['Brisa del puerto', 'Harbor Breeze', 'Ancla de bahía', 'Bay Anchor', '#54c9c8'],
  ['Chispa del arrecife', 'Reef Spark', 'Corona de coral', 'Coral Crown', '#ff8366'],
  ['Zorro de la aurora', 'Aurora Fox', 'Hielo polar', 'Polar Ice', '#a6eaff'],
  ['Forjador de mareas', 'Tide Smith', 'Roca fundida', 'Molten Rock', '#ff9a48'],
  ['Lucero abisal', 'Abyssal Star', 'Ventosas de luz', 'Glowing Tentacles', '#bb91fa'],
  ['Capitana Nutria', 'Captain Otter', 'Timón del bosque', 'Forest Helm', '#8cd671'],
  ['Águila del trueno', 'Thunder Eagle', 'Acero de tormenta', 'Storm Steel', '#77baff'],
  ['Almirante de los siete mares', 'Admiral of the Seven Seas', 'Laurel de oro', 'Golden Laurel', '#ffd37b']
].map(([av, enAv, fr, enFr, col], i) => {
  const id = 'mar' + (i + 1);
  function piece(kind: 'av'|'fr'): ProfItem {
    const photo = kind === 'av';
    return { id, kind, col, icon: '⚓', get name() { return photo ? L(av,enAv) : L(fr,enFr); },
      need: i === 7 ? {k:'seven'} : {k:photo ? 'midSea' : 'boss', n:i} };
  }
  return { av:piece('av'), fr:piece('fr'), id, col };
});
AVATARS.push(...SEA_SETS.map(s => s.av));
FRAMES.push(...SEA_SETS.map(s => s.fr));

/** Una meta de la colección Siete mares: qué falta, cuánto llevas y cuánto pide. */
export interface SeaGoal { kind: 'av' | 'fr' | 'set'; done: boolean; have: number; need: number; label: string; text: string }
export const SEA_PHOTO_LV = 5;
/**
 * Metas del conjunto `i` de Siete mares para la galería del perfil (barra de progreso + texto).
 * Mares 1-7: la foto pide ganar el nivel 5 de su mundo y el marco ganar el nivel 10 (el jefe);
 * el progreso son los niveles ganados en ese mundo. El conjunto 8 pide los siete jefes.
 */
export function seaGoals(i: number, c: ProfCtx, bossName: (zi: number) => string): SeaGoal[] {
  const set = SEA_SETS[i];
  if (!set) return [];
  if (i === 7) {
    const have = [0, 1, 2, 3, 4, 5, 6].filter(z => c.bosses.includes(z)).length, done = profOpen(set.fr, c);
    return [{ kind: 'set', done, have: done ? 7 : have, need: 7, label: L('Foto y marco', 'Portrait and frame'),
      text: done ? L('Conseguidos', 'Earned') : L('Vence a los siete jefes de mundo', 'Defeat all seven world bosses') }];
  }
  const won = Math.max(0, Math.min(10, c.cleared?.[i] ?? 0));
  const photo = profOpen(set.av, c), rim = profOpen(set.fr, c);
  return [
    { kind: 'av', done: photo, have: photo ? SEA_PHOTO_LV : Math.min(SEA_PHOTO_LV, won), need: SEA_PHOTO_LV, label: L('Foto', 'Portrait'),
      text: photo ? L('Conseguida', 'Earned') : L(`Gana el nivel ${i + 1}–${SEA_PHOTO_LV}`, `Win level ${i + 1}–${SEA_PHOTO_LV}`) },
    { kind: 'fr', done: rim, have: rim ? 10 : won, need: 10, label: L('Marco', 'Frame'),
      text: rim ? L('Conseguido', 'Earned') : L(`Vence a ${bossName(i)} en el nivel ${i + 1}–10`, `Defeat ${bossName(i)} on level ${i + 1}–10`) },
  ];
}
/** Avance total de un conjunto (0-1) para la barrita de cada casilla de la galería. */
export function seaProgress(i: number, c: ProfCtx, bossName: (zi: number) => string): number {
  const g = seaGoals(i, c, bossName);
  return g.length ? g.reduce((a, x) => a + x.have / x.need, 0) / g.length : 0;
}

export const profItem = (kind: 'av' | 'fr', id: string) => (kind === 'av' ? AVATARS : FRAMES).find(x => x.id === id);

export function profOpen(it: ProfItem, c: ProfCtx): boolean {
  const n = it.need;
  switch (n.k) {
    case 'start': return true;
    case 'lv': return c.lv >= n.n;
    case 'stars': return c.stars >= n.n;
    case 'mis': return c.mis >= n.n;
    case 'days': return c.days >= n.n;
    case 'runs': return c.runs >= n.n;
    case 'achs': return c.achs >= n.n;
    case 'kills': return c.kills >= n.n;
    case 'midSea': return c.midSea.includes(n.n) || c.bosses.includes(n.n);
    case 'seven': return [0,1,2,3,4,5,6].every(i => c.bosses.includes(i));
    case 'boss': return c.bosses.includes(n.n);
    case 'allBoss': return [0, 1, 2, 3, 4].every(i => c.bosses.includes(i));
    case 'mode': return c.modes.includes(n.id);
    case 'rank': return c.rank[n.side] >= n.n;
  }
}

/** Cómo se consigue (texto corto) y cuánto falta, para la ficha de una pieza bloqueada. */
export function profHow(it: ProfItem, c: ProfCtx, bossName: (zi: number) => string, modeName: (id: string) => string): string {
  const n = it.need;
  switch (n.k) {
    case 'start': return L('Desde el principio', 'From the start');
    case 'lv': return L(`Farero nivel ${n.n} (tienes ${c.lv})`, `Keeper level ${n.n} (you have ${c.lv})`);
    case 'stars': return L(`${n.n} estrellas (tienes ${c.stars})`, `${n.n} stars (you have ${c.stars})`);
    case 'mis': return L(`Reclama ${n.n} misiones diarias (${c.mis})`, `Claim ${n.n} daily missions (${c.mis})`);
    case 'days': return L(`Cobra ${n.n} premios diarios (${c.days})`, `Collect ${n.n} daily rewards (${c.days})`);
    case 'runs': return L(`Juega ${n.n} partidas (${c.runs})`, `Play ${n.n} runs (${c.runs})`);
    case 'achs': return L(`Reclama ${n.n} logros (${c.achs})`, `Claim ${n.n} achievements (${c.achs})`);
    case 'kills': return L(`Hunde ${n.n} criaturas (${c.kills})`, `Sink ${n.n} creatures (${c.kills})`);
    case 'boss': return L(`Vence a ${bossName(n.n)} (nivel 10 de su mundo)`, `Defeat ${bossName(n.n)} (level 10 of its world)`);
    case 'midSea': return L('Supera el nivel ', 'Clear level ') + (n.n + 1) + '–5';
    case 'seven': return L('Vence a los siete jefes','Defeat all seven bosses') + ' (' + c.bosses.length + '/7)';
    case 'allBoss': return L(`Vence a los 5 primeros jefes de mundo (${c.bosses.filter(i=>i<5).length}/5)`, `Defeat the first 5 world bosses (${c.bosses.filter(i=>i<5).length}/5)`);
    case 'mode': return L(`Gana el modo ${modeName(n.id)}`, `Win the ${modeName(n.id)} mode`);
    case 'rank': return n.side === 'mercader' ? L(`Llega al rango ${n.n} de la Liga de Mercaderes (tienes ${c.rank.mercader})`, `Reach rank ${n.n} in the Merchant League (you have ${c.rank.mercader})`) : L(`Llega al rango ${n.n} de la Hermandad Pirata (tienes ${c.rank.pirata})`, `Reach rank ${n.n} in the Pirate Brotherhood (you have ${c.rank.pirata})`);
  }
}

/** Piezas recién desbloqueadas que el jugador aún no vio. */
export function profNew(p: ProfSave, c: ProfCtx): ProfItem[] {
  return [...AVATARS, ...FRAMES].filter(it => profOpen(it, c) && !p.seen.includes(it.kind + '-' + it.id));
}

/** Nombres de farero al azar (corto, ≤ 16 letras, para el ranking): sustantivo + adjetivo + número. */
const NAME_ES: [string[], string[]] = [
  ['Gaviota', 'Marea', 'Ancla', 'Coral', 'Bruma', 'Faro', 'Vigía', 'Timón', 'Ola', 'Perla', 'Brújula', 'Tritón', 'Velero', 'Kraken', 'Delfín', 'Albatros'],
  ['Valiente', 'Veloz', 'Feroz', 'Brava', 'Audaz', 'Serena', 'Errante', 'Dorado', 'Salvaje', 'Sabio', 'Astuto', 'Fiel', 'Noble', 'Rayo'],
];
const NAME_EN: [string[], string[]] = [
  ['Brave', 'Swift', 'Fierce', 'Bold', 'Calm', 'Wild', 'Wise', 'Sly', 'Loyal', 'Noble', 'Salty', 'Stormy', 'Golden', 'Lucky'],
  ['Gull', 'Tide', 'Anchor', 'Coral', 'Mist', 'Beacon', 'Helm', 'Wave', 'Pearl', 'Compass', 'Kraken', 'Dolphin', 'Sailor', 'Keeper'],
];
export function randomName(en: boolean, rnd: () => number = Math.random): string {
  const [a, b] = en ? NAME_EN : NAME_ES;
  for (;;) {
    const n = `${a[Math.floor(rnd() * a.length)]} ${b[Math.floor(rnd() * b.length)]}`;
    const full = `${n} ${10 + Math.floor(rnd() * 90)}`;
    if (full.length <= 16) return full;
  }
}
/** Limpia un nombre escrito: sin saltos ni símbolos raros, espacios simples, máx. 16. */
export const cleanName = (v: string) => v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
