// Cartas de la Travesía (Fase 2, dic 2026): al hundir criaturas sueltan «espuma dorada»; el barco la recoge
// y al llenar la barra eliges 1 de 3 cartas. Cada carta sube de nivel; algunas, al máximo y con su pareja,
// evolucionan a una forma final. Lógica pura (sin DOM): la usan game.ts, main.ts y el bot de sim:ruta.
import { localize, t } from './i18n';

export type TvRarity = 'comun' | 'rara' | 'epica' | 'evo';
export interface TvCard {
  id: string; name: string; icon: string; max: number; rarity: TvRarity;
  /** Qué hace en cada nivel (el índice 0 = nivel 1). */
  lv: string[];
  /** Solo evoluciones: la carta al máximo que se transforma y la pareja que pide. */
  from?: string; needs?: string;
}

export const TV_CARDS: TvCard[] = [
  { id: 'canon', name: 'Cañón reforzado', icon: '💥', max: 5, rarity: 'comun', lv: ['+20% daño', '+40% daño', '+60% daño', '+80% daño', '+100% daño'] },
  { id: 'polvora', name: 'Pólvora rápida', icon: '🔥', max: 5, rarity: 'comun', lv: ['+18% cadencia', '+36% cadencia', '+54% cadencia', '+72% cadencia', '+90% cadencia'] },
  { id: 'roble', name: 'Casco de roble', icon: '🪵', max: 4, rarity: 'comun', lv: ['+40 casco y lo repara', '+80 casco', '+120 casco · −8% daño recibido', '+160 casco · −16% daño recibido'] },
  { id: 'velas', name: 'Velas de tormenta', icon: '⛵', max: 3, rarity: 'comun', lv: ['+15% velocidad del barco', '+30% velocidad', '+45% velocidad'] },
  { id: 'anzuelo', name: 'Anzuelo imán', icon: '🧲', max: 3, rarity: 'comun', lv: ['Recoges espuma y objetos de más lejos', 'Aún más lejos', 'Desde media pantalla'] },
  { id: 'metralla', name: 'Metralla', icon: '✴️', max: 3, rarity: 'rara', lv: ['Las balas salpican alrededor (25%)', 'Salpican 50%', 'Salpican 75%'] },
  { id: 'brea', name: 'Balas de brea', icon: '🛢️', max: 3, rarity: 'rara', lv: ['Las balas queman (30%)', 'Queman 60%', 'Queman 90%'] },
  { id: 'rebote', name: 'Rebote', icon: '↪️', max: 3, rarity: 'rara', lv: ['25% de rebotar a otra criatura', '45% de rebotar', '65% de rebotar'] },
  { id: 'escudo', name: 'Escudo de olas', icon: '🌊', max: 3, rarity: 'rara', lv: ['Bloquea un golpe cada 16 s', 'Cada 12 s', 'Cada 8 s'] },
  { id: 'carpintero', name: 'Carpintero a bordo', icon: '🔨', max: 3, rarity: 'rara', lv: ['Repara 0.5% del casco por segundo', '1% por segundo', '1.5% por segundo'] },
  { id: 'artilleros', name: 'Artilleros', icon: '🎯', max: 3, rarity: 'rara', lv: ['Andanada: +2 balas y −15% recarga', '+4 balas, −30% recarga', '+6 balas, −45% recarga'] },
  { id: 'doble', name: 'Cañón doble', icon: '⚔️', max: 3, rarity: 'epica', lv: ['50% de disparar otra bala', 'Siempre dispara 2', 'Dispara 2 y a veces 3'] },
  { id: 'minas', name: 'Minas de popa', icon: '💣', max: 3, rarity: 'epica', lv: ['Suelta una mina cada 5 s', 'Cada 4 s, explotan más fuerte', 'Cada 3 s, más fuertes y grandes'] },
  // Evoluciones: carta al máximo + su pareja (al menos nivel 1)
  { id: 'volcan', name: 'Cañón volcánico', icon: '🌋', max: 1, rarity: 'evo', from: 'doble', needs: 'brea', lv: ['Siempre 3 balas que estallan y queman'] },
  { id: 'tempestad', name: 'Tempestad de metralla', icon: '🌪️', max: 1, rarity: 'evo', from: 'metralla', needs: 'rebote', lv: ['Cada bala rebota y salpica en cadena'] },
  { id: 'mareas', name: 'Casco de las mareas', icon: '🐚', max: 1, rarity: 'evo', from: 'escudo', needs: 'roble', lv: ['Escudo cada 5 s y devuelve el daño'] },
  { id: 'estela', name: 'Estela de fuego', icon: '☄️', max: 1, rarity: 'evo', from: 'minas', needs: 'velas', lv: ['Una mina cada 1.2 s que deja fuego'] },
];
localize(TV_CARDS, ['name']);
/** Qué hace la carta en el nivel `lv` (1 = el primero), traducido. */
export const tvLvText = (c: TvCard, lv: number) => t(c.lv[Math.min(c.lv.length, Math.max(1, lv)) - 1]);

export const TV_RARITY_COL: Record<TvRarity, string> = { comun: '#9fd8ff', rara: '#7ff0c0', epica: '#c99bff', evo: '#ffcf5a' };
const WEIGHT: Record<TvRarity, number> = { comun: 3, rara: 2, epica: 1.2, evo: 0 };

/** Espuma dorada que hace falta para pasar del nivel `lv` al siguiente (en el viaje). */
export const tvNeed = (lv: number) => Math.round(7 + 5 * (lv - 1) + 0.6 * (lv - 1) ** 2);

/** Evoluciones que ya se pueden elegir con estas cartas. */
export function tvEvos(have: Record<string, number>) {
  return TV_CARDS.filter(c => c.rarity === 'evo' && !have[c.id] && have[c.from!] >= TV_CARDS.find(x => x.id === c.from)!.max && (have[c.needs!] || 0) >= 1);
}

/** Reparte 3 cartas (la evolución disponible, si hay, siempre sale). `r` = azar 0-1. */
export function tvDeal(have: Record<string, number>, r: () => number = Math.random, n = 3): TvCard[] {
  const out: TvCard[] = tvEvos(have).slice(0, 1);
  // Las cartas que ya evolucionaron no vuelven a salir
  const evolved = new Set(TV_CARDS.filter(c => c.rarity === 'evo' && have[c.id]).map(c => c.from!));
  const pool = TV_CARDS.filter(c => c.rarity !== 'evo' && (have[c.id] || 0) < c.max && !evolved.has(c.id));
  while (out.length < n && pool.length) {
    const tot = pool.reduce((s, c) => s + WEIGHT[c.rarity], 0);
    let x = r() * tot, i = 0;
    for (; i < pool.length - 1; i++) { x -= WEIGHT[pool[i].rarity]; if (x <= 0) break; }
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

/** Efectos de las cartas tomadas, listos para que game.ts los aplique. */
export interface TvFx {
  dmg: number; spd: number; hp: number; arm: number; ship: number; magnet: number;
  splash: number; burn: number; chain: number; shield: number; regen: number;
  volleyN: number; volleyCd: number; twin: number; mineEvery: number; mineDmg: number; mineR: number; fireTrail: boolean; thorn: number;
}
export function tvFx(h: Record<string, number>): TvFx {
  const n = (id: string) => h[id] || 0;
  const volcan = n('volcan') > 0, temp = n('tempestad') > 0, mareas = n('mareas') > 0, estela = n('estela') > 0;
  return {
    dmg: 0.2 * n('canon'),
    spd: 0.18 * n('polvora'),
    hp: 40 * n('roble'),
    arm: n('roble') >= 4 ? 0.16 : n('roble') >= 3 ? 0.08 : 0,
    ship: 0.15 * n('velas'),
    magnet: n('anzuelo') ? [0, 120, 200, 320][n('anzuelo')] : 0,
    splash: 0.25 * n('metralla') + (volcan ? 0.5 : 0) + (temp ? 0.4 : 0),
    burn: 0.3 * n('brea') + (volcan ? 0.9 : 0),
    chain: [0, 0.25, 0.45, 0.65][n('rebote')] + (temp ? 1 : 0),
    shield: mareas ? 5 : [0, 16, 12, 8][n('escudo')],
    regen: 0.005 * n('carpintero'),
    volleyN: 2 * n('artilleros'), volleyCd: 1 - 0.15 * n('artilleros'),
    twin: volcan ? 2 : [0, 0.5, 1, 1.4][n('doble')],
    mineEvery: estela ? 1.2 : [0, 5, 4, 3][n('minas')],
    mineDmg: estela ? 3 : [0, 2.2, 2.8, 3.4][n('minas')],
    mineR: estela ? 70 : [0, 52, 58, 68][n('minas')],
    fireTrail: estela,
    thorn: mareas ? 0.8 : 0,
  };
}
