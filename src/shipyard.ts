// Astillero de la Travesía (dic 2026): mejoras permanentes del barco del jugador, pieza por pieza.
// Lógica pura (sin DOM): la usan game.ts (bonos de la partida), main.ts (pantalla) y los bots.
// Cada pieza sube de nivel con MADERA (se junta en la Travesía); en el nivel 5 elige un camino, que además pide CORAL.
import { L } from './i18n';

export type PartId = 'casco' | 'vela' | 'canon' | 'costados' | 'farol' | 'bodega';
export interface YardSave { wood: number; lv: Partial<Record<PartId, number>>; br: Partial<Record<PartId, 1 | 2>>; }
export const emptyYard = (): YardSave => ({ wood: 0, lv: {}, br: {} });

/** Nivel máximo de cada pieza y nivel en que elige camino. */
export const YARD_MAX = 8, YARD_BRANCH = 5;
/** Madera para pasar del nivel n al n+1 (índice = nivel actual). */
const WOOD = [12, 18, 26, 36, 48, 60, 76, 96]; // el doble desde que el viaje es el doble de largo (~30 de madera por viaje)
/** Coral que pide elegir el camino (además de la madera de ese nivel). */
export const BRANCH_CORAL = 60;

export interface PartDef {
  id: PartId; name: [string, string]; what: [string, string];
  /** Marcador del modelo 3D (barco-jugador-markers.json) donde brilla la pieza en el Astillero: [x, y, z]. */
  at: [number, number, number];
  branches: [{ name: [string, string]; desc: [string, string] }, { name: [string, string]; desc: [string, string] }];
}
export const PARTS: PartDef[] = [
  { id: 'casco', name: ['Casco', 'Hull'], what: ['+6 % de vida del barco por nivel.', '+6% ship health per level.'], at: [0.21, 0.09, -0.06],
    branches: [
      { name: ['Blindado', 'Ironclad'], desc: ['Las balas del galeón, las rocas y las minas te hacen 25 % menos.', 'Galleon shots, rocks and mines deal 25% less.'] },
      { name: ['Carpintero', 'Carpenter'], desc: ['Los barriles reparan el doble y el casco se repara solo, despacio.', 'Barrels repair twice as much and the hull slowly mends itself.'] },
    ] },
  { id: 'vela', name: ['Vela', 'Sail'], what: ['+3 % de velocidad del barco por nivel.', '+3% ship speed per level.'], at: [0, 0.78, 0.05],
    branches: [
      { name: ['Viento de cola', 'Tailwind'], desc: ['+15 % más de velocidad.', '+15% more speed.'] },
      { name: ['Maniobra', 'Handling'], desc: ['Acelera y gira mucho más rápido, y los remolinos no te frenan.', 'Accelerates and turns much faster, and whirlpools don\'t slow you.'] },
    ] },
  { id: 'canon', name: ['Cañón giratorio', 'Swivel cannon'], what: ['+5 % de daño y +3 % de cadencia por nivel.', '+5% damage and +3% fire rate per level.'], at: [0.047, 0.32, 0.279],
    branches: [
      { name: ['Metralla', 'Grapeshot'], desc: ['Cada bala salpica a las criaturas de alrededor (35 % del daño).', 'Each shot splashes nearby creatures (35% of the damage).'] },
      { name: ['Bala de brea', 'Tar shot'], desc: ['Las balas prenden fuego: queman 60 % más del daño en 2 s.', 'Shots set targets on fire: they burn for 60% more damage over 2 s.'] },
    ] },
  { id: 'costados', name: ['Cañones de costado', 'Side cannons'], what: ['Andanada: +1 bala cada 3 niveles y recarga 4 % más rápida por nivel.', 'Broadside: +1 ball every 3 levels and 4% faster reload per level.'], at: [0.222, 0.13, 0.014],
    branches: [
      { name: ['Andanada pesada', 'Heavy broadside'], desc: ['+2 balas y cada una pega 35 % más fuerte.', '+2 balls and each hits 35% harder.'] },
      { name: ['Recarga rápida', 'Quick reload'], desc: ['La Andanada se recarga 40 % más rápido.', 'The broadside reloads 40% faster.'] },
    ] },
  { id: 'farol', name: ['Farol', 'Lantern'], what: ['Las balas del galeón tardan 0.04 s más en caer y disparas 3 % más lejos por nivel.', 'Galleon shots take 0.04 s longer to land and you shoot 3% farther per level.'], at: [0.114, 0.486, -0.462],
    branches: [
      { name: ['Vigía', 'Lookout'], desc: ['Las balas del galeón tardan 0.3 s más en caer.', 'Galleon shots take 0.3 s longer to land.'] },
      { name: ['Imán', 'Magnet'], desc: ['Los barriles, restos y cofres vienen solos hacia ti.', 'Barrels, wreckage and chests drift toward you.'] },
    ] },
  { id: 'bodega', name: ['Bodega', 'Hold'], what: ['Cada entrega paga +1 de madera por nivel.', 'Each delivery pays +1 wood per level.'], at: [-0.103, 0.348, -0.06],
    branches: [
      { name: ['Comerciante', 'Merchant'], desc: ['+50 % de madera y coral en cada viaje.', '+50% wood and coral on every voyage.'] },
      { name: ['Contrabando', 'Smuggler'], desc: ['Cada entrega cuenta doble para ganar reliquias.', 'Each delivery counts twice toward relics.'] },
    ] },
];
export const partDef = (id: PartId) => PARTS.find(p => p.id === id)!;
export const partName = (p: PartDef) => L(p.name[0], p.name[1]);

export const partLv = (y: YardSave | undefined, id: PartId) => (y?.lv[id] || 0);
/** Lo que cuesta subir la pieza un nivel: madera y (al elegir camino) coral. Null si ya está al máximo. */
export function partCost(y: YardSave, id: PartId) {
  const lv = partLv(y, id);
  if (lv >= YARD_MAX) return null;
  return { wood: WOOD[lv], coral: lv + 1 === YARD_BRANCH ? BRANCH_CORAL : 0, branch: lv + 1 === YARD_BRANCH };
}
/** Sube la pieza (con el camino si toca elegirlo). Devuelve el coral que hay que cobrar, o -1 si no se puede. */
export function upgradePart(y: YardSave, id: PartId, coral: number, br?: 1 | 2): number {
  const c = partCost(y, id);
  if (!c || y.wood < c.wood || coral < c.coral || (c.branch && !br)) return -1;
  y.wood -= c.wood;
  y.lv[id] = partLv(y, id) + 1;
  if (c.branch) y.br[id] = br;
  return c.coral;
}

/** Lo que el Astillero le da a una partida de la Travesía. */
export interface YardBonus {
  hp: number; dmg: number; spd: number; rng: number; splash: number; burn: number;
  ship: number; accel: number; whirl: boolean;
  hitK: number; barrelK: number; regen: number;
  volleyN: number; volleyCd: number; volleyDmg: number;
  warn: number; magnet: number;
  woodPer: number; loot: number; delivK: number;
}
export function yardBonus(y: YardSave | undefined): YardBonus {
  const l = (id: PartId) => partLv(y, id), b = (id: PartId) => y?.br[id] || 0;
  return {
    hp: 0.06 * l('casco'),
    hitK: b('casco') === 1 ? 0.75 : 1,
    barrelK: b('casco') === 2 ? 2 : 1,
    regen: b('casco') === 2 ? 0.004 : 0, // fracción de la vida máxima por segundo
    ship: (1 + 0.03 * l('vela')) * (b('vela') === 1 ? 1.15 : 1),
    accel: b('vela') === 2 ? 1.7 : 1,
    whirl: b('vela') === 2,
    dmg: 0.05 * l('canon'),
    spd: 0.03 * l('canon'),
    splash: b('canon') === 1 ? 0.35 : 0,
    burn: b('canon') === 2 ? 0.6 : 0,
    volleyN: Math.floor(l('costados') / 3) + (b('costados') === 1 ? 2 : 0),
    volleyCd: Math.pow(0.96, l('costados')) * (b('costados') === 2 ? 0.6 : 1),
    volleyDmg: b('costados') === 1 ? 1.35 : 1,
    warn: 0.04 * l('farol') + (b('farol') === 1 ? 0.3 : 0),
    rng: 0.03 * l('farol'),
    magnet: b('farol') === 2 ? 110 : 0,
    woodPer: l('bodega'),
    loot: b('bodega') === 1 ? 1.5 : 1,
    delivK: b('bodega') === 2 ? 2 : 1,
  };
}

/** Madera que se gana en la Travesía (la suma la partida en g.wood): restos = probabilidad de 1, piratas = media por barco hundido. */
export const WOOD_GAIN = { restos: 0.5, cofre: 2, pirate: 0.5, supply: 2, arrive: 3 };

/** Texto «ahora → siguiente» de una pieza para la ficha del Astillero. */
export function partNow(id: PartId, lv: number): string {
  switch (id) {
    case 'casco': return L(`+${6 * lv} % vida`, `+${6 * lv}% health`);
    case 'vela': return L(`+${3 * lv} % velocidad`, `+${3 * lv}% speed`);
    case 'canon': return L(`+${5 * lv} % daño · +${3 * lv} % cadencia`, `+${5 * lv}% damage · +${3 * lv}% rate`);
    case 'costados': return L(`+${Math.floor(lv / 3)} balas · recarga −${Math.round((1 - Math.pow(0.96, lv)) * 100)} %`, `+${Math.floor(lv / 3)} balls · reload −${Math.round((1 - Math.pow(0.96, lv)) * 100)}%`);
    case 'farol': return L(`+${(0.04 * lv).toFixed(2)} s de aviso · +${3 * lv} % alcance`, `+${(0.04 * lv).toFixed(2)} s warning · +${3 * lv}% range`);
    case 'bodega': return L(`+${lv} madera por entrega`, `+${lv} wood per delivery`);
  }
}
