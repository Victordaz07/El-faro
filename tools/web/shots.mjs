// Capturas en alta resolución del juego para la página web (iPhone Pro Max: 430×932 @3x = 1290×2796).
// Uso: PW=$(npm root -g)/playwright/index.mjs LANGS=es,en ONLY=menu,mapa node shots.mjs
const { chromium } = await import(process.env.PW);
import { readFileSync, mkdirSync } from 'fs';
const SAVE = JSON.parse(readFileSync('/home/claude/capturas/save.json', 'utf8'));
const OUT = '/home/claude/capturas/png';
mkdirSync(OUT, { recursive: true });
const LANGS = (process.env.LANGS || 'es,en').split(',');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, locale: 'es-ES' });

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
const S = [
  ['menu', null, 2200],
  ['mapa', () => document.querySelectorAll('.mtile')[0].click(), 1600],
  ['modos', () => document.querySelectorAll('.mtile')[1].click(), 1600],
  ['arsenal', () => document.querySelectorAll('.mtile')[3].click(), 1600],
  ['investigar', () => document.querySelectorAll('.mtile')[4].click(), 1600],
  ['coleccion', () => document.querySelectorAll('.mtile')[5].click(), 1600],
  ['logros', () => document.querySelectorAll('.mtile')[6].click(), 1600],
  ['perfil', () => document.getElementById('lvl').click(), 1600],
  ['bestiario', () => document.getElementById('bestbtn').click(), 1800],
  ['mercado', () => document.getElementById('coralchip').click(), 1600],
  ['astillero', () => window.__faro.yard(), 2200],
  ['campana', () => { window.__faro.start(false, { zi: 1, n: 6 }); setTimeout(() => { const g = window.__faro.g; g.pearls = 900; }, 900); }, 17000],
  ['helado', () => { window.__faro.start(false, { zi: 2, n: 7 }); }, 17000],
  ['volcan', () => { window.__faro.start(false, { zi: 3, n: 5 }); }, 16000],
  ['abismo', () => { window.__faro.start(false, { zi: 4, n: 4 }); }, 16000],
  ['jefe', () => { document.getElementById('huntbtn').click(); setTimeout(() => document.getElementById('huntgo').click(), 600); setTimeout(() => { window.__faro.g.pauseT = 0; }, 2500); }, 26000],
  ['travesia', () => window.__faro.start(false, null, 'travesia'), 14000],
  ['costa', () => { window.__faro.costa(0); window.__faro.start(false, null, 'costa'); setTimeout(() => { window.__faro.g.pearls = 3000; }, 500); }, 26000],
  ['asedio', () => window.__faro.start(false, null, 'asedio'), 18000],
  ['escolta', () => window.__faro.start(false, null, 'escolta'), 16000],
];
for (const lang of LANGS) for (const [n, s, w] of S) {
  try { await shot(lang, n, s, w); } catch (e) { console.log('ERR', lang, n, e.message.slice(0, 200)); }
}
await b.close();
