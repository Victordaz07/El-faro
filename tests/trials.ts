import { botGear, botTools } from './gearbot';
// Simulación de las Pruebas del faro: el bot juega cada prueba en nivel 1-3 y cuenta victorias.
// Uso: npm run sim:trials   (N=partidas, PERM=investigación típica de ese mundo)
import { Game } from '../src/game';
import { ZONES } from '../src/data';
import { FAROS, trialSpec } from '../src/collection';
import { fresh } from '../src/save';

const W: Record<string, number> = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.5, tR: 1, tN: 1.2, hp: 2, rep: 1, arm: 1, bar: 1, thorn: 1, vamp: 1, pk: 2, pw: 1, int: 1, ck: 1, cw: 1, fcd: 0.5, tap: 0 };
const PERM_BY_WORLD = [2, 4, 6, 8, 10];
function play(id: string, tier: number, perm: number) {
  const save = fresh();
  for (const k of ['dmg', 'spd', 'hull', 'flash', 'pearl', 'coral', 'start', 'pcrit', 'prep', 'pbar']) save.perm[k] = perm;
  botGear(save, Math.min(3, Math.floor(perm / 2)));
  const g = new Game(save, ZONES[trialSpec(FAROS.find(f => f.id === id)!, tier).zi], () => {}, () => 260, { trial: { id, tier } });
  g.aim = 'peligro';
  let steps = 0;
  while (!g.over && steps < 60 * 60 * 25) {
    g.update(1 / 60); steps++;
    if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
    if (steps % 30 === 0) {
      g.useFlash(); botTools(g);
      for (let k = 0; k < 10; k++) {
        const ids = Object.keys(g.lv).filter(x => x !== 'tap' && g.isOpen(x) && g.cost(x) <= g.pearls);
        if (!ids.length) break;
        g.buy(ids.sort((a, b) => g.cost(a) / (W[a] || 1e-3) - g.cost(b) / (W[b] || 1e-3))[0]);
      }
    }
  }
  return { won: g.won, kills: g.trial!.kills, n: g.trial!.n, failed: !!g.trial!.failed, drops: g.drops.length };
}
const N = +(process.env.N || 6);
for (const f of FAROS.filter(x => x.trial)) {
  const perm = process.env.PERM ? +process.env.PERM : PERM_BY_WORLD[f.trial!.zi];
  const cols = [1, 2, 3].map(t => {
    let w = 0, meta = 0, dr = 0;
    for (let k = 0; k < N; k++) { const r = play(f.id, t, perm); w += r.won ? 1 : 0; meta += r.failed ? 1 : 0; dr += r.drops; }
    return `Nv${t}: ${w}/${N}${meta ? ` (meta ${meta})` : ''} ✦${(dr / N).toFixed(1)}`;
  });
  console.log(`${f.id.padEnd(10)} ${ZONES[f.trial!.zi].name.padEnd(16)} inv ${String(perm).padEnd(2)} | ${cols.join(' | ')}`);
}
