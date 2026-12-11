// Capturas en alta resolución del juego para la página web (iPhone Pro Max: 430×932 @3x = 1290×2796).
// Uso: PW=$(npm root -g)/playwright/index.mjs LANGS=es,en ONLY=menu,mapa node shots.mjs
const { chromium } = await import(process.env.PW);
import { readFileSync, mkdirSync } from 'fs';
const SAVE = JSON.parse(readFileSync('/home/claude/capturas/save.json', 'utf8'));
const OUT = process.env.OUT || '/home/claude/resumen/png';
mkdirSync(OUT, { recursive: true });
const LANGS = (process.env.LANGS || 'es,en').split(',');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: +(process.env.DPR || 2), locale: 'es-ES' });

async function shot(lang, name, setup, wait) {
  if (ONLY && !ONLY.includes(name)) return;
  const p = await ctx.newPage();
  await p.route(/googleapis|firebase|gstatic/, r => r.abort());
  const save = { ...SAVE, lang, notch: 48 };
  await p.addInitScript(s => { try { localStorage.clear(); localStorage.setItem('faro_tormenta_v2', s); } catch {} }, JSON.stringify(save));
  await p.goto(`http://localhost:4173/#dev#beta#lang=${lang}`);
  await p.waitForTimeout(2600);
  await p.evaluate(() => {
    document.querySelectorAll('.ov.on').forEach(o => o.id !== 'menu' && o.classList.remove('on')); document.getElementById('menu').classList.add('on');
    window.__faro.save.tut = 99;
    setInterval(() => {
      const g = window.__faro.g;
      if (g && !g.over) { g.hp = g.st.hp; if (g.tvOffer) document.querySelector('#tvlist > *')?.click(); if (g.tvAsk) g.chooseRoute(false); }
      const tp = document.getElementById('tip'); if (tp && tp.classList.contains('on')) document.getElementById('tipok')?.click();
      document.querySelectorAll('#cards.on .card').forEach((c, i) => i === 0 && c.click());
    }, 150);
  });
  if (setup) await p.evaluate(setup);
  await p.waitForTimeout(wait);
  await p.screenshot({ path: `${OUT}/${lang}-${name}.png` });
  console.log('ok', lang, name);
  await p.close();
}
const tile = i => `document.querySelectorAll('.mtile')[${i}].click()`;
const buy = `setTimeout(() => { const g = window.__faro.g; g.pearls = 2500; }, 800)`;
const BOSS = (zi, n) => `(() => { const F = window.__faro; F.start(false, { zi: ${zi}, n: ${n} }); setTimeout(() => { const g = F.g; g.skipPrep?.(); const step = () => { g.update(1 / 30); g.hp = g.st.hp; if (g.state === 'cards') g.pickCard(g.cardOpts[0].id); };
  let t = 0; while (t < 900 && !g.over) { step(); t += 1 / 30; for (const e of g.enemies) if (!e.dead && !e.kr && !e.bp && e.type !== 'tentacle') { e.hp = 0; g.kill(e); } const b = g.enemies.find(e => e.kr && !e.dead); if (b && b.kr.st === 'fight' && b.age > 6) break; } document.querySelectorAll('#cards').forEach(c => c.classList.remove('on')); }, 900); })()`;
const FILL = (zi, n, k = 12, mode) => `(() => { const F = window.__faro; F.save.seen = [...new Set([...(F.save.seen || []), 'seahorse','star','lobster','lionfish','narwhal','seal','firefish','volturtle','angler','ghost','kelpdragon','drowned','ray','shark','pirate','raider'])]; const st = document.createElement('style'); st.textContent = '#toasts{display:none!important}'; document.head.appendChild(st); ${mode === 'costa' ? 'F.costa(0);' : ''} F.start(false, ${mode ? 'null' : `{ zi: ${zi}, n: ${n} }`}${mode ? `, '${mode}'` : ''}); setTimeout(() => { const g = F.g; g.pearls += 1500; g.skipPrep?.();
  let t = 0; while (t < 90 && !g.over && g.enemies.filter(e => !e.dead && Math.hypot(e.x, e.y) < 260).length < ${k}) { g.update(1 / 30); g.hp = g.st.hp; if (g.state === 'cards') g.pickCard(g.cardOpts[0].id); t += 1 / 30; }
  document.querySelectorAll('#cards').forEach(c => c.classList.remove('on')); }, 900); })()`;
const S = [
  ['menu', null, 2200],
  ['mapa', () => document.querySelectorAll('.mtile')[0].click(), 1600],
  ['mapa7', () => { document.querySelectorAll('.mtile')[0].click(); setTimeout(() => { const w = document.querySelectorAll('.wmed'); w[w.length - 1].click(); }, 700); }, 1800],
  ['modos', () => document.querySelectorAll('.mtile')[1].click(), 1600],
  ['arsenal', () => document.querySelectorAll('.mtile')[3].click(), 1600],
  ['investigar', () => document.querySelectorAll('.mtile')[4].click(), 1600],
  ['coleccion', () => document.querySelectorAll('.mtile')[5].click(), 1600],
  ['logros', () => document.querySelectorAll('.mtile')[6].click(), 1600],
  ['perfil', () => document.getElementById('lvl').click(), 1600],
  ['bestiario', () => document.getElementById('bestbtn').click(), 1800],
  ['mercado', () => document.getElementById('coralchip').click(), 1600],
  ['astillero', () => window.__faro.yard(), 2200],
  ['bahia', FILL(0, 8, 12), 3200],
  ['campana', FILL(1, 7, 12), 3200],
  ['helado', FILL(2, 7, 12), 3200],
  ['volcan', FILL(3, 7, 12), 3200],
  ['abismo', FILL(4, 7, 12), 3200],
  ['naufragios', FILL(5, 7, 12), 3200],
  ['tormenta', FILL(6, 7, 12), 3200],
  ['jefe', () => { document.getElementById('huntbtn').click(); setTimeout(() => document.getElementById('huntgo').click(), 600); setTimeout(() => { window.__faro.g.pauseT = 0; }, 2500); }, 26000],
  ['hidra', BOSS(5, 10), 9000],
  ['senor', BOSS(6, 10), 9000],
  ['titan', BOSS(3, 10), 9000],
  ['travesia', () => window.__faro.start(false, null, 'travesia'), 14000],
  ['costa', () => { window.__faro.costa(0); window.__faro.start(false, null, 'costa'); setTimeout(() => { window.__faro.g.pearls = 3000; }, 500); }, 26000],
  ['asedio', FILL(0, 0, 9, 'asedio'), 5000],
  ['escolta', FILL(0, 0, 10, 'escolta'), 5000],
];
for (const lang of LANGS) for (const [n, s, w] of S) {
  try { await shot(lang, n, s, w); } catch (e) { console.log('ERR', lang, n, e.message.slice(0, 200)); }
}
await b.close();
