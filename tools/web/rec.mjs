// Graba partidas del juego como video fluido: reloj falso de Playwright (page.clock), un cuadro cada 1/30 s,
// pase lo que pase con la velocidad de la máquina. Luego frames → MP4 (H.264) con un fundido para que el bucle no salte.
// Uso: PW=... CLIPS=campana,jefe node rec.mjs
const { chromium } = await import(process.env.PW);
import { readFileSync, mkdirSync, rmSync, readdirSync } from 'fs';
import { execFileSync } from 'child_process';
const SAVE = JSON.parse(readFileSync('/home/claude/capturas/save.json', 'utf8'));
const OUT = '/home/claude/capturas/vid';
mkdirSync(OUT, { recursive: true });
const FPS = 30, SECS = +(process.env.SECS || 10), XF = 15; // XF: cuadros del fundido del bucle

const AUTO = `(() => {
  const W = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.6, tR: 1.2, tN: 1.3, hp: 1.5, rep: 1, arm: 1, bar: 1, pk: 1, pw: 1, int: 1, fcd: 0.5 };
  window.__auto = () => {
    const g = window.__faro.g;
    if (!g || g.over) return;
    if (!g.__inv) { g.__inv = 1; g.gameOver = () => { g.hp = Math.max(g.hp, g.st.hp * 0.6); }; if (g.hurtShip) { const hs = g.hurtShip.bind(g); g.hurtShip = d => { hs(d); if (g.ship) g.ship.hp = Math.max(g.ship.hp, g.ship.max * 0.5); }; } }
    g.hp = Math.max(g.hp, g.st.hp * 0.7);
    if (g.tvOffer) document.querySelector('#tvlist > *')?.click();
    if (g.tvAsk) g.chooseRoute(false);
    if (g.ship && g.ship.max) g.ship.hp = Math.max(g.ship.hp, g.ship.max * 0.7);
    const tp = document.getElementById('tip'); if (tp && tp.classList.contains('on')) document.getElementById('tipok')?.click();
    document.querySelectorAll('#cards.on .card').forEach((c, i) => i === 0 && c.click());
    if (g.mode === 'costa') {
      try { const ws = ['canon', 'ballesta', 'mortero', 'luz']; g.slots.forEach((s, i) => { if (!s.open) g.openSlot(i, ws[i % 4]); else if (s.lv < 3) g.upSlot(i, 1); }); } catch (e) {}
      return;
    }
    if (g.mode === 'travesia') return;
    // Compras contadas: torretas y algo de luz, pero que las criaturas lleguen al faro (hay acción en pantalla)
    if (window.__buys === undefined) window.__buys = 9;
    if (window.__buys <= 0) return;
    const want = ['tA', 'tN', 'tR', 'tA', 'dmg', 'spd', 'tN', 'tA', 'dmg'];
    const id = want[9 - window.__buys];
    if (id && g.isOpen(id) && g.cost(id) <= g.pearls) { g.buy(id); window.__buys--; }
    else if (id && !g.isOpen(id)) window.__buys--;
  };
  setInterval(window.__auto, 100);
})()`;

const CLIPS = {
  campana: { setup: `window.__faro.start(false, { zi: 1, n: 8 })`, warm: 30000 },
  jefe: { setup: `window.__faro.start(false, { zi: 0, n: 10 }); setTimeout(() => { const g = window.__faro.g; g.wave = g.level.start + g.level.waves - 2; g.pearls += 400; }, 300)`, warm: 24000 },
  jefe2: { setup: `window.__faro.start(false, { zi: 3, n: 10 }); setTimeout(() => { const g = window.__faro.g; g.wave = g.level.start + g.level.waves - 2; g.pearls += 1500; }, 300)`, warm: 26000 },
  travesia: { setup: `window.__faro.start(false, null, 'travesia')`, warm: 12000 },
  travesia2: { setup: `window.__faro.start(false, null, 'travesia')`, warm: 52000 },
  costa: { setup: `window.__faro.costa(0); window.__faro.start(false, null, 'costa'); setTimeout(() => { window.__faro.g.pearls += 2500; }, 400)`, warm: 60000 },
  asedio: { setup: `window.__faro.start(false, null, 'asedio')`, warm: 30000 },
};
const pick = process.env.CLIPS ? process.env.CLIPS.split(',') : Object.keys(CLIPS);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const name of pick) {
  const c = CLIPS[name];
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.route(/googleapis|firebase|gstatic/, r => r.abort());
  await p.addInitScript(s => { try { localStorage.clear(); localStorage.setItem('faro_tormenta_v2', s); } catch {} }, JSON.stringify({ ...SAVE, lang: 'es', notch: 48, muted: true, music: false }));
  await p.clock.install({ time: 1765000000000 });
  await p.clock.pauseAt(1765000001000); // reloj quieto: solo avanza con runFor (si no, el tiempo real de cada captura acelera el video)
  await p.goto('http://localhost:4173/#dev#beta#lang=es');
  await p.clock.runFor(3000); await p.waitForTimeout(1500); await p.clock.runFor(1000);
  await p.evaluate(() => { document.querySelectorAll('.ov.on').forEach(o => o.id !== 'menu' && o.classList.remove('on')); window.__faro.save.tut = 99; });
  await p.evaluate(AUTO);
  await p.evaluate(c.setup);
  // Calentar: el juego avanza en tiempo falso; a ratos se deja tiempo real para que bajen las imágenes
  await p.clock.runFor(1500); await p.waitForTimeout(800);
  await p.evaluate(ms => { const g = window.__faro.g; for (let i = 0; i < ms / 1000 * 60; i++) { if (!g || g.over) break; if (g.state !== 'cards' && !g.tvOffer && !g.tvAsk) g.update(1 / 60); if (i % 18 === 0) window.__auto(); } }, c.warm);
  await p.clock.runFor(2000); await p.waitForTimeout(1500); await p.clock.runFor(1000);
  const dir = `${OUT}/${name}`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const N = SECS * FPS + XF;
  // Reloj quieto: si no, el tiempo real que tarda cada captura también avanza el juego (video acelerado)
  const gt0 = await p.evaluate(() => window.__faro.g.t ?? 0);
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await p.clock.runFor(1000 / FPS);
    await p.screenshot({ path: `${dir}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  console.log('juego avanzó', (await p.evaluate(() => window.__faro.g.t ?? 0)) - gt0, 's en', N / FPS, 's de video');
  console.log('frames', name, N, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  await ctx.close();
  // Bucle sin salto: los últimos XF cuadros se funden con los primeros
  execFileSync('python3', ['-c', `
import glob
from PIL import Image
fs=sorted(glob.glob('${dir}/f*.jpg')); N=len(fs); X=${XF}; M=N-X
for k in range(X):
    a=Image.open(fs[M+k]).convert('RGB'); b=Image.open(fs[k]).convert('RGB')
    Image.blend(a,b,(k+1)/(X+1)).save('${dir}/o%04d.jpg'%k,quality=92)
for k in range(X,M):
    Image.open(fs[k]).save('${dir}/o%04d.jpg'%k,quality=92)
`]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/o%04d.jpg`, '-vf', 'scale=720:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${OUT}/${name}.mp4`]);
  execFileSync('python3', ['-c', `from PIL import Image; Image.open('${dir}/o0000.jpg').resize((720,1560), Image.LANCZOS).save('${OUT}/p-${name}.webp', quality=82)`]);
  console.log('ok', name, readdirSync(OUT).filter(f => f.startsWith(name)).join(','));
}
await b.close();
