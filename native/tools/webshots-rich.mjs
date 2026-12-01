// Capturas de la web con un guardado avanzado (todo abierto): modos, infinito, pruebas, estrellas, pausa, fin.
// Uso: node native/tools/webshots-rich.mjs <dist/index.html> <carpeta>
import puppeteer from 'puppeteer-core';
const url = 'file://' + process.argv[2];
const out = process.argv[3] || '/tmp/web2';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'], headless: 'new' });
const p = await b.newPage();
await p.setViewport({ width: 405, height: 878, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
await p.goto(url + '?a=1#lang=es'); await wait(2000);
await p.evaluate(() => {
  const k = 'faro_tormenta_v2'; const s = JSON.parse(localStorage.getItem(k));
  s.coral = 900; s.xp = 9000; s.runs = 40; s.lang = 'es'; s.tut = 99; s.streak = { day: 1, last: new Date().toISOString().slice(0, 10) };
  s.camp = {}; for (let z = 0; z < 3; z++) for (let n = 1; n <= 10; n++) s.camp[z + '-' + n] = (n % 3) + 1;
  for (let n = 1; n <= 4; n++) s.camp['3-' + n] = 2;
  s.zoneBest = { bahia: 31, arrecife: 18, helado: 9 }; s.bestWave = 31;
  s.perm = { dmg: 6, spd: 6, pcrit: 6, hull: 5, prep: 3, pearl: 4, coral: 3, start: 2 };
  localStorage.setItem(k, JSON.stringify(s));
});
const reload = async () => { await p.goto(url + '?r=' + Math.random() + '#lang=es'); await wait(1800); };
const shot = async n => { await wait(700); await p.screenshot({ path: `${out}/${n}.png` }); console.log(n); };
const click = async sel => p.evaluate(s => { const e = document.querySelector(s); e && e.click(); }, sel);
await reload(); await shot('01-menu');
for (const [sel, n] of [['#endbtn', '13-modos'], ['#trialbtn', '15-pruebas'], ['#starchip', '05-estrellas'], ['#mapbtn', '03-mapa'], ['#shopbtn', '04-investigar'], ['#achbtn', '08-logros']]) {
  await reload(); await click(sel); await shot(n);
}
await reload(); await click('#play'); await wait(5000); await shot('20-partida');
await click('#pause'); await shot('21-pausa');
await p.evaluate(() => { const q = [...document.querySelectorAll('button')].find(b => /ABANDONAR|abandon/i.test(b.textContent)); q && q.click(); });
await wait(4500); await shot('22-fin');
await b.close();
