import { Game, researchDescription } from '../src/game';
import { PERM, ZONES } from '../src/data';
import { fresh } from '../src/save';

function check(value: boolean, message: string) {
  if (!value) throw new Error(message);
}
const level = { zi: 0, n: 10 };
const game = () => new Game(fresh(), ZONES[0], undefined, undefined, { level, seed: 777 });
const g = game();
g.configureCampaign(true, true);
check(g.preparing, 'Preparación de campaña');
const snapshot = () => JSON.stringify([g.lv, g.st, g.hp, g.flashCd, g.pearls, g.pearlsSpent, g.buys]);
const before = snapshot();
for (let i = 0; i < 600; i++) g.update(1 / 60);
check(g.t === 0 && !g.useFlash() && g.tapAt(0, 0) === 'empty', 'Congelar reloj y acciones');
check(!g.repeatPrep(['dmg', 'inexistente']) && !g.repeatPrep(Array(26).fill('dmg')), 'Plan incorrecto o sobre el tope');
check(!g.repeatPrep(Array(25).fill('dmg')), 'Rechazar un reparto que supera el saldo');
check(before === snapshot(), 'Rechazo atómico');
const ids = ['hp', 'dmg', 'spd', 'dmg', 'bar', 'rep', 'fcd'];
const price = g.previewPrep(ids);
check(price !== null && ids.every(id => g.buy(id)), 'Compra manual');
const after = snapshot();
check(price === g.pearlsSpent && g.pearlsStart === g.pearls + g.pearlsSpent, 'Precio exacto');
for (const _ of ids) check(g.undoPrep(), 'Deshacer una compra');
check(before === snapshot() && !g.undoPrep(), 'Deshacer sin crear recursos');
check(g.repeatPrep(ids) && snapshot() === after && !g.repeatPrep(ids), 'Repetir una sola vez');
g.skipPrep();
check(!g.preparing && !g.undoPrep() && !g.repeatPrep(ids), 'Cerrar preparación');
for (let i = 0; i < 1800 && !g.over; i++) g.update(1 / 60);
check(g.t > 0 && g.flashes > 0 && g.flashes <= 2, 'Destello con recarga');
for (const opts of [{ daily: true }, { level, hunt: true }, { level: { zi: 0, n: 1 } }, {}]) {
  const other = new Game(fresh(), ZONES[0], undefined, undefined, opts);
  other.configureCampaign(true, true);
  for (let i = 0; i < 900 && !other.over; i++) other.update(1 / 60);
  check(!other.preparing && other.t > 0 && !other.flashes, 'Excluir tutorial, retos y otros modos');
}
const direct = game();
direct.configureCampaign(false, false);
direct.update(1 / 60);
check(direct.t > 0 && !direct.preparing, 'Inicio rápido');
const desc = (id: string, lv: number) => researchDescription(PERM.find(p => p.id === id)!, lv);
check(desc('dmg', 1).includes('7.2%') && desc('start', 1).includes('18'), 'Vista previa de investigación');
check(desc('reroll', 2).includes('2') && desc('flash', 2).includes(String(Math.round(100000 * (1 - 0.92 ** 1.44)) / 1000)), 'Excepciones no lineales');
const final = new Game(fresh(), ZONES[6], undefined, undefined, {level: {zi: 6, n: 10}});
final.skipPrep();
while (final.wave < 20 && final.t < 2) final.update(1 / 60);
final.abandon();
check(final.earned === 100 && final.visibleWaveCoral === 5 && final.earned === 100, 'Comparar coral sin tocar el pago');
// Reproduce el caballito del nivel 6-5 con la semilla del laboratorio.
const save = fresh();
for (const p of PERM) if (!['cards', 'reroll', 'revive', 'turret', 'interest'].includes(p.id)) save.perm[p.id] = Math.min(7, p.max);
save.perm.turret = 1;
const sea = new Game(save, ZONES[5], undefined, () => 503.37, {level: {zi: 5, n: 5}, seed: 317045});
sea.state = 'spawn'; sea.queue = ['seahorse']; sea.spawnT = 0;
sea.kelp = [{x:118,y:0,r:32,burn:0},{x:-180,y:0,r:22,burn:0}];
sea.update(1 / 60);
const horse = sea.enemies[0];
horse.x = 118; horse.y = 0; horse.inK = true;
for (let j = 0; j < 7 * 60; j++) sea.update(1 / 60);
check(sea.kelp.length === 2, 'Respetar el camuflaje inicial');
for (let j = 0; j < 2 * 60; j++) sea.update(1 / 60);
check(sea.kelp.length === 1 && sea.kelp[0].x === -180, 'Retirar solo el kelp que bloquea el cierre');
console.log('OK: preparación, ajustes, investigación, coral y kelp');

import { contacts, flow, inBay, tide } from '../src/bay';
import type { Enemy } from '../src/game';
check(inBay(game()) && !inBay(null) && !inBay(final) && !inBay(sea), 'Agua nueva solo en la zona de la Bahía');
// Dic 2026: la misma Bahía en todos los modos que se juegan alrededor de la isla.
for (const patch of [{hunt:true},{daily:true},{trial:{}},{mode:'endless'},{mode:'aguante'},{mode:'escolta'},{mode:'asedio'},{mode:'prueba'}]) {
  check(inBay(Object.assign(game(),patch)), 'Misma Bahía en eventos y modos');
}
// La Costa y la Travesía tienen su propio mar y no cambian.
for (const patch of [{mode:'costa'},{mode:'travesia'}]) check(!inBay(Object.assign(game(),patch)), 'Costa y Travesía con su mar');
check(!inBay(Object.assign(new Game(fresh(), ZONES[1], undefined, undefined, {seed: 5}),{mode:'endless'})), 'Infinito en otro mundo sin el agua de la Bahía');
const swimmer = Object.freeze({x:0,y:0,stun:0}) as Enemy;
check(flow(swimmer,0)===0 && flow(swimmer,.25)===0, 'Sin estela al detenerse');
const moving = {x:0,y:0,stun:0} as Enemy;
flow(moving,0); moving.x=10;
check(flow(moving,.2)>0 && flow(moving,.2)===1, 'Velocidad acotada y estable en pausa');
moving.stun=1;moving.x=20;
check(flow(moving,.4)===0,'Se apaga al aturdirse');
for(let i=0;i<500;i++) check(Math.abs(tide(i,-i,i/4))<=1,'Altura acotada');
check(contacts.jelly!.wake===0 && contacts.crab!.line<0 && contacts.turtle!.width>0,'Perfiles de profundidad');
console.log('OK: agua de la bahía, separación de modos y estelas');
