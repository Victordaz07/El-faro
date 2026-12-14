/* Historia por sellos (13 dic): en ciertos niveles la campaña se detiene y la Bitácora del Capitán te manda a otro
 * modo para seguir. Lógica pura (sin DOM). Un sello «at» = nivel que, al ganarlo, lo activa; bloquea el nivel siguiente
 * hasta cumplir la tarea. */
import type { Save } from './save';

export type SealGo = 'shopbtn' | 'endbtn' | 'trialbtn' | 'arsbtn' | 'play';
export interface Seal {
  id: string; at: [number, number];
  title: [string, string]; story: [string, string]; task: [string, string];
  done: [string, string]; go: SealGo; doneGo: SealGo;
  prog: (s: Save) => [number, number];
}
const starsOf = (s: Save, zi: number, n: number) => s.camp?.[zi + '-' + n] || 0;
const best = (s: Save, m: string) => s.modes?.[m]?.best || 0;

export const SEALS: Seal[] = [
  { id: 'invest', at: [0, 2], go: 'shopbtn', doneGo: 'play',
    title: ['El faro está débil', 'The lighthouse is weak'],
    story: ['Dos noches de tormenta y la torre ya cruje. En el sótano encontré los planos del viejo farero: con coral se puede reforzar para siempre.',
      'Two stormy nights and the tower already creaks. In the cellar I found the old keeper\'s plans: with coral it can be strengthened for good.'],
    task: ['Compra tu primera mejora en Investigar', 'Buy your first upgrade in Research'],
    done: ['Las piedras aguantan mejor. Es hora de volver a encender la luz.', 'The stones hold better now. Time to light the lamp again.'],
    prog: s => [Object.values(s.perm || {}).some(v => v > 0) ? 1 : 0, 1] },
  { id: 'aguante', at: [0, 4], go: 'endbtn', doneGo: 'arsbtn',
    title: ['La marea no cesa', 'The tide never stops'],
    story: ['Las criaturas ya no esperan a la noche. Tengo que aprender a resistir sin descanso y sin tiempo para comprar nada.',
      'The creatures no longer wait for nightfall. I must learn to endure with no rest and no time to buy anything.'],
    task: ['Aguanta 8 oleadas en el modo Aguante', 'Hold 8 waves in Endurance mode'],
    done: ['Del fondo del mar subió una carta antigua. Equípala en el Arsenal: te dará ventaja desde el primer minuto.',
      'An ancient card rose from the deep. Equip it in the Arsenal: it gives you an edge from the first minute.'],
    prog: s => [Math.min(8, best(s, 'aguante')), 8] },
  { id: 'costa', at: [0, 6], go: 'endbtn', doneGo: 'play',
    title: ['Piratas en la costa', 'Pirates on the coast'],
    story: ['Llegó un mensajero del pueblo: barcos piratas atacan la muralla. Si cae el pueblo, nadie traerá aceite para el faro.',
      'A messenger came from the village: pirate ships are attacking the wall. If the village falls, no one will bring oil for the lighthouse.'],
    task: ['Aguanta 3 oleadas defendiendo la Costa', 'Hold 3 waves defending the Coast'],
    done: ['El pueblo resiste. Sus herreros me enseñaron a afinar las torretas.', 'The village holds. Its smiths taught me to tune the turrets.'],
    prog: s => [Math.min(3, best(s, 'costa')), 3] },
  { id: 'escolta', at: [0, 8], go: 'endbtn', doneGo: 'play',
    title: ['Suministros', 'Supplies'],
    story: ['Se acaba el aceite. Un barco de suministros viene en camino, pero el mar está lleno de bocas hambrientas.',
      'The oil is running out. A supply ship is on its way, but the sea is full of hungry mouths.'],
    task: ['Entrega 2 cargas en el modo Escolta', 'Deliver 2 loads in Escort mode'],
    done: ['Aceite y provisiones para la gran noche. Algo enorme se mueve bajo la bahía…', 'Oil and supplies for the great night. Something huge moves beneath the bay…'],
    prog: s => [Math.min(2, best(s, 'escolta')), 2] },
  { id: 'prueba', at: [0, 9], go: 'trialbtn', doneGo: 'play',
    title: ['La prueba del farero', 'The keeper\'s trial'],
    story: ['El viejo cuaderno dice que solo un farero probado puede plantarle cara a lo que vive en el fondo. Hay que demostrarlo.',
      'The old notebook says only a proven keeper can face what lives in the deep. Time to prove it.'],
    task: ['Supera una Prueba del faro de la Bahía', 'Clear a Lighthouse Trial of the Bay'],
    done: ['Un faro nuevo para tu Colección. Esta noche, el Kraken.', 'A new lighthouse for your Collection. Tonight, the Kraken.'],
    prog: s => [['marino', 'esmeralda', 'granito'].some(id => (s.coll?.trials?.[id] || 0) > 0) ? 1 : 0, 1] },
  { id: 'travesia', at: [0, 10], go: 'endbtn', doneGo: 'play',
    title: ['Rumbo al Arrecife', 'Course for the Reef'],
    story: ['El Kraken se hundió. Más allá de la bahía brilla un arrecife rojo, y allí también se apagan los faros. Solo se llega en barco.',
      'The Kraken sank. Beyond the bay glows a red reef, and its lighthouses are going dark too. Only a ship can get there.'],
    task: ['Completa una Travesía', 'Complete a Voyage'],
    done: ['Llegaste al Arrecife Rojo. Nuevos mares, nuevos peligros… y un puerto con otros fareros.', 'You reached the Red Reef. New seas, new dangers… and a harbor with other keepers.'],
    prog: s => [s.modes?.travesia?.stars ? 1 : 0, 1] },
];

export const sealById = (id: string) => SEALS.find(x => x.id === id);
/** ¿Cumplido? Queda guardado en `story.done`; también cuenta si el jugador ya había pasado ese punto antes de los sellos. */
export function sealDone(s: Save, x: Seal): boolean {
  const st = s.story = s.story || { done: [], shown: [] };
  if (st.done.includes(x.id)) return true;
  const [zi, n] = x.at, nz = n === 10 ? zi + 1 : zi, nn = n === 10 ? 1 : n + 1;
  const [c, need] = x.prog(s);
  if (c >= need || starsOf(s, nz, nn) > 0) { st.done.push(x.id); return true; }
  return false;
}
/** Sello activado (nivel ganado) y sin cumplir. */
export function activeSeal(s: Save): Seal | undefined {
  return SEALS.find(x => starsOf(s, x.at[0], x.at[1]) > 0 && !sealDone(s, x));
}
/** ¿Este nivel está retenido por un sello sin cumplir? */
export function sealBlocking(s: Save, zi: number, n: number): Seal | undefined {
  const pz = n === 1 ? zi - 1 : zi, pn = n === 1 ? 10 : n - 1;
  const x = SEALS.find(y => y.at[0] === pz && y.at[1] === pn);
  return x && !sealDone(s, x) ? x : undefined;
}
