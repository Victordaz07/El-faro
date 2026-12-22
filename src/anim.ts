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
  /** Bestiario 01: cuadro de la hoja de acciones (ataque, golpe o muerte) o -1 para seguir con la hoja de nado. */
  act: number;
}
export const newPose = (): Pose => ({ dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, sink: 0, tell: 0, ring: 0, flash: 0, tint: 0, tintK: 0, act: -1 });
function reset(p: Pose) { p.dx = p.dy = p.rot = p.sink = p.tell = p.ring = p.flash = p.tint = p.tintK = 0; p.sx = p.sy = p.alpha = 1; p.act = -1; return p; }

/* ---------- Bestiario 01 (piloto, 22 dic): clips de verdad del modelo ----------
   Cangrejo, medusa, tiburón y dragón de algas traen Swim, Attack, Hit y Death. El nado reemplaza su hoja de siempre;
   ataque, golpe y muerte van en una hoja de acciones de 10 cuadros por dirección, en este orden:
     0 reposo (Attack 0 s = Hit 0 y 0.3 s = Death 0 s = Attack 0.8 s) · 1-3 Attack 0.25 / 0.45 / 0.58 s
     4-5 Hit 0.075 / 0.22 s · 6-9 Death 0.22 / 0.48 / 0.72 / 1 s
   Cuando una especie usa clips (`cl` en pose y fallPose), el código deja de hacer lo que el clip ya hace (el vuelco al
   morir, el estirón del ataque, el ladeo del golpe y el balanceo del nado) para no sumarlo dos veces. Lo propio del
   arma (destello, tizne, escarcha, empujón lejos del faro) y del agua (hundirse, aro, espuma) sigue igual. */
/** Bits de `cl`: la hoja principal es el clip Swim; la hoja de acciones ya llegó. */
export const CL_SWIM = 1, CL_ACT = 2;
const ATK_T = [0, .25, .45, .58, .8], ATK_F = [0, 1, 2, 3, 0];
const HIT_CT = [0, .075, .22, .3], HIT_F = [-1, 4, 5, -1];
const DEATH_T = [0, .22, .48, .72, 1], DEATH_F = [0, 6, 7, 8, 9];
/** Cuadro más cercano a `tau` segundos del clip. */
function nearestF(ts: number[], fs: number[], tau: number) {
  let b = 0;
  for (let i = 1; i < ts.length; i++) if (Math.abs(ts[i] - tau) < Math.abs(ts[b] - tau)) b = i;
  return fs[b];
}
/** Segundos del clip Attack (0-0.8): la carga cubre 0-0.5 y el golpe empieza en 0.5, justo cuando el juego aplica el
    daño (`lungeT` arranca en 0.24 s), así el pico del mordisco (0.58 s) cae en el impacto. -1 si no está atacando. */
export function attackClipT(e: Enemy, sp: Species, speed: number): number {
  // Bestiario completo: los que no atacan con `lungeT` siguen sus propios tiempos del juego (sin cambiarlos)
  const since = e.atkRate - e.atk; // segundos desde que se reinició su contador
  const after = (t0: number) => since >= t0 && since < t0 + .24 ? .5 + .3 * (since - t0) / .24 : -1; // recuperación tras el golpe
  switch (e.type) {
    case 'seahorse': // la curación: carga en el último medio segundo y suelta al curar (atk vuelve a atkRate)
      return e.atk >= 0 && e.atk < .5 ? .5 * (1 - e.atk / .5) : after(0);
    case 'eel': // se carga 0.5 s brillando (chargeT) y suelta la descarga al terminar
      return e.chargeT > 0 ? .5 * (1 - e.chargeT / .5) : after(.5);
    case 'narwhal': case 'ray': // apunta (modo 1), embiste (2) y golpea al llegar (3)
      if (e.mode === 1) return .5 * clamp01(1 - e.chargeT / (e.type === 'narwhal' ? 1 : .7));
      if (e.mode === 2) return .45;
      if (e.mode === 3 && e.lungeT <= 0) { const a = after(0); if (a >= 0) return a; }
      break;
    case 'puffer': { // se infla al acercarse al faro y revienta al tocarlo
      const d = Math.hypot(e.x, e.y), k = clamp01((95 - d) / Math.max(1, 95 - e.stop));
      return d < 95 ? .58 * k : -1;
    }
  }
  if (e.lungeT > 0) return .5 + .3 * clamp01(1 - e.lungeT / .24);
  if (sp.wind > 0 && speed < .2 && e.age > .8 && e.atk < sp.wind && e.atk >= 0) return .5 * (1 - e.atk / sp.wind);
  return -1;
}
/** Cuadro de la hoja de acciones para el ataque, el golpe o la muerte (-1 = nado). */
export const attackFrame = (tau: number) => tau < 0 ? -1 : nearestF(ATK_T, ATK_F, tau);
export const hitFrame = (h: number) => h < 0 || h >= 1 ? -1 : nearestF(HIT_CT, HIT_F, h * .3);
export const deathFrame = (sec: number) => nearestF(DEATH_T, DEATH_F, Math.min(1, Math.max(0, sec)));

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
 * @param cl    clips de Bestiario 01 (`CL_SWIM` | `CL_ACT`), 0 si la especie no los tiene
 */
export function pose(e: Enemy, t: number, speed: number, hit: Hit | null, now: number, lvl: number, out: Pose, cl = 0): Pose {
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
  if (cl & CL_SWIM) { // el clip Swim ya mueve cola, patas o campana: del código queda el avance, más suave
    out.dx *= .6; out.dy *= .6; out.rot *= .25; out.sx = 1 + (out.sx - 1) * .2; out.sy = 1 + (out.sy - 1) * .2;
  }
  // 2) Anticipación del ataque: retrocede, se encoge y brilla justo antes de golpear (solo detenida junto a su objetivo)
  const atkSpecial = e.type === 'eel' || e.type === 'narwhal' || e.type === 'firefish' || e.type === 'puffer';
  if (sp.wind > 0 && !atkSpecial && e.lungeT <= 0 && speed < .2 && e.age > .8 && e.atk < sp.wind && e.atk >= 0) {
    const k = ease(1 - e.atk / sp.wind);
    if (!(cl & CL_ACT)) { out.dx -= ux * r * .24 * k; out.dy -= uy * r * .24 * k; out.sx += .1 * k; out.sy -= .09 * k; }
    out.tell = k;
  } else if (e.lungeT > 0 && !(cl & CL_ACT)) {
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
      // con el clip Hit el cuerpo ya se dobla: del código quedan el empujón (a la mitad), el destello y el tizne
      const k = 1 - h, kick = Math.sin(clamp01(h * 2.2) * Math.PI) * k * (cl & CL_ACT ? .5 : 1), bend = cl & CL_ACT ? 0 : 1;
      const d = Math.hypot(e.x, e.y) || 1, ox = e.x / d, oy = e.y / d; // empuja alejándose del faro
      switch (hit.src) {
        case 'beam': // la luz: chispazo breve y un respingo
          out.flash = Math.max(out.flash, k * .55);
          out.dx += ox * r * .06 * kick; out.dy += oy * r * .06 * kick;
          break;
        case 'turret': // arpón, red o cañón: empujón fuerte y se ladea
          out.dx += ox * r * .2 * kick; out.dy += oy * r * .2 * kick;
          out.rot += (e.id & 1 ? 1 : -1) * .16 * kick * bend;
          out.sx += .06 * kick * bend; out.sy -= .06 * kick * bend;
          break;
        case 'tap': // el dedo: lo aplasta hacia abajo y rebota
          out.sx += .16 * kick * bend; out.sy -= .2 * kick * bend; out.dy += r * .08 * kick;
          out.flash = Math.max(out.flash, k * .35);
          break;
        case 'area': // explosión, destello, rayo, mina: tiembla y queda tiznado
          if (lvl > 0) { out.dx += Math.sin(now * 83 + e.id) * r * .08 * k; out.dy += Math.cos(now * 71 + e.id) * r * .06 * k; }
          out.sy += .05 * kick * bend; out.dy -= r * .1 * kick;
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
  if (cl & CL_ACT && e.age >= RISE_T[sp.rise]) {
    // el golpe del ataque manda sobre el golpe recibido; el golpe recibido, sobre la carga
    const tau = attackClipT(e, sp, speed);
    const hf = hit ? hitFrame((now - hit.t0) / HIT_T[hit.src]) : -1;
    out.act = e.lungeT > 0 || tau >= .45 ? attackFrame(tau) : hf >= 0 ? hf : attackFrame(tau);
  }
  out.rot = Math.max(-.6, Math.min(.6, out.rot));
  return out;
}

/** Postura de una criatura que muere. k va de 0 (acaba de morir) a 1 (ya no se ve). seed varía el lado del giro. */
export function fallPose(type: EType, k: number, r: number, seed: number, out: Pose, cl = 0): Pose {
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
  if (cl & CL_ACT) { // el clip Death ya voltea, enrosca o deshace el cuerpo: del código quedan hundirse, apagarse y el destello
    out.rot = 0; out.sx = out.sy = 1; out.dx = out.dy = 0;
    out.act = deathFrame(k * FALL_T[f]);
  }
  return out;
}
/** Partículas al morir: burbujas (b), chispas de luz (l) o bruma (m). */
export const fallBits = (type: EType): 'b' | 'l' | 'm' => { const f = SPECIES[type]?.fall; return f === 'fade' ? 'l' : f === 'mist' ? 'm' : 'b'; };
