// Experimento: ¿qué tan fuerte se vuelve gastar todo en daño/cadencia/rebote? (npx tsx tests/caps.ts)
import { Game } from '../src/game';
import { ZONES } from '../src/data';
import { fresh } from '../src/save';
import { botGear } from './gearbot';
const BAL: Record<string, number> = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.5, tR: 1, tN: 1.2, hp: 2, rep: 1, arm: 1, bar: 1, thorn: 1, vamp: 1, pk: 2, pw: 1, int: 1, ck: 1, cw: 1, fcd: 1, tap: 0 };
const GLASS: Record<string, number> = { dmg: 5, spd: 5, chain: 4, pk: 1, pw: 0.5, int: 0.5 };
function play(zi: number, perm: number, W: Record<string, number>) {
  const save = fresh();
  for (const k of ['dmg', 'spd', 'hull', 'flash', 'pearl', 'coral', 'start', 'pcrit', 'prep', 'pbar']) save.perm[k] = perm;
  botGear(save, perm);
  const g = new Game(save, ZONES[zi]);
  g.aim = 'peligro';
  let steps = 0, hpLow = 1;
  while (!g.over && !g.won && steps < 60 * 60 * 40) {
    g.update(1 / 60); steps++;
    if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
    if (g.wave > 3) hpLow = Math.min(hpLow, g.hp / g.st.hp);
    if (steps % 30 === 0) { g.useFlash(); for (let k = 0; k < 8; k++) {
      const ids = Object.keys(g.lv).filter(id => g.isOpen(id) && (W[id] || 0) > 0 && g.cost(id) <= g.pearls);
      if (!ids.length) break;
      g.buy(ids.sort((a, b) => g.cost(a) / W[a] - g.cost(b) / W[b])[0]);
    } }
  }
  return { wave: g.wave, won: g.won, low: Math.round(hpLow * 100), lv: Object.entries(g.lv).filter(([, v]) => v > 0).map(([k, v]) => k + v).join(' ') };
}
const N = +(process.env.N || 4);
for (const [zi, perm] of [[0, 3], [2, 5], [4, 10]]) for (const [name, W] of [['equilibrado', BAL], ['cañón de cristal', GLASS]] as const) {
  const r = Array.from({ length: N }, () => play(zi, perm, W));
  console.log(`${ZONES[zi].name.padEnd(16)} Nv${perm} ${name.padEnd(17)} olas ${r.map(x => x.wave).join(',')} | ${r[0].lv}`);
}
