// Cacería semanal (5 dic, Fase 5): cada semana un jefe épico distinto; 3 intentos al día; tu mejor puntaje de la semana
// cuenta para el ranking de cazadores y el de gremios, y abre 3 premios. Lógica pura + Firestore por REST.
// Firestore: hunt/{semana}/players/{uid} = mi mejor caza de esa semana (un documento por jugador, sin contador global).
import { weekId } from './leaderboard';
import { auth, req, query, url, enc, S, N, idOf, on, type Fields } from './guild';

/** Duración máxima de la caza desde que empieza la oleada del jefe. */
export const HUNT_TIME = 240;
export const HUNT_TRIES = 3;
export const HUNT_MAX = 1500;
/** Premios de la semana por tu mejor puntaje (cada uno se cobra una vez). */
export const HUNT_TIERS = [
  { pts: 250, coral: 15, frag: 1 },
  { pts: 650, coral: 30, frag: 2 },
  { pts: 1000, coral: 50, frag: 3 },
];
export const HUNT_NAMES: [string, string][] = [
  ['El Kraken', 'The Kraken'], ['El Rey Cangrejo', 'The Crab King'], ['La Serpiente de Hielo', 'The Ice Serpent'],
  ['El Titán de Magma', 'The Magma Titan'], ['El Leviatán', 'The Leviathan'],
];
/** Qué jefe se caza esta semana (mundo 0-4). Rota distinto que el mundo de la Guerra de las Mareas. */
export function huntBoss(wk = weekId()) {
  const n = Number(wk.split('-W')[1]) || 0;
  return (n + 2) % 5;
}
/**
 * Puntaje de una caza (0-1500): hasta 300 por romper las piezas del jefe (tentáculos, pinzas, anillos, placas, señuelos)
 * y hasta 700 por el daño al cuerpo; si lo hundes, 1000 + hasta 500 por rapidez.
 */
export function huntScore(h: { t: number; body: number; bodyMax: number; parts: number; partMax: number }, won: boolean) {
  if (won) return Math.min(HUNT_MAX, 1000 + Math.round(500 * Math.max(0, 1 - h.t / HUNT_TIME)));
  const bf = h.bodyMax > 0 ? Math.min(1, h.body / h.bodyMax) : 0, pf = h.partMax > 0 ? Math.min(1, h.parts / h.partMax) : 0;
  return Math.min(999, Math.round(700 * bf + 300 * pf));
}

/* ---------- Guardado local ---------- */
export interface HuntSave { wk: string; best: number; day: string; used: number; claimed: number[]; sent: number; lastSend?: number; runs: number }
export const freshHunt = (): HuntSave => ({ wk: weekId(), best: 0, day: '', used: 0, claimed: [], sent: 0, runs: 0 });
/** Semana nueva: todo vuelve a cero (el ranking anterior queda en Firestore). */
export function rollHunt(h: HuntSave, wk = weekId()) {
  if (h.wk !== wk) { h.wk = wk; h.best = 0; h.claimed = []; h.sent = 0; h.runs = 0; }
}
export function triesLeft(h: HuntSave, today: string) { return h.day === today ? Math.max(0, HUNT_TRIES - h.used) : HUNT_TRIES; }
export function useTry(h: HuntSave, today: string) {
  if (h.day !== today) { h.day = today; h.used = 0; }
  h.used++; h.runs++;
}
export const tiersReady = (h: HuntSave) => HUNT_TIERS.map((_, i) => i).filter(i => h.best >= HUNT_TIERS[i].pts && !h.claimed.includes(i));

/* ---------- Firestore ---------- */
export const huntOnline = on;
export interface HuntRow { id: string; best: number; name: string; av: string; fr: string; sd: string; gid: string; gname: string; me: boolean }
const toRow = (d: { name: string; fields: Fields }, me: string): HuntRow => {
  const f = d.fields || {};
  return { id: idOf(d.name), best: Math.min(HUNT_MAX, N(f, 'best')), name: S(f, 'name') || '?', av: S(f, 'av'), fr: S(f, 'fr'), sd: S(f, 'sd').slice(0, 2), gid: S(f, 'gid'), gname: S(f, 'gname'), me: idOf(d.name) === me };
};
/** Los mejores cazadores de la semana (100) + mi fila. */
export async function huntRows(wk: string): Promise<HuntRow[]> {
  const a = await auth();
  const docs = await query(`/hunt/${wk}`, 'players', { orderBy: [{ field: { fieldPath: 'best' }, direction: 'DESCENDING' }], limit: 100 });
  const rows = docs.map(d => toRow(d, a.uid));
  if (!rows.some(r => r.me)) {
    const d = await req('GET', url(`/hunt/${wk}/players/${a.uid}`)) as { name?: string; fields: Fields } | null;
    if (d?.name) rows.push(toRow(d as { name: string; fields: Fields }, a.uid));
  }
  return rows;
}
export interface HuntMe { name: string; av: string; fr: string; sd: string; gid: string; gname: string }
/** Sube mi mejor caza (una escritura cada 30 s como mucho). */
export async function huntSend(h: HuntSave, me: HuntMe) {
  if (h.best <= h.sent) return false;
  if (h.lastSend && Date.now() - h.lastSend < 31000) return false;
  const a = await auth();
  await req('PATCH', url(`/hunt/${h.wk}/players/${a.uid}`), { fields: enc({
    best: h.best, name: me.name.slice(0, 20), av: me.av.slice(0, 16), fr: me.fr.slice(0, 16), sd: me.sd.slice(0, 2),
    gid: me.gid.slice(0, 6), gname: me.gname.slice(0, 18), last: Date.now(),
  }) });
  h.sent = h.best; h.lastSend = Date.now();
  return true;
}
/** Ranking de gremios: la suma de los mejores puntajes de sus miembros esta semana. */
export function guildHunt(rows: HuntRow[]) {
  const m = new Map<string, { gid: string; name: string; pts: number; n: number }>();
  for (const r of rows) {
    if (!r.gid) continue;
    const g = m.get(r.gid) || { gid: r.gid, name: r.gname || r.gid, pts: 0, n: 0 };
    g.pts += r.best; g.n++; m.set(r.gid, g);
  }
  return [...m.values()].sort((a, b) => b.pts - a.pts);
}
