// Cacería semanal: el bot caza al jefe de cada mundo con distinta investigación y se mide el puntaje (0-1500).
// Uso: npx tsx tests/hunt.ts   (N=partidas, CASOS="0:2,4:10" mundo:investigación)
import { botGear, botTools } from './gearbot';
import { Game } from '../src/game';
import { ZONES } from '../src/data';
import { fresh } from '../src/save';
import { huntScore } from '../src/hunt';

const W: Record<string, number> = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.5, tR: 1, tN: 1.2, hp: 2, rep: 1, arm: 1, bar: 1, thorn: 1, vamp: 1, pk: 2, pw: 1, int: 1, ck: 1, cw: 1, fcd: 0.5, tap: 0 };
function hunt(zi: number, perm: number) {
  const save = fresh();
  for (const k of ['dmg', 'spd', 'hull', 'flash', 'pearl', 'coral', 'start', 'pcrit', 'prep', 'pbar']) save.perm[k] = perm;
  botGear(save, perm);
  const g = new Game(save, ZONES[zi], () => {}, () => 260, { level: { zi, n: 10 }, hunt: true });
  g.aim = 'peligro';
  let steps = 0;
  while (!g.over && steps < 60 * 60 * 8) {
    g.update(1 / 60); steps++;
    if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
    if (steps % 30 === 0) {
      g.useFlash(); botTools(g);
      for (let k = 0; k < 10; k++) {
        const ids = Object.keys(g.lv).filter(id => id !== 'tap' && g.isOpen(id) && g.cost(id) <= g.pearls);
        if (!ids.length) break;
        g.buy(ids.sort((a, b) => g.cost(a) / (W[a] || 1e-3) - g.cost(b) / (W[b] || 1e-3))[0]);
      }
    }
  }
  return { pts: huntScore(g.hunt!, g.won), won: g.won, t: Math.round(g.hunt!.t), to: g.hunt!.timeout };
}
const N = +(process.env.N || 4);
const CASOS: number[][] = process.env.CASOS ? process.env.CASOS.split(',').map(c => c.split(':').map(Number)) : [[0, 0], [0, 2], [1, 6], [2, 6], [3, 8], [4, 10]];
for (const [zi, perm] of CASOS) {
  const r = Array.from({ length: N }, () => hunt(zi, perm));
  console.log(`${ZONES[zi].name.padEnd(16)} taller Nv${String(perm).padEnd(2)} | puntos: ${r.map(x => x.pts + (x.won ? '★' : x.to ? '⏱' : '')).join(' ')} | tiempo: ${r.map(x => x.t).join(' ')}`);
}
