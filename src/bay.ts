import type { Enemy, Game, EType, Mode } from './game';

// Coordenadas relativas al radio. El pivote de las hojas queda cerca de los pies.
interface Contact { line: number; width: number; opacity: number; pulse: number; depth: number; wake: number }
function profile(line:number, width:number, opacity:number, pulse:number, depth:number, wake:number): Contact {
  return {line, width, opacity, pulse, depth, wake};
}
// Ancho cero para nadadores que permanecen bajo la superficie.
export const contacts: Partial<Record<EType,Contact>> = {
  crab:     profile(-.26, 1.12, .41, 3.4, .12, .36),
  hermit:   profile(-.28,  .92, .36, 2.6, .12, .32),
  turtle:   profile(-.48, 1.02, .46, 1.7, .24, .66),
  jelly:    profile(0, 0, .81, 2.7, .25, 0),
  mini:     profile(0, 0, .78, 4.3, .18, 0),
  seahorse: profile(0, 0, .82, 2.1, .23, 0),
  eel:      profile(-.53, .57, .64, 3.2, .47, .45),
  sardine:  profile(0, 0, .85, 5.2, .12, .57),
  puffer:   profile(-.64, .87, .61, 2.3, .25, .32),
  star:     profile(0, 0, .77, 1.8, .12, 0),
  starlet:  profile(0, 0, .78, 2.4, .15, 0),
  // Criaturas de los otros seis mares (dic 2026, fase 3 del combate visual)
  lobster:    profile(-.3, 1.08, .42, 2.6, .12, .34),
  lavacrab:   profile(-.24, 1.05, .45, 4.2, .1, .3),
  lionfish:   profile(-.46, .78, .6, 3.1, .2, .42),
  narwhal:    profile(-.5, .92, .55, 1.9, .18, .62),
  seal:       profile(-.52, .86, .55, 2.2, .2, .55),
  firefish:   profile(-.56, .74, .62, 3.3, .2, .4),
  volturtle:  profile(-.47, 1.06, .46, 1.6, .22, .62),
  angler:     profile(-.58, .72, .64, 1.7, .2, .3),   // asoma el lomo y el señuelo: en el Abismo tiene que leerse
  ghost:      profile(0, 0, .74, 1.3, .24, 0),
  kelpdragon: profile(-.5, .7, .6, 1.6, .3, .4),
  drowned:    profile(-.22, .95, .5, 1.1, .1, .3),
  ray:        profile(-.6, .95, .62, 1.4, .14, .5),   // las alas rozan la superficie: bajo el agua oscura no se veía
  shark:      profile(-.62, .8, .6, 2.4, .16, .7),
};
/**
 * Modos con su propio mar, que no llevan el agua de la Bahía: la Costa (muralla abajo, cámara fija) y la
 * Travesía (mar abierto que avanza, sin isla). Todo lo demás que se juega en la zona `bahia` (campaña,
 * Infinito, Aguante, Escolta, Asedio, Pruebas, Cacería y desafío diario) se ve igual.
 */
export const OWN_SEA: readonly Mode[] = ['costa', 'travesia'];
export const inBay = (g:Game|null) => !!g && g.zone.id === 'bahia' && !OWN_SEA.includes(g.mode) && !g.tv;

/**
 * Agua con profundidad en los siete mares (fase 3, 22 dic): el mismo sistema de la Bahía (repisas, oleaje, criaturas a
 * su profundidad, estelas) con la identidad de cada mar. Colores que el shader suma al agua (lineal 0-1), cuánto se
 * mueve el oleaje (`amp`, `spd`), cuánto se hunden y se ven los nadadores (`depth`, `clear`) y el color de los reflejos.
 * La Bahía queda exactamente como estaba.
 */
export interface Sea {
  id: string;
  shelf: [number, number, number]; base: [number, number, number]; wave: [number, number, number];
  glint: [number, number, number]; curl: [number, number, number];
  amp: number; spd: number; depth: number; clear: number;
  rimDeep: string; rimTop: string;
}
const sea = (id: string, shelf: Sea['shelf'], base: Sea['base'], wave: Sea['wave'], glint: Sea['glint'], curl: Sea['curl'],
  amp: number, spd: number, depth: number, clear: number, rimDeep: string, rimTop: string): Sea => ({ id, shelf, base, wave, glint, curl, amp, spd, depth, clear, rimDeep, rimTop });
export const SEAS: Record<string, Sea> = {
  // Bahía: turquesa y oleaje suave (los valores de siempre)
  bahia:      sea('bahia', [.004, .083, .086], [.001, .032, .042], [.01, .05, .064], [.22, .45, .51], [.05, .22, .22], 1, 1, 1, 1, '#87ecff', '#d9fffa'),
  // Arrecife Rojo: repisas de coral rosado y agua tibia y clara
  arrecife:   sea('arrecife', [.07, .03, .035], [.016, .006, .01], [.05, .02, .03], [.5, .3, .28], [.24, .1, .1], .95, 1, .95, 1.06, '#ffb7a8', '#ffe6dc'),
  // Mar Helado: agua quieta, fría y transparente; destellos blancos y oleaje lento
  helado:     sea('helado', [.03, .07, .09], [.01, .025, .04], [.02, .045, .06], [.5, .58, .64], [.16, .22, .26], .7, .6, 1.05, 1.12, '#cdeeff', '#f2fbff'),
  // Volcán Submarino: agua turbia y caliente, brillo naranja desde el fondo
  volcan:     sea('volcan', [.06, .022, .004], [.02, .006, 0], [.05, .018, .004], [.55, .26, .08], [.26, .1, .02], .85, 1.15, .95, .86, '#ffc08a', '#ffe2c4'),
  // El Abismo: apenas se ve el fondo; los nadadores van más hondos y oscuros (lo demás lo hace la luz del faro)
  abismo:     sea('abismo', [.012, .01, .045], [.004, .003, .016], [.012, .01, .04], [.24, .2, .5], [.08, .06, .2], .6, .7, 1.25, .85, '#b9a8ff', '#e2dcff'),
  // Bosque de los Naufragios: verde turbio entre el kelp
  naufragios: sea('naufragios', [.012, .05, .022], [.004, .018, .008], [.012, .04, .02], [.22, .42, .26], [.06, .18, .08], .8, .85, 1.1, .85, '#a8f0b8', '#dcffe4'),
  // Ojo de la Tormenta: oleaje picado y rápido, destellos violetas
  tormenta:   sea('tormenta', [.02, .026, .06], [.006, .008, .022], [.03, .035, .07], [.38, .4, .62], [.12, .13, .26], 1.6, 1.8, 1, .92, '#c8ccff', '#eef0ff'),
};
/** El mar con profundidad de esta partida, o null en la Costa, la Travesía y fuera de partida. */
export const seaOf = (g: Game | null): Sea | null => g && !OWN_SEA.includes(g.mode) && !g.tv ? SEAS[g.zone.id] || null : null;
/** Altura del oleaje (-1 a 1) en un punto; cada mar tiene su ritmo. */
/** Cuánto ilumina el haz del faro un punto del mar (0-1). Es el mismo cono que pinta la luz (render.ts `lighting`):
    sale de la linterna (0, ly) hacia `lamp`, mide 330 de largo y se abre de 6 a 78 de medio ancho. Más fuerte cerca del
    faro y en el centro del haz, con el borde suave. Solo dibujo: el daño del haz no cambia. */
export function beamLight(x: number, y: number, lamp: number, ly: number): number {
  const dy = y - ly, d = Math.hypot(x, dy);
  if (d > 330 || d < 1) return 0;
  const a = Math.atan2(dy, x) - lamp, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  const half = Math.atan2(6 + 72 * d / 330, d);
  if (da >= half) return 0;
  return (1 - d / 330) * Math.min(1, (1 - da / half) * 1.6);
}
export function tide(x:number,y:number,t:number, s: Sea = SEAS.bahia) {
  return Math.sin(x*.035+y*.068-t*2.1*s.spd)*.68 + Math.sin(y*.093-x*.024-t*1.3*s.spd)*.32;
}

// El rastro responde al desplazamiento real y se desvanece al parar. Sin tocar la simulación.
const tracks = new WeakMap<Enemy,{x:number;y:number;t:number;speed:number}>();
export function flow(e:Enemy,t:number) {
  let prev = tracks.get(e);
  if (!prev) {
    prev = {x:e.x,y:e.y,t,speed:0};
    tracks.set(e,prev);
  }
  const dt = t-prev.t;
  if (dt > 0) {
    const v = Math.hypot(e.x-prev.x,e.y-prev.y) / dt;
    const speed = e.stun > 0 || v > 300 ? 0 : Math.min(1,v/42);
    prev.speed += (speed-prev.speed)*Math.min(1,dt*7);
    prev.x=e.x; prev.y=e.y; prev.t=t;
  }
  return prev.speed;
}
