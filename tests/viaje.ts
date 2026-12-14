// Viaje completo: un jugador bot juega la campaña entera en orden (7 mundos × 10 niveles), reintenta al perder,
// gasta el coral en investigación, sube de farero y equipa las reliquias legendarias de los jefes.
// Cuenta partidas y minutos de juego (a ×1) hasta terminar cada mundo.  Uso: npx tsx tests/viaje.ts (N, MAXW)
import { Game } from '../src/game';
import { ZONES, PERM, permCost, levelClearCoral, runXp, levelOf, levelCoral, starsFor } from '../src/data';
import { fresh } from '../src/save';
import { freshGear, GEAR } from '../src/gear';
import { botTools } from './gearbot';
const W: Record<string, number> = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.5, tR: 1, tN: 1.2, hp: 2, rep: 1, arm: 1, bar: 1, thorn: 1, vamp: 1, pk: 2, pw: 1, int: 1, ck: 1, cw: 1, fcd: 1 };
const USE = ['dmg', 'spd', 'hull', 'pearl', 'start', 'pcrit', 'prep', 'pbar', 'flash', 'coral', 'twin', 'turret', 'revive'];
function run(save: ReturnType<typeof fresh>, zi: number, n: number) {
  const g = new Game(save, ZONES[zi], () => {}, () => 260, { level: { zi, n } });
  g.aim = 'peligro'; let steps = 0;
  while (!g.over && steps < 60 * 60 * 25) {
    g.update(1 / 60); steps++;
    if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
    if (steps % 30 === 0) { g.useFlash(); botTools(g);
      for (let k = 0; k < 10; k++) { const ids = Object.keys(g.lv).filter(id => id !== 'tap' && g.isOpen(id) && g.cost(id) <= g.pearls); if (!ids.length) break; g.buy(ids.sort((a, b) => g.cost(a) / (W[a] || 1e-3) - g.cost(b) / (W[b] || 1e-3))[0]); } }
  }
  return { g, sec: steps / 60 };
}
const N = +(process.env.N || 2), MAXW = +(process.env.MAXW || 7), CAP = +(process.env.CAP || 400);
for (let p = 0; p < N; p++) {
  const save = fresh(); save.gear = freshGear(); save.camp = {};
  let runs = 0, sec = 0; const out: string[] = [];
  for (let zi = 0; zi < MAXW && runs < CAP; zi++) {
    let n = 1;
    while (n <= 10 && runs < CAP) {
      const { g, sec: s } = run(save, zi, n); runs++; sec += s;
      let coral = g.earned;
      const lv0 = levelOf(save.xp || 0).lv; save.xp = (save.xp || 0) + runXp(g.shownWave, g.kills, g.bosses);
      for (let l = lv0 + 1; l <= levelOf(save.xp).lv; l++) coral += levelCoral(l);
      if (g.won) {
        const key = zi + '-' + n, prev = save.camp![key] || 0, st = starsFor(Math.max(0, g.hp) / g.st.hp);
        if (!prev) coral += Math.round(levelClearCoral(zi * 10 + n) * ZONES[zi].reward);
        if (st > prev) { coral += 5 * (st - prev); save.camp![key] = st; }
        if (n === 10) { // la legendaria del jefe; equipa las 3 que más daño dan
          const leg = GEAR.find(d => d.kind === 'relic' && d.boss === zi);
          if (leg) { const gs = save.gear!; gs.own[leg.id] = Math.min(3, (gs.own[leg.id] || 0) + 1); gs.relics = Object.keys(gs.own).filter(id => GEAR.find(d => d.id === id)?.kind === 'relic').sort((a, b) => (GEAR.find(d => d.id === b)!.fx?.dmg || 0) - (GEAR.find(d => d.id === a)!.fx?.dmg || 0)).slice(0, 3); }
        }
        n++;
      }
      save.coral = (save.coral || 0) + coral;
      for (;;) { const c = PERM.filter(d => USE.includes(d.id) && (save.perm[d.id] || 0) < d.max && (!d.req || (save.perm[d.req] || 0) > 0)).sort((a, b) => permCost(a, save.perm[a.id] || 0) - permCost(b, save.perm[b.id] || 0))[0];
        if (!c || permCost(c, save.perm[c.id] || 0) > save.coral) break; save.coral -= permCost(c, save.perm[c.id] || 0); save.perm[c.id] = (save.perm[c.id] || 0) + 1; }
    }
    const inv = Object.values(save.perm).reduce((a: number, b) => a + (b as number), 0);
    out.push(`${ZONES[zi].name.split(' ')[0]}: ${runs} part., ${Math.round(sec / 60)} min, invest. ${inv}, farero ${levelOf(save.xp || 0).lv}${n <= 10 ? ' (atascado en ' + n + ')' : ''}`);
    if (n <= 10) break;
  }
  console.log(`jugador ${p + 1}: ` + out.join(' | '));
}
