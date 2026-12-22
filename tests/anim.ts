// Animación por especie (src/anim.ts): posturas finitas, acotadas al radio y que terminan donde deben.
// Es solo dibujo: no toca la partida. Uso: npm test
import { pose, fallPose, newPose, SPECIES, RISE_T, FALL_T, HIT_T, type Hit } from '../src/anim';
import type { Enemy, EType } from '../src/game';

let fails = 0;
const check = (ok: boolean, msg: string) => { if (!ok) { fails++; console.log('  FALLO:', msg); } };
const fin = (...v: number[]) => v.every(Number.isFinite);
const SHEETED: EType[] = ['crab', 'jelly', 'mini', 'eel', 'puffer', 'turtle', 'hermit', 'sardine', 'seahorse', 'star', 'starlet', 'lobster', 'lionfish', 'narwhal', 'seal', 'firefish', 'volturtle', 'lavacrab', 'angler', 'ghost', 'kelpdragon', 'drowned', 'ray', 'shark'];
for (const ty of SHEETED) check(!!SPECIES[ty], `${ty} sin animación`);

const mk = (type: EType, o: Partial<Enemy> = {}): Enemy => ({ id: 3, x: -80, y: 20, type, hp: 10, max: 10, spd: 30, r: 10, dmg: 1, rew: 1, stop: 36, atkRate: 1, atk: 0.5, armor: 0, dead: false, wob: 0, stun: 0, hitT: 0, elite: false, age: 2, summonT: 0, enraged: false, wakeT: 0, slowT: 0, burn: 0, burnT: 0, chargeT: 0, lungeT: 0, shell: 0, shellMax: 0, phase: 0, under: false, mode: 0, hd: 0.3, toShip: false, ...o } as Enemy);
const P = newPose();
for (const ty of Object.keys(SPECIES) as EType[]) {
  const sp = SPECIES[ty]!;
  // andar, anticipación, golpes de las 4 fuentes y estados
  for (let i = 0; i < 400; i++) {
    const t = i / 37, srcs: Hit['src'][] = ['beam', 'turret', 'tap', 'area'];
    const e = mk(ty, { atk: (i % 13) / 13, lungeT: i % 17 === 0 ? 0.2 : 0, slowT: i % 5 === 0 ? 1 : 0, burnT: i % 7 === 0 ? 1 : 0, stun: i % 11 === 0 ? 1 : 0, chargeT: i % 9 === 0 ? 0.3 : 0, mode: i % 3, age: 2 + t });
    const hit: Hit = { t0: t - (i % 10) / 30, src: srcs[i % 4] };
    pose(e, t, (i % 10) / 10, hit, t, i % 3, P);
    check(fin(P.dx, P.dy, P.rot, P.sx, P.sy, P.alpha, P.sink, P.tell, P.ring, P.flash, P.tintK), `${ty}: postura no finita`);
    check(Math.hypot(P.dx, P.dy) <= e.r * 0.6, `${ty}: se aleja demasiado de su caja de colisión (${Math.hypot(P.dx, P.dy).toFixed(2)})`);
    check(P.sx > 0.6 && P.sx < 1.45 && P.sy > 0.6 && P.sy < 1.45, `${ty}: estiramiento fuera de rango ${P.sx.toFixed(2)}×${P.sy.toFixed(2)}`);
    check(P.alpha >= 0 && P.alpha <= 1 && P.tell >= 0 && P.tell <= 1.01, `${ty}: alfa o aviso fuera de 0-1`);
  }
  // aparición: empieza invisible o hundida y termina normal
  pose(mk(ty, { age: 0 }), 0, 0.5, null, 0, 2, P);
  check(P.alpha < 0.35 || P.sink > 0 || P.sx < 0.5, `${ty}: aparece de golpe`);
  pose(mk(ty, { age: RISE_T[sp.rise] + 0.01 }), 0, 0.5, null, 0, 2, P);
  check(P.sink === 0 && P.alpha === 1 && P.ring === 0, `${ty}: la aparición no termina`);
  // muerte: arranca visible y termina sin verse
  fallPose(ty, 0, 10, 1, P); check(P.alpha > 0.95, `${ty}: muere invisible`);
  fallPose(ty, 1, 10, 2, P); check(P.alpha < 0.02, `${ty}: no desaparece al morir`);
  for (let k = 0; k <= 1; k += 0.05) { fallPose(ty, k, 10, 3, P); check(fin(P.dx, P.dy, P.rot, P.sx, P.sy, P.alpha, P.sink), `${ty}: muerte no finita`); }
  check(FALL_T[sp.fall] > 0.5 && FALL_T[sp.fall] < 1.6, `${ty}: duración de la muerte`);
}
// la reacción al golpe dura lo que dice HIT_T y luego se apaga
const e = mk('crab', { atk: 0.9 });
pose(e, 1, 0.5, { t0: 1, src: 'turret' }, 1 + HIT_T.turret + 0.01, 2, P);
const calm = { ...P };
pose(e, 1, 0.5, null, 1 + HIT_T.turret + 0.01, 2, P);
check(calm.dx === P.dx && calm.rot === P.rot, 'La reacción al golpe no se apaga');
if (fails) { console.log(`FALLARON ${fails} comprobaciones de animación`); process.exit(1); }
console.log('OK: animación de las 24 especies (aparición, andar, ataque, golpes y muerte)');
