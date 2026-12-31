// Tienda: entregas sin duplicar, gastos sin saldo negativo y una sola segunda oportunidad.
import assert from 'node:assert';
import { fresh } from '../src/save';
import { migrateColl } from '../src/collection';
import { freshGear } from '../src/gear';
import { OIL_ON } from '../src/oil';
import * as S from '../src/store';
import { Game } from '../src/game';
import { ZONES } from '../src/data';

const s = fresh();
s.gear = freshGear(); s.coll = migrateColl(undefined, 1);
assert(S.grant(s, 'welcome_pack', 't1'));
assert(!S.grant(s, 'welcome_pack', 't1'), 'un token no se entrega dos veces');
assert.equal(S.shopOf(s).gold, 200); assert.equal(s.coral, 150); assert(s.coll.faros.coral);
assert(!S.grant(s, 'no_existe', 't2'));
assert(S.grant(s, 'captain_pack', 't3')); assert.equal(s.gear.frag, 40); assert.equal(s.gear.prov.llama, 2);
assert(S.buySkin(s, 'marino')); assert(!S.buySkin(s, 'marino'));
assert.equal(S.shopOf(s).gold, 50);
assert(!S.spend(s, 51)); assert.equal(S.shopOf(s).gold, 50);
assert.equal(S.claimClub(s, 'd1'), S.CLUB.daily); assert.equal(S.claimClub(s, 'd1'), 0);

const g = new Game(fresh(), ZONES[0]);
const x = g as unknown as { hurt(d: number): void };
x.hurt(1e9); assert(g.over && g.canContinue);
assert(g.secondChance()); assert(!g.over && g.hp > 0);
x.hurt(1e9); assert(g.over && !g.canContinue && !g.secondChance());

// Una partida continuada recuerda hasta dónde llegó limpia, y no cambia aunque siga sumando
const h = new Game(fresh(), ZONES[0]); const hx = h as unknown as { hurt(d: number): void };
h.wave = 7; h.killsBy = { crab: 3 };
hx.hurt(1e9); assert(h.secondChance());
h.wave = 20; h.killsBy.crab = 50;
assert.equal(h.clean!.wave, 7); assert.equal(h.clean!.kills.crab, 3);
const n = new Game(fresh(), ZONES[0]); assert.equal(n.clean, null);

// Ranking de estrellas: las ganadas continuando se ven en el mapa pero no suman en el ranking
const r = fresh(); r.camp = { '0-1': 3, '0-2': 1 };
const win = (k: string, st: number, c: boolean) => { S.noteStars(r, k, st, c); r.camp![k] = Math.max(r.camp![k] || 0, st); };
assert.equal(S.rankStars(r), 4);
win('0-3', 2, true); assert.equal(S.rankStars(r), 4);           // nivel nuevo ganado continuando: 0
win('0-2', 3, true); assert.equal(S.rankStars(r), 4);           // tenía 1 limpia: sigue contando 1
win('0-1', 1, true); assert.equal(S.rankStars(r), 4);           // continuar con menos estrellas no quita nada
win('0-3', 1, false); assert.equal(S.rankStars(r), 5);          // limpio con 1
win('0-3', 1, true); assert.equal(S.rankStars(r), 5);
win('0-3', 3, false); win('0-2', 3, false); assert.equal(S.rankStars(r), 9);
assert.deepEqual(S.shopOf(r).cont, {});

// Con el aceite apagado (versión regular) la tienda no lo vende ni lo entrega
assert.equal(OIL_ON, false);
const o = fresh(); o.gear = freshGear(); o.coll = migrateColl(undefined, 1);
S.grant(o, 'captain_pack', 'x1'); assert.equal(o.oil, undefined);
S.shopOf(o).gold = 100; assert(!S.buyOil(o, 10)); assert.equal(S.shopOf(o).gold, 100);
console.log('OK: tienda (entregas, gastos, segunda oportunidad y ranking limpio)');
