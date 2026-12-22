// Animación por especie (solo dibujo): aparición, andar, anticipación del ataque, reacción al daño según el arma y
// muerte. Lógica pura sin DOM, para poder probarla en Node (tests/anim.ts). No cambia nada de la partida: lee el
// estado de la criatura (edad, rumbo, temporizadores) y devuelve cuánto mover, girar, estirar y aclarar el sprite.
// Los desplazamientos quedan acotados a una fracción del radio para que lo que se ve coincida con donde se toca.
import type { Enemy, EType } from './game';

/** Cómo se mueve: patas de lado, remada, ondulación, latido con chorro, aleta, planeo, giro, vaivén, flotar, saltos. */
export type Gait = 'scuttle' | 'paddle' | 'undulate' | 'pulse' | 'fin' | 'glide' | 'spin' | 'drift' | 'hover' | 'porpoise';
/** Cómo aparece: sube del fondo, florece (medusas), salta fuera del agua, trepa salpicando o se forma de la bruma. */
export type Rise = 'surface' | 'bloom' | 'leap' | 'crawl' | 'mist';
/** Cómo muere: se voltea panza arriba, rueda de lado, se desinfla, se disuelve, se hunde de cabeza, gira, se hace bruma o se enrosca. */
export type Fall = 'flip' | 'roll' | 'deflate' | 'fade' | 'tilt' | 'spin' | 'mist' | 'coil';

export interface Species {
  gait: Gait; rise: Rise; fall: Fall;
  /** Ritmo del andar (ciclos por segundo) y su amplitud (fracción del radio). */
  f: number; amp: number;
  /** Segundos de anticipación antes de golpear (0 = no ataca cuerpo a cuerpo). */
  wind: number;
  /** Color del aviso (rgb) que brilla al cargar el golpe. */
  tell: string;
}
const S = (gait: Gait, rise: Rise, fall: Fall, f: number, amp: number, wind: number, tell = '255,120,90'): Species => ({ gait, rise, fall, f, amp, wind, tell });

export const SPECIES: Partial<Record<EType, Species>> = {
  crab:       S('scuttle', 'crawl', 'flip', 3.2, .09, .34),
  lavacrab:   S('scuttle', 'crawl', 'flip', 4.4, .1, .26, '255,150,60'),
  hermit:     S('scuttle', 'crawl', 'flip', 2.4, .07, .38),
  lobster:    S('scuttle', 'crawl', 'flip', 2.6, .08, .4),
  jelly:      S('pulse', 'bloom', 'fade', 1.5, .16, .3, '220,150,255'),
  mini:       S('pulse', 'bloom', 'fade', 2.3, .14, .22, '230,180,255'),
  ghost:      S('pulse', 'bloom', 'fade', 1.1, .14, .34, '210,215,255'),
  sardine:    S('fin', 'leap', 'roll', 6.5, .09, .2, '230,245,255'),
  lionfish:   S('fin', 'surface', 'roll', 3.4, .08, .34, '255,150,110'),
  firefish:   S('fin', 'surface', 'roll', 3.8, .08, .45, '255,170,60'),
  angler:     S('fin', 'surface', 'roll', 2.2, .07, .45, '120,240,255'),
  shark:      S('fin', 'leap', 'roll', 2.6, .07, .32, '255,90,90'),
  narwhal:    S('fin', 'leap', 'roll', 1.9, .06, .4, '255,110,110'),
  seahorse:   S('hover', 'surface', 'roll', 1.3, .1, 0, '140,255,210'),
  eel:        S('undulate', 'surface', 'coil', 2.4, .12, .5, '120,255,190'),
  kelpdragon: S('undulate', 'surface', 'coil', 1.6, .1, .38, '170,230,120'),
  puffer:     S('fin', 'surface', 'deflate', 2.8, .06, .5, '255,220,110'),
  turtle:     S('paddle', 'surface', 'tilt', 1.1, .07, .45),
  volturtle:  S('paddle', 'surface', 'tilt', 1, .06, .5, '255,140,60'),
  star:       S('spin', 'crawl', 'spin', .9, .1, .36),
  starlet:    S('spin', 'crawl', 'spin', 1.4, .1, .28),
  seal:       S('porpoise', 'leap', 'roll', 1.6, .1, .34, '220,235,255'),
  ray:        S('glide', 'leap', 'roll', 1.2, .12, .38, '170,150,255'),
  drowned:    S('drift', 'mist', 'mist', .7, .08, .42, '170,255,220'),
};
export const species = (t: EType) => SPECIES[t];

/** Duración de la aparición (s). */
export const RISE_T: Record<Rise, number> = { surface: .7, bloom: .6, leap: .75, crawl: .55, mist: .9 };
/** Duración de la muerte (s). */
export const FALL_T: Record<Fall, number> = { flip: 1.05, roll: 1.1, deflate: .9, fade: .95, tilt: 1.2, spin: 1.05, mist: 1.1, coil: 1.05 };

/** Postura del sprite para este cuadro (en unidades del juego y radianes). Se reutiliza para no crear objetos. */
export interface Pose {
  dx: number; dy: number; rot: number; sx: number; sy: number; alpha: number;
  /** Cuánto bajar el cuerpo respecto de la línea de flotación (px): al emerger y al hundirse. */
  sink: number;
  /** Aviso de ataque (0-1), aro de aparición (0-1, 0 = nada) y brillo extra blanco (0-1). */
  tell: number; ring: number; flash: number;
  /** Tinte de la reacción: 0 nada, 1 quemado, 2 escarcha. Y su fuerza. */
  tint: number; tintK: number;
}
export const newPose = (): Pose => ({ dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, sink: 0, tell: 0, ring: 0, flash: 0, tint: 0, tintK: 0 });
function reset(p: Pose) { p.dx = p.dy = p.rot = p.sink = p.tell = p.ring = p.flash = p.tint = p.tintK = 0; p.sx = p.sy = p.alpha = 1; return p; }

const ease = (k: number) => k * k * (3 - 2 * k);
const back = (k: number) => { const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const clamp01 = (k: number) => k < 0 ? 0 : k > 1 ? 1 : k;
const TAU = Math.PI * 2;

/** Golpe recibido: cuándo empezó (tiempo de la partida) y de qué fuente. */
export interface Hit { t0: number; src: 'beam' | 'turret' | 'tap' | 'area'; }
/** Cuánto dura la reacción a cada fuente (s). */
export const HIT_T = { beam: .16, turret: .26, tap: .22, area: .3 } as const;

/**
 * Postura de una criatura viva.
 * @param t     tiempo de la partida (con el desfase de cada criatura)
 * @param speed velocidad aparente 0-1 (`flow` de bay.ts)
 * @param hit   último golpe recibido, o null
 * @param now   tiempo de la partida sin desfase (para medir el golpe)
 * @param lvl   detalle: 0 (calidad baja) recorta lo caro, 2 todo
 */
export function pose(e: Enemy, t: number, speed: number, hit: Hit | null, now: number, lvl: number, out: Pose): Pose {
  reset(out);
  const sp = SPECIES[e.type];
  if (!sp) return out;
  const r = e.r, ux = Math.cos(e.hd), uy = Math.sin(e.hd);
  const moving = e.stun <= 0, slow = e.slowT > 0 ? .5 : 1;
  const ph = t * sp.f * TAU * slow, A = sp.amp * r * (moving ? 1 : .15);
  const go = .35 + .65 * speed; // al detenerse el andar se calma, no se congela
  // 1) Andar
  switch (sp.gait) {
    case 'scuttle': { // de lado, a saltitos: vaivén perpendicular al rumbo y un rebote corto
      const s = Math.sin(ph);
      out.dx += -uy * s * A * go; out.dy += ux * s * A * go - Math.abs(Math.cos(ph)) * A * .35 * go;
      out.rot += Math.sin(ph * .5) * .05 * go;
      break;
    }
    case 'paddle': { // remada: avanza a empujones y se mece
      const s = Math.sin(ph), push = Math.max(0, s) ** 2;
      out.dx += ux * (push - .4) * A * 1.4 * go; out.dy += uy * (push - .4) * A * 1.4 * go;
      out.rot += Math.sin(ph + 1) * .045;
      out.sy += Math.sin(ph * 2) * .02;
      break;
    }
    case 'undulate': { // la onda en S del cuerpo ya viene en la hoja (anguila); aquí solo un vaivén lateral suave
      const s = Math.sin(ph);
      out.dx += -uy * s * A * .6 * go; out.dy += ux * s * A * .6 * go;
      out.rot += Math.cos(ph) * .04 * go;
      break;
    }
    case 'pulse': { // latido: se encoge, empuja (chorro) y se estira mientras planea
      const c = (ph / TAU) % 1, k = c < .3 ? ease(c / .3) : 1 - ease((c - .3) / .7);
      out.sx += .1 * k - .04; out.sy += -.12 * k + .05;
      const surge = (c < .3 ? ease(c / .3) : 1) * A * 1.2 * go;
      out.dx += ux * (surge - A * .6 * go); out.dy += uy * (surge - A * .6 * go) - Math.sin(ph) * A * .3;
      break;
    }
    case 'fin': { // coletazo: la cola empuja y el cuerpo se tuerce un poco; más rápido cuanto más corre
      const s = Math.sin(ph * (.6 + .6 * speed));
      out.rot += s * .07 * go;
      out.dx += -uy * s * A * .5 * go; out.dy += ux * s * A * .5 * go;
      break;
    }
    case 'glide': { // aleteo: las alas suben y bajan (se aplana y se alarga) y planea
      const s = Math.sin(ph);
      out.sy += s * .1; out.sx -= s * .04;
      out.dy -= Math.abs(s) * A * .5;
      out.rot += Math.sin(ph * .5) * .04;
      break;
    }
    case 'spin': { // la estrella gira despacio sobre sí misma al avanzar y respira
      out.rot += Math.sin(ph * .5) * .16 * go + t * .25 * speed;
      const b = Math.sin(ph) * .05; out.sx += b; out.sy += b;
      break;
    }
    case 'drift': { // marinero: se mece como si flotara sin pisar el fondo
      out.dy += Math.sin(ph) * A;
      out.rot += Math.sin(ph * .7 + 1) * .08;
      break;
    }
    case 'hover': { // caballito: erguido, sube y baja con aleteos cortos
      out.dy += Math.sin(ph) * A * 1.1;
      out.rot += Math.sin(ph * 2) * .035;
      break;
    }
    case 'porpoise': { // foca: arcos cortos sobre el agua cuando corre
      const s = Math.max(0, Math.sin(ph));
      out.dy -= s * A * 2.2 * speed;
      out.rot += Math.cos(ph) * .1 * speed;
      break;
    }
  }
  // 2) Anticipación del ataque: retrocede, se encoge y brilla justo antes de golpear (solo detenida junto a su objetivo)
  const atkSpecial = e.type === 'eel' || e.type === 'narwhal' || e.type === 'firefish' || e.type === 'puffer';
  if (sp.wind > 0 && !atkSpecial && e.lungeT <= 0 && speed < .2 && e.age > .8 && e.atk < sp.wind && e.atk >= 0) {
    const k = ease(1 - e.atk / sp.wind);
    out.dx -= ux * r * .24 * k; out.dy -= uy * r * .24 * k;
    out.sx += .1 * k; out.sy -= .09 * k;
    out.tell = k;
  } else if (e.lungeT > 0) {
    // golpe: se estira hacia delante (la embestida ya la mueve el dibujo)
    const k = Math.sin(clamp01(1 - e.lungeT / .24) * Math.PI);
    out.sx -= .06 * k; out.sy += .08 * k;
  }
  if (e.type === 'firefish' && e.atk < sp.wind && e.atk >= 0 && speed < .2) out.tell = ease(1 - e.atk / sp.wind); // la boca se enciende
  if (e.type === 'eel' && e.chargeT > 0) { const k = 1 - e.chargeT / .5; out.tell = k; out.sx += .05 * k; out.sy += .05 * k; }
  if (e.type === 'narwhal' && e.mode === 1) { // apunta: tiembla y se agacha
    const k = clamp01(1 - e.chargeT);
    out.dx += Math.sin(t * 61) * r * .04 * k; out.dy += r * .05 * k; out.tell = k;
  } else if ((e.type === 'narwhal' || e.type === 'ray') && e.mode === 2) { out.sx -= .08; out.sy += .1; }
  if (e.type === 'puffer' && e.age > .8 && speed < .25) { // a punto de reventar: tiembla
    out.dx += Math.sin(t * 57) * r * .05; out.dy += Math.cos(t * 49) * r * .04; out.tell = .6 + .4 * Math.sin(t * 18);
  }
  // 3) Reacción al daño según el arma
  if (hit) {
    const dur = HIT_T[hit.src], h = (now - hit.t0) / dur;
    if (h >= 0 && h < 1) {
      const k = 1 - h, kick = Math.sin(clamp01(h * 2.2) * Math.PI) * k; // sale rápido y vuelve con suavidad
      const d = Math.hypot(e.x, e.y) || 1, ox = e.x / d, oy = e.y / d; // empuja alejándose del faro
      switch (hit.src) {
        case 'beam': // la luz: chispazo breve y un respingo
          out.flash = Math.max(out.flash, k * .55);
          out.dx += ox * r * .06 * kick; out.dy += oy * r * .06 * kick;
          break;
        case 'turret': // arpón, red o cañón: empujón fuerte y se ladea
          out.dx += ox * r * .2 * kick; out.dy += oy * r * .2 * kick;
          out.rot += (e.id & 1 ? 1 : -1) * .16 * kick;
          out.sx += .06 * kick; out.sy -= .06 * kick;
          break;
        case 'tap': // el dedo: lo aplasta hacia abajo y rebota
          out.sx += .16 * kick; out.sy -= .2 * kick; out.dy += r * .08 * kick;
          out.flash = Math.max(out.flash, k * .35);
          break;
        case 'area': // explosión, destello, rayo, mina: tiembla y queda tiznado
          if (lvl > 0) { out.dx += Math.sin(now * 83 + e.id) * r * .08 * k; out.dy += Math.cos(now * 71 + e.id) * r * .06 * k; }
          out.sy += .05 * kick; out.dy -= r * .1 * kick;
          out.tint = 1; out.tintK = Math.max(out.tintK, .55 * k);
          break;
      }
    }
  }
  if (e.burnT > 0) { out.tint = 1; out.tintK = Math.max(out.tintK, .3 + .15 * Math.sin(t * 13)); }
  else if (e.slowT > 0 && out.tint === 0) { out.tint = 2; out.tintK = Math.min(.35, e.slowT * .35); }
  // 4) Aparición
  const rt = RISE_T[sp.rise];
  if (e.age < rt) {
    const k = clamp01(e.age / rt);
    switch (sp.rise) {
      case 'surface': // sube desde el fondo: entra ya grande pero hundida y oscura
        out.sink += (1 - ease(k)) * r * 1.1; out.alpha *= clamp01(k * 2.2); out.ring = (1 - k) * .6;
        break;
      case 'crawl': // trepa del fondo con salpicón, rebotando
        out.sink += (1 - ease(k)) * r * .9; out.alpha *= clamp01(k * 3); out.sy *= .85 + .15 * back(k); out.ring = (1 - k) * .6;
        break;
      case 'bloom': { // florece: chica y luminosa, se abre pasándose un poco y se asienta
        const s = .35 + .65 * back(k);
        out.sx *= s; out.sy *= s; out.alpha *= clamp01(k * 1.8); out.flash = Math.max(out.flash, (1 - k) * .7);
        break;
      }
      case 'leap': { // salta fuera del agua en arco y cae salpicando
        const arc = Math.sin(k * Math.PI);
        out.dy -= arc * r * 1.05; out.rot += (k - .5) * -.7; out.alpha *= clamp01(k * 4);
        out.ring = k > .75 ? (1 - k) * 4 : 0;
        break;
      }
      case 'mist': // se forma de la bruma: estirado y transparente
        out.sy *= .4 + .6 * ease(k); out.sx *= 1.3 - .3 * ease(k); out.alpha *= ease(k); out.dy -= (1 - k) * r * .4;
        break;
    }
  }
  out.rot = Math.max(-.6, Math.min(.6, out.rot));
  return out;
}

/** Postura de una criatura que muere. k va de 0 (acaba de morir) a 1 (ya no se ve). seed varía el lado del giro. */
export function fallPose(type: EType, k: number, r: number, seed: number, out: Pose): Pose {
  reset(out);
  const sp = SPECIES[type], f: Fall = sp ? sp.fall : 'roll', sg = seed & 1 ? 1 : -1;
  const sinkK = clamp01((k - .25) / .75);
  out.sink = ease(sinkK) * r * 1.6;
  out.alpha = 1 - ease(clamp01((k - .55) / .45));
  out.flash = clamp01(1 - k * 6) * .8; // destello del golpe final
  switch (f) {
    case 'flip': { // salta un poco, se voltea panza arriba y se hunde pataleando
      const up = clamp01(k / .28);
      out.dy -= Math.sin(up * Math.PI) * r * .7;
      out.sy = 1 - 2 * ease(up); // espejo vertical = panza arriba
      out.rot = sg * ease(up) * .5;
      break;
    }
    case 'roll': // rueda de lado, queda flotando un momento y se va al fondo
      out.rot = sg * ease(clamp01(k / .35)) * 1.25;
      out.sy = 1 - .35 * ease(clamp01(k / .35));
      out.dx = sg * k * r * .3;
      break;
    case 'deflate': { // se desinfla temblando como un globo
      const d = clamp01(k / .45);
      out.sx = out.sy = 1.25 - .65 * ease(d);
      out.dx = Math.sin(k * 90) * r * .12 * (1 - d); out.dy = Math.cos(k * 77) * r * .1 * (1 - d);
      out.rot = sg * d * .8;
      break;
    }
    case 'fade': // se apaga y se deshace en luz: se agranda, se aclara y sube un poco
      out.sx = out.sy = 1 + .35 * ease(k);
      out.sink = -ease(k) * r * .5;
      out.alpha = 1 - ease(clamp01(k / .8));
      out.flash = .5 * (1 - k);
      break;
    case 'tilt': // se va de cabeza, despacio
      out.rot = sg * ease(clamp01(k / .5)) * .5;
      out.sink = ease(sinkK) * r * 1.9;
      break;
    case 'spin': // gira como una moneda mientras baja
      out.rot = sg * ease(k) * TAU * 1.5;
      out.sx = out.sy = 1 - .35 * ease(k);
      break;
    case 'mist': // se estira hacia arriba y se deshace en bruma
      out.sy = 1 + .5 * ease(k); out.sx = 1 - .35 * ease(k);
      out.sink = -ease(k) * r * .7;
      out.alpha = 1 - ease(clamp01(k / .85));
      break;
    case 'coil': // se enrosca y se hunde girando
      out.rot = sg * ease(clamp01(k / .6)) * 2.4;
      out.sx = out.sy = 1 - .3 * ease(k);
      break;
  }
  return out;
}
/** Partículas al morir: burbujas (b), chispas de luz (l) o bruma (m). */
export const fallBits = (type: EType): 'b' | 'l' | 'm' => { const f = SPECIES[type]?.fall; return f === 'fade' ? 'l' : f === 'mist' ? 'm' : 'b'; };
