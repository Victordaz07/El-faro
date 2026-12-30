import { JEST } from './jestFlag';
// Aceite del faro (14 dic, Victor: «aceite en todo»): cada partida gasta 1 aceite. Se recarga solo con el
// tiempo (1 cada OIL_EVERY minutos hasta OIL_MAX), con premios diarios (misiones, cofre del día, premio diario)
// y comprando con coral (cada compra del día cuesta más). Lógica pura, sin DOM.
// Quedan libres el desafío diario y la Cacería (ya tienen su propio límite por día) y las primeras partidas.

/** Encendido o apagado. Victor (14 dic): apagado mientras prueba; se enciende para el juego final. */
export const OIL_ON = JEST; // en jest.com el aceite está encendido
export const OIL_MAX = 10;
/** Minutos para recargar 1 aceite. */
export const OIL_EVERY = 20;
/** Tope al que pueden llegar los premios (por encima del máximo de recarga). */
export const OIL_CAP = 30;
/** Partidas gratis al empezar el juego (tutorial y primeros niveles). */
export const OIL_FREE_RUNS = 6;
/** Compra con coral: 3 aceites; el precio se dobla con cada compra del mismo día. */
export const OIL_PACK = 3;
export const oilPrice = (buysToday: number) => 25 * Math.pow(2, buysToday);
/** Premios diarios en aceite. */
export const OIL_REWARD = { mission: 1, dailyChest: 2, streak: 2 };
/** Hueco para la tienda con dinero real (todavía sin monetización). */
export const OIL_REAL_SHOP = false;

export interface OilSave { n: number; t: number; buys: number; day: string; }
export const freshOil = (now: number): OilSave => ({ n: OIL_MAX, t: now, buys: 0, day: '' });

const MS = OIL_EVERY * 60_000;

/** Pone al día la recarga por tiempo. Devuelve el mismo objeto. */
export function oilTick(o: OilSave, now: number): OilSave {
  if (o.n >= OIL_MAX) { o.t = now; return o; }
  const k = Math.floor((now - o.t) / MS);
  if (k > 0) { o.n = Math.min(OIL_MAX, o.n + k); o.t = o.n >= OIL_MAX ? now : o.t + k * MS; }
  return o;
}
/** Milisegundos para el siguiente aceite (0 si está lleno). */
export function oilNext(o: OilSave, now: number) { return o.n >= OIL_MAX ? 0 : Math.max(0, o.t + MS - now); }
/** Gasta 1 aceite si hay. */
export function oilSpend(o: OilSave, now: number) {
  oilTick(o, now);
  if (o.n < 1) return false;
  if (o.n >= OIL_MAX) o.t = now; // empieza a recargar desde ahora
  o.n--;
  return true;
}
/** Devuelve o regala aceite (puede pasar del máximo de recarga hasta OIL_CAP). */
export function oilGive(o: OilSave, n: number) { o.n = Math.min(OIL_CAP, o.n + n); }
/** Precio de la próxima compra con coral hoy. */
export function oilBuyPrice(o: OilSave, day: string) { return oilPrice(o.day === day ? o.buys : 0); }
export function oilBuy(o: OilSave, day: string) {
  if (o.day !== day) { o.day = day; o.buys = 0; }
  o.buys++;
  oilGive(o, OIL_PACK);
}
