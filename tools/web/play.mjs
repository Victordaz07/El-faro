// Capturas de partidas en alta resolución con reloj falso (calidad máxima del mar, como en un teléfono rápido),
// con un bot que compra mejoras y espera a que haya acción en pantalla.
const { chromium } = await import(process.env.PW);
import { readFileSync, mkdirSync } from 'fs';
const SAVE = JSON.parse(readFileSync('/home/claude/capturas/save.json', 'utf8'));
const OUT = '/home/claude/capturas/png';
mkdirSync(OUT, { recursive: true });
const LANGS = (process.env.LANGS || 'es,en').split(',');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const AUTO = readFileSync('/home/claude/capturas/rec.mjs', 'utf8').match(/const AUTO = `([\s\S]*?)`;/)[1];
const S = {
  campana: [`window.__faro.start(false, { zi: 1, n: 8 })`, 26000, 9],
  helado: [`window.__faro.start(false, { zi: 2, n: 7 }); setTimeout(() => {}, 0)`, 26000, 9],
  volcan: [`window.__faro.start(false, { zi: 3, n: 6 }); setTimeout(() => {}, 0)`, 26000, 9],
  abismo: [`window.__faro.start(false, { zi: 4, n: 5 }); setTimeout(() => {}, 0)`, 26000, 9],
  jefe: [`window.__faro.start(false, { zi: 2, n: 10 }); setTimeout(() => { const g = window.__faro.g; g.wave = g.level.start + g.level.waves - 2; g.pearls += 800; }, 300)`, 30000, 1],
  kraken: [`window.__faro.start(false, { zi: 0, n: 10 }); setTimeout(() => { const g = window.__faro.g; g.wave = g.level.start + g.level.waves - 2; g.pearls += 400; }, 300)`, 27000, 1],
  travesia: [`window.__faro.start(false, null, 'travesia')`, 30000, 5],
  costa: [`window.__faro.costa(0); window.__faro.start(false, null, 'costa'); setTimeout(() => { window.__faro.g.pearls += 4000; }, 400)`, 45000, 8],
  asedio: [`window.__faro.start(false, null, 'asedio'); setTimeout(() => {}, 0)`, 32000, 4],
  escolta: [`window.__faro.start(false, null, 'escolta'); setTimeout(() => {}, 0)`, 30000, 6],
};
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const lang of LANGS) for (const [name, [setup, warm, minE]] of Object.entries(S)) {
  if (ONLY && !ONLY.includes(name)) continue;
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  await p.route(/googleapis|firebase|gstatic/, r => r.abort());
  await p.addInitScript(s => { try { localStorage.clear(); localStorage.setItem('faro_tormenta_v2', s); } catch {} }, JSON.stringify({ ...SAVE, lang, notch: 48, muted: true, music: false }));
  await p.clock.install();
  await p.goto(`http://localhost:4173/#dev#beta#lang=${lang}`);
  await p.clock.runFor(3000); await p.waitForTimeout(1500); await p.clock.runFor(1000);
  await p.evaluate(() => { document.querySelectorAll('.ov.on').forEach(o => o.id !== 'menu' && o.classList.remove('on')); window.__faro.save.tut = 99; });
  await p.evaluate(AUTO);
  await p.evaluate(setup);
  await p.clock.runFor(1500); await p.waitForTimeout(800);
  // Adelantar el juego sin dibujar (rápido): la lógica corre sola y el bot compra cada 0.3 s
  await p.evaluate(ms => { const g = window.__faro.g; for (let i = 0; i < ms / 1000 * 60; i++) { if (!g || g.over) break; if (g.state !== 'cards' && !g.tvOffer && !g.tvAsk) g.update(1 / 60); if (i % 18 === 0) window.__auto(); } }, warm);
  await p.clock.runFor(1200); await p.waitForTimeout(1500); await p.clock.runFor(600);
  // Esperar acción: suficientes criaturas en pantalla (hasta 20 s más de juego)
  for (let t = 0; t < 40000; t += 250) {
    const n = await p.evaluate(() => { const g = window.__faro.g; if (!g) return 0;
      if (g.mode === 'costa' && g.state === 'pause' && g.callEarly) g.callEarly();
      const costa = g.mode === 'costa';
      return g.enemies.filter(e => !e.dead && Math.abs(e.x) < 185 && (costa ? e.y > -560 : Math.abs(e.y) < 330)).length; });
    if (n >= minE) break;
    await p.clock.runFor(250);
  }
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/${lang}-${name}.png` });
  console.log('ok', lang, name);
  await ctx.close();
}
await b.close();
