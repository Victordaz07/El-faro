// Kit de interfaz: renderiza los componentes CSS de la web (dist/index.html) con Chrome sin ventana
// y los guarda como PNG para NinePatch en native/android/src/main/assets/ui/kit/ + kit.json.
// Uso: (cd /tmp/webshot && node /home/claude/el-faro/native/tools/uikit.mjs)  — requiere puppeteer-core y google-chrome.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = ROOT + 'native/android/src/main/assets/ui/kit/';
fs.mkdirSync(OUT, { recursive: true });
const S = 3;      // escala de render (px de imagen por px CSS)
const M = 26;     // margen CSS alrededor para sombras y labio
// nombre, html, ancho, alto (CSS), esquina CSS para el nine-patch
const RED = 'background:linear-gradient(180deg,#ff9e8c 0%,#f2705a 45%,#d4503c 100%);--lip:#8a2a1f';
const PUR = 'background:linear-gradient(180deg,#d6b8ff 0%,#b38cff 45%,#8f66e0 100%);--lip:#4f3290';
const BLU = 'background:linear-gradient(180deg,#bfe2ff 0%,#8fc4ec 45%,#679fcc 100%);--lip:#34608a';
const GLD = 'background:linear-gradient(180deg,#ffe3a1 0%,#ffc75c 45%,#e0a13a 100%);--lip:#8a5a17';
const parts = [
  ['card', '<div class="card" style="width:200px;height:110px;max-width:none;padding:0"></div>', 200, 110, 22],
  ['card-sel', '<div class="card sel" style="width:200px;height:110px;max-width:none;padding:0;border-color:#3fd7c4;box-shadow:0 0 14px rgba(63,215,196,.45),0 6px 16px rgba(0,0,0,.35)"></div>', 200, 110, 22],
  ['card-purple', '<div class="card" style="width:200px;height:110px;max-width:none;padding:0;border-color:rgba(150,120,255,.75)"></div>', 200, 110, 22],
  ['card-amber', '<div class="card" style="width:200px;height:110px;max-width:none;padding:0;border-color:rgba(214,160,90,.7)"></div>', 200, 110, 22],
  ['card-gold', '<div class="card dchest" style="width:200px;height:110px;max-width:none;padding:0"></div>', 200, 110, 22],
  ['big', '<button class="big" style="width:200px;height:52px;max-width:none;padding:0"></button>', 200, 52, 20],
  ['big-sec', '<button class="big sec" style="width:200px;height:48px;max-width:none;padding:0"></button>', 200, 48, 20],
  ['big-gold', '<button class="big gold" style="width:200px;height:48px;max-width:none;padding:0"></button>', 200, 48, 20],
  ['big-red', `<button class="big" style="width:200px;height:52px;max-width:none;padding:0;${RED}"></button>`, 200, 52, 20],
  ['big-purple', `<button class="big" style="width:200px;height:52px;max-width:none;padding:0;${PUR}"></button>`, 200, 52, 20],
  ['big-blue', `<button class="big" style="width:200px;height:52px;max-width:none;padding:0;${BLU}"></button>`, 200, 52, 20],
  ['big-amber', `<button class="big" style="width:200px;height:52px;max-width:none;padding:0;${GLD}"></button>`, 200, 52, 20],
  ['seg', '<div class="seg" style="width:300px;height:44px;max-width:none;padding:0"></div>', 300, 44, 16],
  ['seg-on', '<div class="seg" style="width:300px;height:44px;max-width:none;padding:0;background:none;box-shadow:none"><button class="on" style="width:300px;height:44px;flex:none;padding:0"></button></div>', 300, 44, 14],
  ['prog', '<div class="prog" style="width:200px;height:8px;margin:0"></div>', 200, 8, 4],
  ['prog-fill', '<div class="prog" style="width:200px;height:8px;margin:0;background:none;box-shadow:none;overflow:visible"><div style="width:100%"></div></div>', 200, 8, 4],
  ['cchip', '<span class="cchip" style="width:120px;height:36px;box-sizing:border-box;padding:0"></span>', 120, 36, 17],
  ['sw-off', '<div class="card setcard" style="background:none;border:0;box-shadow:none;padding:0;width:62px"><button class="sw"><i></i></button></div>', 62, 34, 0],
  ['sw-on', '<div class="card setcard" style="background:none;border:0;box-shadow:none;padding:0;width:62px"><button class="sw on" style="transition:none"><i style="transition:none"></i></button></div>', 62, 34, 0],
];
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
const p = await b.newPage();
await p.setViewport({ width: 900, height: 2200, deviceScaleFactor: S });
await p.goto('file://' + ROOT + 'dist/index.html#lang=es');
await new Promise(r => setTimeout(r, 1500));
await p.evaluate(() => {
  document.documentElement.style.background = 'transparent';
  document.body.style.background = 'transparent';
  for (const el of document.body.children) el.style.display = 'none';
  const k = document.createElement('div'); k.id = 'kit'; k.className = 'ov on';
  k.style.cssText = 'display:block;position:absolute;left:0;top:0;width:900px;background:none;padding:0;overflow:visible;z-index:9';
  document.body.appendChild(k);
});
const meta = {};
let y = 40;
for (const [name, html, w, h, c] of parts) {
  await p.evaluate((html, y) => {
    const d = document.createElement('div'); d.style.cssText = `position:absolute;left:60px;top:${y}px`; d.innerHTML = html;
    document.getElementById('kit').appendChild(d);
  }, html, y);
  await new Promise(r => setTimeout(r, 60));
  await p.screenshot({ path: OUT + name + '.png', omitBackground: true, clip: { x: 60 - M, y: y - M, width: w + 2 * M, height: h + 2 * M } });
  meta[name] = { w, h, m: M, c, s: S };
  y += h + 2 * M + 20;
}
// Piezas fotografiadas en su pantalla real: se oculta todo menos la caja del elemento (sin su contenido).
// [nombre, botón que abre la pantalla (o null = menú), selector, esquina CSS]
const live = [
  ['mtile', null, '#mapbtn', 18], ['mtile-lock', null, '#endbtn', 18], ['mgrid', null, '.mgrid', 22],
  ['lvlpill', null, '#lvl', 24], ['mchip', null, '#starchip', 16], ['chestchip', null, '#chest', 16],
  ['daily-lock', null, '#daily', 18], ['play', null, '#play', 20],
];
await p.setViewport({ width: 405, height: 878, deviceScaleFactor: S, isMobile: true, hasTouch: true });
await p.goto('file://' + ROOT + 'dist/index.html?kit=2#lang=es');
await new Promise(r => setTimeout(r, 1800));
for (const [name, open, sel, c] of live) {
  const r = await p.evaluate((open, sel) => {
    document.getAnimations().forEach(a => { try { a.cancel(); } catch {} });
    if (open) document.querySelector(open)?.click();
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.querySelectorAll('[data-kv]').forEach(e => { e.style.visibility = ''; e.removeAttribute('data-kv'); });
    document.body.style.visibility = 'hidden';
    const el = document.querySelector(sel); if (!el) return null;
    el.style.visibility = 'visible'; el.style.color = 'transparent'; el.style.textShadow = 'none'; el.style.animation = 'none'; el.style.transform = 'none';
    el.querySelectorAll('*').forEach(e => { e.style.visibility = 'hidden'; });
    const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
  }, open, sel);
  if (!r) { console.log('falta', sel); continue; }
  await new Promise(res => setTimeout(res, 120));
  const w = Math.round(r.w), h = Math.round(r.h);
  await p.screenshot({ path: OUT + name + '.png', omitBackground: true, clip: { x: r.x - M, y: r.y - M, width: w + 2 * M, height: h + 2 * M } });
  meta[name] = { w, h, m: M, c, s: S };
  await p.evaluate(sel => { const el = document.querySelector(sel); el.style.visibility = ''; el.style.color = ''; el.querySelectorAll('*').forEach(e => { e.style.visibility = ''; }); document.body.style.visibility = ''; }, sel);
}
// Piezas del HUD en partida: se empieza a jugar y se fotografían con su caja (sin contenido)
const hud = [
  ['hchip', '.chip.p', 15], ['ibtn', '#spd', 10], ['aimbox', '#aim', 14], ['bar', '#bar', 22],
  ['tab-on', '.tab.on', 12], ['tab', '.tab:not(.on):not(.hid)', 12], ['up-ready', '.up.ready', 18], ['up', '.up:not(.ready)', 18],
  ['k-on', '.up.ready .k', 12], ['k-off', '.up:not(.ready) .k', 12], ['hptrack', '#hpbar', 4],
];
await p.goto('file://' + ROOT + 'dist/index.html?kit=3#lang=es');
await new Promise(r => setTimeout(r, 1800));
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('faro_tormenta_v2')); s.tut = 99; s.runs = 3; localStorage.setItem('faro_tormenta_v2', JSON.stringify(s)); });
await p.goto('file://' + ROOT + 'dist/index.html?kit=4#lang=es');
await new Promise(r => setTimeout(r, 1800));
await p.evaluate(() => { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'menu') o.classList.remove('on'); }); document.querySelector('#play').click(); });
await new Promise(r => setTimeout(r, 3500));
await new Promise(r => setTimeout(r, 800));
for (const [name, sel, c] of hud) {
  const r = await p.evaluate(sel => {
    document.getAnimations().forEach(a => { try { a.cancel(); } catch {} });
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    document.body.style.visibility = 'hidden';
    const el = document.querySelector(sel); if (!el) return null;
    el.style.visibility = 'visible'; el.style.color = 'transparent'; el.style.textShadow = 'none'; el.style.transform = 'none';
    el.querySelectorAll('*').forEach(e => { e.style.visibility = 'hidden'; });
    const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
  }, sel);
  if (!r || !r.w) { console.log('falta', sel); continue; }
  await new Promise(res => setTimeout(res, 120));
  const w = Math.round(r.w), h = Math.round(r.h);
  await p.screenshot({ path: OUT + name + '.png', omitBackground: true, clip: { x: r.x - M, y: r.y - M, width: w + 2 * M, height: h + 2 * M } });
  meta[name] = { w, h, m: M, c, s: S };
  await p.evaluate(sel => { const el = document.querySelector(sel); el.style.visibility = ''; el.style.color = ''; el.querySelectorAll('*').forEach(e => { e.style.visibility = ''; }); document.body.style.visibility = ''; }, sel);
}
fs.writeFileSync(OUT + 'kit.json', JSON.stringify(meta, null, 1));
console.log('kit:', Object.keys(meta).join(' '));
await b.close();
