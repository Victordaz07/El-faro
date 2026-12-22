// Casa de Mareas (prueba): catálogo, perfiles viejos, probador que nunca equipa y combate idéntico con y sin aspectos.
// Uso: npm test (se ejecuta junto con las demás pruebas)
import { strict as assert } from 'assert';
import { readFileSync } from 'fs';
import { MAREAS, SLOTS, ABIERTOS, pieceId, cleanLook, freshLook, equip, equipFitting, grantTest, clearTest, worn, fittingFrom, casaOn, owns } from '../src/casa';
import { Game } from '../src/game';
import { ZONES, DEFS } from '../src/data';
import { fresh } from '../src/save';
import { collBonus } from '../src/collection';
import { loadoutOf } from '../src/gear';

// Catálogo: 7 mares, identificadores separados por mar y pieza, sin el Almirante; solo la Bahía abierta.
assert.equal(MAREAS.length, 7);
assert.deepEqual(MAREAS.map(m => m.id), ['bahia', 'arrecife', 'helado', 'volcan', 'abismo', 'naufragios', 'tormenta']);
const ids = MAREAS.flatMap(m => SLOTS.map(s => pieceId(s, m.id)));
assert.equal(new Set(ids).size, 28);
assert.ok(!ids.some(id => id.includes('almirante')));
assert.deepEqual(ABIERTOS, ['bahia']);
for (const m of MAREAS) for (const c of [m.casco, m.velas]) assert.match(c, /^#[0-9a-f]{6}$/);
for (const f of ['faro-bahia', 'cofre-bahia']) assert.equal(readFileSync('assets/art/tienda/' + f + '.webp').toString('ascii', 8, 12), 'WEBP', f);

// Bandera de prueba: apagada salvo el build de vista previa o #casa.
assert.equal(casaOn(undefined, ''), false);
assert.equal(casaOn('', '#beta'), false);
assert.equal(casaOn(undefined, '#casacasa'), false);
assert.equal(casaOn('1', ''), true);
assert.equal(casaOn(undefined, '#casa'), true);
assert.equal(casaOn(undefined, '#beta&casa'), true);

// Perfiles anteriores, importados o dañados: nunca falla y nunca inventa piezas.
for (const raw of [undefined, null, 3, 'x', [], {}, { own: 'faro-bahia' }, { own: [1, 'nada', 'faro-almirante'] }, { faro: 'bahia' }, { own: ['faro-bahia'], casco: 'bahia', velas: 'tormenta' }]) {
  const l = cleanLook(raw);
  assert.ok(Array.isArray(l.own));
  for (const s of SLOTS) if (l[s]) assert.ok(owns(l, s, l[s]!), 'equipado sin tenerlo: ' + JSON.stringify(raw));
}
assert.deepEqual(cleanLook({ own: ['faro-bahia'], faro: 'bahia', casco: 'bahia' }), { own: ['faro-bahia'], faro: 'bahia' });
assert.deepEqual(worn({ own: 'roto' }, true), {});

// Probar no es tener: el probador cambia su propio estado y nunca el perfil.
{
  const l = freshLook(), before = JSON.stringify(l);
  const f = fittingFrom(l);
  f.faro = 'bahia'; f.casco = 'bahia'; f.velas = 'bahia'; f.fiesta = 'bahia';
  assert.equal(JSON.stringify(l), before, 'el probador escribió en el perfil');
  assert.deepEqual(equipFitting(l, f).sort(), [...SLOTS].sort());
  assert.equal(JSON.stringify(l), before, 'equipó un color ajeno');
  assert.equal(equip(l, 'velas', 'tormenta'), false);
  assert.deepEqual(worn(l, true), {});
  // Con las piezas de prueba sí se equipa, y solo la Bahía.
  assert.equal(grantTest(l, 'arrecife'), false);
  assert.equal(grantTest(l, 'bahia'), true);
  assert.deepEqual(equipFitting(l, f), []);
  assert.deepEqual(Object.keys(worn(l, true)).sort(), [...SLOTS].sort());
  // Sin bandera, el juego se ve como siempre aunque el perfil tenga piezas.
  assert.deepEqual(worn(l, false), {});
  clearTest(l);
  assert.deepEqual(l, { own: [] });
}

// Nada de la partida mira el perfil visual: ni game.ts, ni la colección, ni el arsenal importan casa.ts.
for (const f of ['src/game.ts', 'src/collection.ts', 'src/gear.ts', 'src/data.ts', 'src/save.ts', 'src/market.ts', 'src/oil.ts'])
  assert.ok(!/from '\.\/casa/.test(readFileSync(f, 'utf8')), f + ' importa la Casa de Mareas');

// Misma semilla, con y sin aspectos: tiempos, daño, premios y resultados idénticos.
function seeded(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function run(withLook: boolean, mode: 'endless' | 'travesia' | 'campaign', seed: number) {
  const real = Math.random; Math.random = seeded(seed);
  try {
    const s = fresh(); s.xp = 900;
    if (withLook) { const l = freshLook(); grantTest(l, 'bahia'); for (const sl of SLOTS) equip(l, sl, 'bahia'); s.prof = { av: 'farero', fr: 'madera', mis: 0, days: 0, seen: [], look: l }; }
    const cb = collBonus(s.coll, s.skin, s.beam, s.ach), lo = loadoutOf(s.gear, 5);
    const g = mode === 'campaign' ? new Game(s, ZONES[0], () => {}, () => 260, { level: { zi: 0, n: 3 } }) : new Game(s, ZONES[0], () => {}, () => 260, { mode });
    g.aim = 'peligro';
    let steps = 0;
    while (!g.over && steps < 60 * 150) {
      g.update(1 / 60); steps++;
      if (g.tvAsk) g.chooseRoute(steps % 2 === 0);
      if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
      if (steps === 30) g.skipPrep();
      if (steps % 30 === 0) { g.useFlash(); for (const d of DEFS) if (d.id !== 'tap' && g.isOpen(d.id) && g.cost(d.id) <= g.pearls) { g.buy(d.id); break; } }
    }
    return JSON.stringify({ cb, lo, steps, over: g.over, won: g.won, wave: g.wave, hp: g.hp, pearls: g.pearls, earned: g.earned, kills: g.killsBy, dmg: g.dmgBy, time: (g as unknown as { time?: number }).time });
  } finally { Math.random = real; }
}
let n = 0;
for (const mode of ['endless', 'travesia', 'campaign'] as const) for (const seed of [1, 7, 42]) {
  const a = run(false, mode, seed), b = run(true, mode, seed);
  if (process.env.VERBOSE) console.log(mode, seed, a.slice(a.indexOf('"steps"'), a.indexOf('"steps"') + 120));
  assert.equal(b, a, `${mode} semilla ${seed}: la partida cambió con los aspectos`);
  n++;
}
console.log(`OK: Casa de Mareas · 28 piezas, solo la Bahía abierta, el probador no equipa y ${n} partidas iguales con y sin aspectos`);
