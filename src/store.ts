// Tienda (todas las versiones): catálogo, entregas y gastos de doblones. Lógica pura (sin DOM ni SDK).
import type { Save } from './save';
import { OIL_ON, oilGive, freshOil } from './oil';
import { freshGear } from './gear';

export interface ShopSave {
  gold: number;
  /** Compras ya entregadas (purchaseToken): una compra nunca se entrega dos veces. */
  tokens: string[];
  welcome?: boolean;
  alba?: boolean;
  /** Vidas extra guardadas (continuar sin pagar). */
  lives: number;
  /** Último día en que el Club del Farero dio sus doblones. */
  clubDay: string;
  /** Niveles ganados con una partida continuada → estrellas que ya tenía ganadas limpio (el ranking solo cuenta esas). */
  cont?: Record<string, number>;
  /** Premio pendiente de un anuncio con recompensa. */
  ad?: AdKind;
}
export type AdKind = 'oil' | 'coral' | 'chest' | 'life';

export const freshShop = (): ShopSave => ({ gold: 0, tokens: [], lives: 0, clubDay: '' });
export const shopOf = (s: Save) => (s.shop = s.shop || freshShop());

/** Productos que hay que crear en la consola de Jest y en Play Console con estos mismos SKU. El precio es la propuesta. */
export const PRODUCTS = [
  { sku: 'welcome_pack', usd: 1.99, once: 'welcome' as const, gold: 200, coral: 150, oil: 10, frag: 0, prov: 0, skin: 'coral' },
  { sku: 'captain_pack', usd: 4.99, once: null, gold: 0, coral: 300, oil: 10, frag: 40, prov: 2, skin: '' },
  { sku: 'gold_100', usd: 0.99, once: null, gold: 100, coral: 0, oil: 0, frag: 0, prov: 0, skin: '' },
  { sku: 'gold_550', usd: 4.99, once: null, gold: 550, coral: 0, oil: 0, frag: 0, prov: 0, skin: '' },
  { sku: 'gold_1200', usd: 9.99, once: null, gold: 1200, coral: 0, oil: 0, frag: 0, prov: 0, skin: '' },
  { sku: 'alba_set', usd: 2.99, once: 'alba' as const, gold: 0, coral: 0, oil: 0, frag: 0, prov: 0, skin: '' },
];
export type Product = typeof PRODUCTS[number];

export const CLUB = { sku: 'keeper_club', usd: 4.99, daily: 30, coralK: 0.25 };
export const PRICE_GOLD = { continue: 30, oil: 20, life: 30, coral: 50 };
export const CORAL_PACK = 150;
export const SKIN_PRICE: Record<string, number> = { marino: 150, esmeralda: 200, nocturno: 250, coral: 300, aurora: 350, solar: 400 };

export const owns = (s: Save, p: Product) => !!p.once && !!shopOf(s)[p.once];

function giveSkin(s: Save, id: string) {
  const c = s.coll!;
  c.faros[id] = Math.max(c.faros[id] || 0, 1);
}
const giveOil = (s: Save, n: number) => { s.oil = s.oil || freshOil(Date.now()); oilGive(s.oil, n); };

/** Entrega una compra. Devuelve false si ese token ya se entregó o el producto no existe. */
export function grant(s: Save, sku: string, token: string): boolean {
  const sh = shopOf(s), p = PRODUCTS.find(x => x.sku === sku);
  if (!p || sh.tokens.includes(token)) return false;
  sh.gold += p.gold;
  s.coral += p.coral;
  if (p.oil && OIL_ON) giveOil(s, p.oil);
  if (p.frag) { s.gear = s.gear || freshGear(); s.gear.frag = (s.gear.frag || 0) + p.frag; }
  if (p.prov) { s.gear = s.gear || freshGear(); for (const id of ['cofre', 'sacos', 'llama', 'brea']) s.gear.prov[id] = (s.gear.prov[id] || 0) + p.prov; }
  if (p.skin) giveSkin(s, p.skin);
  if (p.once) sh[p.once] = true;
  sh.tokens = [...sh.tokens, token].slice(-200);
  return true;
}

export function spend(s: Save, n: number) {
  const sh = shopOf(s);
  if (sh.gold < n) return false;
  sh.gold -= n;
  return true;
}
/** Cambios de doblones por cosas del juego. */
export function buyOil(s: Save, max: number) { if (!OIL_ON || !spend(s, PRICE_GOLD.oil)) return false; giveOil(s, max); return true; }
export function buyLife(s: Save) { if (!spend(s, PRICE_GOLD.life)) return false; shopOf(s).lives++; return true; }
export function buyCoral(s: Save) { if (!spend(s, PRICE_GOLD.coral)) return false; s.coral += CORAL_PACK; return true; }
export function buySkin(s: Save, id: string) {
  if (!SKIN_PRICE[id] || s.coll!.faros[id] || !spend(s, SKIN_PRICE[id])) return false;
  giveSkin(s, id); return true;
}
export function claimClub(s: Save, day: string) {
  const sh = shopOf(s);
  if (sh.clubDay === day) return 0;
  sh.clubDay = day; sh.gold += CLUB.daily; return CLUB.daily;
}
/** Entrega el premio pendiente de un anuncio. */
export function grantAd(s: Save) {
  const sh = shopOf(s), k = sh.ad || 'coral';
  delete sh.ad;
  if (k === 'oil') giveOil(s, 3);
  else if (k === 'life') sh.lives++;
  else s.coral += k === 'chest' ? 40 : 20;
  return k;
}

/** Anota las estrellas de un nivel ganado. `continued` = se ganó pagando por continuar. Llamar antes de cambiar `save.camp`. */
export function noteStars(s: Save, key: string, stars: number, continued: boolean) {
  const prev = s.camp?.[key] || 0, cont = s.shop?.cont;
  if (continued) { if (stars > prev) (shopOf(s).cont ||= {})[key] = cont?.[key] ?? prev; }
  else if (cont && key in cont) { cont[key] = Math.max(cont[key], stars); if (cont[key] >= Math.max(prev, stars)) delete cont[key]; }
}
/** Estrellas para el ranking: las de partidas continuadas no cuentan. */
export const rankStars = (s: Save) => Object.entries(s.camp || {}).reduce((n, [k, v]) => n + Math.min(v, s.shop?.cont?.[k] ?? v), 0);
