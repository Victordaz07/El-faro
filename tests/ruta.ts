// Travesía «Ruta de entrega»: un bot que esquiva (marcas del galeón, minas, rocas) y recoge barriles.
// Uso: npm run sim:ruta (N partidas, PERM nivel de investigación del taller, ZI mundo, LISTO=0 bot quieto)
import { Game } from '../src/game';
import { ZONES } from '../src/data';
import { fresh } from '../src/save';
import { PARTS, emptyYard } from '../src/shipyard';
// YARD=n pone todas las piezas del Astillero en el nivel n (YBR=1|2 elige el camino desde el 5)
const YARD = +(process.env.YARD || 0), YBR = (+(process.env.YBR || 1)) as 1 | 2;
const N = +(process.env.N || 10), ZI = +(process.env.ZI || 0), PERM = +(process.env.PERM || 0), SMART = process.env.LISTO !== '0';
const PREF = ['doble', 'canon', 'polvora', 'brea', 'metralla', 'roble', 'escudo', 'rebote', 'minas', 'carpintero', 'velas', 'artilleros', 'anzuelo'];
let wins = 0, prog = 0, turned = 0, wood = 0, picks = 0, cargo = 0, cargoN = 0; const fases: Record<string, number> = {};
for (let i = 0; i < N; i++) {
  const s = fresh(); for (const k of ['dmg', 'spd', 'hull', 'pcrit']) s.perm[k] = PERM * 2;
  const yard = emptyYard(); for (const p of PARTS) { yard.lv[p.id] = YARD; if (YARD >= 5) yard.br[p.id] = YBR; }
  const g = new Game(s, ZONES[ZI], () => {}, () => 260, { mode: 'travesia', yard } as never);
  g.aim = 'peligro'; let steps = 0, sawTurn = false;
  while (!g.over && steps < 60 * 60 * 8) {
    g.update(1 / 60); steps++; if (g.tvAsk) g.chooseRoute(process.env.STORM === "1");
    if (g.state === 'cards') g.pickCard(g.cardOpts[0].id);
    // Cartas del viaje: evolución primero, luego por gusto del bot (CARTAS=0 las salta: elige la primera)
    if (g.tvOffer) { const o = g.tvOffer; const by = (id: string) => o.find(c => c.id === id); g.pickTv((process.env.CARTAS === '0' ? o[0] : o.find(c => c.rarity === 'evo') || PREF.map(by).find(Boolean) || o[0])!.id); picks++; }
    const tv = g.tv!;
    if (tv.phase === 'turn') sawTurn = true;
    if (steps % 14 === 0 && SMART) {
      // Peligros: marcas que están por caer, minas y rocas cerca; atracción: barriles si falta vida
      let fx = 0, fy = 0;
      for (const m of tv.marks) { const d = Math.hypot(m.x, m.y); if (m.t > 0.5 && d < 90) { fx -= m.x / (d || 1) * (90 - d) / 30; fy -= m.y / (d || 1) * (90 - d) / 30; } }
      for (const o of tv.obst) { const d = Math.hypot(o.x, o.y); if (o.kind !== 'boya' && d < 80 && o.y < 20) { fx -= o.x / (d || 1) * (80 - d) / 30; } }
      for (const e of g.enemies) { const d = Math.hypot(e.x, e.y); if (!e.dead && d < 70) { fx -= e.x / (d || 1) * 0.6; fy -= e.y / (d || 1) * 0.6; } }
      const want = g.hp < g.st.hp * 0.7 ? g.pickups.find(p => p.kind === 'barril') : g.pickups[0];
      if (want && Math.abs(fx) + Math.abs(fy) < 0.3) { const d = Math.hypot(want.x, want.y) || 1; fx += want.x / d * 0.7; fy += want.y / d * 0.5; }
      fy += (g.tvDir * 0.25 * 420 - tv.sy) / 300; // se queda del lado de donde viene el peligro con espacio
      g.steer(fx, fy);
      if (g.enemies.length > 2) g.tvVolley();
      g.useFlash();
    }
  }
  fases[g.tv!.phase] = (fases[g.tv!.phase] || 0) + 1;
  if (process.env.V) console.log(`nivel ${g.tvLv} cartas ${JSON.stringify(g.tvCards)} carga ${g.cargoOut}/${g.cargoBack} oleada ${g.wave} bajas ${g.kills} vida ${Math.round(g.hp / g.st.hp * 100)}% tiempo ${Math.round(g.t)}s`);
  if (g.cargoOut >= 0) { cargo += g.cargoOut; cargoN++; }
  if (g.won) wins++; if (sawTurn) turned++; prog += g.missionProgress; wood += g.wood * g.yb.loot;
}
console.log(`mundo ${ZI} taller ${PERM} astillero ${YARD}${YARD >= 5 ? '/' + YBR : ''}: madera ${(wood / N).toFixed(1)} por viaje · gana ${Math.round(wins / N * 100)} % · llega al faro ${Math.round(turned / N * 100)} % · recorre ${Math.round(prog / N * 100)} % · cartas ${(picks / N).toFixed(1)} por viaje · cajas entregadas en el faro ${cargoN ? (cargo / cargoN).toFixed(1) : '-'}/6 · fase final`, fases);
