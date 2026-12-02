// Ritmo de progreso: un jugador bot juega la campaña de la Bahía en orden, reintenta al perder,
// gasta el coral en investigación (lo más barato de las ramas útiles) y cuenta partidas.
// Uso: npm run sim:ritmo  (N = jugadores, MAXN = nivel hasta el que juega)
import { Game } from '../src/game';
import { ZONES, PERM, permCost, levelClearCoral, LEVEL_WAVES } from '../src/data';
import { fresh } from '../src/save';
import { botTools } from './gearbot';
const W: Record<string, number> = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.5, tR: 1, tN: 1.2, hp: 2, rep: 1, arm: 1, bar: 1, thorn: 1, vamp: 1, pk: 2, pw: 1, int: 1, ck: 1, cw: 1, fcd: 1 };
const USE = ['dmg', 'spd', 'hull', 'pearl', 'start', 'pcrit', 'prep', 'pbar', 'flash', 'coral'];
function run(save: ReturnType<typeof fresh>, n: number) {
  const g = new Game(save, ZONES[0], () => {}, () => 260, { level: { zi: 0, n } });
  g.aim = 'peligro'; let steps = 0;
  while (!g.over && steps < 60 * 60 * 20) {
    g.update(1 / 60); steps++;
    if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
    if (steps % 30 === 0) { g.useFlash(); botTools(g);
      for (let k = 0; k < 10; k++) { const ids = Object.keys(g.lv).filter(id => id !== 'tap' && g.isOpen(id) && g.cost(id) <= g.pearls); if (!ids.length) break; g.buy(ids.sort((a, b) => g.cost(a) / (W[a] || 1e-3) - g.cost(b) / (W[b] || 1e-3))[0]); } }
  }
  return g;
}
const N = +(process.env.N || 3), MAXN = +(process.env.MAXN || 10);
const tot: number[][] = [];
for (let p = 0; p < N; p++) {
  const save = fresh(); let coral = 0, runs = 0; const at: number[] = [];
  for (let n = 1; n <= MAXN && runs < 80; ) {
    const g = run(save, n); runs++;
    coral += g.earned + (g.won ? levelClearCoral(LEVEL_WAVES[n - 1] ? n : n) : 0);
    // investiga lo más barato que se pueda
    for (;;) { const c = PERM.filter(d => USE.includes(d.id) && (save.perm[d.id] || 0) < d.max && (!d.req || (save.perm[d.req] || 0) > 0)).sort((a, b) => permCost(a, save.perm[a.id] || 0) - permCost(b, save.perm[b.id] || 0))[0];
      if (!c || permCost(c, save.perm[c.id] || 0) > coral) break; coral -= permCost(c, save.perm[c.id] || 0); save.perm[c.id] = (save.perm[c.id] || 0) + 1; }
    if (g.won) { at.push(runs); n++; }
  }
  const lv = Object.values(save.perm).reduce((a, b) => a + b, 0);
  console.log(`jugador ${p + 1}: partidas hasta ganar cada nivel ${at.join(' ')} | total ${runs} | niveles de investigación ${lv}`);
  tot.push(at);
}
