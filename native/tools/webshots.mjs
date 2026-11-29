// Capturas de referencia de la web: node native/tools/webshots.mjs $PWD/dist/index.html docs/capturas/web (después de npm run build)
import puppeteer from 'puppeteer-core';
const url = 'file://' + process.argv[2];
const out = process.argv[3] || '/tmp/web';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'], headless: 'new' });
const p = await b.newPage();
await p.setViewport({ width: 405, height: 878, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('faro_lang', 'es'); } catch {} });
await p.goto(url + '#lang=es'); await new Promise(r => setTimeout(r, 2500));
const wait = ms => new Promise(r => setTimeout(r, ms));
const shot = async n => { await wait(700); await p.screenshot({ path: `${out}/${n}.png` }); console.log(n); };
const click = async sel => { await p.evaluate(s => { const e = document.querySelector(s); e && e.click(); }, sel); };
const back = async () => { await p.evaluate(() => { const v = [...document.querySelectorAll('.ov.on .back, .ov.on [data-back], .ov.on button.back')]; (v[0] || document.querySelector('.ov.on button'))?.click(); }); await wait(300); };
await shot('01-menu');
for (const [sel, n] of [['#mapbtn', '03-mapa'], ['#shopbtn', '04-investigar'], ['#arsbtn', '06-arsenal'], ['#collbtn', '07-coleccion'], ['#achbtn', '08-logros'], ['#misbtn', '11-misiones'], ['#gearbtn', '12-ajustes'], ['#bestbtn', '09-bestiario'], ['#coralchip', '10-mercado'], ['#starchip', '05-estrellas']]) {
  await p.goto(url + '#lang=es'); await wait(1800); await click(sel); await shot(n);
}
await p.goto(url + '#lang=es'); await wait(1800); await click('#play'); await wait(4000); await shot('20-partida');
await click('#pause'); await shot('21-pausa');
await b.close();
