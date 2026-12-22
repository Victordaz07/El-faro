// Capturas y medición del dibujo del juego SIN navegador: node-canvas (Canvas 2D) + headless-gl (el mar WebGL).
// Corre el motor de dibujo real (src/render.ts) sobre partidas reales (src/game.ts).
// Uso (desde la raíz del repo, ver LEEME.md):
//   npx vite build -c tools/sin-navegador/vite.config.ts
//   xvfb-run -a node tools/sin-navegador/run.mjs <escenas.mjs> <carpeta-salida>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(path.join(process.env.DEPS || path.join(here, 'node_modules'), 'x.js'));
const { createCanvas, Image: CImage, ImageData } = req('canvas');
const createGL = req('gl');

const BUILD = path.join(here, '.build');
// node-canvas no lee WebP: se pasan a PNG en memoria antes de empezar
const sharp = req('sharp');
const PNG = new Map();
await Promise.all(fs.readdirSync(path.join(BUILD, 'assets')).filter(f => f.endsWith('.webp')).map(async f => PNG.set('/assets/' + f, await sharp(path.join(BUILD, 'assets', f)).png().toBuffer())));
// --- DOM mínimo ---
class Img extends CImage {
  constructor() { super(); this._l = { load: [], error: [] }; this.onload = () => this._l.load.forEach(f => f()); this.onerror = () => this._l.error.forEach(f => f()); }
  addEventListener(k, f) { this._l[k]?.push(f); }
  set decoding(_) {}
  set src(u) { this._src = u; super.src = PNG.get(u) || (u.startsWith('/assets/') ? path.join(BUILD, u) : u); }
  get src() { return this._src || ''; }
}
function makeCanvas(w = 300, h = 150) {
  const c = createCanvas(w, h);
  const get = c.getContext.bind(c);
  c.getContext = (kind, opts) => {
    if (kind !== 'webgl') return get(kind, opts);
    if (process.env.NOGL) return null;
    if (!c.__gl) {
      c.__gl = createGL(Math.max(1, c.width), Math.max(1, c.height), { preserveDrawingBuffer: true, antialias: false, alpha: false });
      // las medidas del canvas las cambia el juego: el búfer de headless-gl se ajusta en cada viewport
      const ext = c.__gl.getExtension('STACKGL_resize_drawingbuffer'), vp = c.__gl.viewport.bind(c.__gl);
      c.__gl.viewport = (x, y, w, h) => { if (c.__gl.drawingBufferWidth !== c.width || c.__gl.drawingBufferHeight !== c.height) ext.resize(c.width, c.height); vp(x, y, w, h); };
    }
    return c.__gl;
  };
  return c;
}
// El 2D dibuja el canvas WebGL copiando sus píxeles
const proto = Object.getPrototypeOf(createCanvas(1, 1).getContext('2d'));
const di = proto.drawImage;
proto.drawImage = function (src, ...a) {
  if (src && src.__gl) {
    const gl = src.__gl, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const flip = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) flip.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    const tmp = createCanvas(w, h); tmp.getContext('2d').putImageData(new ImageData(flip, w, h), 0, 0);
    return di.call(this, tmp, ...a);
  }
  return di.call(this, src, ...a);
};
// Path2D mínimo: guarda los trazos y los repite sobre el contexto al rellenar, trazar o recortar
class Path2D {
  constructor(p) { this.ops = p && p.ops ? [...p.ops] : []; }
  addPath(p) { this.ops.push(...p.ops); }
}
for (const k of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'closePath', 'roundRect'])
  Path2D.prototype[k] = function (...a) { this.ops.push([k, a]); };
for (const k of ['fill', 'stroke', 'clip', 'isPointInPath']) {
  const f = proto[k];
  proto[k] = function (p, ...a) {
    if (p instanceof Path2D) { this.beginPath(); for (const [op, args] of p.ops) this[op](...args); return f.call(this, ...a); }
    return f.call(this, p, ...a);
  };
}
globalThis.Path2D = Path2D;
// Contador de llamadas de dibujo por cuadro (para comparar los niveles de calidad)
const CALLS = { drawImage: 0, fill: 0, stroke: 0, save: 0, gradient: 0 };
for (const k of ['drawImage', 'fill', 'stroke', 'save']) { const f = proto[k]; proto[k] = function (...a) { CALLS[k]++; return f.apply(this, a); }; }
for (const k of ['createRadialGradient', 'createLinearGradient']) { const f = proto[k]; proto[k] = function (...a) { CALLS.gradient++; return f.apply(this, a); }; }
const resetCalls = () => { for (const k in CALLS) CALLS[k] = 0; };
globalThis.window = globalThis;
globalThis.Image = Img;
globalThis.HTMLCanvasElement = createCanvas(1, 1).constructor;
globalThis.document = { createElement: (k) => k === 'canvas' ? makeCanvas() : ({ style: {} }), createTreeWalker: () => ({ nextNode: () => null }) };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.requestAnimationFrame = () => 0;

const M = await import(pathToFileURL(path.join(BUILD, 'entry.js')).href);
const [scenesFile, outDir = '/tmp/faro-capturas'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
M.startArtLoading();
// espera a que baje todo el arte
for (let i = 0; i < 400 && M.artPending() > 0; i++) await new Promise(r => setTimeout(r, 25));

const scenes = (await import(pathToFileURL(path.resolve(scenesFile)).href)).default;
const VW = 390, VH = 844, DPR = +(process.env.DPR || 2);
for (const sc of scenes) {
  const zone = M.ZONES.find(z => z.id === (sc.zone || 'bahia'));
  const save = M.fresh();
  const g = new M.Game(save, zone, undefined, undefined, { seed: sc.seed ?? 7, mode: sc.mode, ...(sc.opts || {}) });
  if (sc.mode) g.mode = sc.mode;
  sc.setup?.(g, M);
  const cv = createCanvas(VW * DPR, VH * DPR), ctx = cv.getContext('2d');
  M.setQuality(sc.quality ?? 2);
  Object.assign(M.camFocus, { x: 0, y: 0, z: 1 }, sc.cam || {});
  const step = 1 / 60;
  let now = 100;
  const frames = sc.frames || [sc.at || 4];
  let tAcc = 0, nDraw = 0, last = 0, enAcc = 0; const callAcc = {};
  for (const at of frames) {
    for (let guard = 0; g.t < at && !g.over && guard < 60 * 600; guard++) { const t0g = g.t; g.update(step); if (g.t === t0g) { if (g.preparing) g.skipPrep(); else if (g.state === 'cards') g.pickCard(g.cardOpts[0].id); else break; } sc.tick?.(g, M); now += step; if (sc.drawEvery && Math.round(g.t * 60) % sc.drawEvery === 0) { resetCalls(); M.setQuality(sc.quality ?? 2); const t0 = performance.now(); M.draw(ctx, g, zone, VW, VH, DPR, now); tAcc += performance.now() - t0; nDraw++; for (const k in CALLS) callAcc[k] = (callAcc[k] || 0) + CALLS[k]; enAcc += g.enemies.length; } }
    M.setQuality(sc.quality ?? 2);
    const t0 = performance.now();
    M.draw(ctx, g, zone, VW, VH, DPR, now);
    last = performance.now() - t0;
    const name = `${sc.name}${frames.length > 1 ? '-' + String(at).replace('.', '_') : ''}.png`;
    const crop = sc.crop;
    if (crop) {
      const c2 = createCanvas(crop[2] * DPR, crop[3] * DPR);
      c2.getContext('2d').drawImage(cv, crop[0] * DPR, crop[1] * DPR, crop[2] * DPR, crop[3] * DPR, 0, 0, crop[2] * DPR, crop[3] * DPR);
      fs.writeFileSync(path.join(outDir, name), c2.toBuffer('image/png'));
    } else fs.writeFileSync(path.join(outDir, name), cv.toBuffer('image/png'));
  }
  console.log(JSON.stringify({ scene: sc.name, enemies: g.enemies.length, fx: g.fx.length, lastMs: +last.toFixed(1), avgMs: nDraw ? +(tAcc / nDraw).toFixed(2) : null, nDraw, avgEnemies: nDraw ? +(enAcc / nDraw).toFixed(1) : null, calls: nDraw ? Object.fromEntries(Object.entries(callAcc).map(([k, v]) => [k, Math.round(v / nDraw)])) : null, quality: M.getQuality(), over: g.over }));
}
process.exit(0);
