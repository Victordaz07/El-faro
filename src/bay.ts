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
  starlet:  profile(0, 0, .78, 2.4, .15, 0)
};
/**
 * Modos con su propio mar, que no llevan el agua de la Bahía: la Costa (muralla abajo, cámara fija) y la
 * Travesía (mar abierto que avanza, sin isla). Todo lo demás que se juega en la zona `bahia` (campaña,
 * Infinito, Aguante, Escolta, Asedio, Pruebas, Cacería y desafío diario) se ve igual.
 */
export const OWN_SEA: readonly Mode[] = ['costa', 'travesia'];
export const inBay = (g:Game|null) => !!g && g.zone.id === 'bahia' && !OWN_SEA.includes(g.mode) && !g.tv;
export function tide(x:number,y:number,t:number) {
  return Math.sin(x*.035+y*.068-t*2.1)*.68 + Math.sin(y*.093-x*.024-t*1.3)*.32;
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
