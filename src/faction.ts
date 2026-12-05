// Bandos (5 dic): Liga de Mercaderes y Hermandad Pirata, y «La Guerra de las Mareas» cada semana.
// Diseño en docs/bandos-diseno.md (síntesis de 4 opiniones). Lógica pura + Firestore por REST.
// Firestore: war/{semana}/players/{uid} = mi aporte de esa semana (sin contador global: la barra se calcula leyendo esos documentos).
import { weekId } from './leaderboard';
import { auth, req, query, url, enc, S, N, idOf, on, type Fields } from './guild';

export type SideId = 'mercader' | 'pirata';
export interface SideDef {
  id: SideId; icon: string; col: string; col2: string;
  name: [string, string]; short: [string, string]; motto: [string, string];
  modes: string[]; // modos «propios»: valen el doble
  ranks: [string, string][];
  contract: [string, string];
}
export const SIDES: Record<SideId, SideDef> = {
  mercader: {
    id: 'mercader', icon: '⚓', col: '#ffcf5a', col2: '#1e3a6e',
    name: ['Liga de Mercaderes', 'Merchant League'], short: ['La Liga', 'The League'],
    motto: ['Donde otros dan la vuelta, tú llevas la carga. Llegas con todo intacto.', 'Where others turn back, you deliver. You arrive with everything intact.'],
    modes: ['escolta', 'travesia'],
    ranks: [['Aprendiz', 'Apprentice'], ['Comerciante', 'Trader'], ['Armador', 'Shipowner'], ['Maestre de Rutas', 'Route Master'], ['Almirante Dorado', 'Golden Admiral']],
    contract: ['Gana una Travesía o una Escolta con el barco al 75 % o más', 'Win a Voyage or an Escort with the ship at 75% or more'],
  },
  pirata: {
    id: 'pirata', icon: '☠️', col: '#ff6b5a', col2: '#2a0f12',
    name: ['Hermandad Pirata', 'Pirate Brotherhood'], short: ['La Hermandad', 'The Brotherhood'],
    motto: ['Nadie cruza estas aguas sin que tú te enteres. Te llevas todo.', 'Nothing crosses these waters without you knowing. You take it all.'],
    modes: ['asedio', 'costa'],
    ranks: [['Grumete', 'Deckhand'], ['Bucanero', 'Buccaneer'], ['Corsario', 'Privateer'], ['Capitán', 'Captain'], ['Azote de los Mares', 'Scourge of the Seas']],
    contract: ['Hunde 8 barcos rivales en el Asedio o la Costa', 'Sink 8 rival ships in Siege or Coast'],
  },
};
export const SIDE_IDS: SideId[] = ['mercader', 'pirata'];
export const other = (s: SideId): SideId => (s === 'mercader' ? 'pirata' : 'mercader');

/* ---------- Números (docs/bandos-diseno.md) ---------- */
export const SIDE_LV = 8;              // farero nivel 8 para elegir
export const RANK_REP = [0, 150, 500, 1200, 2500];
export const CAP_RUN = 30, CAP_DAY = 150, CAP_WEEK = 1000;
export const CONTRACT_PTS = 50, CONTRACT_SHIPS = 8, CONTRACT_HP = 0.75;
export const WAR_GOAL = 800;           // meta común de los dos bandos
export const MIN_PAY = 60;             // aporte mínimo para cobrar el cierre
export const UNDERDOG = 1.2;           // +20 % al bando con menos jugadores
export const MIN_SIDE = 3;             // menos de 3 en un bando: la semana es solo cooperativa
export const CHANGE_COST = 200;
export const PRIZE = { win: { coral: 40, frag: 2 }, lose: { coral: 20, frag: 1 }, goal: { coral: 10 }, coop: { coral: 30, frag: 1 } };
export const VICTOR_DAYS = 7;
/** Barcos que cuentan para el contrato pirata. */
export const RIVAL_SHIPS = ['pirate', 'raider', 'captain', 'mega'];

/** Rango (0-4) según la reputación. */
export function rankOf(rep: number) {
  let r = 0;
  while (r + 1 < RANK_REP.length && rep >= RANK_REP[r + 1]) r++;
  const from = RANK_REP[r], to = RANK_REP[r + 1] ?? from;
  return { r, rest: rep - from, need: Math.max(1, to - from), max: r >= RANK_REP.length - 1 };
}
/** Mundo donde ocurre la guerra esta semana (rota por los 5 mundos; solo ambientación). */
export function warZone(wk = weekId()) {
  const n = Number(wk.split('-W')[1]) || 0;
  return n % 5;
}

/* ---------- Guardado local ---------- */
export interface SideSave {
  id: SideId | null;
  asked: boolean;                       // ya se le ofreció elegir (al llegar al nivel 8)
  next: SideId | null;                  // cambio pedido: vale desde la semana siguiente
  rep: Record<SideId, number>;          // reputación por bando (al cambiar se congela, no se pierde)
  wk: string; pts: number; sent: number; // puntos de esta semana y cuántos ya subí
  day: string; dayPts: number;
  contract: { wk: string; prog: number; done: boolean };
  paid: string[];                       // semanas ya cobradas
  last?: WarResult & { wk: string; mine: number; side: SideId; coral: number; frag: number }; // resumen de la semana pasada
  victor?: number;                      // «Vencedor de la Marea» hasta esta fecha
  lastSend?: number;
}
export const freshSide = (): SideSave => ({
  id: null, asked: false, next: null, rep: { mercader: 0, pirata: 0 },
  wk: weekId(), pts: 0, sent: 0, day: '', dayPts: 0, contract: { wk: weekId(), prog: 0, done: false }, paid: [],
});

/** Al empezar una semana nueva: aplica el cambio de bando pedido y reinicia lo semanal. Devuelve la semana anterior si había puntos. */
export function rollSide(s: SideSave, wk = weekId()): { prevWk: string; prevPts: number; prevSide: SideId | null } | null {
  if (s.wk === wk) return null;
  const prev = { prevWk: s.wk, prevPts: s.pts, prevSide: s.id };
  if (s.next) { s.id = s.next; s.next = null; }
  s.wk = wk; s.pts = 0; s.sent = 0;
  s.contract = { wk, prog: 0, done: false };
  return prev;
}

/** Puntos de guerra de una partida (sin topes). */
export function runWarPts(side: SideId, mode: string, waves: number, won: boolean) {
  const base = Math.max(0, Math.floor(waves) + (won ? 5 : 0));
  return Math.min(CAP_RUN, base * (SIDES[side].modes.includes(mode) ? 2 : 1));
}
/** Suma una partida respetando los topes de día y semana; avanza el contrato. Devuelve lo que se sumó. */
export function addWar(s: SideSave, today: string, mode: string, waves: number, won: boolean, hpFrac: number, ships: number) {
  if (!s.id) return { pts: 0, contract: false, rank: -1 };
  rollSide(s);
  if (s.day !== today) { s.day = today; s.dayPts = 0; }
  const before = rankOf(s.rep[s.id]).r;
  let pts = runWarPts(s.id, mode, waves, won);
  pts = Math.max(0, Math.min(pts, CAP_DAY - s.dayPts, CAP_WEEK - s.pts));
  // Contrato semanal: +50 una vez por semana (fuera del tope diario, dentro del semanal)
  let contract = false;
  const c = s.contract;
  if (!c.done) {
    if (s.id === 'mercader' && won && (mode === 'travesia' || mode === 'escolta') && hpFrac >= CONTRACT_HP) c.prog = 1;
    if (s.id === 'pirata' && (mode === 'asedio' || mode === 'costa')) c.prog += ships;
    if (s.id === 'mercader' ? c.prog >= 1 : c.prog >= CONTRACT_SHIPS) { c.done = true; contract = true; }
  }
  const bonus = contract ? Math.min(CONTRACT_PTS, CAP_WEEK - s.pts - pts) : 0;
  s.pts += pts + bonus; s.dayPts += pts;
  s.rep[s.id] += pts + bonus;
  const after = rankOf(s.rep[s.id]).r;
  return { pts: pts + bonus, contract, rank: after > before ? after : -1 };
}

/* ---------- La barra de la semana ---------- */
export interface WarRow { id: string; side: SideId; pts: number; name: string; rep: number; me: boolean }
export interface WarResult {
  score: Record<SideId, number>; raw: Record<SideId, number>; count: Record<SideId, number>;
  n: number; under: SideId | null; total: number; goal: boolean; coop: boolean; winner: SideId | null;
}
/** Calcula la guerra: cada bando suma sus N mejores aportes (N = jugadores del bando más chico, mínimo 3) y el bando más chico gana +20 %. */
export function warScore(rows: WarRow[]): WarResult {
  const by: Record<SideId, number[]> = { mercader: [], pirata: [] };
  for (const r of rows) if (r.pts > 0 && by[r.side]) by[r.side].push(Math.min(CAP_WEEK, r.pts));
  for (const k of SIDE_IDS) by[k].sort((a, b) => b - a);
  const count = { mercader: by.mercader.length, pirata: by.pirata.length };
  const raw = { mercader: by.mercader.reduce((a, b) => a + b, 0), pirata: by.pirata.reduce((a, b) => a + b, 0) };
  const n = Math.max(MIN_SIDE, Math.min(count.mercader, count.pirata));
  const under: SideId | null = count.mercader === count.pirata ? null : count.mercader < count.pirata ? 'mercader' : 'pirata';
  const score = { mercader: 0, pirata: 0 };
  for (const k of SIDE_IDS) score[k] = Math.round(by[k].slice(0, n).reduce((a, b) => a + b, 0) * (k === under ? UNDERDOG : 1));
  const total = raw.mercader + raw.pirata;
  const coop = count.mercader < MIN_SIDE || count.pirata < MIN_SIDE;
  const winner: SideId | null = coop || score.mercader === score.pirata ? null : score.mercader > score.pirata ? 'mercader' : 'pirata';
  return { score, raw, count, n, under, total, goal: total >= WAR_GOAL, coop, winner };
}
/** Premio de cierre para quien aportó al menos MIN_PAY. */
export function weekPrize(r: WarResult, side: SideId, mine: number) {
  if (mine < MIN_PAY) return { coral: 0, frag: 0, victor: false };
  const base = r.coop ? PRIZE.coop : r.winner === side ? PRIZE.win : r.winner ? PRIZE.lose : PRIZE.lose;
  return { coral: base.coral + (r.goal ? PRIZE.goal.coral : 0), frag: base.frag, victor: !r.coop && r.winner === side };
}

/* ---------- Firestore ---------- */
export const warOnline = on;
export interface WarMe { name: string; av: string; fr: string; lv: number }
const toRow = (d: { name: string; fields: Fields }, me: string): WarRow => {
  const f = d.fields || {}, sd = S(f, 'side') as SideId;
  return { id: idOf(d.name), side: sd === 'pirata' ? 'pirata' : 'mercader', pts: N(f, 'pts'), name: S(f, 'name') || '?', rep: N(f, 'rep'), me: idOf(d.name) === me };
};
/** Todos los aportes de una semana (hasta 300). */
export async function warRows(wk: string): Promise<WarRow[]> {
  const a = await auth();
  const docs = await query(`/war/${wk}`, 'players', { limit: 300 });
  return docs.map(d => toRow(d, a.uid));
}
/** Sube mis puntos de la semana (máx. 80 por escritura y una cada 60 s, como piden las reglas). Devuelve cuánto subió. */
export async function warSend(s: SideSave, me: WarMe): Promise<number> {
  if (!s.id || s.pts <= s.sent) return 0;
  if (s.lastSend && Date.now() - s.lastSend < 61000) return 0;
  const a = await auth();
  const pts = Math.min(s.pts, s.sent + 80);
  const dayPts = Math.min(s.dayPts, 200);
  await req('PATCH', url(`/war/${s.wk}/players/${a.uid}`), { fields: enc({
    side: s.id, pts, day: s.day, dayPts, last: Date.now(), rep: s.rep[s.id],
    name: me.name.slice(0, 20), av: me.av.slice(0, 16), fr: me.fr.slice(0, 16), lv: me.lv,
  }) });
  const up = pts - s.sent;
  s.sent = pts; s.lastSend = Date.now();
  return up;
}
