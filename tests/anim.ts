// Animación por especie (src/anim.ts): posturas finitas, acotadas al radio y que terminan donde deben.
// Es solo dibujo: no toca la partida. Uso: npm test
import { pose, fallPose, newPose, SPECIES, RISE_T, FALL_T, HIT_T, type Hit, CL_SWIM, CL_ACT, attackClipT, attackFrame, hitFrame, deathFrame } from '../src/anim';
import { readFileSync } from 'node:fs';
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

// Fase 3: el agua con profundidad llega a los siete mares (no a la Costa ni a la Travesía)
import { seaOf, SEAS, contacts, tide, inBay , beamLight } from '../src/bay';
import { Game } from '../src/game';
import { ZONES } from '../src/data';
import { fresh } from '../src/save';
for (const z of ZONES) {
  const g = new Game(fresh(), z, undefined, undefined, { seed: 3 });
  check(seaOf(g)?.id === z.id, `${z.id}: sin agua con profundidad`);
  check(inBay(g) === (z.id === 'bahia'), `${z.id}: inBay debe seguir siendo solo la Bahía`);
  for (const mode of ['costa', 'travesia'] as const) check(seaOf(Object.assign(new Game(fresh(), z, undefined, undefined, { seed: 3 }), { mode })) === null, `${z.id}/${mode}: tiene su propio mar`);
  const S = SEAS[z.id];
  for (let i = 0; i < 300; i++) check(Math.abs(tide(i * 3, -i, i / 5, S)) <= 1, `${z.id}: oleaje fuera de rango`);
  check([S.amp, S.spd, S.depth, S.clear].every(v => v > 0.3 && v < 2) && [...S.shelf, ...S.glint].every(v => v >= 0 && v <= 1), `${z.id}: valores del mar fuera de rango`);
}
check(seaOf(null) === null, 'Sin partida no hay mar con profundidad');
// Brillo bajo el haz (23 dic): el mismo cono que pinta la luz
check(beamLight(100, -48, 0, -48) > 0.6 && beamLight(100, 30, 0, -48) === 0 && beamLight(400, -48, 0, -48) === 0 && beamLight(-100, -48, 0, -48) === 0, 'El brillo no sigue al haz del faro');
check(beamLight(0, 52, Math.PI / 2, -48) > beamLight(0, 200, Math.PI / 2, -48) && beamLight(0, 200, Math.PI / 2, -48) > 0, 'El brillo no baja con la distancia');
for (let i = 0; i < 500; i++) { const v = beamLight(Math.sin(i) * 300, Math.cos(i * 1.3) * 300, i * 0.07, -48); check(v >= 0 && v <= 1, 'Brillo fuera de rango'); }
const B = SEAS.bahia;
check(B.amp === 1 && B.spd === 1 && B.depth === 1 && B.clear === 1 && B.shelf.join() === '0.004,0.083,0.086', 'La Bahía cambió sus valores');
for (const ty of SHEETED) check(!!contacts[ty], `${ty}: sin perfil de profundidad`);


// Bestiario 01: clips del modelo (cangrejo, medusa, tiburón, dragón de algas)
const META = JSON.parse(readFileSync('assets/art/enemigos/meta.json', 'utf8')), ACC = JSON.parse(readFileSync('assets/art/enemigos/acciones/meta.json', 'utf8'));
check(Object.keys(ACC).length === 21, 'Faltan hojas de acciones');
for (const n of Object.keys(META)) {
  const a = META[n], b = ACC[n];
  check(a.frames === 8 && b.frames === 10, `${n}: hoja de nado de 8 cuadros y de acciones de 10`);
  check(a.px === b.px && a.ox === b.ox && a.oy === b.oy && a.ppu === b.ppu && a.dirs === 16 && b.dirs === 8, `${n}: nado y acciones con distinto tamaño o pivote`);
}
for (const ty of ['crab', 'jelly', 'shark', 'kelpdragon'] as EType[]) {
  const sp = SPECIES[ty]!;
  // la carga va de 0 a 0.5 s del clip y el golpe empieza en 0.5, cuando el juego aplica el daño (lungeT = 0.24)
  check(attackClipT(mk(ty, { lungeT: 0.24 }), sp, 0) === 0.5 && attackClipT(mk(ty, { lungeT: 0.001 }), sp, 0) > 0.79, `${ty}: el golpe no cae en el impacto`);
  check(attackClipT(mk(ty, { atk: sp.wind * 0.999 }), sp, 0) < 0.01 && attackClipT(mk(ty, { atk: 0 }), sp, 0) === 0.5, `${ty}: la carga no cubre su tiempo`);
  check(attackClipT(mk(ty, { atk: 5 }), sp, 0) === -1 && attackClipT(mk(ty, { atk: 0.01 }), sp, 1) === -1, `${ty}: ataca lejos de su objetivo o corriendo`);
  // con clips, el código no voltea ni estira lo que el clip ya hace
  const d = fallPose(ty, 0.5, 10, 1, P, CL_ACT);
  check(d.rot === 0 && d.sx === 1 && d.sy === 1 && d.act >= 6 && d.act <= 9, `${ty}: muerte con clip suma el vuelco del código`);
  check(fallPose(ty, 1, 10, 1, P, CL_ACT).act === 9 && fallPose(ty, 0, 10, 1, P, CL_ACT).act === 0, `${ty}: la muerte no termina en su última pose`);
  check(fallPose(ty, 0.5, 10, 1, P, 0).act === -1, `${ty}: sin hoja de acciones usa el clip`);
  const lunge = pose(mk(ty, { lungeT: 0.12 }), 3, 0, null, 3, 2, P, CL_SWIM | CL_ACT);
  check(lunge.act >= 1 && lunge.act <= 3 && Math.abs(lunge.sx - 1) < .03 && Math.abs(lunge.sy - 1) < .03, `${ty}: el golpe con clip suma el estirón del código`);
  const hit = pose(mk(ty, { atk: 5 }), 3, 0, { t0: 3 - HIT_T.turret * 0.3, src: 'turret' }, 3, 2, P, CL_SWIM | CL_ACT);
  check(hit.act === 4 || hit.act === 5, `${ty}: el golpe recibido no usa el clip Hit`);
  check(pose(mk(ty, { atk: 5 }), 3, 0, null, 3, 2, P, CL_SWIM | CL_ACT).act === -1, `${ty}: sin acción no vuelve al nado`);
  check(pose(mk(ty, { atk: 5, age: 0.1 }), 3, 0, null, 3, 2, P, CL_SWIM | CL_ACT).act === -1, `${ty}: usa acciones mientras aparece`);
  // el nado por código queda más suave que sin clip
  let a0 = 0, a1 = 0;
  for (let i = 0; i < 60; i++) { const e = mk(ty, { atk: 5 }); a0 += Math.abs(pose(e, i / 20, 1, null, i / 20, 2, P, 0).rot); a1 += Math.abs(pose(e, i / 20, 1, null, i / 20, 2, P, CL_SWIM).rot); }
  check(a1 <= a0 * 0.3 + 1e-9, `${ty}: el nado del código no se calmó con el clip Swim`);
}
// Bestiario completo: los que atacan a su manera usan el clip con sus propios tiempos del juego
{
  const S2 = (t: EType) => SPECIES[t]!;
  check(attackClipT(mk('seahorse', { atkRate: 3, atk: 0.25 }), S2('seahorse'), 1) === 0.25 && attackClipT(mk('seahorse', { atkRate: 3, atk: 3 }), S2('seahorse'), 1) === 0.5 && attackClipT(mk('seahorse', { atkRate: 3, atk: 1.5 }), S2('seahorse'), 1) === -1, 'caballito: la curación no sigue su contador');
  check(attackClipT(mk('eel', { chargeT: 0.25 }), S2('eel'), 0) === 0.25 && attackClipT(mk('eel', { chargeT: 0, atkRate: 2, atk: 1.5 }), S2('eel'), 0) === 0.5, 'anguila: la carga no sigue su chargeT');
  check(attackClipT(mk('narwhal', { mode: 1, chargeT: 0.5 }), S2('narwhal'), 0) === 0.25 && attackClipT(mk('narwhal', { mode: 2 }), S2('narwhal'), 1) === 0.45, 'narval: la carga no sigue su embestida');
  check(attackClipT(mk('puffer', { x: 200, y: 0 }), S2('puffer'), 1) === -1 && attackClipT(mk('puffer', { x: 36, y: 0, stop: 36 }), S2('puffer'), 1) > 0.57, 'pez globo: no se infla al acercarse');
}
check(attackFrame(-1) === -1 && attackFrame(0.05) === 0 && attackFrame(0.58) === 3 && attackFrame(0.8) === 0, 'Cuadros del ataque mal elegidos');
check(hitFrame(-0.1) === -1 && hitFrame(0.25) === 4 && hitFrame(0.7) === 5 && hitFrame(1) === -1, 'Cuadros del golpe mal elegidos');
check(deathFrame(0) === 0 && deathFrame(0.5) === 7 && deathFrame(3) === 9, 'Cuadros de la muerte mal elegidos');

if (fails) { console.log(`FALLARON ${fails} comprobaciones de animación`); process.exit(1); }
console.log('OK: animación de las 24 especies (aparición, andar, ataque, golpes y muerte), clips de los 21 modelos y agua de los siete mares');
