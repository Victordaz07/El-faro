/**
 * Mercado del puerto (lógica pura, sin DOM): el coral sirve para algo más que investigar.
 * - Ofertas del día: 4 ofertas que cambian cada día (iguales para todos ese día), cada una se compra una vez.
 * - Vender: elementos por coral, a precio bajo (siempre conviene más usarlos).
 * - Trueque: elementos comunes por otros, siempre perdiendo algo, para que el mercado no reemplace a jugar.
 * Solo aparecen elementos de los mundos a los que ya llegaste.
 */
import { ELEMENTS, elemDef, addElems, type CollSave, type ElemId } from './collection';
import { grant, type GearSave } from './gear';

export interface Offer { id: string; kind: 'el' | 'prov'; item: string; n: number; price: number }
export interface MarketSave { date: string; bought: string[] }

/** Precios: comprar cuesta bastante más de lo que se recibe al vender. */
export const PRICE = { common3: 45, rare: 130, pearl: 320, prov: 90 };
export const SELL = { common: 4, rare: 16, pearl: 45 };
/** Trueque: comunes por comunes de otro mundo (5 → 3) y comunes por el raro del mismo mundo (10 → 1). */
export const TRADE = { give: 5, get: 3, toRare: 10 };

const PROVS = ['cofre', 'sacos', 'llama', 'brea'];

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

/** Las 4 ofertas del día según los mundos abiertos (`worlds` = cuántos mundos alcanzaste, 1-5). */
export function dailyOffers(date: string, worlds: number): Offer[] {
  const r = rng('mercado-' + date);
  const commons = ELEMENTS.filter(e => !e.rare && e.zi < worlds);
  const rares = ELEMENTS.filter(e => e.rare && e.zi >= 0 && e.zi < worlds);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const out: Offer[] = [];
  out.push({ id: 'o1', kind: 'el', item: pick(commons).id, n: 3, price: PRICE.common3 });
  let c2 = pick(commons);
  if (commons.length > 1) while (c2.id === out[0].item) c2 = pick(commons);
  out.push({ id: 'o2', kind: 'el', item: c2.id, n: 3, price: PRICE.common3 });
  // La tercera: un raro, o (a veces) una perla negra
  out.push(r() < 0.2 ? { id: 'o3', kind: 'el', item: 'perlanegra', n: 1, price: PRICE.pearl } : { id: 'o3', kind: 'el', item: pick(rares).id, n: 1, price: PRICE.rare });
  out.push({ id: 'o4', kind: 'prov', item: pick(PROVS), n: 1, price: PRICE.prov });
  return out;
}

export const sellPrice = (id: string) => id === 'perlanegra' ? SELL.pearl : elemDef(id)?.rare ? SELL.rare : SELL.common;

/** Compra una oferta. Devuelve el coral gastado (0 si no se pudo). */
export function buyOffer(m: MarketSave, o: Offer, coral: number, coll: CollSave, gear: GearSave): number {
  if (m.bought.includes(o.id) || coral < o.price) return 0;
  if (o.kind === 'el') addElems(coll, Array(o.n).fill(o.item as ElemId));
  else grant(gear, o.item, o.n);
  m.bought.push(o.id);
  return o.price;
}

/** Vende un elemento. Devuelve el coral recibido (0 si no había). */
export function sellElem(coll: CollSave, id: ElemId): number {
  if (!(coll.el[id]! > 0)) return 0;
  coll.el[id] = coll.el[id]! - 1;
  return sellPrice(id);
}

/** Trueque de comunes: 5 de `from` → 3 de `to` (otro común), o 10 de `from` → 1 raro de su mismo mundo. */
export function trade(coll: CollSave, from: ElemId, to: ElemId): boolean {
  const a = elemDef(from), b = elemDef(to);
  if (!a || !b || a.rare || from === to) return false;
  const toRare = b.rare;
  if (toRare && b.zi !== a.zi) return false;
  const give = toRare ? TRADE.toRare : TRADE.give, get = toRare ? 1 : TRADE.get;
  if ((coll.el[from] || 0) < give) return false;
  coll.el[from] = coll.el[from]! - give;
  coll.el[to] = (coll.el[to] || 0) + get;
  if (toRare) coll.rares++;
  return true;
}
