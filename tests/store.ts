// Tienda de jest.com: entregas sin duplicar, gastos sin saldo negativo y una sola segunda oportunidad.
import assert from 'node:assert';
import { fresh } from '../src/save';
import { migrateColl } from '../src/collection';
import { freshGear } from '../src/gear';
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
console.log('OK: tienda de jest.com (entregas, gastos y segunda oportunidad)');
