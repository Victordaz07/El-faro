// Dibujo en canvas: agua animada, faro 2.5D, criaturas sombreadas, efectos y clima.
import { Game, Enemy, EType, LAMP_Y, TURRET_POS, Ship, Pickup, MEGA, megaPt, megaHd, GALEON, galMuzzle, TVF, tvfPt, BOAT, boatPt, KRAKEN, EPX, epicW, Voyage, TvObst, TV_FORK, forkName } from './game';
import type { Zone, SkinDef } from './data';
import { MODE_RULES, COSTA, WEAPONS, WBRANCHES, WBRANCH_COL } from './data';
import { L } from './i18n';
import { contacts, flow, inBay, tide, seaOf, SEAS, type Sea , beamLight } from './bay';
import { pose, newPose, fallPose, species, FALL_T, fallBits, type Hit, type Pose , CL_SWIM, CL_ACT } from './anim';
import { Water } from './water';
import { tvArt } from './art';
import { ready, sheetFor, Sheet, islaArt, faroArt, faroOwn, redArt, arponArt, turretArt, bossSheet, boatSheet, decoSheet, costaPiece, costaPaint, weaponArt, hasEvoArt, hasMaxArt, Still, krakenSheet, type PoseSheet, jefeSheet, type LayerSheet, actFor, resetActionSheets, CLIP_SWIM } from './art';

let water: Water | null | undefined;

/** Foco de cámara para cinemáticas: punto del mundo y acercamiento (1 = normal). */
export const camFocus = { x: 0, y: 0, z: 1 };
/** Desplazamiento vertical del centro de la vista (px), para que el faro quede en la zona visible entre el HUD y el dock. */
export const view = { offY: 0, /** Modo Costa: y (px) donde queda la muralla en pantalla. */ costaY: 0,
  /** Fin de partida: dim = cuánto se apaga la luz (0-1); death = la oscuridad que se cierra hacia el faro (0-1); win = destello de victoria (0-1). */
  dim: 0, death: 0, win: 0 };

/* Calidad automática: si el dispositivo no alcanza ~25 FPS se baja la resolución
   del mar y de la luz, y el mar pierde el detalle fino. El mar 2D solo se usa sin WebGL. */
/* Fase 4 (22 dic): también vuelve a subir. Si tras bajar el celular va holgado (>~48 FPS) durante 10 s seguidos, sube
   un nivel; si al subir vuelve a ir lento, baja otra vez y ya no lo intenta más (así no salta de un nivel a otro). */
let quality = 2, lastNow = 0, slow = 0, fast = 0, ema = 1 / 60, ups = 0, locked = false;
function adaptQuality(now: number) {
  const dt = now - lastNow;
  lastNow = now;
  if (dt <= 0 || dt > 0.5) return;
  ema = ema * 0.95 + dt * 0.05;
  slow = ema > 0.04 ? slow + dt : Math.max(0, slow - dt * 0.5);
  fast = ema < 0.021 ? fast + dt : 0;
  if (slow > 3 && quality > 0) { quality--; slow = fast = 0; ema = 1 / 60; if (ups > 0) locked = true; }
  else if (fast > 10 && quality < 2 && !locked && ups < 2) { quality++; ups++; fast = slow = 0; }
}
export const getQuality = () => quality;
/** Color de la luz del faro (colección) y faro recoloreado. */
let BEAM = '255,236,160';
/** Haz del faro en este cuadro (rumbo y fuerza 0-1) para el brillo de las criaturas sumergidas; 0 en Costa, Travesía y menú. */
let BEAM_A = 0, BEAM_ON = 0;
export function setBeam(rgb: string) { BEAM = rgb; }
let skinDef: SkinDef | null = null;
const skinCache = new Map<string, HTMLCanvasElement>();
export function setSkin(s: SkinDef) { skinDef = s; }
/** Copia del sprite del faro con las franjas rojas en otro color (se calcula una vez por faro). */
export function skinnedFaro(s: SkinDef | null = skinDef): CanvasImageSource {
  const own = faroOwn(s?.id);
  if (own && ready(own.img)) return own.img; // los faros únicos no se recolorean
  const src = faroArt.img;
  if (!s || s.id === 'clasico' || !ready(src)) return src;
  let c = skinCache.get(s.id);
  if (!c) {
    c = document.createElement('canvas');
    c.width = src.naturalWidth; c.height = src.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(src, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn;
      if (dd < 0.18 || mx !== r) continue; // solo los rojos saturados (franjas y techo)
      let h = ((g - b) / dd) * 60; if (h < 0) h += 360;
      if (h > 25 && h < 335) continue;
      const sat = Math.min(1, (dd / (1 - Math.abs(2 * l - 1))) * s.sat), lum = Math.min(0.95, l * s.lum);
      const C = (1 - Math.abs(2 * lum - 1)) * sat, X = C * (1 - Math.abs(((s.hue / 60) % 2) - 1)), m = lum - C / 2;
      const k = Math.floor(s.hue / 60) % 6;
      const [R, G, B] = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][k];
      px[i] = (R + m) * 255; px[i + 1] = (G + m) * 255; px[i + 2] = (B + m) * 255;
    }
    x.putImageData(d, 0, 0);
    skinCache.set(s.id, c);
  }
  return c;
}
/** Cámara del último cuadro (para convertir un toque en pantalla a coordenadas del juego). */
export const lastCam = { x: 0, y: 0, s: 1 };
export function setQuality(q: number) { quality = q; slow = fast = 0; }

const TAU = Math.PI * 2;
const SS = 3; // superresolución de sprites

/* ---------- Utilidades ---------- */
const sprites = new Map<string, HTMLCanvasElement>();
function sprite(key: string, size: number, fn: (c: CanvasRenderingContext2D) => void) {
  let c = sprites.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = Math.ceil(size * 2 * SS);
    const x = c.getContext('2d')!;
    x.scale(SS, SS);
    x.translate(size, size);
    fn(x);
    sprites.set(key, c);
  }
  return c;
}
function blit(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, size: number, k = 1) {
  ctx.drawImage(c, -size * k, -size * k, size * 2 * k, size * 2 * k);
}
function radial(c: CanvasRenderingContext2D, x: number, y: number, r: number, stops: [number, string][]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* ---------- Agua ---------- */
/* ---------- Escena ---------- */
export function draw(ctx: CanvasRenderingContext2D, g: Game | null, zone: Zone, vw: number, vh: number, dpr: number, now: number) {
  if (deathG !== g) { resetActionSheets(); deaths = []; deathG = g; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  const sc = Math.min(vw, vh) / 400;
  const t = g ? g.t : now;
  adaptQuality(now);

  let sx = 0, sy = 0;
  if (g && g.shake > 0) { const k = g.shake * 22; sx = (Math.random() - 0.5) * k; sy = (Math.random() - 0.5) * k; }
  const z = camFocus.z, fx = camFocus.x, fy = camFocus.y;
  const costa = !!g && g.mode === 'costa';
  if (costa) costaHalf = vw / 2 / sc + 10;
  const tv = g?.tv || null;
  const cam = costa
    ? { x: vw / 2 + sx, y: (view.costaY || vh * 0.7) + sy, s: sc }
    : tv ? { x: vw / 2 + sx + tv.sx * sc, y: vh / 2 + sy + tv.sy * sc, s: sc }
    : g
    ? { x: vw / 2 + sx - fx * sc * z, y: vh / 2 + view.offY + sy - fy * sc * z, s: sc * z }
    : { x: vw / 2, y: vh * 0.3, s: sc * 1.45 };
  lastCam.x = cam.x; lastCam.y = cam.y; lastCam.s = cam.s;
  const lampA = g ? g.lamp : now * 0.6;
  BEAM_A = lampA; BEAM_ON = g && !costa && !tv ? 1 - view.dim : 0;

  // Agua con profundidad: la Bahía y, desde la fase 3, los otros seis mares (bay.ts SEAS); no en Costa ni Travesía
  const sea = seaOf(g), bay = !!sea;
  SEA = sea || SEAS.bahia;
  const detail = bay && g ? Math.min(quality, g.enemies.length > 36 ? 0 : g.enemies.length > 18 ? 1 : 2) : -1;
  // Fondo y agua: shader en la GPU, o patrón 2D si no hay WebGL
  if (water === undefined) water = Water.create();
  if (water) {
    const c = water.render(vw, vh, quality === 2 ? Math.min(1, dpr * 0.6) : quality === 1 ? 0.45 : 0.3, zone, bay ? t : now, cam.x, cam.y, cam.s, lampA, (costa || tv ? 0 : 1) * (1 - view.dim), g ? g.lightning : 0, quality, BEAM, g?.mode === 'travesia' ? g.tvScroll : 0, costa ? 2 : g?.mode === 'travesia', tv ? [tv.sx, tv.sy] : [0, 0], detail, sea);
    ctx.drawImage(c, 0, 0, vw, vh);
  } else {
    ctx.fillStyle = radial(ctx, vw / 2, vh / 2, Math.max(vw, vh) * 0.8, [[0, zone.sky0], [1, zone.sky1]]);
    ctx.fillRect(0, 0, vw, vh);
    // Sin WebGL: líneas de oleaje largas que avanzan con el viento (sin mosaico que se repita)
    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.rotate(0.55 + Math.PI / 2);
    const span = Math.hypot(vw, vh);
    ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const y0 = ((hash(i) * span * 1.4 + now * (8 + hash(i + 3) * 6)) % (span * 1.4)) - span * 0.7;
      const len = 60 + hash(i + 5) * 160, x0 = (hash(i + 9) - 0.5) * span;
      ctx.strokeStyle = `rgba(${zone.ring},${0.05 + hash(i + 7) * 0.07})`;
      ctx.lineWidth = 1 + hash(i + 2) * 2;
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) { const x = x0 - len / 2 + (len * k) / 12, y = y0 + Math.sin(k * 0.6 + now * 0.8 + i) * 3; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cam.x, cam.y);
  ctx.scale(cam.s, cam.s);

  // Gotas cayendo al mar
  ctx.strokeStyle = 'rgba(200,225,255,.25)';
  ctx.lineWidth = 1;
  const drops = quality === 2 ? 26 : quality === 1 ? 18 : 10;
  for (let i = 0; i < drops; i++) {
    const cyc = now * 1.1 + i * 0.377, ph = cyc % 1, n = Math.floor(cyc);
    // (en la Travesía el mundo sigue al barco: se restan su posición para que las gotas queden en el mar)
    const x = (hash(i * 13 + n) - 0.5) * (vw / sc) - (tv ? tv.sx : 0), y = (hash(i * 7 + n + 3) - 0.5) * (vh / sc) - (tv ? tv.sy : 0);
    ctx.globalAlpha = 1 - ph;
    ctx.beginPath(); ctx.ellipse(x, y, 1 + ph * 7, (1 + ph * 7) * 0.5, 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Alcance
  if (g && !tv) {
    // Línea fina y continua, muy suave (antes punteada)
    ctx.strokeStyle = `rgba(${zone.ring},.12)`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, g.range, 0, TAU); ctx.stroke(); ctx.lineWidth = 1;
  }

  // Estelas y salpicaduras (bajo todo)
  if (g) for (const f of g.fx) {
    const k = f.t / f.max;
    if (f.kind === 'wake') {
      if (bay) {
        // Corrientes cortas y discontinuas en lugar de aros completos a cada paso.
        if (!detail) continue;
        const span = (f.r || 8)*(1.3-.55*k);
        ctx.strokeStyle = 'rgba(147,225,244,' + k*.17 + ')';
        ctx.lineWidth=1;
        ctx.beginPath(); ctx.ellipse(f.x,f.y,span,span*.32,0,.55,2.6); ctx.stroke();
        continue;
      }
      ctx.strokeStyle = `rgba(210,235,255,${k * 0.22})`; ctx.lineWidth = 1.2;
      const r = (f.r || 8) * (1.1 + (1 - k) * 1.3);
      ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.55, 0, 0, TAU); ctx.stroke();
    } else if (f.kind === 'netfly') {
      const p = 1 - k, tx = f.tx ?? f.x, ty = f.ty ?? f.y;
      const nx = f.x + (tx - f.x) * p, ny = f.y + (ty - f.y) * p - Math.sin(p * Math.PI) * 45;
      ctx.strokeStyle = 'rgba(201,164,106,.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo((f.x + nx) / 2, Math.min(f.y, ny) - 20, nx, ny); ctx.stroke();
      ctx.fillStyle = `rgba(0,10,25,${0.25 * p})`;
      ctx.beginPath(); ctx.ellipse(f.x + (tx - f.x) * p, f.y + (ty - f.y) * p, (f.r || 40) * (0.2 + 0.7 * p), (f.r || 40) * (0.15 + 0.5 * p), 0, 0, TAU); ctx.fill();
      drawNet(ctx, nx, ny, (f.r || 40) * (0.2 + 0.8 * p), f.c, (1 - p) * 2.5);
    } else if (f.kind === 'net') {
      ctx.globalAlpha = Math.min(1, k * 2.5);
      drawNet(ctx, f.x, f.y, f.r || 40, f.c);
      ctx.globalAlpha = 1;
    } else if (f.kind === 'slam') {
      const r = (f.r || 80) * (0.3 + (1 - k) * 0.7);
      ctx.strokeStyle = `rgba(201,164,106,${k})`; ctx.lineWidth = 6 * k + 1;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.85, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(230,245,255,${k * 0.6})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, r * 0.8, r * 0.68, 0, 0, TAU); ctx.stroke();
    } else if (f.kind === 'spout') {
      // Columna de agua: sube y cae en gotas
      const up = Math.sin((1 - k) * Math.PI), hgt = (f.r || 7) * 4 * up;
      ctx.fillStyle = `rgba(225,242,255,${0.75 * k})`;
      ctx.beginPath(); ctx.moveTo(f.x - 4, f.y); ctx.quadraticCurveTo(f.x - 2, f.y - hgt * 0.6, f.x, f.y - hgt); ctx.quadraticCurveTo(f.x + 2, f.y - hgt * 0.6, f.x + 4, f.y); ctx.closePath(); ctx.fill();
      for (let j = 0; j < 6; j++) { const a = -Math.PI / 2 + (j - 2.5) * 0.45, d = (1 - k) * 16; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * d, f.y - hgt * 0.7 + Math.sin(a) * d + (1 - k) * (1 - k) * 22, 1.5 * k + 0.5, 0, TAU); ctx.fill(); }
    } else if (f.kind === 'splash') {
      ctx.strokeStyle = `rgba(220,240,255,${k * 0.7})`; ctx.lineWidth = 2;
      const r = (f.r || 8) * (1 + (1 - k) * 2.2);
      ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.6, 0, 0, TAU); ctx.stroke();
    }
  }

  // Criaturas hundiéndose al morir
  if (g) for (const f of g.fx) {
    if (f.kind === 'krdie') {
      // Jefe épico vencido: cierra los ojos y se hunde despacio entre burbujas
      const js = f.et && f.et !== 'kraken' ? jefeSheet(EPIC_SHEET[f.et]) : null;
      if (js) {
        const k = 1 - f.t / f.max, W = (f.r || 80) * 3.5, [d0, d1] = EPIC_DEAD[f.et!];
        ctx.save(); ctx.translate(f.x, f.y);
        surfaceFoam(ctx, W * 0.5 * (1 - k * 0.4), W * 0.16 * (1 - k * 0.4), now, 1 - k);
        drawPose(ctx, js, k < 0.18 ? d0 : d1, W, Math.max(0, (k - 0.3) / 0.7) ** 1.4 * W * 0.55, 0, js.rows.body[0]);
        ctx.restore();
        continue;
      }
      const ks = krakenSheet('body');
      if (ks) {
        const k = 1 - f.t / f.max, W = (f.r || 80) * 3.5;
        ctx.save(); ctx.translate(f.x, f.y);
        surfaceFoam(ctx, W * 0.5 * (1 - k * 0.4), W * 0.16 * (1 - k * 0.4), now, 1 - k);
        drawPose(ctx, ks, k < 0.18 ? 14 : 15, W, Math.max(0, (k - 0.3) / 0.7) ** 1.4 * W * 0.5, 0);
        ctx.restore();
        ctx.fillStyle = `rgba(210,240,255,${0.7 * (1 - k)})`;
        for (let i = 0; i < 14; i++) { const ph = (k * 1.6 + i / 14) % 1, a = i * 2.39; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * W * 0.4 * (0.3 + ph), f.y + Math.sin(a) * W * 0.12 - ph * 30, 1.5 + ph * 2.5, 0, TAU); ctx.fill(); }
      }
      continue;
    }
    if (f.kind === 'wreck') { drawWreck(ctx, f, now); continue; }
    if (f.kind !== 'sink' || !f.et) continue;
    if (species(f.et as EType) && sheetFor(BORROW[f.et as EType]?.[0] || f.et)) continue; // las dibuja drawDeath con su especie
    if (f.et === 'coil' || f.et === 'lure') { const ps = jefeSheet(f.et === 'coil' ? 'anillo' : 'senuelo'); if (ps) { const H = f.et === 'coil' ? 50 : 62; ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = Math.min(1, f.t / f.max * 1.5); drawPose(ctx, ps, 0, f.et === 'coil' ? 118 : 62, (1 - f.t / f.max) * H, 0, ps.rows.body[0]); ctx.restore(); } continue; }
    if (f.et === 'tentacle') { const ts = krakenSheet('tent'); if (ts) { ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = Math.min(1, f.t / f.max * 1.5); drawPose(ctx, ts, 0, 108, (1 - f.t / f.max) * 108, 0); ctx.restore(); } continue; }
    const sh = sheetFor(f.et);
    if (!sh) continue;
    const k = f.t / f.max, sc2 = (f.r || 10) * sh.len * 1.18 / sh.ppu * (0.55 + 0.45 * k);
    const dir = Math.round(((((f.h || 0) % TAU) + TAU) % TAU) / (TAU / sh.dirs)) % sh.dirs;
    ctx.save();
    ctx.translate(f.x, f.y + (1 - k) * 5);
    ctx.rotate((1 - k) * 0.9);
    ctx.globalAlpha = k * k;
    ctx.drawImage(tinted(sh, zone), 0, dir * sh.px, sh.px, sh.px, -sh.ox * sc2, -sh.oy * sc2, sh.px * sc2, sh.px * sc2);
    ctx.restore();
    ctx.fillStyle = `rgba(210,240,255,${k * 0.6})`;
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + f.x; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * (f.r || 8) * (1.4 - k), f.y + Math.sin(a) * (f.r || 8) * 0.6 * (1.4 - k), 1.2 + (1 - k) * 1.5, 0, TAU); ctx.fill(); }
  }

  if (g) { trackDeaths(g); const lv = detail >= 0 ? detail : quality; for (const d of deaths) drawDeath(ctx, d, g, zone, lv); }

  if (g) for (const h of g.hazards) {
    const k = 1 - h.t / 1.3, pulse = 0.5 + 0.5 * Math.sin(now * 20);
    ctx.fillStyle = `rgba(255,90,30,${0.12 + 0.2 * k})`;
    ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,140,60,${0.5 + 0.5 * pulse})`; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.7, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255,200,120,${k})`;
    ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r * k, h.r * 0.7 * k, 0, 0, TAU); ctx.fill();
  }

  if (g) for (const k of g.kelp) drawKelp(ctx, k, now);
  if (g) for (const m of g.marks) drawMark(ctx, m, now);

  if (!g) { drawBoat(ctx, now); drawGulls(ctx, now); }
  if (costa) drawCostaBase(ctx, g!, t, now);
  else if (!g || g.mode !== 'travesia') drawIsland(ctx, t);
  if (tv) drawTvFlat(ctx, g!, tv, t, zone.id);
  if (tv) drawShipWake(ctx, g!, tv, t);
  if (g) for (const p of g.pickups) drawPickup(ctx, p, t);
  if (tv) drawTvExtras(ctx, g!, t);
  if (g) drawWake(ctx, g, now);

  // Profundidad: lo que está "detrás" del faro se dibuja antes
  const layers: { y: number; draw: () => void }[] = costa ? [] : [{ y: tv ? tv.off.y + 2 : 2, draw: () => drawTower(ctx, t, g) }];
  if (tv) {
    for (const o of tv.obst) if (o.kind !== 'remolino') layers.push({ y: o.y, draw: () => drawObst(ctx, o, t) });
    if (tv.lh) { const L = tv.lh; layers.push({ y: L.y, draw: () => drawTvFaro(ctx, tv, L, t) }); }
    if (tv.gal) { const gl = tv.gal; layers.push({ y: gl.y + 60, draw: () => drawGaleon(ctx, gl, t) }); }
  }
  // Adornos de la Bahía: fijos, sin colisión; se ordenan por profundidad con las criaturas
  if (SHOW_DECO && zone.id === 'bahia' && !(g && (g.mode === 'travesia' || g.mode === 'escolta' || g.mode === 'asedio')))
    for (const d of BAHIA_DECO) layers.push({ y: d.y, draw: () => drawDeco(ctx, d, t) });
  if (g?.ship && g.ship.phase !== 'gap') { const sh = g.ship; layers.push({ y: sh.y, draw: () => drawSupplyShip(ctx, sh, t) }); }
  if (g?.fleet) { const fl = g.fleet; layers.push({ y: fl.y, draw: () => drawWarship(ctx, fl, t) }); }
  if (g) {
    for (const e of g.enemies) layers.push({ y: e.cg ? e.cg.hull.y + 0.01 : e.y, draw: () => {
      const ship = SHIP_SET.has(e.type);
      if (ship && e.type !== 'mega' && e.stun <= 0) shipWake(ctx, e, t);
      else if (bay && contacts[e.type]) {
        const trail = contacts[e.type]!.wake * flow(e,t);
        if (trail > .06 && detail > 0) swimWake(ctx,e,t,trail);
      } else if (!ship && SWIMS(e)) swimWake(ctx, e, t);
      drawEnemy(ctx, e, t, zone, g, detail);
      if (ship) shipDamage(ctx, e, t);
    } });
    for (const k of ['tA', 'tR', 'tN'] as const) if (g.lv[k] > 0) layers.push({ y: TURRET_POS[k].y + 0.5, draw: () => drawTurret(ctx, g, k, t) });
  }
  layers.sort((a, b) => a.y - b.y);
  for (const l of layers) l.draw();
  if (tv) drawTvBalls(ctx, tv);
  if (g && !costa) drawCostaFx(ctx, g);
  if (costa) { drawCostaFront(ctx, g!, t, now); drawCostaArrows(ctx, g!, cam, now); }
  if (g && g.frozen > 0) {
    ctx.fillStyle = `rgba(190,235,255,${Math.min(0.32, g.frozen * 0.2)})`;
    ctx.beginPath(); ctx.ellipse(0, -24, 20, 36, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, LAMP_Y + Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 14, LAMP_Y + Math.sin(a) * 14); ctx.stroke(); }
  }
  if (g) for (const b of g.bolts) {
    if (b.kind !== 'harpoon') continue;
    const a = Math.atan2(b.y - b.py, b.x - b.px);
    const tp = TURRET_POS.tA, mx = (tp.x + b.x) / 2, my = (tp.y - 8 + b.y) / 2 + 10;
    ctx.strokeStyle = 'rgba(201,164,106,.75)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(tp.x, tp.y - 8); ctx.quadraticCurveTo(mx, my, b.x, b.y); ctx.stroke();
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    if (ready(arponArt.img)) {
      const k = arponArt.k * 22; // 22 px de largo
      ctx.drawImage(arponArt.img, -6 - arponArt.ox * k, -arponArt.oy * k, arponArt.w * k, arponArt.h * k);
    } else {
      ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = '#d9d2c3'; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-2, -3.5); ctx.lineTo(-2, 3.5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // Iluminación: la escena queda en penumbra salvo donde hay luz
  ctx.restore();
  lighting(ctx, g, zone, vw, vh, dpr, cam, lampA, now);
  ctx.save();
  ctx.translate(cam.x, cam.y);
  ctx.scale(cam.s, cam.s);
  const lit = 1 - view.dim;
  ctx.globalAlpha = lit;
  if (!costa && !tv) beamDust(ctx, lampA, now);
  if (!costa && !tv) flare(ctx, now);
  ctx.globalAlpha = 1;

  if (g) {
    // Travesía, tramo «Mar de noche»: todo a oscuras salvo lo que alumbra el farol del barco
    if (g.tvLeg?.kind === 'noche') {
      const fl = 1 + 0.04 * Math.sin(now * 9) + 0.03 * Math.sin(now * 23);
      ctx.fillStyle = radial(ctx, 0, 0, 260 * fl, [[0, 'rgba(4,6,16,0)'], [0.36, 'rgba(4,6,16,.05)'], [0.7, 'rgba(4,6,16,.7)'], [1, 'rgba(3,4,12,.88)']]);
      ctx.fillRect(-1400, -1400, 2800, 2800);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = radial(ctx, 0, -6, 120 * fl, [[0, 'rgba(255,190,110,.22)'], [1, 'rgba(255,170,80,0)']]);
      ctx.beginPath(); ctx.arc(0, -6, 120 * fl, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    // Niebla
    if (g.mod?.id === 'niebla') {
      ctx.fillStyle = radial(ctx, 0, 0, g.range * 1.5, [[0, 'rgba(150,170,190,0)'], [0.6, 'rgba(150,170,190,0)'], [1, 'rgba(120,140,160,.8)']]);
      ctx.fillRect(-600, -600, 1200, 1200);
      // El buque se distingue entre la niebla: se vuelve a dibujar encima, con su propia luz
      if (g.fleet) { ctx.globalAlpha = 0.85; drawWarship(ctx, g.fleet, t); ctx.globalAlpha = 1; }
      // El galeón también: es enorme y hay que ver de dónde salen sus balas
      if (g.tv?.gal) { ctx.globalAlpha = 0.8; drawGaleon(ctx, g.tv.gal, t); ctx.globalAlpha = 1; drawTvBalls(ctx, g.tv); }
    }
    ctx.globalCompositeOperation = 'lighter';
    if (g.fleet) drawWarshipLights(ctx, g.fleet, now, g.mod?.id === 'niebla');
    // Haz del faro (en la costa, los haces salen de las luces de la muralla)
    if (costa) { ctx.globalAlpha = lit; drawCostaBeams(ctx, g); ctx.globalAlpha = 1; }
    else if (!tv) {
    ctx.save();
    ctx.translate(0, LAMP_Y);
    ctx.rotate(g.lamp);
    for (const [len, w, a] of [[300, 50, 0.13], [280, 24, 0.22]] as const) {
      const bg = ctx.createLinearGradient(0, 0, len, 0);
      bg.addColorStop(0, `rgba(${BEAM},${a * lit})`); bg.addColorStop(1, `rgba(${BEAM},0)`);
      ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(len, -w); ctx.lineTo(len, w); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    }

    // Efectos de luz
    for (const f of g.fx) {
      const k = f.t / f.max;
      if (f.kind === 'ring') {
        ctx.strokeStyle = f.c; ctx.globalAlpha = k; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(f.x, f.y, 30 + (1 - k) * 120, 0, TAU); ctx.stroke();
      } else if (f.kind === 'nova') {
        const r = 30 + (1 - k) * 240;
        ctx.globalAlpha = k;
        ctx.fillStyle = radial(ctx, 0, LAMP_Y * 0.5, r, [[0, `rgba(${BEAM},0)`], [0.75, `rgba(${BEAM},.15)`], [1, `rgba(${BEAM},.7)`]]);
        ctx.beginPath(); ctx.arc(0, LAMP_Y * 0.5, r, 0, TAU); ctx.fill();
      } else if (f.kind === 'breath') {
        // Aliento helado: un chorro ancho de escarcha de la boca de la Serpiente al blanco
        const tx = f.tx ?? 0, ty = f.ty ?? 0, a = Math.atan2(ty - f.y, tx - f.x), len = Math.hypot(tx - f.x, ty - f.y);
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(a);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, k * 1.6);
        const gr = ctx.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, 'rgba(200,250,255,.9)'); gr.addColorStop(1, 'rgba(120,220,255,.25)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(len, -30); ctx.lineTo(len, 30); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(235,252,255,.8)';
        for (let i = 0; i < 14; i++) { const p = ((i / 14) + (1 - k) * 0.8) % 1; ctx.beginPath(); ctx.arc(len * p, Math.sin(i * 2.3) * 22 * p, 2 + p * 2.5, 0, TAU); ctx.fill(); }
        ctx.restore();
      } else if (f.kind === 'zap') {
        const tx = f.tx ?? 0, ty = f.ty ?? 0, segs = 9;
        const pts: [number, number][] = [];
        const nx = -(ty - f.y), ny = tx - f.x, nl = Math.hypot(nx, ny) || 1;
        for (let i = 0; i <= segs; i++) {
          const p = i / segs, j = i === 0 || i === segs ? 0 : (Math.random() - 0.5) * 16;
          pts.push([f.x + (tx - f.x) * p + (nx / nl) * j, f.y + (ty - f.y) * p + (ny / nl) * j]);
        }
        for (const [w, col] of [[7, `rgba(80,240,160,${0.35 * k})`], [2.2, `rgba(230,255,245,${k})`]] as const) {
          ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round';
          ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        }
        ctx.strokeStyle = `rgba(160,255,210,${0.7 * k})`; ctx.lineWidth = 1;
        for (let i = 2; i < segs - 1; i += 3) {
          const [x, y] = pts[i];
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 18); ctx.stroke();
        }
      } else if (f.kind === 'bite') {
        const r = (f.r || 8) * 0.9, c = 1 - k, h = f.h || 0;
        ctx.strokeStyle = `rgba(255,240,230,${k})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for (const sgn of [-1, 1]) {
          const ang = h + Math.PI + sgn * (0.9 - c * 0.8);
          ctx.beginPath(); ctx.arc(f.x, f.y, r, ang - 0.5, ang + 0.5); ctx.stroke();
        }
        ctx.fillStyle = `rgba(255,220,200,${k})`;
        for (let i = 0; i < 4; i++) { const aa = i * 1.6 + h; ctx.fillRect(f.x + Math.cos(aa) * r * c * 1.6, f.y + Math.sin(aa) * r * c * 1.6, 2, 2); }
      } else if (f.kind === 'sting') {
        ctx.strokeStyle = `rgba(230,170,255,${k})`; ctx.lineWidth = 1.4;
        for (let i = 0; i < 5; i++) {
          const aa = Math.random() * TAU, rr = 6 + (1 - k) * 14;
          ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(aa) * rr * 0.5 + (Math.random() - 0.5) * 5, f.y + Math.sin(aa) * rr * 0.5); ctx.lineTo(f.x + Math.cos(aa) * rr, f.y + Math.sin(aa) * rr); ctx.stroke();
        }
      } else if (f.kind === 'bash') {
        ctx.strokeStyle = `rgba(220,240,255,${k * 0.9})`; ctx.lineWidth = 3 * k + 0.5;
        const r = 6 + (1 - k) * 20;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.7, 0, 0, TAU); ctx.stroke();
      } else if (f.kind === 'tap') {
        const rr = (f.r || 6) * (0.8 + (1 - k) * 1.4);
        ctx.strokeStyle = f.c; ctx.globalAlpha = k; ctx.lineWidth = 2.2 * k + 0.5;
        ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (f.kind === 'heal') {
        const rr = (f.r || 80) * (0.3 + (1 - k) * 0.7);
        ctx.strokeStyle = `rgba(126,240,192,${k * 0.7})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, rr, rr * 0.8, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = `rgba(180,255,220,${k})`;
        for (let i = 0; i < 6; i++) { const aa = i * 1.05 + f.x, px = f.x + Math.cos(aa) * rr * 0.6, py = f.y + Math.sin(aa) * rr * 0.5 - (1 - k) * 12; ctx.fillRect(px - 2.5, py - 0.6, 5, 1.2); ctx.fillRect(px - 0.6, py - 2.5, 1.2, 5); }
      } else if (f.kind === 'cannon') {
        const h = f.h || 0, mx = f.x + Math.cos(h) * (f.r || 12), my = f.y + Math.sin(h) * (f.r || 12);
        if (f.c === 'big') {
          // Fogonazo en cono hacia donde sale la bala
          const L = 26 * (0.4 + k), W = 9 * k;
          ctx.save(); ctx.translate(mx, my); ctx.rotate(h);
          const gr = ctx.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, `rgba(255,250,220,${k})`); gr.addColorStop(0.4, `rgba(255,180,80,${0.9 * k})`); gr.addColorStop(1, 'rgba(255,90,30,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(L * 0.5, -W, L, 0); ctx.quadraticCurveTo(L * 0.5, W, 0, 2); ctx.closePath(); ctx.fill();
          ctx.restore();
          ctx.fillStyle = radial(ctx, mx, my, 16 * k + 4, [[0, `rgba(255,240,200,${k})`], [1, 'rgba(255,150,60,0)']]); ctx.beginPath(); ctx.arc(mx, my, 16 * k + 4, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = `rgba(255,200,120,${k})`; ctx.beginPath(); ctx.arc(mx, my, 4 * k + 1, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(200,205,215,${0.4 * k})`;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(mx + Math.cos(h + i) * (1 - k) * 12, my + Math.sin(h + i) * (1 - k) * 12 - (1 - k) * 8, 3 + (1 - k) * 6, 0, TAU); ctx.fill(); }
      } else if (f.kind === 'crack') {
        ctx.strokeStyle = `rgba(255,210,190,${k})`; ctx.lineWidth = 1.6;
        for (let i = 0; i < 7; i++) { const aa = (i / 7) * TAU + f.x, r0 = (f.r || 10) * 0.6, r1 = r0 + (1 - k) * 22; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(aa) * r0, f.y + Math.sin(aa) * r0); ctx.lineTo(f.x + Math.cos(aa) * r1, f.y + Math.sin(aa) * r1); ctx.stroke(); }
      } else if (f.kind === 'spray') {
        ctx.fillStyle = f.c; ctx.globalAlpha = Math.min(1, k * 1.6);
        ctx.beginPath(); ctx.arc(f.x, f.y, 1.3 + k, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      } else if (f.kind === 'strike') {
        ctx.globalAlpha = k;
        ctx.fillStyle = radial(ctx, f.x, f.y, (f.r || 30) * 1.5, [[0, 'rgba(240,245,255,1)'], [1, 'rgba(160,190,255,0)']]);
        ctx.beginPath(); ctx.arc(f.x, f.y, (f.r || 30) * 1.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(230,240,255,.9)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(f.x + 6, f.y - 120); ctx.lineTo(f.x - 4, f.y - 60); ctx.lineTo(f.x + 5, f.y - 40); ctx.lineTo(f.x, f.y); ctx.stroke();
      } else if (f.kind === 'boom') {
        const r = (f.r || 40) * (0.4 + (1 - k) * 0.9);
        ctx.globalAlpha = k;
        ctx.fillStyle = radial(ctx, f.x, f.y, r, [[0, 'rgba(255,240,180,1)'], [0.4, 'rgba(255,160,60,.8)'], [1, 'rgba(255,80,20,0)']]);
        ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
      } else if (f.kind === 'p') {
        ctx.globalAlpha = k; ctx.fillStyle = f.c;
        const s = 1.2 + k * 2.4;
        ctx.fillRect(f.x - s / 2, f.y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;

    // Rayos del faro
    ctx.lineCap = 'round';
    for (const b of g.bolts) {
      if (b.kind !== 'light') continue;
      const tx = b.px - (b.x - b.px) * 2, ty = b.py - (b.y - b.py) * 2;
      const col = b.crit ? '255,214,90' : b.bounce ? '140,220,255' : BEAM;
      ctx.strokeStyle = `rgba(${col},.25)`; ctx.lineWidth = b.crit ? 10 : 7;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = `rgba(${col},1)`; ctx.lineWidth = b.crit ? 3.5 : 2.2;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    // Balas de cañón (Costa y buque de guerra): estela de fuego aditiva y luego la bala de hierro encima
    for (const b of g.bolts) {
      if (b.kind !== 'cball') continue;
      const vx = b.vx ?? (b.x - b.px), vy = b.vy ?? (b.y - b.py), n = Math.hypot(vx, vy) || 1, ux = vx / n, uy = vy / n, L = 34;
      const tr = ctx.createLinearGradient(b.x, b.y, b.x - ux * L, b.y - uy * L);
      tr.addColorStop(0, 'rgba(255,210,120,.85)'); tr.addColorStop(0.35, 'rgba(255,120,40,.45)'); tr.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.strokeStyle = tr; ctx.lineCap = 'round';
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - ux * L, b.y - uy * L); ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,245,210,.9)'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - ux * L * 0.4, b.y - uy * L * 0.4); ctx.stroke();
      ctx.fillStyle = radial(ctx, b.x, b.y, 12, [[0, 'rgba(255,200,110,.55)'], [1, 'rgba(255,120,40,0)']]); ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const b of g.bolts) {
      if (b.kind !== 'cball') continue;
      const vx = b.vx ?? (b.x - b.px), vy = b.vy ?? (b.y - b.py), n = Math.hypot(vx, vy) || 1, ux = vx / n, uy = vy / n;
      for (let i = 1; i <= 4; i++) { ctx.fillStyle = `rgba(185,190,200,${0.3 - i * 0.06})`; ctx.beginPath(); ctx.arc(b.x - ux * (8 + i * 8), b.y - uy * (8 + i * 8) - i, 2.4 + i * 1.1, 0, TAU); ctx.fill(); }
      ctx.fillStyle = radial(ctx, b.x - 1.3, b.y - 1.3, 5.5, [[0, '#a7b0bf'], [0.6, '#3a3f4a'], [1, '#14171d']]);
      ctx.beginPath(); ctx.arc(b.x, b.y, 4.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,80,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, 4.3, Math.atan2(-uy, -ux) - 1, Math.atan2(-uy, -ux) + 1); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    // Modo Costa: virotes y bombas de mortero (se dibujan normal, no aditivas)
    if (costa) {
      ctx.globalCompositeOperation = 'source-over';
      for (const b of g.bolts) {
        if (b.kind === 'quarrel') {
          const a = Math.atan2(b.y - b.py, b.x - b.px);
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
          ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(2, 0); ctx.stroke();
          ctx.fillStyle = '#d9dde6'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(1, -2.2); ctx.lineTo(1, 2.2); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalCompositeOperation = 'lighter';
    }
    // Bombas en arco (mortero, Andanada) y barriles explosivos, en todos los modos
    if (g.shells.length) {
      ctx.globalCompositeOperation = 'source-over';
      for (const sh of g.shells) {
        const p = g.shellPos(sh), k = Math.max(0, Math.min(1, sh.t / sh.max));
        if (sh.kind === 'barrel') { drawToolBarrel(ctx, sh, k, now); continue; }
        ctx.strokeStyle = `rgba(255,170,80,${0.25 + 0.4 * k})`; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.ellipse(sh.tx, sh.ty, sh.R * (0.5 + 0.5 * k), sh.R * (0.5 + 0.5 * k) * 0.7, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(0,10,25,.3)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 4, 2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = radial(ctx, p.x - 1, p.y - p.h - 1, 6, [[0, '#ffb35c'], [0.5, '#7a4a2a'], [1, '#1d2129']]);
        ctx.beginPath(); ctx.arc(p.x, p.y - p.h, 4.6, 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
    }
    // Disparos de anguila
    for (const s of g.eshots) {
      ctx.fillStyle = radial(ctx, s.x, s.y, 9, [[0, 'rgba(220,255,230,1)'], [0.35, 'rgba(74,222,128,.8)'], [1, 'rgba(74,222,128,0)']]);
      ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, TAU); ctx.fill();
    }
    // Bolas de fuego del pez ígneo: sombra en el agua y bola en el aire
    for (const f of g.fireballs) {
      if (f.t < 0) continue;
      const p = g.fireballPos(f), y = p.y - p.h;
      if (f.ball) {
        // Bala de cañón: hierro oscuro con estela de humo (se dibuja normal, no aditiva)
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(0,10,25,.3)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 5, 2.5, 0, 0, TAU); ctx.fill();
        for (let i = 1; i <= 4; i++) { const q = g.fireballPos({ ...f, t: Math.max(0, f.t - i * 0.06) }); ctx.fillStyle = `rgba(190,195,205,${0.35 - i * 0.07})`; ctx.beginPath(); ctx.arc(q.x, q.y - q.h, 3 + i, 0, TAU); ctx.fill(); }
        ctx.fillStyle = radial(ctx, p.x - 1.5, y - 1.5, 6, [[0, '#8a93a3'], [1, '#1d2129']]);
        ctx.beginPath(); ctx.arc(p.x, y, 4.5, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        continue;
      }
      ctx.fillStyle = radial(ctx, p.x, y, 14, [[0, 'rgba(255,250,220,1)'], [0.3, 'rgba(255,160,60,.95)'], [1, 'rgba(255,70,20,0)']]);
      ctx.beginPath(); ctx.arc(p.x, y, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,120,40,.35)';
      for (let i = 1; i <= 3; i++) { const q = g.fireballPos({ ...f, t: Math.max(0, f.t - i * 0.05) }); ctx.beginPath(); ctx.arc(q.x, q.y - q.h, 5 - i, 0, TAU); ctx.fill(); }
    }
    // Relámpago
    if (g.lightning > 0.15 && g.bolt.length) {
      for (const [w, a] of [[9, 0.25], [2.5, 1]] as const) {
        ctx.strokeStyle = `rgba(220,230,255,${a})`; ctx.lineWidth = w;
        ctx.beginPath(); g.bolt.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // Textos
    ctx.textAlign = 'center';
    for (const x of g.texts) {
      const age = x.max - x.t, pop = age < 0.12 ? 1 + (0.12 - age) * 4 : 1;
      ctx.font = `900 ${Math.round((x.big ? 15 : 11) * pop)}px system-ui`;
      ctx.globalAlpha = Math.min(1, x.t * 2.5);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,10,20,.7)'; ctx.strokeText(x.s, x.x, x.y);
      ctx.fillStyle = x.c; ctx.fillText(x.s, x.x, x.y);
    }
    ctx.globalAlpha = 1;
  } else {
    // Menú: el faro gira solo
    ctx.globalCompositeOperation = 'lighter';
    ctx.save(); ctx.translate(0, LAMP_Y); ctx.rotate(now * 0.6);
    const bg = ctx.createLinearGradient(0, 0, 300, 0);
    bg.addColorStop(0, `rgba(${BEAM},.3)`); bg.addColorStop(1, `rgba(${BEAM},0)`);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, -40); ctx.lineTo(300, 40); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();

  drawWeather(ctx, zone, vw, vh, now, !!g?.tvStorm || zone.mech === 'storm');

  // Viñeta
  ctx.fillStyle = radial(ctx, vw / 2, vh / 2, Math.max(vw, vh) * 0.75, [[0.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]);
  ctx.fillRect(0, 0, vw, vh);

  if (g && g.lightning > 0) {
    ctx.fillStyle = `rgba(215,228,255,${Math.min(0.5, g.lightning * 1.4) * (Math.random() < 0.3 ? 0.4 : 1)})`;
    ctx.fillRect(0, 0, vw, vh);
  }
  if (g && g.frozen > 0) {
    ctx.fillStyle = radial(ctx, vw / 2, vh / 2, Math.max(vw, vh) * 0.7, [[0.5, 'rgba(180,230,255,0)'], [1, `rgba(200,240,255,${Math.min(0.5, g.frozen * 0.2)})`]]);
    ctx.fillRect(0, 0, vw, vh);
  }
  if (g && g.hurtT > 0) {
    ctx.fillStyle = radial(ctx, vw / 2, vh / 2, Math.max(vw, vh) * 0.7, [[0.45, 'rgba(255,0,0,0)'], [1, `rgba(255,30,40,${g.hurtT * 1.2})`]]);
    ctx.fillRect(0, 0, vw, vh);
  }
  // Aviso del Kraken (23 dic): mientras sube, el borde de la pantalla late en rojo oscuro al ritmo del aviso del agua
  const kr = g ? krakenRising(g) : -1;
  if (kr >= 0 && kr < 0.85) {
    const beat = 0.5 + 0.5 * Math.sin(now * 7), a = (1 - kr / 0.85) * (0.22 + 0.24 * beat);
    ctx.fillStyle = radial(ctx, vw / 2, vh / 2, Math.max(vw, vh) * 0.72, [[0.5, 'rgba(120,0,20,0)'], [1, `rgba(150,10,40,${a})`]]);
    ctx.fillRect(0, 0, vw, vh);
  }
  if (g && (view.dim > 0 || view.death > 0)) endOverlay(ctx, g, vw, vh, cam);
  if (g && view.win > 0) {
    // Victoria: un destello cálido que llena la pantalla y se va
    const k = Math.sin(Math.min(1, view.win) * Math.PI);
    ctx.fillStyle = radial(ctx, vw / 2, vh / 2, Math.max(vw, vh) * 0.8, [[0, `rgba(255,236,180,${0.28 * k})`], [1, `rgba(255,200,120,${0.1 * k})`]]);
    ctx.fillRect(0, 0, vw, vh);
  }
}

/** Avance (0-1) del Kraken que está subiendo, o -1 si no hay ninguno. */
function krakenRising(g: Game): number {
  for (const e of g.enemies) if (!e.dead && e.type === 'boss' && e.kr?.kind === 'kraken' && e.kr.st === 'enter') return Math.min(1, e.kr.t / KRAKEN.emerge);
  return -1;
}

/** Derrota: todo se oscurece y la noche se cierra en círculo hacia el faro (o la muralla, o el barco). */
function endOverlay(ctx: CanvasRenderingContext2D, g: Game, vw: number, vh: number, cam: { x: number; y: number; s: number }) {
  ctx.fillStyle = `rgba(0,4,12,${0.4 * view.dim})`;
  ctx.fillRect(0, 0, vw, vh);
  if (view.death <= 0) return;
  const p = g.deathPoint(), sx = cam.x + p.x * cam.s, sy = cam.y + p.y * cam.s;
  const maxR = Math.hypot(Math.max(sx, vw - sx), Math.max(sy, vh - sy)) * 1.05;
  const k = Math.min(1, view.death), e = k * k * (3 - 2 * k);
  const R = Math.max(1, maxR * (1 - e));
  const gr = ctx.createRadialGradient(sx, sy, R * 0.6, sx, sy, R);
  gr.addColorStop(0, 'rgba(0,3,10,0)'); gr.addColorStop(1, 'rgba(0,3,10,1)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, vw, vh);
  // Una última brasa en el centro, que se apaga
  if (k < 0.97) {
    const a = (1 - k) * 0.9;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, sx, sy, R * 0.35 + 6, [[0, `rgba(255,150,70,${a * 0.5})`], [1, 'rgba(255,90,30,0)']]);
    ctx.fillRect(sx - R, sy - R, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
  }
}

/** Barcos que se dibujan con humo y fuego cuando están dañados. */
const SHIP_SET = new Set<string>(['pirate', 'raider', 'captain', 'mega']);
/** Estela de un barco en marcha: espuma en la proa y una V que se abre detrás; al aparecer, salpica. */
function shipWake(ctx: CanvasRenderingContext2D, e: Enemy, t: number) {
  const ux = Math.cos(e.hd), uy = Math.sin(e.hd), r = e.r, L = r * (e.type === 'raider' ? 2.2 : 3.2);
  const sx = e.x - ux * r * 0.9, sy = e.y - uy * r * 0.9 + r * 0.2;
  ctx.lineCap = 'round';
  for (const sg of [-1, 1]) {
    const ex = sx - ux * L - uy * sg * L * 0.45, ey = sy - uy * L + ux * sg * L * 0.45;
    const gr = ctx.createLinearGradient(sx, sy, ex, ey);
    gr.addColorStop(0, 'rgba(235,247,255,.55)'); gr.addColorStop(1, 'rgba(235,247,255,0)');
    ctx.strokeStyle = gr; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex + Math.sin(t * 4 + sg) * 1.5, ey); ctx.stroke();
  }
  const bx = e.x + ux * r * 1.05, by = e.y + uy * r * 1.05 + r * 0.25, w = Math.sin(t * 9 + e.id) * 0.8;
  ctx.fillStyle = 'rgba(240,250,255,.6)';
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(bx - uy * sg * r * 0.3, by + ux * sg * r * 0.3, r * 0.28 + w, r * 0.12, e.hd + sg * 0.6, 0, TAU); ctx.fill(); }
  if (e.age < 0.6) {
    const k = e.age / 0.6;
    ctx.strokeStyle = `rgba(230,245,255,${0.7 * (1 - k)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + r * 0.2, r * (1 + k * 1.6), r * (0.45 + k * 0.7), 0, 0, TAU); ctx.stroke();
  }
}


/** ¿Esta criatura nada a ras del agua (con estela y parte sumergida)? Los jefes y piezas tienen su propio dibujo. */
function SWIMS(e: Enemy) {
  return e.type !== 'boss' && e.type !== 'bpart' && e.type !== 'tentacle' && e.type !== 'capgun' && e.type !== 'megagun' && e.type !== 'mega' && !(e.type === 'seal' && e.under);
}
/** Cinta de espuma que se afina hacia atrás (pincel, sin puntos ni circulitos). */
function foamTrail(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w0: number, a: number, sway: number) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 7;
  const up: number[] = [], dn: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, w = w0 * Math.pow(1 - u, 0.8) * Math.min(1, 0.55 + u * 3) * (0.75 + 0.25 * Math.sin(u * 9 + sway)), off = Math.sin(u * 5 + sway) * w0 * 0.25 * u;
    const cx = x0 + dx * u + nx * off, cy = y0 + dy * u + ny * off;
    up.push(cx + nx * w / 2, cy + ny * w / 2); dn.push(cx - nx * w / 2, cy - ny * w / 2);
  }
  ctx.beginPath(); ctx.moveTo(up[0], up[1]);
  for (let i = 2; i < up.length; i += 2) ctx.lineTo(up[i], up[i + 1]);
  for (let i = dn.length - 2; i >= 0; i -= 2) ctx.lineTo(dn[i], dn[i + 1]);
  ctx.closePath(); ctx.fillStyle = `rgba(236,248,255,${a})`; ctx.fill();
}
/** Estela de una criatura que nada: dos cintas en V detrás, y un arco de espuma en la proa. */
function swimWake(ctx: CanvasRenderingContext2D, e: Enemy, t: number, strength = 1) {
  const ux = Math.cos(e.hd), uy = Math.sin(e.hd), r = e.r, L = r * 2.6 * Math.sqrt(strength), fade = strength * Math.min(1, e.age / 0.5);
  const sx = e.x - ux * r * 0.35, sy = e.y - uy * r * 0.35 + r * (strength === 1 ? .3 : -.32);
  ctx.save(); ctx.globalAlpha *= fade;
  // estela central suave y dos cintas que se abren
  foamTrail(ctx, sx, sy, sx - ux * L * 0.8, sy - uy * L * 0.8, r * 0.7, 0.16, t * 1.5 + e.id);
  for (const sg of [-1, 1]) {
    foamTrail(ctx, sx - uy * sg * r * 0.5, sy + ux * sg * r * 0.5, sx - ux * L - uy * sg * L * 0.32, sy - uy * L + ux * sg * L * 0.32, Math.max(3, r * 0.42), 0.3, t * 2 + sg + e.id);
  }
  ctx.restore();
}

/** Humo y llamas de un barco dañado (encima del sprite). */
function shipDamage(ctx: CanvasRenderingContext2D, e: Enemy, t: number) {
  const p = e.hp / e.max;
  if (p > 0.66) return;
  const r = e.type === 'mega' ? MEGA.L * 0.22 : e.r, n = p < 0.34 ? 4 : 2;
  for (let j = 0; j < n; j++) {
    const ox = (hash(e.id * 7 + j) - 0.5) * r * 1.1, oy = -r * 0.35 + (hash(e.id * 3 + j) - 0.5) * r * 0.4;
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.6 + i / 4 + j * 0.37) % 1;
      ctx.fillStyle = `rgba(${p < 0.34 ? '45,43,48' : '120,122,130'},${0.45 * (1 - q)})`;
      ctx.beginPath(); ctx.arc(e.x + ox + Math.sin(q * 5 + j) * 3 + q * 6, e.y + oy - q * r * 2.4, r * (0.12 + q * 0.3), 0, TAU); ctx.fill();
    }
    if (p < 0.34) {
      ctx.globalCompositeOperation = 'lighter';
      const fl = 0.7 + 0.3 * Math.sin(t * 17 + j * 2);
      ctx.fillStyle = radial(ctx, e.x + ox, e.y + oy, r * 0.32 * fl, [[0, 'rgba(255,240,180,.95)'], [0.45, 'rgba(255,140,50,.75)'], [1, 'rgba(255,60,20,0)']]);
      ctx.beginPath(); ctx.arc(e.x + ox, e.y + oy - r * 0.08, r * 0.32 * fl, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}

/** Barco hundiéndose: explosiones encadenadas, se inclina y se va al fondo entre humo, tablas y burbujas. */
function drawWreck(ctx: CanvasRenderingContext2D, f: Game['fx'][number], now: number) {
  const k = 1 - f.t / f.max, big = f.c === 'big', mega = f.et === 'mega';
  const r = mega ? MEGA.L * 0.3 : f.r || 16, seed = Math.abs(Math.floor(f.x * 13.1 + f.y * 7.7));
  const sink = Math.max(0, (k - 0.18) / 0.82) ** 1.6, side = hash(seed) < 0.5 ? -1 : 1;
  ctx.save(); ctx.translate(f.x, f.y);
  // Remolino de espuma que se abre y se cierra
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const rr = r * (1.1 + i * 0.35 + k * 0.6);
    ctx.strokeStyle = `rgba(225,242,255,${0.45 * Math.sin(k * Math.PI)})`;
    ctx.beginPath(); ctx.ellipse(0, r * 0.25, rr, rr * 0.42, 0, now * (1.4 + i * 0.5) * side, now * (1.4 + i * 0.5) * side + 4.2); ctx.stroke();
  }
  // El casco: se inclina y se hunde, recortado en la línea de flotación
  const wl = r * (mega ? 0.15 : 0.35);
  ctx.save();
  ctx.beginPath(); ctx.rect(-r * 6, -r * 8, r * 12, r * 8 + wl); ctx.clip();
  ctx.translate(0, sink * r * (mega ? 2.6 : 2.2));
  ctx.rotate(side * sink * (big ? 0.42 : 0.6) + Math.sin(now * 3 + seed) * 0.03 * (1 - k));
  ctx.globalAlpha = 1 - Math.max(0, (k - 0.86) / 0.14);
  const dark = 1 - 0.5 * Math.min(1, k * 2.5);
  ctx.filter = `brightness(${dark.toFixed(2)})`;
  if (mega) {
    const sh = boatSheet('megaCasco') || boatSheet('mega');
    if (sh) {
      const hs = megaHd(f.h || 0), dir = Math.round(hs / (TAU / MEGA.dirs)) % MEGA.dirs, kk = MEGA.L / sh.ppu, w = sh.px * kk;
      ctx.drawImage(sh.img, 0, dir * sh.px, sh.px, sh.px, -sh.ox * kk, -sh.oy * kk, w, w);
    }
  } else {
    const sh = sheetFor(f.et || 'pirate');
    if (sh) {
      const sc2 = (f.r || 10) * sh.len * 1.18 / sh.ppu, dir = Math.round(((((f.h || 0) % TAU) + TAU) % TAU) / (TAU / sh.dirs)) % sh.dirs;
      ctx.drawImage(sh.img, 0, dir * sh.px, sh.px, sh.px, -sh.ox * sc2, -sh.oy * sc2, sh.px * sc2, sh.px * sc2);
    } else {
      ctx.rotate(f.h || 0); ctx.fillStyle = '#3b2a1c';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.55, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.filter = 'none';
  ctx.restore();
  // Tablas y barriles que flotan y se alejan
  const planks = mega ? 12 : big ? 9 : 5;
  for (let j = 0; j < planks; j++) {
    const a = hash(seed + j * 5) * TAU, d = r * (0.5 + k * (0.9 + hash(seed + j) * 1.3));
    const px = Math.cos(a) * d, py = Math.sin(a) * d * 0.45 + r * 0.2 + Math.sin(now * 2 + j) * 1.2;
    ctx.globalAlpha = Math.min(1, k * 6) * (1 - k * k);
    ctx.save(); ctx.translate(px, py); ctx.rotate(a + k * (hash(seed + j * 9) - 0.5) * 3);
    ctx.fillStyle = j % 4 === 3 ? '#5a3c22' : '#8a5a34';
    if (j % 4 === 3) { ctx.beginPath(); ctx.ellipse(0, 0, r * 0.13, r * 0.11, 0, 0, TAU); ctx.fill(); }
    else { ctx.fillRect(-r * 0.22, -r * 0.045, r * 0.44, r * 0.09); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // Columna de humo negro que sube y se aleja con el viento
  const puffs = mega ? 10 : big ? 8 : 5;
  for (let j = 0; j < puffs; j++) {
    const q = (k * 1.5 + j / puffs) % 1, fade = (1 - q) * (1 - k * 0.7) * Math.min(1, k * 8);
    ctx.fillStyle = `rgba(${j % 2 ? '40,38,44' : '70,68,76'},${0.45 * fade})`;
    ctx.beginPath(); ctx.arc((hash(seed + j * 3) - 0.5) * r * 0.9 + q * r * 1.1, -r * 0.4 - q * r * 3.4 + sink * r, r * (0.14 + q * 0.38), 0, TAU); ctx.fill();
  }
  // Explosiones encadenadas sobre la cubierta
  const N = mega ? 8 : big ? 6 : 3;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) {
    const st = (i / N) * 0.62, q = (k - st) / 0.13;
    if (q < 0 || q >= 1) continue;
    const ex = (hash(seed + i * 11) - 0.5) * r * 1.7, ey = (hash(seed + i * 17) - 0.5) * r * 0.6 - r * 0.35 + sink * r * 0.8;
    const er = r * (0.35 + q * 0.75) * (mega || big ? 1.25 : 0.95);
    ctx.fillStyle = radial(ctx, ex, ey, er, [[0, `rgba(255,248,215,${1 - q})`], [0.35, `rgba(255,170,70,${0.85 * (1 - q)})`], [1, 'rgba(255,70,20,0)']]);
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill();
  }
  // Fuego sobre la cubierta mientras flota
  if (k < 0.75) {
    const fl = (1 - k / 0.75) * (0.75 + 0.25 * Math.sin(now * 19 + seed));
    ctx.fillStyle = radial(ctx, 0, -r * 0.3 + sink * r, r * 0.9, [[0, `rgba(255,200,110,${0.6 * fl})`], [1, 'rgba(255,90,30,0)']]);
    ctx.beginPath(); ctx.arc(0, -r * 0.3 + sink * r, r * 0.9, 0, TAU); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // Burbujas al final
  if (k > 0.45) {
    ctx.fillStyle = `rgba(215,240,255,${0.7 * (1 - k)})`;
    for (let j = 0; j < (big || mega ? 14 : 7); j++) { const ph = (k * 2.2 + j / 7) % 1, a = j * 2.39; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.7 * (0.3 + ph), r * 0.25 + Math.sin(a) * r * 0.25 - ph * 10, 1.2 + ph * 2.2, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

/* ---------- Isla y faro ---------- */
const rockShape = Array.from({ length: 14 }, (_, i) => 33 + Math.sin(i * 2.7) * 4 + hash(i + 5) * 4);

/** Dibuja una imagen fija con su origen en (x, y); k extra multiplica la escala. */
function drawStill(ctx: CanvasRenderingContext2D, a: Still, x: number, y: number, k = 1) {
  const s = a.k * k;
  ctx.drawImage(a.img, x - a.ox * s, y - a.oy * s, a.w * s, a.h * s);
}

function drawIsland(ctx: CanvasRenderingContext2D, t: number) {
  if (ready(islaArt.img)) {
    // Isla renderizada desde isla-base.glb: espuma que rompe en la orilla y la roca encima
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.5 + i / 3) % 1;
      ctx.strokeStyle = `rgba(230,245,255,${(1 - ph) * 0.35})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 3, 41 + ph * 20, (41 + ph * 20) * 0.6, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,10,25,.3)';
    ctx.beginPath(); ctx.ellipse(3, 6, 42, 25, 0, 0, TAU); ctx.fill();
    drawStill(ctx, islaArt, 0, 0);
    return;
  }
  // Espuma
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.5 + i / 3) % 1;
    ctx.strokeStyle = `rgba(230,245,255,${(1 - ph) * 0.35})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 4, 40 + ph * 22, (40 + ph * 22) * 0.8, 0, 0, TAU); ctx.stroke();
  }
  const isl = sprite('island', 44, c => {
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath(); c.ellipse(3, 7, 40, 32, 0, 0, TAU); c.fill();
    c.beginPath();
    rockShape.forEach((r, i) => { const a = (i / rockShape.length) * TAU; const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.82 + 4; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.closePath();
    c.fillStyle = radial(c, -8, -6, 44, [[0, '#7d8798'], [0.6, '#4a5263'], [1, '#2a303b']]);
    c.fill();
    c.strokeStyle = '#1c2129'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 9; i++) {
      const a = hash(i + 30) * TAU, d = 12 + hash(i + 40) * 18, r = 3 + hash(i + 50) * 5;
      const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8 + 4;
      c.fillStyle = radial(c, x - r * 0.3, y - r * 0.4, r, [[0, '#8f99aa'], [1, '#3a414e']]);
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(80,160,90,.35)';
    for (let i = 0; i < 6; i++) { const a = hash(i + 70) * TAU; c.beginPath(); c.arc(Math.cos(a) * 26, Math.sin(a) * 20 + 4, 2 + hash(i) * 3, 0, TAU); c.fill(); }
  });
  blit(ctx, isl, 44);
}

function drawTower(ctx: CanvasRenderingContext2D, t: number, g: Game | null) {
  const tw = sprite('tower', 72, c => {
    const top = LAMP_Y + 9, bot = 4;
    // sombra proyectada
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath(); c.ellipse(9, bot + 1, 16, 6, -0.3, 0, TAU); c.fill();
    // cuerpo
    const body = new Path2D();
    body.moveTo(-12, bot); body.lineTo(-7.5, top); body.lineTo(7.5, top); body.lineTo(12, bot);
    body.ellipse(0, bot, 12, 4, 0, 0, Math.PI); body.closePath();
    const lg = c.createLinearGradient(-12, 0, 12, 0);
    lg.addColorStop(0, '#b9b2a3'); lg.addColorStop(0.35, '#fffaf0'); lg.addColorStop(1, '#8e8778');
    c.fillStyle = lg; c.fill(body);
    c.save(); c.clip(body);
    const rg = c.createLinearGradient(-12, 0, 12, 0);
    rg.addColorStop(0, '#9e2b25'); rg.addColorStop(0.35, '#e5483f'); rg.addColorStop(1, '#7a1f1a');
    c.fillStyle = rg;
    for (const y of [-8, -30]) { c.beginPath(); c.ellipse(0, y + 6, 14, 3.5, 0, 0, TAU); c.rect(-14, y, 28, 6); c.fill(); }
    c.restore();
    // puerta y ventanas
    c.fillStyle = '#3b2a20'; c.beginPath(); c.moveTo(-3, bot + 3); c.lineTo(-3, bot - 5); c.arc(0, bot - 5, 3, Math.PI, 0); c.lineTo(3, bot + 3); c.fill();
    c.fillStyle = '#ffe9a0'; c.fillRect(-1.5, -20, 3, 4); c.fillRect(-1.2, -40, 2.4, 3);
    // galería
    c.fillStyle = '#2a2f3a'; c.beginPath(); c.ellipse(0, top, 11, 3.2, 0, 0, TAU); c.fill();
    c.strokeStyle = '#4d5566'; c.lineWidth = 0.8;
    for (let i = -9; i <= 9; i += 3) { c.beginPath(); c.moveTo(i, top); c.lineTo(i, top - 3.5); c.stroke(); }
    c.beginPath(); c.ellipse(0, top - 3.5, 10.5, 2.8, 0, Math.PI, TAU); c.stroke();
    // linterna (vidrio)
    c.fillStyle = '#ffe58a'; c.fillRect(-5.5, LAMP_Y - 4, 11, 9);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-4.5, LAMP_Y - 3, 2, 7);
    c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.9;
    for (const x of [-5.5, 0, 5.5]) { c.beginPath(); c.moveTo(x, LAMP_Y - 4); c.lineTo(x, LAMP_Y + 5); c.stroke(); }
    // cúpula
    c.fillStyle = radial(c, -2, LAMP_Y - 8, 8, [[0, '#ff7a6e'], [1, '#8a1f19']]);
    c.beginPath(); c.ellipse(0, LAMP_Y - 4, 7, 6, 0, Math.PI, TAU); c.fill();
    c.fillStyle = '#2a2f3a'; c.beginPath(); c.arc(0, LAMP_Y - 10.5, 1.4, 0, TAU); c.fill();
  });
  if (g?.mode === 'travesia') {
    drawPlayerShip(ctx, t, g.tv ? g.tv.heading : -Math.PI / 2, g.tv ? g.tv.aim : -Math.PI / 2);
    if (g.tv) drawDeckCrates(ctx, g, t);
  }
  else if (ready(faroArt.img)) {
    // Faro renderizado desde faro-solo.glb, parado en el claro de la isla (linterna en LAMP_Y)
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(9, -3, 17, 6, -0.3, 0, TAU); ctx.fill();
    const own = faroOwn(skinDef?.id);
    if (own && ready(own.img)) ctx.drawImage(own.img, -own.ox * own.k, -own.oy * own.k, own.w * own.k, own.h * own.k); // faro con modelo propio
    else { const k = faroArt.k; ctx.drawImage(skinnedFaro(), -faroArt.ox * k, -faroArt.oy * k, faroArt.w * k, faroArt.h * k); }
  } else blit(ctx, tw, 72, 1);
  // resplandor de la linterna (el barco de la Travesía no tiene)
  if (g?.mode === 'travesia') return;
  const pulse = 0.75 + 0.25 * Math.sin(t * 6);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = radial(ctx, 0, LAMP_Y, 30, [[0, `rgba(${BEAM},${0.85 * pulse})`], [1, `rgba(${BEAM},0)`]]);
  ctx.beginPath(); ctx.arc(0, LAMP_Y, 30, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // barrera: cúpula de luz (antes un círculo punteado)
  if (g) drawDome(ctx, t, g);
}

/* ---------- Barrera: cúpula de luz ----------
   Burbuja transparente del color del haz sobre la isla. Se apaga a medida que se gasta, muestra una onda donde
   recibe un golpe, se deshace en chispas al romperse y se vuelve a formar desde la base al llenarse.
   Todo el estado es del dibujo (no toca la partida). */
const DOME = { by: 6, rx: 62, rb: 25, H: 90 }; // base (elipse sobre la isla) y alto de la cúpula
interface DomeFx { g: Game | null; prev: number; lastT: number; form: number; rips: { a: number; t: number }[]; sparks: { x: number; y: number; vx: number; vy: number; t: number }[] }
const dfx: DomeFx = { g: null, prev: 0, lastT: 0, form: 1, rips: [], sparks: [] };
/** Silueta de la cúpula: media elipse alta arriba y la mitad de adelante de la elipse de la base abajo. */
function domePath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.ellipse(0, DOME.by, DOME.rx, DOME.H, 0, Math.PI, TAU);
  ctx.ellipse(0, DOME.by, DOME.rx, DOME.rb, 0, 0, Math.PI);
  ctx.closePath();
}
/** Punto de la superficie que mira hacia el ángulo a (en el suelo del mundo). */
function domePt(a: number) { return { x: Math.cos(a) * DOME.rx * 0.92, y: DOME.by + Math.sin(a) * DOME.rb - DOME.H * 0.32 }; }
function drawDome(ctx: CanvasRenderingContext2D, t: number, g: Game) {
  if (dfx.g !== g) { dfx.g = g; dfx.prev = g.shield; dfx.form = g.shield > 0 ? 1 : 0; dfx.rips = []; dfx.sparks = []; dfx.lastT = t; }
  const dt = Math.max(0, Math.min(0.1, t - dfx.lastT)); dfx.lastT = t;
  const max = Math.max(1, g.st.bar), sh = g.shield;
  if (sh < dfx.prev - 0.01) {
    // golpe: la onda sale del lado de la criatura más cercana
    let best = Infinity, a = -Math.PI / 2;
    for (const e of g.enemies) { const d = e.x * e.x + e.y * e.y; if (d < best) { best = d; a = Math.atan2(e.y, e.x); } }
    if (dfx.rips.length < 6) dfx.rips.push({ a, t: 0 });
    if (sh <= 0) for (let i = 0; i < 26; i++) { // se rompe en chispas
      const b = Math.PI + Math.random() * Math.PI, r = 0.6 + Math.random() * 0.4, v = 25 + Math.random() * 45;
      const x = Math.cos(b) * DOME.rx * r, y = DOME.by + Math.sin(b) * DOME.H * r;
      dfx.sparks.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v * 0.6 - 20, t: 0 });
    }
  }
  if (sh > 0 && dfx.prev <= 0) dfx.form = 0; // se vuelve a formar
  dfx.prev = sh;
  dfx.form = Math.min(1, dfx.form + dt / 0.9);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (sh > 0) {
    const k = sh / max, f = dfx.form, ef = f * f * (3 - 2 * f);
    const a0 = 0.35 + 0.65 * k; // qué tan viva se ve
    // al formarse crece desde la base: se recorta de abajo hacia arriba
    const bot = DOME.by + DOME.rb, top = bot - (DOME.rb + DOME.H) * ef;
    ctx.save();
    ctx.beginPath(); ctx.rect(-DOME.rx - 12, top - 4, DOME.rx * 2 + 24, bot + 16 - top); ctx.clip();
    // brillo en el agua alrededor de la base
    ctx.fillStyle = radial(ctx, 0, DOME.by, DOME.rx * 1.12, [[0.7, `rgba(${BEAM},0)`], [0.9, `rgba(${BEAM},${0.12 * a0})`], [1, `rgba(${BEAM},0)`]]);
    ctx.save(); ctx.translate(0, DOME.by); ctx.scale(1, DOME.rb / DOME.rx);
    ctx.beginPath(); ctx.arc(0, 0, DOME.rx * 1.12, 0, TAU); ctx.restore(); ctx.fill();
    // cuerpo: casi transparente al centro, más denso hacia el borde
    domePath(ctx);
    const cy = DOME.by - DOME.H * 0.42;
    const body = ctx.createRadialGradient(-12, cy - 14, 6, 0, cy, DOME.H * 0.78);
    body.addColorStop(0, `rgba(${BEAM},${0.012 * a0})`); body.addColorStop(0.7, `rgba(${BEAM},${0.045 * a0})`);
    body.addColorStop(0.95, `rgba(${BEAM},${0.15 * a0})`); body.addColorStop(1, `rgba(${BEAM},${0.07 * a0})`);
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = `rgba(${BEAM},${0.2 * a0})`; ctx.lineWidth = 1.2; ctx.stroke();
    // anillo de la base, un poco más marcado adelante
    ctx.beginPath(); ctx.ellipse(0, DOME.by, DOME.rx, DOME.rb, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = `rgba(${BEAM},${0.4 * a0})`; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.stroke();
    // la parte de arriba más brillante
    ctx.beginPath(); ctx.ellipse(0, DOME.by, DOME.rx - 1, DOME.H - 1, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = `rgba(${BEAM},${0.42 * a0})`; ctx.lineWidth = 2; ctx.stroke();
    // reflejo arriba a la izquierda
    ctx.beginPath(); ctx.ellipse(0, DOME.by, DOME.rx * 0.78, DOME.H * 0.86, 0, Math.PI * 1.18, Math.PI * 1.36);
    ctx.strokeStyle = `rgba(255,255,255,${0.32 * a0})`; ctx.lineWidth = 2.8; ctx.stroke();
    // destello que recorre el arco de lado a lado, despacio
    const s0 = Math.PI + ((t * 0.18) % 1) * (Math.PI - 0.4);
    ctx.beginPath(); ctx.ellipse(0, DOME.by, DOME.rx - 1, DOME.H - 1, 0, s0, s0 + 0.4);
    ctx.strokeStyle = `rgba(255,255,255,${0.3 * a0})`; ctx.lineWidth = 1.8; ctx.stroke();
    // al formarse, una línea brillante sube por la cúpula
    if (f < 1) { ctx.fillStyle = `rgba(${BEAM},${0.55 * (1 - f)})`; ctx.fillRect(-DOME.rx, top - 2, DOME.rx * 2, 3); }
    ctx.restore();
  }
  // ondas de los golpes
  for (const r of dfx.rips) {
    r.t += dt; const u = r.t / 0.55; if (u >= 1) continue;
    const p = domePt(r.a);
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 2 * (1 - u) + 0.6;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 4 + 18 * u, (4 + 18 * u) * 0.8, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = radial(ctx, p.x, p.y, 16, [[0, `rgba(${BEAM},${0.5 * (1 - u)})`], [1, `rgba(${BEAM},0)`]]);
    ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, TAU); ctx.fill();
  }
  dfx.rips = dfx.rips.filter(r => r.t < 0.55);
  // chispas al romperse
  for (const sp of dfx.sparks) {
    sp.t += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 60 * dt;
    const u = sp.t / 0.8; if (u >= 1) continue;
    ctx.fillStyle = `rgba(${BEAM},${1 - u})`;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, 1.8 * (1 - u) + 0.4, 0, TAU); ctx.fill();
  }
  dfx.sparks = dfx.sparks.filter(sp => sp.t < 0.8);
  ctx.restore();
}

/* ---------- Criaturas ---------- */
const BODY: Record<string, (c: CanvasRenderingContext2D) => void> = {
  crab: c => {
    c.fillStyle = radial(c, -3, -3, 12, [[0, '#ffa184'], [0.55, '#e0533d'], [1, '#8f2618']]);
    c.beginPath(); c.ellipse(0, 0, 10, 8, 0, 0, TAU); c.fill();
    c.strokeStyle = '#5c160c'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,220,200,.5)'; c.beginPath(); c.arc(-3, -3, 2, 0, TAU); c.arc(1, -4, 1.2, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(6, -3, 1.6, 0, TAU); c.arc(6, 3, 1.6, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(6.5, -3.5, 0.6, 0, TAU); c.arc(6.5, 2.5, 0.6, 0, TAU); c.fill();
  },
  jelly: c => {
    c.fillStyle = radial(c, -2, -3, 11, [[0, 'rgba(255,220,255,.95)'], [0.5, 'rgba(206,120,255,.85)'], [1, 'rgba(120,50,190,.75)']]);
    c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,200,255,.8)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-2.5, -3, 3, 2, -0.5, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,170,255,.6)'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.stroke();
  },
  sardine: c => {
    c.fillStyle = '#8fa9bf'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-10, -4); c.lineTo(-10, 4); c.closePath(); c.fill();
    const lg = c.createLinearGradient(0, -3, 0, 3); lg.addColorStop(0, '#5f7f9b'); lg.addColorStop(0.5, '#e9f5ff'); lg.addColorStop(1, '#aac3d6');
    c.fillStyle = lg; c.beginPath(); c.ellipse(0, 0, 6.5, 2.8, 0, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(4, -0.6, 0.8, 0, TAU); c.fill();
  },
  eelhead: c => {
    c.fillStyle = radial(c, 0, -2, 10, [[0, '#7ff0b5'], [0.6, '#2fbf7f'], [1, '#14603f']]);
    c.beginPath(); c.ellipse(0, 0, 9, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(4, -3, 2, 0, TAU); c.arc(4, 3, 2, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(4.6, -3, 1, 0, TAU); c.arc(4.6, 3, 1, 0, TAU); c.fill();
  },
  puffer: c => {
    c.strokeStyle = '#a8701a'; c.lineWidth = 1.4;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); }
    c.fillStyle = radial(c, -3, -3, 12, [[0, '#fff1b8'], [0.55, '#ffcf4d'], [1, '#c4851a']]);
    c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill();
    c.fillStyle = 'rgba(160,100,20,.35)';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(hash(i) * 10 - 5, hash(i + 9) * 10 - 5, 1.4, 0, TAU); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-3, -3, 2.6, 0, TAU); c.arc(3, -3, 2.6, 0, TAU); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(-3, -2.5, 1.3, 0, TAU); c.arc(3, -2.5, 1.3, 0, TAU); c.fill();
    c.strokeStyle = '#7a4a10'; c.lineWidth = 1; c.beginPath(); c.arc(0, 3, 2, 0.2, Math.PI - 0.2); c.stroke();
  },
  turtle: c => {
    c.fillStyle = radial(c, -3, -3, 15, [[0, '#8fd16a'], [0.6, '#4d7f33'], [1, '#253f18']]);
    c.beginPath(); c.ellipse(0, 0, 13, 12, 0, 0, TAU); c.fill();
    c.strokeStyle = '#1b2e11'; c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = 'rgba(200,240,150,.6)'; c.lineWidth = 1.1;
    const hex = (x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.stroke(); };
    hex(0, 0, 4.5);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; hex(Math.cos(a) * 8.5, Math.sin(a) * 8, 3.2); }
  },
  hermit: c => {
    c.fillStyle = radial(c, -3, -4, 14, [[0, '#fff0dc'], [0.5, '#e2b98c'], [1, '#8d6440']]);
    c.beginPath(); c.arc(-2, 0, 11, 0, TAU); c.fill();
    c.strokeStyle = '#6b4a2c'; c.lineWidth = 1.4;
    c.beginPath();
    for (let a = 0; a < TAU * 2.3; a += 0.2) { const r = 1 + a * 1.35; const x = -2 + Math.cos(a) * r, y = Math.sin(a) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-6, -5, 3, 1.6, -0.6, 0, TAU); c.fill();
  },
};

function bossBody(zone: Zone) {
  return sprite('boss-' + zone.id, 36, c => {
    c.fillStyle = radial(c, -8, -10, 40, [[0, '#ffffff55'], [0.15, zone.tint], [1, '#05030a']]);
    c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 10; i++) { const a = hash(i) * TAU, d = hash(i + 4) * 22; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 1.5 + hash(i + 8) * 3, 0, TAU); c.fill(); }
    for (const y of [-10, 10]) {
      c.fillStyle = radial(c, 15, y, 7, [[0, '#fff4c2'], [0.6, '#ffc94d'], [1, '#a36b00']]);
      c.beginPath(); c.ellipse(15, y, 7, 5.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#1a0b00'; c.beginPath(); c.ellipse(17, y, 1.8, 4, 0, 0, TAU); c.fill();
    }
  });
}

/** Radio base de cada criatura (el dibujo por código está hecho a ese tamaño). */
const BASE_R: Record<EType, number> = {
  crab: 10, jelly: 9, mini: 9, sardine: 5, eel: 9, puffer: 11, turtle: 13, hermit: 11, boss: 32,
  seahorse: 9, star: 10, starlet: 10, lobster: 12, lionfish: 9, narwhal: 12, seal: 10, firefish: 9,
  volturtle: 14, lavacrab: 10, angler: 11, ghost: 9, kelpdragon: 11, drowned: 11, ray: 12, shark: 13, pirate: 16, raider: 8, captain: 26,
  mega: 40, megagun: 15, tentacle: 14, bpart: 16, capgun: 8,
};
/** Criaturas nuevas que, mientras llegan sus modelos, usan la hoja de otra con un tinte propio. */
/** Criaturas con modelo propio: ya traen su paleta, no se les aplica el tinte de la zona. */
const OWN_PALETTE = new Set<string>(['seahorse', 'star', 'starlet', 'lobster', 'lionfish', 'narwhal', 'seal', 'firefish', 'volturtle', 'angler', 'ghost', 'kelpdragon', 'drowned', 'ray', 'shark']);
const BORROW: Partial<Record<EType, [string, string, number, number]>> = {
  lavacrab: ['crab', '255,110,40', 0.5, 2.8],
};

/* ---------- Mega barco pirata (Costa): sprite de 24 direcciones + marcas sobre sus armas ---------- */
function drawMega(ctx: CanvasRenderingContext2D, e: Enemy, time: number, g: Game) {
  const sh = boatSheet('mega'), m = e.mega!, L = MEGA.L;
  const hs = megaHd(e.hd), dir = Math.round(hs / (TAU / MEGA.dirs)) % MEGA.dirs;
  const open = g.megaOpen(e), t = time;
  ctx.save();
  ctx.translate(e.x, e.y);
  // sombra y espuma en el agua (más larga si mira de lado)
  const sx = Math.abs(Math.cos(hs)), sy = Math.abs(Math.sin(hs));
  const rx = L * (0.18 + 0.32 * sx), ry = L * (0.1 + 0.07 * sx + 0.08 * sy);
  ctx.fillStyle = 'rgba(0,10,25,.38)';
  ctx.beginPath(); ctx.ellipse(0, 6, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(225,242,255,${0.3 + 0.1 * Math.sin(t * 2)})`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 6, rx * 1.08, ry * 1.12, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  // el barco se mece
  ctx.save();
  ctx.translate(0, Math.sin(t * 1.5) * 1.6);
  ctx.rotate(Math.sin(t * 1.1) * 0.012);
  const casco = boatSheet('megaCasco'), armas = boatSheet('megaArmas');
  if (casco && armas) {
    // Casco sin armas y encima solo las armas que siguen enteras
    const k = L / casco.ppu, w = casco.px * k;
    ctx.drawImage(casco.img, 0, dir * casco.px, casco.px, casco.px, -casco.ox * k, -casco.oy * k, w, w);
    const k2 = L / armas.ppu, w2 = armas.px * k2;
    MEGA.guns.forEach((_gd, i) => {
      const gun = g.enemies.find(o => o.gun && o.gun.hull === e && o.gun.i === i && !o.dead);
      if (m.dead[i] && !gun) return;
      ctx.drawImage(armas.img, i * armas.px, dir * armas.px, armas.px, armas.px, -armas.ox * k2, -armas.oy * k2, w2, w2);
      if (gun && gun.hitT > 0) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, gun.hitT * 6);
        ctx.drawImage(armas.img, i * armas.px, dir * armas.px, armas.px, armas.px, -armas.ox * k2, -armas.oy * k2, w2, w2);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    });
    if (open && e.hitT > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, e.hitT * 6);
      ctx.drawImage(casco.img, 0, dir * casco.px, casco.px, casco.px, -casco.ox * k, -casco.oy * k, w, w);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  } else if (sh) {
    const k = L / sh.ppu, w = sh.px * k;
    ctx.drawImage(sh.img, 0, dir * sh.px, sh.px, sh.px, -sh.ox * k, -sh.oy * k, w, w);
    if (open && e.hitT > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, e.hitT * 6);
      ctx.drawImage(sh.img, 0, dir * sh.px, sh.px, sh.px, -sh.ox * k, -sh.oy * k, w, w);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    ctx.fillStyle = '#4a321c';
    ctx.beginPath(); ctx.ellipse(0, -20, L * 0.3, L * 0.14, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // armas: destruidas = hueco chamuscado y humeante; activas = mira que late y barrita de vida
  MEGA.guns.forEach((gd, i) => {
    const q = megaPt(hs, gd.p);
    const gun = g.enemies.find(o => o.gun && o.gun.hull === e && o.gun.i === i && !o.dead);
    if (m.dead[i] && !gun) {
      ctx.fillStyle = 'rgba(15,12,10,.82)';
      ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 11, 7, 0, 0, TAU); ctx.fill();
      const f = 0.5 + 0.5 * Math.sin(t * 9 + i * 2.1);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = radial(ctx, q.x, q.y, 11, [[0, `rgba(255,170,70,${0.55 * f})`], [1, 'rgba(255,120,40,0)']]);
      ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      for (let s = 0; s < 3; s++) {
        const ph = (t * 0.7 + s / 3 + i * 0.13) % 1;
        ctx.fillStyle = `rgba(60,60,66,${0.5 * (1 - ph)})`;
        ctx.beginPath(); ctx.arc(q.x + Math.sin(ph * 6 + s) * 4, q.y - 4 - ph * 26, 3 + ph * 5, 0, TAU); ctx.fill();
      }
      return;
    }
    if (!gun) return;
    const on = gun.gun!.on;
    if (gun.hitT > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,200,${Math.min(1, gun.hitT * 7) * 0.8})`;
      ctx.beginPath(); ctx.arc(q.x, q.y, 14, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    }
    if (on) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 7 + i);
      ctx.strokeStyle = `rgba(255,150,70,${0.55 + 0.35 * pulse})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(q.x, q.y, 15 + pulse * 2.5, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,230,190,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, TAU); ctx.stroke();
      const w = 30, fr = Math.max(0, gun.hp / gun.max);
      ctx.fillStyle = 'rgba(8,14,24,.8)'; ctx.fillRect(q.x - w / 2 - 1, q.y - 26, w + 2, 6);
      ctx.fillStyle = fr > 0.5 ? '#ffb35c' : '#ff6b6b'; ctx.fillRect(q.x - w / 2, q.y - 25, w * fr, 4);
    }
  });
  // casco al descubierto: barra de vida y aviso
  if (open) {
    const w = 120, fr = Math.max(0, e.hp / e.max);
    ctx.fillStyle = 'rgba(8,14,24,.85)'; ctx.fillRect(-w / 2 - 1, -L * 0.62, w + 2, 8);
    ctx.fillStyle = '#ffe27a'; ctx.fillRect(-w / 2, -L * 0.62 + 1, w * fr, 6);
  }
  ctx.restore();
}

/** Dibuja un cuadro de una hoja de poses, recortado en la línea del agua (y local 0) y hundido `sink` px. */
function drawPose(ctx: CanvasRenderingContext2D, sh: PoseSheet, f: number, size: number, sink: number, flash: number, row = 0) {
  const k = size / sh.ppu, w = sh.px * k, sy = row * sh.px;
  ctx.save();
  if (sink > 0) { ctx.beginPath(); ctx.rect(-w, -w * 2, w * 2, w * 2); ctx.clip(); }
  ctx.translate(0, sink);
  ctx.drawImage(sh.img, f * sh.px, sy, sh.px, sh.px, -sh.ox * k, -sh.oy * k, w, w);
  if (flash > 0) {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, flash);
    ctx.drawImage(sh.img, f * sh.px, sy, sh.px, sh.px, -sh.ox * k, -sh.oy * k, w, w);
  }
  ctx.restore();
}
/** Espuma y remolino donde algo rompe la superficie. */
function surfaceFoam(ctx: CanvasRenderingContext2D, rx: number, ry: number, t: number, a: number) {
  ctx.fillStyle = `rgba(0,10,25,${0.35 * a})`;
  ctx.beginPath(); ctx.ellipse(0, 2, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(225,242,255,${0.55 * a})`; ctx.lineWidth = 1.6;
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(0, 2, rx * (0.9 + i * 0.25 + 0.05 * Math.sin(t * 3 + i)), ry * (0.9 + i * 0.25), 0, 0.15 + i, Math.PI - 0.15 + i); ctx.stroke(); }
}
/** Mega Kraken de la Costa con su modelo: reposo, rugido al preparar la embestida; asoma desde el fondo al aparecer. */
function drawKraken(ctx: CanvasRenderingContext2D, e: Enemy, time: number, sh: PoseSheet, detail = -1) {
  const k = e.kr!, t = time + e.wob, W = e.r * 3.5;
  const rising = k.st === 'enter', born = rising ? Math.min(1, k.t / KRAKEN.emerge) : 1;
  let f = Math.floor(t * 6) % 8;
  if (k.st === 'wind') f = 8 + Math.min(4, Math.floor((1 - k.t / KRAKEN.ramWind) * 5));
  else if (k.st === 'ram') f = 12 + (Math.floor(t * 10) % 2);
  else if (rising && born > 0.75) f = 8 + Math.floor((born - 0.75) * 16);
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(t * 1.3) * 1.5);
  if (detail >= 0 && rising) {
    // Sombra sumergida del propio modelo. El frente de onda sigue a la emergencia.
    ctx.save(); ctx.globalAlpha = .24*(1-born);
    ctx.fillStyle=radial(ctx,0,0,W*.56,[[.15,'#020d21'],[1,'rgba(4,20,36,0)']]);
    ctx.scale(1,.48); ctx.fillRect(-W,-W,2*W,2*W); ctx.restore();
    const surge = Math.min(1,born*1.4);
    ctx.strokeStyle = 'rgba(91,230,240,.55)';
    ctx.lineWidth = 1.8; ctx.globalAlpha=1-surge;
    ctx.beginPath(); ctx.ellipse(0,1,W*(.24+surge*.56),W*(.08+surge*.2),0,0,TAU); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // Aviso de aparición (23 dic): antes de que se vea, el agua marca dónde va a salir. Una sombra que crece desde el
  // fondo y dos anillos de alerta que laten hacia afuera, en todas las calidades (son pocos dibujos)
  if (rising && born < 0.85) {
    const w = 1 - born / 0.85, beat = 0.5 + 0.5 * Math.sin(time * 7);
    ctx.save();
    ctx.globalAlpha = 0.5 * w;
    ctx.fillStyle = radial(ctx, 0, 0, W * 0.6, [[0, 'rgba(2,8,20,1)'], [0.6, 'rgba(3,14,30,.6)'], [1, 'rgba(4,20,36,0)']]);
    ctx.scale(0.45 + 0.55 * born / 0.85, (0.45 + 0.55 * born / 0.85) * 0.46); ctx.fillRect(-W, -W, 2 * W, 2 * W);
    ctx.restore();
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const ph = (time * 0.9 + i / 3) % 1;
      ctx.lineWidth = 3.4 - ph * 1.8;
      ctx.globalAlpha = w * (1 - ph) * (0.75 + 0.25 * beat);
      ctx.strokeStyle = i === 1 ? 'rgba(255,110,80,1)' : 'rgba(255,196,110,1)';
      ctx.beginPath(); ctx.ellipse(0, 2, W * (0.2 + ph * 0.62), W * (0.065 + ph * 0.21), 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  // Remolino mientras sube; espuma alrededor siempre
  if (rising) {
    ctx.strokeStyle = `rgba(200,235,255,${0.55 * (1 - born) + 0.15})`; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 0, W * (0.25 + i * 0.13), W * (0.08 + i * 0.045), 0, t * (1.2 + i * 0.3), t * (1.2 + i * 0.3) + 4.4); ctx.stroke(); }
  }
  surfaceFoam(ctx, W * 0.5, W * 0.16, t, born);
  const sink = (1-born)*W*.42;
  if (detail < 0) drawPose(ctx, sh, f, W, sink, e.hitT > 0 ? e.hitT * 5 : 0);
  else {
    // Una misma pose a ambos lados del agua evita que aparezcan dos pares de ojos.
    const wl = W*(.065*born+.008*Math.sin(time*2.1));
    ctx.save(); ctx.translate(0,sink);
    ctx.globalAlpha=.36*born+.12;
    drawPose(ctx,sh,f,W,0,0);
    ctx.globalAlpha=1;
    ctx.beginPath(); ctx.moveTo(-W,-W*2); ctx.lineTo(W,-W*2);
    for(let i=24;i>=0;i--) {
      const u=i/12-1;
      ctx.lineTo(u*W,wl-sink+Math.cos(u*7)*W*.035+Math.sin(u*31+time*4)*1.7);
    }
    ctx.closePath(); ctx.clip();
    drawPose(ctx,sh,f,W,0,e.hitT>0 ? e.hitT*5 : 0); ctx.restore();
    foamFront(ctx,W*.4,wl-W*.027,W*.062,3.6,t,e.id);
    if (rising && detail > 0) {
      ctx.fillStyle='#c9fcff';
      for (let i=0;i<detail*12;i++) {
        const u=(born-.13-hash(i+6)*.42)*2.6;
        if (u<0 || u>1) continue;
        ctx.globalAlpha=(1-u)*.9;
        const x=(i%2?1:-1)*W*(.2+hash(i)*.15+.18*u);
        ctx.beginPath(); ctx.arc(x,-W*u*(1-u)*(.18+.38*hash(i+17)),1+hash(i+19)*2,0,TAU); ctx.fill();
      }
    }
  }
  ctx.restore();
}
/** Cuadro del cuerpo de un jefe épico según lo que está haciendo. */
function epicFrame(e: Enemy, t: number): number {
  const k = e.kr!, idle = Math.floor(t * 6) % 8;
  const wind = k.st === 'wind' ? 1 - k.t / KRAKEN.ramWind : k.st === 'ram' ? 1 : -1;
  if (k.kind === 'hidra' && wind >= 0) return 8 + Math.min(3, Math.floor(wind * 4));
  if (k.kind === 'tormenta') return e.lungeT > 0 ? 8 + Math.min(3, Math.floor((1 - e.lungeT / EPX.storm.wind) * 4)) : k.calm > 0 ? Math.floor(t * 2) % 8 : idle;
  if (k.kind === 'cangrejo') return k.shell > 0 ? (k.shell > EPX.shell.time - 0.3 || k.shell < 0.3 ? 8 : 9) : idle;
  if (k.kind === 'serpiente') {
    if (k.at > 0) return 8 + Math.min(3, Math.floor((1 - k.at / EPX.breath.wind) * 4));
    if (wind >= 0) return 9 + Math.min(3, Math.floor(wind * 4));
    return idle;
  }
  if (k.kind === 'titan') {
    if (k.at > 0 && k.shellCd < 0) return 12 + Math.min(2, Math.floor((1 - k.at / EPX.slam.wind) * 3));
    if (k.at > 0) return 8 + Math.min(3, Math.floor((1 - k.at / EPX.throw.wind) * 4));
    return idle;
  }
  if (wind >= 0) return 8 + Math.min(3, Math.floor(wind * 4)); // leviatán: abre las fauces
  return idle;
}
/** Cuadros de muerte de cada jefe (fila del cuerpo). */
const EPIC_DEAD: Record<string, [number, number]> = { cangrejo: [10, 11], serpiente: [13, 14], titan: [15, 16], leviatan: [12, 13], hidra: [12, 13], tormenta: [12, 13] };
const EPIC_SHEET: Record<string, string> = { cangrejo: 'cangrejo', serpiente: 'serpiente', titan: 'titan', leviatan: 'leviatan', hidra: 'hidra', tormenta: 'tormenta' };
/** Jefe épico con su modelo: el cuerpo (sin piezas) y encima las piezas vivas pegadas a él (pinzas, placas). */
function drawEpic(ctx: CanvasRenderingContext2D, e: Enemy, time: number, g: Game, sh: LayerSheet) {
  const k = e.kr!, t = time + e.wob, W = epicW(e);
  const rising = k.st === 'enter', born = rising ? Math.min(1, k.t / KRAKEN.emerge) : 1;
  // El Leviatán se sumerge: baja, desaparece y vuelve a subir
  let sink = (1 - born) * W * 0.45;
  if (k.kind === 'leviatan' && k.sub > 0) {
    const T = EPX.dive.time, s2 = k.sub > T - 0.7 ? (T - k.sub) / 0.7 : k.sub < 0.7 ? k.sub / 0.7 : 1;
    sink = s2 * W * 0.5;
  }
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(t * 1.3) * 1.5);
  if (rising) {
    ctx.strokeStyle = `rgba(200,235,255,${0.55 * (1 - born) + 0.15})`; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 0, W * (0.25 + i * 0.13), W * (0.08 + i * 0.045), 0, t * (1.2 + i * 0.3), t * (1.2 + i * 0.3) + 4.4); ctx.stroke(); }
  }
  surfaceFoam(ctx, W * 0.5, W * 0.16, t, Math.max(0.25, born * (1 - sink / (W * 0.6))));
  const flash = e.hitT > 0 ? e.hitT * 5 : 0;
  // Orbes del Señor de la Tormenta: los de atrás antes del cuerpo, los de delante después
  const orbs = k.kind === 'tormenta' ? g.enemies.filter(o => !o.dead && o.bp?.hull === e && o.bp.kind === 'orb') : [];
  const ox0 = e.x, oy0 = e.y + Math.sin(t * 1.3) * 1.5;
  for (const o of orbs) if (o.bp!.ox < 0) drawOrb(ctx, o, t, W, o.x - ox0, o.y - oy0 + sink * 0.6);
  // Hidra al descubierto: el corazón del naufragio brilla
  if (k.kind === 'hidra' && k.cov > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, 0, -W * 0.085, W * 0.2, [[0, `rgba(200,255,140,${0.4 + 0.25 * Math.sin(t * 8)})`], [1, 'rgba(90,200,90,0)']]);
    ctx.beginPath(); ctx.arc(0, -W * 0.085, W * 0.2, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  drawPose(ctx, sh, epicFrame(e, t), W, sink, flash, sh.rows.body[0]);
  if (k.kind === 'tormenta' && (k.cov > 0 || k.calm > 0)) {
    // El ojo del pecho al descubierto (en calma, verde y enorme: es el momento de pegarle)
    const calm = k.calm > 0, R = W * (calm ? 0.2 : 0.12);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, 0, -W * 0.17, R, [[0, calm ? `rgba(160,255,210,${0.55 + 0.25 * Math.sin(t * 6)})` : `rgba(255,230,150,${0.45 + 0.25 * Math.sin(t * 9)})`], [1, 'rgba(120,160,255,0)']]);
    ctx.beginPath(); ctx.arc(0, -W * 0.17, R, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const o of g.enemies) {
    if (o.dead || o.bp?.hull !== e) continue;
    const b = o.bp, of = o.hitT > 0 ? o.hitT * 5 : 0;
    if (b.kind === 'head') {
      const f = o.lungeT > 0 ? 4 + Math.min(3, Math.floor((1 - o.lungeT / EPX.hydra.wind) * 4)) : Math.floor(t * 5 + b.i) % 4;
      const a0 = ctx.globalAlpha; if (b.wind > 0) ctx.globalAlpha = Math.max(0, 1 - b.wind) * a0; // vuelve a crecer
      drawPose(ctx, sh, f, W, sink, of, sh.rows[['hL', 'hC', 'hR'][b.i]][0]);
      ctx.globalAlpha = a0;
      continue;
    }
    if (b.kind === 'claw') {
      const f = b.hold > 0 ? 7 : o.lungeT > 0 ? 4 + Math.min(3, Math.floor((1 - o.lungeT / EPX.claw.reach) * 4)) : Math.floor(t * 5) % 4;
      drawPose(ctx, sh, f, W, sink, of, sh.rows[b.i === 0 ? 'clawL' : 'clawR'][0]);
    } else if (b.kind === 'plate') drawPose(ctx, sh, b.i, W, sink, of, sh.rows.plates[0]);
  }
  // Caparazón cerrado: brillo duro; núcleo al descubierto: latido de lava
  if (k.kind === 'cangrejo' && k.shell > 0) { ctx.strokeStyle = `rgba(255,190,140,${0.35 + 0.2 * Math.sin(t * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -W * 0.1, W * 0.36, W * 0.2, 0, 0, TAU); ctx.stroke(); }
  if (k.kind === 'titan' && k.cov > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, 0, -W * 0.19, W * 0.16, [[0, `rgba(255,220,120,${0.45 + 0.25 * Math.sin(t * 9)})`], [1, 'rgba(255,120,40,0)']]);
    ctx.beginPath(); ctx.arc(0, -W * 0.19, W * 0.16, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const o of orbs) if (o.bp!.ox >= 0) drawOrb(ctx, o, t, W, o.x - ox0, o.y - oy0 + sink * 0.6);
  ctx.restore();
}
/** Orbe de tormenta (x, y relativos al jefe ya trasladado). */
function drawOrb(ctx: CanvasRenderingContext2D, o: Enemy, t: number, W: number, x: number, y: number) {
  const sh = jefeSheet('orbe'), size = W * 0.17;
  ctx.save(); ctx.translate(x, y);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = radial(ctx, 0, 0, size * 0.9, [[0, `rgba(150,220,255,${0.35 + 0.2 * Math.sin(t * 7 + o.bp!.i)})`], [1, 'rgba(120,120,255,0)']]);
  ctx.beginPath(); ctx.arc(0, 0, size * 0.9, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (sh) drawPose(ctx, sh, Math.floor(t * 6 + o.bp!.i) % 6, size, 0, o.hitT > 0 ? o.hitT * 5 : 0, sh.rows.body[0]);
  else { ctx.fillStyle = '#9fe0ff'; ctx.beginPath(); ctx.arc(0, 0, size * 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** Barra de vida chica sobre una pieza. */
function partBar(ctx: CanvasRenderingContext2D, e: Enemy, y: number) {
  if (e.hp >= e.max) return;
  const w = 30, fr = Math.max(0, e.hp / e.max);
  ctx.fillStyle = 'rgba(8,14,24,.85)'; ctx.fillRect(e.x - w / 2 - 1, y, w + 2, 5);
  ctx.fillStyle = '#ff9ad5'; ctx.fillRect(e.x - w / 2, y + 1, w * fr, 3);
}
/** Piezas sueltas en el mar (anillos de la Serpiente, señuelos del Leviatán); las pegadas solo muestran su barra y su mira. */
function drawPart(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const b = e.bp!, t = time + e.wob;
  if (b.kind === 'claw' || b.kind === 'plate' || b.kind === 'head' || b.kind === 'orb') {
    if (b.hull.kr?.st === 'enter') return;
    partBar(ctx, e, e.y - e.r - 10);
    return;
  }
  const coil = b.kind === 'coil', sh = jefeSheet(coil ? 'anillo' : 'senuelo');
  const size = coil ? 118 : 62, H = coil ? 50 : 62;
  let sink = 0;
  if (b.dive > 0) sink = (1 - b.dive / EPX.coil.dive) * H;
  else if (b.wind > 0) sink = (b.wind / (coil ? EPX.coil.wind : 1)) * H;
  ctx.save();
  ctx.translate(e.x, e.y + (coil ? Math.sin(t * 2) * 1.2 : 0));
  surfaceFoam(ctx, coil ? 46 : 18, coil ? 9 : 6, t, 1);
  if (!coil) { // halo que atrae
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, 0, -size * 0.27 + sink, 34, [[0, `rgba(190,250,255,${0.4 + 0.2 * Math.sin(t * 4)})`], [1, 'rgba(150,90,255,0)']]);
    ctx.beginPath(); ctx.arc(0, -size * 0.27 + sink, 34, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  if (sh) drawPose(ctx, sh, Math.floor(t * 5) % 6, size, sink, e.hitT > 0 ? e.hitT * 5 : 0, sh.rows.body[0]);
  else { ctx.fillStyle = coil ? '#2e6f8f' : '#bffbff'; ctx.beginPath(); ctx.ellipse(0, -H * 0.4 + sink, coil ? 44 : 10, coil ? 18 : 14, 0, Math.PI, 0); ctx.fill(); }
  ctx.restore();
  if (sink < H * 0.5) partBar(ctx, e, e.y - H - 4 + sink);
}

/** Tentáculo con su modelo: sube del agua, se mece, se alza y cae sobre la muralla; tras varios golpes se hunde. */
function drawTentacleArt(ctx: CanvasRenderingContext2D, e: Enemy, time: number, sh: PoseSheet) {
  const tn = e.tn!, t = time + e.wob, H = 108;
  let sink = 0, f = Math.floor(t * 5) % 6;
  if (tn.dive > 0) sink = (1 - tn.dive / KRAKEN.tentDive) * H;
  else if (tn.wind > 0) sink = (tn.wind / KRAKEN.tentWind) * H;
  else if (e.lungeT > 0) f = 6 + Math.min(5, Math.floor((1 - e.lungeT / KRAKEN.tentAnim) * 6));
  ctx.save();
  ctx.translate(e.x, e.y);
  if (tn.wind > 0) { // aviso en la muralla donde va a golpear
    ctx.fillStyle = `rgba(255,70,110,${0.25 + 0.25 * Math.sin(t * 14)})`;
    ctx.beginPath(); ctx.ellipse(0, -e.y - 4, 24, 7, 0, 0, TAU); ctx.fill();
  }
  surfaceFoam(ctx, 20, 7, t, 1);
  drawPose(ctx, sh, f, H, sink, e.hitT > 0 ? e.hitT * 5 : 0);
  if (e.hp < e.max && sink < H * 0.5) {
    const w = 32, fr = Math.max(0, e.hp / e.max), y = -H * 0.95 + sink;
    ctx.fillStyle = 'rgba(8,14,24,.85)'; ctx.fillRect(-w / 2 - 1, y, w + 2, 5);
    ctx.fillStyle = '#ff9ad5'; ctx.fillRect(-w / 2, y + 1, w * fr, 3);
  }
  ctx.restore();
}

/** Tentáculo del Kraken de la Costa (dibujo por código, si no carga el modelo). */
function drawTentacle(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const sh = krakenSheet('tent');
  if (sh) { drawTentacleArt(ctx, e, time, sh); return; }
  const tn = e.tn!, t = time + e.wob;
  if (tn.dive > 0) return;
  const rise = tn.wind > 0 ? 1 - tn.wind / KRAKEN.tentWind : 1;
  const slam = e.lungeT > 0 ? Math.sin((1 - e.lungeT / 0.24) * Math.PI) : 0;
  const H = 70 * (0.25 + 0.75 * rise), Wd = 13;
  ctx.save();
  ctx.translate(e.x, e.y);
  // Aviso en la muralla mientras sale
  if (tn.wind > 0) {
    ctx.fillStyle = `rgba(255,70,110,${0.25 + 0.25 * Math.sin(t * 14)})`;
    ctx.beginPath(); ctx.ellipse(0, -e.y - 4, 22, 7, 0, 0, TAU); ctx.fill();
  }
  // Remolino y sombra en el agua
  ctx.fillStyle = 'rgba(0,10,25,.4)';
  ctx.beginPath(); ctx.ellipse(0, 3, 20, 8, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 2, 18 + Math.sin(t * 4) * 2, 6, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  // Columna: puntos de la base a la punta; se mece y al golpear se dobla hacia la muralla (y positiva)
  const N = 12, pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N;
    const sway = Math.sin(t * 2.2 + f * 2.4) * 7 * f;
    const bend = slam * f * f;
    pts.push([sway + Math.sin(f * 2) * 4, -H * f * (1 - bend * 0.85) + bend * H * 0.9 * f]);
  }
  const wAt = (f: number) => Wd * (1 - f * 0.82);
  const outline = (side: number) => pts.map(([x, y], i) => {
    const f = i / N, [nx, ny] = pts[Math.min(N, i + 1)], [px, py] = pts[Math.max(0, i - 1)];
    const dx = nx - px, dy = ny - py, L = Math.hypot(dx, dy) || 1;
    return [x + (-dy / L) * wAt(f) * side, y + (dx / L) * wAt(f) * side] as [number, number];
  });
  const L1 = outline(1), L2 = outline(-1).reverse();
  const grd = ctx.createLinearGradient(-Wd, 0, Wd, 0);
  grd.addColorStop(0, '#5e1f47'); grd.addColorStop(0.5, e.hitT > 0 ? '#ffd0e6' : '#a8437f'); grd.addColorStop(1, '#4a1838');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.moveTo(L1[0][0], L1[0][1]);
  for (const [x, y] of L1) ctx.lineTo(x, y);
  for (const [x, y] of L2) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,6,24,.7)'; ctx.lineWidth = 1.2; ctx.stroke();
  // Ventosas
  ctx.fillStyle = '#f2b8d0';
  for (let i = 1; i < N; i += 2) { const [x, y] = pts[i], r = wAt(i / N) * 0.32; ctx.beginPath(); ctx.ellipse(x + r * 1.2, y, r, r * 0.8, 0, 0, TAU); ctx.fill(); }
  // Vida
  if (e.hp < e.max) {
    const w = 30, fr = Math.max(0, e.hp / e.max);
    ctx.fillStyle = 'rgba(8,14,24,.85)'; ctx.fillRect(-w / 2 - 1, -H - 12, w + 2, 5);
    ctx.fillStyle = '#ff9ad5'; ctx.fillRect(-w / 2, -H - 11, w * fr, 3);
  }
  ctx.restore();
}

/** Cañón del costado del capitán pirata (Asedio): tubo oscuro apuntando hacia afuera, con su barrita de vida. */
function drawCapGun(ctx: CanvasRenderingContext2D, e: Enemy, time: number, g: Game) {
  if (e.dead || g.hidden(e)) return;
  ctx.save(); ctx.translate(e.x, e.y);
  const c = Math.cos(e.hd), s = Math.sin(e.hd) * 0.6;
  const flash = e.hitT > 0;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 2, 7, 4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = flash ? '#fff' : '#26262c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(c * 9, -2 + s * 9); ctx.stroke();
  ctx.fillStyle = flash ? '#fff' : '#3a3a42'; ctx.beginPath(); ctx.arc(0, -2, 4.5, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,${140 + 60 * Math.sin(time * 6 + e.id)},60,.9)`; ctx.beginPath(); ctx.arc(c * 9, -2 + s * 9, 1.6, 0, TAU); ctx.fill();
  const w = 16, fr = Math.max(0, e.hp / e.max);
  ctx.fillStyle = 'rgba(8,14,24,.85)'; ctx.fillRect(-w / 2 - 1, -13, w + 2, 4);
  ctx.fillStyle = '#ffb35c'; ctx.fillRect(-w / 2, -12, w * fr, 2);
  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number, zone: Zone, g: Game, detail = -1) {
  if (e.type === 'capgun') { drawCapGun(ctx, e, time, g); return; }
  if (e.type === 'megagun') return; // se dibujan junto al casco
  if (e.type === 'tentacle') { drawTentacle(ctx, e, time); return; }
  if (e.type === 'bpart') { drawPart(ctx, e, time); return; }
  if (e.type === 'boss' && e.kr) {
    // jefes épicos: un sacudón corto según el arma (sus poses de ataque y muerte ya vienen en su hoja)
    const j = bossJolt(e, time);
    if (e.kr.kind === 'kraken') { const ks = krakenSheet('body'); if (ks) { ctx.save(); ctx.translate(j.x, j.y); drawKraken(ctx, e, time, ks, detail); ctx.restore(); return; } }
    else { const js = jefeSheet(EPIC_SHEET[e.kr.kind]); if (js) { ctx.save(); ctx.translate(j.x, j.y); drawEpic(ctx, e, time, g, js); ctx.restore(); return; } }
  }
  if (e.type === 'mega') { drawMega(ctx, e, time, g); return; }
  const a = e.hd, t = time + e.wob, k = e.r / BASE_R[e.type];
  const dist = Math.hypot(e.x, e.y);
  ctx.save();
  // Bestiario 01: con su hoja de acciones la embestida ya viene en el clip Attack, no se suma la del dibujo
  const skey = BORROW[e.type]?.[0] || e.type, act = CLIP_SWIM.has(skey) ? actFor(skey) : null;
  const lunge = e.lungeT > 0 && !act ? Math.sin((1 - e.lungeT / 0.24) * Math.PI) * e.r * 0.75 : 0;
  ctx.translate(e.x + Math.cos(a) * lunge, e.y + Math.sin(a) * lunge);
  // sombra de contacto sin el óvalo negro bajo los nadadores de la bahía
  if (detail >= 0 && contacts[e.type]) {
    ctx.save(); ctx.translate(2, e.r*.18); ctx.scale(1,.54);
    ctx.globalAlpha *= Math.min(1,e.age/.35);
    blit(ctx,sprite('bay-shadow',24,c=>{
      c.fillStyle=radial(c,0,0,24,[[0,'rgba(0,10,24,.65)'],[1,'rgba(0,13,30,0)']]);
      c.fillRect(-24,-24,48,48);
    }),e.r*1.65); ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(0,10,25,.35)';
    ctx.beginPath(); ctx.ellipse(2, 4, e.r * 1.05, e.r * 0.7, 0, 0, TAU); ctx.fill();
  }
  if (e.elite) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, 0, 0, e.r * 2, [[0.4, 'rgba(255,210,122,.45)'], [1, 'rgba(255,210,122,0)']]);
    ctx.beginPath(); ctx.arc(0, 0, e.r * 2, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  if (e.type === 'boss' && e.enraged) {
    ctx.fillStyle = `rgba(255,60,90,${0.25 + 0.2 * Math.sin(t * 10)})`;
    ctx.beginPath(); ctx.arc(0, 0, e.r + 22, 0, TAU); ctx.fill();
  }
  if (e.type === 'seal' && e.under) {
    // Bajo el agua: solo una silueta oscura y burbujas
    ctx.fillStyle = 'rgba(0,15,30,.45)';
    ctx.beginPath(); ctx.ellipse(0, 2, e.r * 1.2, e.r * 0.6, a, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(210,240,255,.7)';
    for (let i = 0; i < 3; i++) { const p = (t * 1.5 + i / 3) % 1; ctx.beginPath(); ctx.arc(Math.sin(i * 2.1 + t) * 4, -p * 12, 1 + p, 0, TAU); ctx.fill(); }
    ctx.restore();
    return;
  }
  if (g.phased(e)) ctx.globalAlpha = 0.28;
  // Mares 6-7: camuflado o metido en el kelp se ve apenas; cargada por un rayo o en frenesí, con aura
  if (e.camo) ctx.globalAlpha = 0.22 + 0.08 * Math.sin(t * 3);
  else if (e.inK) ctx.globalAlpha = 0.4;
  if (e.charged || e.rage) {
    ctx.globalCompositeOperation = 'lighter';
    const c = e.rage ? '255,80,110' : '170,190,255';
    ctx.fillStyle = radial(ctx, 0, -e.r * 0.4, e.r * 1.8, [[0, `rgba(${c},${0.3 + 0.15 * Math.sin(t * 13)})`], [1, `rgba(${c},0)`]]);
    ctx.beginPath(); ctx.arc(0, -e.r * 0.4, e.r * 1.8, 0, TAU); ctx.fill();
    if (e.charged && Math.sin(t * 7 + e.wob) > 0.6) {
      ctx.strokeStyle = 'rgba(230,236,255,.85)'; ctx.lineWidth = 1.3; ctx.beginPath();
      const a0 = t * 5 + e.wob; ctx.moveTo(Math.cos(a0) * e.r, Math.sin(a0) * e.r * 0.5 - e.r * 0.5);
      for (let i = 1; i <= 3; i++) ctx.lineTo(Math.cos(a0 + i * 0.5) * e.r * (1.1 + (i % 2) * 0.3), Math.sin(a0 + i * 0.5) * e.r * 0.55 - e.r * 0.5);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  const borrow = BORROW[e.type];
  const sheet = e.type === 'boss' ? bossSheet(zone.id) : borrow ? sheetFor(borrow[0]) : sheetFor(e.type);
  // Animación por especie (anim.ts): andar, anticipación, reacción al golpe según el arma y aparición
  const sp = sheet && e.type !== 'boss' ? species(e.type) : undefined;
  const cl = (CLIP_SWIM.has(skey) ? CL_SWIM : 0) | (act ? CL_ACT : 0);
  const P = sp ? pose(e, t, flow(e, time), hitOf(e, time), time, detail >= 0 ? detail : quality, POSE, cl) : null;
  if (P) ctx.translate(P.dx, P.dy);
  if (sheet) drawFromSheet(ctx, e, borrow ? { ...sheet, len: borrow[3] } : sheet, t, dist, a, zone, borrow, detail, P, act);
  if (P) poseExtras(ctx, e, P, sp!, a, t);
  else {
  ctx.rotate(a);
  ctx.scale(k, k);

  switch (e.type) {
    case 'crab': {
      ctx.strokeStyle = '#a93a2a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(-1 + i * 3, s * 6); ctx.lineTo(-3 + i * 4 + Math.sin(t * 9 + i) * 1.5, s * 12); ctx.stroke();
      }
      for (const s of [-1, 1]) {
        ctx.fillStyle = radial(ctx, 11, s * 9, 5, [[0, '#ffa184'], [1, '#b8361f']]);
        ctx.beginPath(); ctx.arc(12 + Math.sin(t * 5 + s) * 1, s * 9, 4.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#5c160c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(13, s * 9); ctx.lineTo(16, s * 9); ctx.stroke();
      }
      blit(ctx, sprite('crab', 12, BODY.crab), 12);
      break;
    }
    case 'jelly': case 'mini': {
      ctx.strokeStyle = 'rgba(220,150,255,.65)'; ctx.lineWidth = 1.4;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-3, i * 2.6); ctx.quadraticCurveTo(-12, i * 3 + Math.sin(t * 7 + i) * 4, -20, i * 4 + Math.sin(t * 5 + i) * 2); ctx.stroke(); }
      ctx.scale(1 + 0.08 * Math.sin(t * 6), 1 - 0.06 * Math.sin(t * 6));
      blit(ctx, sprite('jelly', 11, BODY.jelly), 11);
      break;
    }
    case 'sardine': {
      ctx.rotate(Math.sin(t * 14) * 0.15);
      blit(ctx, sprite('sardine', 11, BODY.sardine), 11);
      break;
    }
    case 'eel': {
      for (let i = 6; i >= 1; i--) {
        const y = Math.sin(t * 6 - i * 0.8) * 3;
        ctx.fillStyle = i % 2 ? '#24a56b' : '#2fbf7f';
        ctx.beginPath(); ctx.arc(-i * 6, y, 8 - i * 0.9, 0, TAU); ctx.fill();
      }
      blit(ctx, sprite('eelhead', 10, BODY.eelhead), 10);
      break;
    }
    case 'puffer': {
      ctx.rotate(-a + Math.sin(t * 2) * 0.2);
      const puff = dist < 95 ? 1 + (95 - dist) / 95 * 0.45 + 0.05 * Math.sin(t * 20) : 1;
      ctx.scale(puff, puff);
      blit(ctx, sprite('puffer', 14, BODY.puffer), 14);
      break;
    }
    case 'turtle': {
      ctx.fillStyle = '#7fae55';
      for (const [fx, fy] of [[7, -12], [7, 12], [-8, -11], [-8, 11]]) {
        ctx.beginPath(); ctx.ellipse(fx, fy + Math.sin(t * 3 + fx) * 1.5, 5, 3, fx > 0 ? 0.5 * Math.sign(fy) : -0.5 * Math.sign(fy), 0, TAU); ctx.fill();
      }
      ctx.fillStyle = radial(ctx, 15, -1, 6, [[0, '#a5d47e'], [1, '#5b8a3c']]);
      ctx.beginPath(); ctx.ellipse(15, 0, 5.5, 4.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(17, -2, 0.9, 0, TAU); ctx.arc(17, 2, 0.9, 0, TAU); ctx.fill();
      blit(ctx, sprite('turtle', 15, BODY.turtle), 15);
      break;
    }
    case 'hermit': {
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#d2452f';
        ctx.beginPath(); ctx.ellipse(10 + Math.sin(t * 6 + s) * 1.2, s * 6, 4.5, 3, s * 0.3, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(9, -2, 1.2, 0, TAU); ctx.arc(9, 2, 1.2, 0, TAU); ctx.fill();
      blit(ctx, sprite('hermit', 13, BODY.hermit), 13);
      break;
    }
    case 'seahorse': {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#2fa57a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-10, 2, -9, 7); ctx.arc(-6.5, 7, 2.5, Math.PI, Math.PI * 2.6); ctx.stroke();
      ctx.fillStyle = radial(ctx, 0, -2, 9, [[0, '#c9ffe6'], [0.5, '#5fd8a5'], [1, '#1f7a5a']]);
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 4.5, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -1, 3.5, 2.6, -0.2, 0, TAU); ctx.fill();
      ctx.fillRect(8, -1.6, 4, 1.8);
      ctx.strokeStyle = 'rgba(200,255,230,.8)'; ctx.lineWidth = 1;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 1.8, -4); ctx.lineTo(i * 1.8 - 1, -6.5 + Math.sin(t * 8 + i)); ctx.stroke(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(6.5, -2, 0.9, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(126,240,192,${0.3 + 0.2 * Math.sin(t * 4)})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, 11 + Math.sin(t * 4) * 1.5, 0, TAU); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'star': case 'starlet': {
      ctx.rotate(t * 0.8 - a);
      const star = new Path2D();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? 4.2 : 10, aa = (i / 10) * TAU - Math.PI / 2; i ? star.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : star.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      star.closePath();
      ctx.fillStyle = radial(ctx, -2, -2, 11, [[0, '#ffd9b3'], [0.5, '#ff9f6b'], [1, '#c2461f']]);
      ctx.fill(star); ctx.strokeStyle = '#8a2f12'; ctx.lineWidth = 1; ctx.stroke(star);
      ctx.fillStyle = 'rgba(255,235,210,.8)';
      for (let i = 0; i < 5; i++) { const aa = (i / 5) * TAU - Math.PI / 2; for (const d of [3, 6]) { ctx.beginPath(); ctx.arc(Math.cos(aa) * d, Math.sin(aa) * d, 0.8, 0, TAU); ctx.fill(); } }
      break;
    }
    case 'lobster': {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#a3261a'; ctx.lineWidth = 1;
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(8, sg * 2); ctx.quadraticCurveTo(16, sg * 10, 22, sg * (14 + Math.sin(t * 3) * 2)); ctx.stroke(); }
      for (const sg of [-1, 1]) {
        ctx.strokeStyle = '#b3301f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(4, sg * 4); ctx.lineTo(10, sg * 9); ctx.stroke();
        ctx.fillStyle = radial(ctx, 13, sg * 10, 6, [[0, '#ff8a6b'], [1, '#a3261a']]);
        ctx.beginPath(); ctx.ellipse(14 + Math.sin(t * 4 + sg) * 0.8, sg * 10, 5.5, 3.6, sg * 0.3, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#c23a26';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-5 - i * 3.6, 0, 3.6 - i * 0.4, 4.6 - i * 0.6, 0, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-21, -4); ctx.lineTo(-21, 4); ctx.closePath(); ctx.fill();
      const sh = e.shellMax > 0 ? e.shell / e.shellMax : 0;
      ctx.fillStyle = radial(ctx, 0, -2, 10, sh > 0 ? [[0, '#ffc2a8'], [0.5, '#e0442e'], [1, '#6a140b']] : [[0, '#ff9d86'], [1, '#b3301f']]);
      ctx.beginPath(); ctx.ellipse(1, 0, 8, 6, 0, 0, TAU); ctx.fill();
      if (sh > 0) {
        ctx.strokeStyle = 'rgba(255,230,210,.85)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(1, 0, 8.5, 6.5, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(60,10,5,.8)'; ctx.lineWidth = 0.8;
        if (sh < 0.66) { ctx.beginPath(); ctx.moveTo(-2, -5); ctx.lineTo(1, -1); ctx.lineTo(-1, 3); ctx.stroke(); }
        if (sh < 0.33) { ctx.beginPath(); ctx.moveTo(5, -4); ctx.lineTo(3, 0); ctx.lineTo(6, 4); ctx.stroke(); }
      }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(7, -2.5, 1, 0, TAU); ctx.arc(7, 2.5, 1, 0, TAU); ctx.fill();
      break;
    }
    case 'lionfish': {
      ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const aa = Math.PI * 0.55 + (i / 8) * Math.PI * 0.9 + Math.sin(t * 3 + i) * 0.06;
        for (const sg of [-1, 1]) {
          ctx.strokeStyle = i % 2 ? '#fff1e6' : '#d9481f'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(Math.cos(aa) * 13 - 1, sg * Math.sin(aa) * 13); ctx.stroke();
        }
      }
      const lg = ctx.createLinearGradient(-8, 0, 8, 0);
      for (let i = 0; i <= 8; i++) lg.addColorStop(i / 8, i % 2 ? '#fff1e6' : '#e0582c');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e0582c'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-12, -3.5 + Math.sin(t * 9)); ctx.lineTo(-12, 3.5 + Math.sin(t * 9)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(5.5, -1.2, 0.9, 0, TAU); ctx.fill();
      break;
    }
    case 'narwhal': {
      ctx.fillStyle = '#b8c9d6';
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-17, -5 + Math.sin(t * 4) * 1.5); ctx.lineTo(-15, 0); ctx.lineTo(-17, 5 + Math.sin(t * 4) * 1.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = radial(ctx, 0, -3, 14, [[0, '#f2f8fc'], [0.55, '#9fb6c6'], [1, '#4c6273']]);
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 6.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(60,80,95,.45)';
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-6 + hash(i) * 12, -3 + hash(i + 3) * 6, 0.9, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#f5ecd6'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(27, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,130,100,.7)'; ctx.lineWidth = 0.7;
      for (let x = 13; x < 26; x += 2.2) { ctx.beginPath(); ctx.moveTo(x, -0.9); ctx.lineTo(x + 1.2, 0.9); ctx.stroke(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(8, -3, 0.9, 0, TAU); ctx.arc(8, 3, 0.9, 0, TAU); ctx.fill();
      break;
    }
    case 'seal': {
      ctx.fillStyle = '#6d7f8d';
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(1, sg * 7, 4, 1.8, sg * 0.5 + Math.sin(t * 5) * 0.2 * sg, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-14, -4); ctx.lineTo(-13, 0); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = radial(ctx, 2, -2, 12, [[0, '#d4dde4'], [0.5, '#8c9eac'], [1, '#4a5a66']]);
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 5.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(50,60,70,.5)';
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-6 + hash(i + 9) * 12, -3 + hash(i + 2) * 6, 0.8, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(7, -2.2, 1.1, 0, TAU); ctx.arc(7, 2.2, 1.1, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(9.6, 0, 0.9, 0, TAU); ctx.fill();
      break;
    }
    case 'firefish': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = radial(ctx, -9, 0, 9, [[0, 'rgba(255,200,80,.8)'], [1, 'rgba(255,80,20,0)']]);
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-16, -5 + Math.sin(t * 12) * 2); ctx.lineTo(-13, 0); ctx.lineTo(-16, 5 + Math.sin(t * 12 + 1) * 2); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = radial(ctx, 1, -1, 10, [[0, '#ffe7a3'], [0.45, '#ff8a3d'], [1, '#8a2a10']]);
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c23a14'; ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(2, -8 + Math.sin(t * 8)); ctx.lineTo(4, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(5, -1.5, 1.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(5.3, -1.5, 0.7, 0, TAU); ctx.fill();
      break;
    }
    case 'angler': {
      // Farolillo colgando delante
      const lx = 15, ly = -9 + Math.sin(t * 3) * 1.5;
      ctx.strokeStyle = '#3d4a5c'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(4, -5); ctx.quadraticCurveTo(10, -14, lx, ly); ctx.stroke();
      ctx.fillStyle = radial(ctx, -1, -2, 13, [[0, '#4a5a70'], [0.6, '#232c3b'], [1, '#0c1018']]);
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0c1018'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-15, -4); ctx.lineTo(-15, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.ellipse(7, 1, 4.5, 4, 0, -1.2, 1.2); ctx.fill();
      ctx.fillStyle = '#e9edf2';
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(8.5, i * 1.2); ctx.lineTo(10.5, i * 1.2 + 0.4); ctx.lineTo(8.5, i * 1.2 + 0.8); ctx.fill(); }
      ctx.fillStyle = '#b8f7ff'; ctx.beginPath(); ctx.arc(3, -4, 1.1, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = radial(ctx, lx, ly, 9, [[0, 'rgba(230,255,255,1)'], [0.3, 'rgba(94,231,255,.8)'], [1, 'rgba(94,231,255,0)']]);
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'pirate': case 'captain': {
      const big = e.type === 'captain';
      ctx.rotate(Math.sin(t * 1.3) * 0.04);
      // casco
      ctx.fillStyle = big ? '#2a1d14' : '#3b2a1c';
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.quadraticCurveTo(12, -10, -16, -9); ctx.lineTo(-20, 0); ctx.lineTo(-16, 9); ctx.quadraticCurveTo(12, 10, 22, 0); ctx.fill();
      ctx.fillStyle = big ? '#5a3c22' : '#6b4a2c';
      ctx.beginPath(); ctx.moveTo(17, 0); ctx.quadraticCurveTo(9, -7, -13, -6); ctx.lineTo(-15, 0); ctx.lineTo(-13, 6); ctx.quadraticCurveTo(9, 7, 17, 0); ctx.fill();
      // cañones a los costados
      ctx.fillStyle = '#15181d';
      for (const x of big ? [-8, -1, 6] : [-4, 4]) for (const sg of [-1, 1]) ctx.fillRect(x - 1.5, sg * 9.5 - 1, 3, 2);
      // mástiles y velas oscuras
      for (const mx of big ? [-8, 2, 11] : [-3, 7]) {
        ctx.fillStyle = big ? '#1b1b22' : '#26262e';
        ctx.beginPath(); ctx.ellipse(mx, 0, 3, big ? 11 : 9, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2b1a10'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(mx, -11); ctx.lineTo(mx, 11); ctx.stroke();
      }
      // emblema: calavera simple en la vela mayor
      const ex = big ? 2 : 7;
      ctx.fillStyle = '#e9e4d6'; ctx.beginPath(); ctx.arc(ex, -1, 2.1, 0, TAU); ctx.fill();
      ctx.fillRect(ex - 1.3, 0.6, 2.6, 1.4);
      ctx.strokeStyle = '#e9e4d6'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(ex - 3, 2.5); ctx.lineTo(ex + 3, 5); ctx.moveTo(ex + 3, 2.5); ctx.lineTo(ex - 3, 5); ctx.stroke();
      if (big) { ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-26, -3); ctx.lineTo(-26, 3); ctx.closePath(); ctx.fill(); }
      break;
    }
    case 'raider': {
      ctx.rotate(Math.sin(t * 6) * 0.06);
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      const o = Math.sin(t * 9) * 3;
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-2, sg * 4); ctx.lineTo(-6 + o, sg * 11); ctx.stroke(); }
      ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.quadraticCurveTo(6, -5, -9, -4); ctx.lineTo(-10, 0); ctx.lineTo(-9, 4); ctx.quadraticCurveTo(6, 5, 11, 0); ctx.fill();
      ctx.fillStyle = '#a0764a'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 2.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2b2b33'; for (const x of [-4, 3]) { ctx.beginPath(); ctx.arc(x, 0, 2, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(3, 0, 1.1, 0, TAU); ctx.fill();
      break;
    }
    case 'boss': {
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const aa = (i / 8) * TAU + Math.sin(t * 1.6 + i) * 0.25;
        for (const [w, col] of [[8, '#05030a'], [5, zone.tint]] as const) {
          ctx.strokeStyle = col; ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(Math.cos(aa) * 22, Math.sin(aa) * 22);
          ctx.quadraticCurveTo(Math.cos(aa + 0.35) * 40, Math.sin(aa + 0.35) * 40, Math.cos(aa + Math.sin(t * 2 + i) * 0.3) * 54, Math.sin(aa + Math.sin(t * 2 + i) * 0.3) * 54);
          ctx.stroke();
        }
      }
      blit(ctx, bossBody(zone), 36);
      break;
    }
  }
  }
  if (e.type === 'eel' && e.chargeT > 0) {
    const k = 1 - e.chargeT / 0.5, hx = Math.cos(a) * e.r * 1.7, hy = Math.sin(a) * e.r * 1.7 - 4;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, hx, hy, 6 + 12 * k, [[0, `rgba(220,255,240,${0.9 * k})`], [0.4, `rgba(80,240,160,${0.6 * k})`], [1, 'rgba(80,240,160,0)']]);
    ctx.beginPath(); ctx.arc(hx, hy, 6 + 12 * k, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(200,255,230,${0.8 * k})`; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const aa = Math.random() * TAU, rr = 6 + 8 * k;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(aa) * rr * 0.5 + (Math.random() - 0.5) * 4, hy + Math.sin(aa) * rr * 0.5); ctx.lineTo(hx + Math.cos(aa) * rr, hy + Math.sin(aa) * rr); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (e.hitT > 0 && !sheet) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, e.hitT * 6);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, e.type === 'boss' ? 30 : 9, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();

  if (e.elite) {
    ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4, t * 2, t * 2 + 4.5); ctx.stroke();
  }
  if (e.slowT > 0) {
    ctx.globalAlpha = Math.min(1, e.slowT) * 0.6;
    drawNet(ctx, e.x, e.y, e.type === 'boss' ? e.r * 0.75 : e.r + 3, '#e8d9b0');
    ctx.globalAlpha = 1;
  }
  if (e.stun > 0) {
    ctx.fillStyle = '#fff3b0';
    for (let i = 0; i < 3; i++) { const aa = t * 5 + (i * TAU) / 3; ctx.beginPath(); ctx.arc(e.x + Math.cos(aa) * (e.r + 4), e.y - e.r - 5 + Math.sin(aa) * 3, 1.8, 0, TAU); ctx.fill(); }
  }
  if (e.type === 'narwhal' && e.mode === 1) {
    // Apunta: línea roja hacia el faro que se llena mientras carga
    const k = 1 - e.chargeT, d = Math.hypot(e.x, e.y) || 1;
    ctx.strokeStyle = `rgba(255,80,80,${0.35 + 0.45 * k})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo((e.x / d) * 30, (e.y / d) * 30 - 6); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(255,120,120,${0.6 + 0.4 * Math.sin(t * 20)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
  }
  if (e.shell > 0) {
    const w = Math.max(14, e.r * 2);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - w / 2 - 1, e.y - e.r - 14, w + 2, 4);
    ctx.fillStyle = '#ffb08a'; ctx.fillRect(e.x - w / 2, e.y - e.r - 13, w * (e.shell / e.shellMax), 2);
  }
  if (e.hp < e.max && e.type !== 'boss') {
    const w = Math.max(14, e.r * 2);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - w / 2 - 1, e.y - e.r - 9, w + 2, 4);
    ctx.fillStyle = e.elite ? '#ffd27a' : e.armor ? '#e8c39e' : '#ff6b6b';
    ctx.fillRect(e.x - w / 2, e.y - e.r - 8, w * Math.max(0, e.hp / e.max), 2);
  }
  void g;
}

/* ---------- Extras ---------- */
function drawNet(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, spin = 0) {
  if (ready(redArt.img)) {
    // Red renderizada desde red.glb (diámetro 2r)
    ctx.save(); ctx.translate(x, y); if (spin) ctx.rotate(spin);
    drawStill(ctx, redArt, 0, 0, 2 * r);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU); ctx.clip();
  ctx.strokeStyle = c; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = -r; i <= r; i += 7) { ctx.moveTo(i - r, -r); ctx.lineTo(i + r, r); ctx.moveTo(i + r, -r); ctx.lineTo(i - r, r); }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = c; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, TAU); ctx.stroke();
}

/** Una torreta: base fija en su plataforma y cabeza que gira hacia el blanco (16 direcciones)
 *  con 4 cuadros: reposo y disparo. Sin arte, se dibuja la versión por código. */
function drawTurret(ctx: CanvasRenderingContext2D, g: Game, key: 'tA' | 'tR' | 'tN', t: number) {
  const p = TURRET_POS[key], art = turretArt(key);
  if (!art) { drawTurretOld(ctx, g, key, t); return; }
  let aim: number, fire: number;
  if (key === 'tN') {
    // El ancla mira a la criatura más cercana; su golpe dura 0.5 s
    let best: Enemy | null = null, bd = 1e9;
    for (const e of g.enemies) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (!e.dead && d < bd) { bd = d; best = e; } }
    aim = best ? Math.atan2(best.y - p.y, best.x - p.x) : Math.PI / 2;
    fire = g.slamT > 0 ? 1 - g.slamT / 0.5 : -1;
  } else {
    aim = g.tAim[key];
    fire = g.tFire[key] > 0 ? 1 - g.tFire[key] / (key === 'tA' ? 0.3 : 0.36) : -1;
  }
  const dir = Math.round((((aim % TAU) + TAU) % TAU) / (TAU / art.dirs)) % art.dirs;
  const frame = fire < 0 ? 0 : Math.min(art.frames - 1, 1 + Math.floor(fire * (art.frames - 1)));
  const k = art.k, w = art.px * k;
  ctx.fillStyle = 'rgba(0,10,25,.3)';
  ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 2, 8, 3.5, 0, 0, TAU); ctx.fill();
  ctx.drawImage(art.base, p.x - art.ox * k, p.y - art.oy * k, w, w);
  ctx.drawImage(art.head, frame * art.px, dir * art.px, art.px, art.px, p.x - art.ox * k, p.y - art.oy * k, w, w);
  // Nivel: puntitos bajo la plataforma
  ctx.fillStyle = '#7ff0e0';
  for (let i = 0, n = Math.min(g.lv[key], 5); i < n; i++) { ctx.beginPath(); ctx.arc(p.x - (n - 1) * 1.5 + i * 3, p.y + 6, 0.9, 0, TAU); ctx.fill(); }
}

function drawTurretOld(ctx: CanvasRenderingContext2D, g: Game, key: 'tA' | 'tR' | 'tN', t: number) {
  const dots = (x: number, y: number, n: number) => {
    ctx.fillStyle = '#ffe27a';
    for (let i = 0; i < Math.min(n, 5); i++) { ctx.beginPath(); ctx.arc(x - 6 + i * 3, y + 9, 1.1, 0, TAU); ctx.fill(); }
  };
  const base = (x: number, y: number, top: string) => {
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 9, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a5263'; ctx.fillRect(x - 7, y - 4, 14, 7);
    ctx.fillStyle = top; ctx.beginPath(); ctx.ellipse(x, y - 4, 7, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a414e'; ctx.beginPath(); ctx.ellipse(x, y + 3, 7, 3, 0, 0, Math.PI); ctx.fill();
  };
  if (key === 'tA') {
    const p = TURRET_POS.tA, a = g.tAim.tA;
    base(p.x, p.y, '#6c7586');
    ctx.save(); ctx.translate(p.x, p.y - 6); ctx.rotate(a);
    ctx.fillStyle = '#b08a3e'; ctx.fillRect(-3, -2.5, 14, 5);
    ctx.fillStyle = '#e0c27a'; ctx.fillRect(9, -3, 3, 6);
    ctx.fillStyle = '#8a6a2c'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill();
    ctx.restore();
    dots(p.x, p.y, g.lv.tA);
  }
  if (key === 'tR') {
    const p = TURRET_POS.tR, a = g.tAim.tR;
    base(p.x, p.y, '#7a5a3a');
    ctx.save(); ctx.translate(p.x, p.y - 6); ctx.rotate(a);
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, 0); ctx.stroke();
    ctx.fillStyle = '#e8d9b0'; ctx.beginPath(); ctx.arc(12, 0, 3.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a08a5a'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(9, -3); ctx.lineTo(15, 3); ctx.moveTo(9, 3); ctx.lineTo(15, -3); ctx.stroke();
    ctx.restore();
    dots(p.x, p.y, g.lv.tR);
  }
  if (key === 'tN') {
    const p = TURRET_POS.tN, k = g.slamT > 0 ? Math.sin((g.slamT / 0.5) * Math.PI) : 0;
    base(p.x, p.y, '#5c6679');
    ctx.save(); ctx.translate(p.x, p.y - 10 + k * 5); ctx.rotate(Math.sin(t * 2) * 0.1);
    ctx.strokeStyle = '#2a2f3a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-4, -3); ctx.lineTo(4, -3); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 2, 6, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -7.5, 1.8, 0, TAU); ctx.stroke();
    ctx.restore();
    dots(p.x, p.y, g.lv.tN);
  }
}

/** Travesía: tu barco, con el farol en lo alto del mástil (donde estaría la linterna del faro). */
function drawPlayerShip(ctx: CanvasRenderingContext2D, t: number, hd = -Math.PI / 2, aim = hd) {
  const sp = boatSheet('jugador');
  if (sp) { drawPlayerShipSprite(ctx, sp, t, hd, aim); return; }
  const rock = Math.sin(t * 1.4) * 0.04;
  // dibujo por código (visto desde arriba): ahí sí se puede girar
  ctx.save(); ctx.rotate(hd + Math.PI / 2 + rock);
  ctx.fillStyle = 'rgba(0,10,25,.35)'; ctx.beginPath(); ctx.ellipse(3, 6, 19, 26, 0, 0, TAU); ctx.fill();
  // casco visto desde atrás y arriba
  const hull = new Path2D();
  hull.moveTo(0, -30); hull.quadraticCurveTo(17, -16, 15, 6); hull.quadraticCurveTo(13, 20, 0, 22); hull.quadraticCurveTo(-13, 20, -15, 6); hull.quadraticCurveTo(-17, -16, 0, -30);
  ctx.fillStyle = '#5a3a22'; ctx.fill(hull);
  ctx.save(); ctx.clip(hull);
  ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(0, -2, 11, 22, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,18,.6)'; ctx.lineWidth = 0.8;
  for (let x = -9; x <= 9; x += 3) { ctx.beginPath(); ctx.moveTo(x, -24); ctx.lineTo(x, 22); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#2f1d10'; ctx.lineWidth = 1.4; ctx.stroke(hull);
  // cajas en cubierta
  ctx.fillStyle = '#b08a52'; ctx.fillRect(-8, 6, 6, 6); ctx.fillRect(3, 8, 5, 5);
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 0.7; ctx.strokeRect(-8, 6, 6, 6); ctx.strokeRect(3, 8, 5, 5);
  // mástil, vela y farol
  ctx.strokeStyle = '#3b2a1c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, LAMP_Y + 6); ctx.stroke();
  const sw = Math.sin(t * 2) * 1.5;
  ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(-15, -34); ctx.quadraticCurveTo(0, -30 + sw, 15, -34); ctx.lineTo(13, -12); ctx.quadraticCurveTo(0, -8 + sw, -13, -12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9bfa6'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.strokeStyle = '#3b2a1c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-16, -34); ctx.lineTo(16, -34); ctx.stroke();
  ctx.restore();
}

/** Dibuja una imagen de la hoja: dirección (rumbo en radianes del juego) y cuadro de animación. */
function blitSheet(ctx: CanvasRenderingContext2D, sp: Sheet, heading: number, frame: number, k: number, dy = 0) {
  const dir = Math.round((((heading % TAU) + TAU) % TAU) / (TAU / sp.dirs)) % sp.dirs;
  const w = sp.px * k;
  ctx.drawImage(sp.img, (frame % sp.frames) * sp.px, dir * sp.px, sp.px, sp.px, -sp.ox * k, -sp.oy * k + dy, w, w);
}

/** Travesía: el barco visto desde atrás; el faro de la proa queda en LAMP_Y, de donde sale la luz. */
export function drawPlayerShipSprite(ctx: CanvasRenderingContext2D, sp: Sheet, t: number, hd = -Math.PI / 2, aim = hd) {
  // La estela la dibuja drawShipWake (queda en el agua); aquí la sombra y el barco en 3 capas (16 vistas del modelo 3D):
  // casco, y el cañón giratorio (con la vista de hacia dónde apunta, puesto en su base) delante o detrás del aparejo
  ctx.save();
  ctx.fillStyle = 'rgba(0,10,25,.35)'; ctx.beginPath(); ctx.ellipse(3, 6, 26, 19, 0, 0, TAU); ctx.fill();
  const k = sp.len / sp.ppu, fr = Math.floor(t * sp.fps);
  blitSheet(ctx, sp, hd, fr, k, BOAT.dy);
  const up = boatSheet('jugadorVelas'), gun = boatSheet('jugadorCanon');
  const drawGun = () => {
    if (!gun) return;
    const a = boatPt(BOAT.pivot, hd), b = boatPt(BOAT.pivot, aim);
    ctx.save(); ctx.translate(a.x - b.x, a.y - b.y); blitSheet(ctx, gun, aim, 0, gun.len / gun.ppu, BOAT.dy); ctx.restore();
  };
  const front = boatPt(BOAT.pivot, hd).z > 0; // con la proa hacia la cámara, el cañón queda delante del mástil
  if (!front) drawGun();
  if (up) blitSheet(ctx, up, hd, fr, up.len / up.ppu, BOAT.dy);
  if (front) drawGun();
  ctx.restore();
}

/** Escolta: barco de suministros con su barra de vida y la descarga. */
function drawSupplyShip(ctx: CanvasRenderingContext2D, s: Ship, t: number) {
  const h = s.phase === 'out' ? s.ang : s.ang + Math.PI;
  const sp = boatSheet('suministros');
  if (sp) {
    ctx.save(); ctx.translate(s.x, s.y + Math.sin(t * 1.5) * 0.8);
    ctx.fillStyle = 'rgba(0,10,25,.35)'; ctx.beginPath(); ctx.ellipse(2, 5, 26, 11, 0, 0, TAU); ctx.fill();
    const k = sp.len / sp.ppu, fr = Math.floor(t * sp.fps);
    blitSheet(ctx, sp, h, fr, k, 3);
    if (s.hitT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, s.hitT * 3); blitSheet(ctx, sp, h, fr, k, 3); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  } else {
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(h + Math.sin(t * 1.5) * 0.03);
  ctx.fillStyle = 'rgba(0,10,25,.35)'; ctx.beginPath(); ctx.ellipse(2, 3, 26, 11, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.moveTo(26, 0); ctx.quadraticCurveTo(16, -12, -20, -10); ctx.lineTo(-24, 0); ctx.lineTo(-20, 10); ctx.quadraticCurveTo(16, 12, 26, 0); ctx.fill();
  ctx.fillStyle = '#9a6a3c'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.quadraticCurveTo(12, -8, -17, -7); ctx.lineTo(-19, 0); ctx.lineTo(-17, 7); ctx.quadraticCurveTo(12, 8, 20, 0); ctx.fill();
  // carga: cajas, barriles y sacos de comida
  const crates: [number, number, string][] = [[-12, -3, '#c49a5c'], [-6, 2, '#b08a52'], [0, -3, '#c49a5c'], [6, 2, '#a8803e']];
  for (const [x, y, c] of crates) { ctx.fillStyle = c; ctx.fillRect(x - 2.5, y - 2.5, 5, 5); ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 0.6; ctx.strokeRect(x - 2.5, y - 2.5, 5, 5); }
  ctx.fillStyle = '#7a5434'; for (const [x, y] of [[-12, 4], [10, -3]]) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.ellipse(13, 3, 2.6, 2, 0, 0, TAU); ctx.fill();
  // vela
  ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.ellipse(3, 0, 3.5, 13, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3b2a1c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(3, -13); ctx.lineTo(3, 13); ctx.stroke();
  if (s.hitT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,120,100,${s.hitT * 3})`; ctx.beginPath(); ctx.ellipse(0, 0, 24, 11, 0, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  }
  // barra de vida y descarga
  const w = 46, x0 = s.x - w / 2, y0 = s.y - 30;
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x0 - 1, y0 - 1, w + 2, 6);
  const k = Math.max(0, s.hp / s.max);
  ctx.fillStyle = k > 0.5 ? '#35e0b0' : k > 0.25 ? '#ffd166' : '#ff5c7a'; ctx.fillRect(x0, y0, w * k, 4);
  if (s.phase === 'dock') {
    const u = 1 - s.t / MODE_RULES.escolta.unload;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x0 - 1, y0 + 6, w + 2, 4);
    ctx.fillStyle = '#8fe9ff'; ctx.fillRect(x0, y0 + 7, w * Math.min(1, u), 2);
    // cajas volando al muelle
    const p = (t * 1.3) % 1, bx = s.x + (0 - s.x) * p * 0.6, by = s.y + (0 - s.y) * p * 0.6 - Math.sin(p * Math.PI) * 14;
    ctx.fillStyle = '#c49a5c'; ctx.fillRect(bx - 2, by - 2, 4, 4);
  }
}

/** Travesía: barriles, restos de naufragios y cofres a la deriva (se recogen tocándolos). */
/** Adornos de la Bahía: tipo, posición y rumbo (0-7) fijos para que todos vean lo mismo.
 *  Las rocas con algas (deco-rocas) están horneadas pero fuera: de lejos parecen una criatura. */
/** Apagado: en partida estorba y confunde. Los sprites, modelos y el código quedan para usarlos de otra forma. */
const SHOW_DECO = false;
const BAHIA_DECO = [
  { k: 'muelle', x: -66, y: 30, d: 1 }, { k: 'nasa', x: -34, y: 62, d: 6 }, { k: 'bote', x: 128, y: 22, d: 5 },
  { k: 'boya', x: -152, y: 64, d: 0 },
  { k: 'boya', x: 146, y: -92, d: 3 }, { k: 'red', x: -96, y: 112, d: 4 },
];
function drawDeco(ctx: CanvasRenderingContext2D, d: { k: string; x: number; y: number; d: number }, t: number) {
  const sp = decoSheet(d.k);
  if (!sp) return;
  const bob = Math.sin(t * 1.3 + d.x) * (d.k === 'muelle' || d.k === 'rocas' ? 0 : 0.8);
  ctx.save(); ctx.translate(d.x, d.y + bob);
  ctx.fillStyle = 'rgba(0,10,25,.28)'; ctx.beginPath(); ctx.ellipse(1, 3, sp.len * 0.42, sp.len * 0.22, 0, 0, TAU); ctx.fill();
  if (d.k === 'rocas') {
    // Espuma que rompe en la base: así se lee como arrecife y no como una criatura
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.45 + i * 0.5 + d.x * 0.01) % 1;
      ctx.strokeStyle = `rgba(230,245,255,${(1 - ph) * 0.45})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 5, sp.len * (0.4 + ph * 0.18), sp.len * (0.2 + ph * 0.09), 0, 0, TAU); ctx.stroke();
    }
  }
  blitSheet(ctx, sp, (d.d / sp.dirs) * TAU, Math.floor(t * sp.fps + d.x * 0.05), sp.len / sp.ppu);
  ctx.restore();
}

/** Travesía: espuma dorada (experiencia), minas de popa y el escudo de olas listo. */
function drawTvExtras(ctx: CanvasRenderingContext2D, g: Game, t: number) {
  for (const o of g.orbs) {
    const r = o.v > 2 ? 4.2 : 3, pul = 0.7 + 0.3 * Math.sin(t * 6 + o.id);
    const gr = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r * 3);
    gr.addColorStop(0, `rgba(255,230,140,${0.55 * pul})`); gr.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(o.x, o.y, r * 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffc94a'; ctx.beginPath(); ctx.arc(o.x + r * 0.25, o.y + r * 0.25, r * 0.55, 0, TAU); ctx.fill();
  }
  for (const m of g.tvMines) {
    const bob = Math.sin(t * 3 + m.id) * 1.2, blink = Math.sin(t * 8 + m.id) > 0.3;
    ctx.save(); ctx.translate(m.x, m.y + bob);
    ctx.strokeStyle = 'rgba(225,242,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 3, 9, 4, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#2b3442'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1a2029'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); ctx.lineTo(Math.cos(a) * 7.5, Math.sin(a) * 7.5); ctx.stroke(); }
    ctx.fillStyle = blink ? (g.tvf.fireTrail ? '#ff7a2a' : '#7fe6ff') : '#44505f'; ctx.beginPath(); ctx.arc(0, -1.5, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  if (g.tvf.shield && g.tvShieldT <= 0 && g.tv && g.tv.phase !== 'turn') {
    // Escudo de olas listo: un aro suave de agua alrededor del barco
    const a = 0.25 + 0.12 * Math.sin(t * 3);
    ctx.strokeStyle = `rgba(127,230,255,${a})`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 2, 40, 26, 0, 0, TAU); ctx.stroke();
  }
}
/** Cajas de la carga en la cubierta: se ven caer de una en una cuando el barco recibe golpes fuertes. */
const CRATE_AT = [[-0.045, 0.06], [0.045, 0.06], [-0.045, -0.04], [0.045, -0.04], [-0.045, -0.14], [0.045, -0.14]];
function drawDeckCrates(ctx: CanvasRenderingContext2D, g: Game, t: number) {
  const tv = g.tv!, n = Math.min(g.cargo, CRATE_AT.length), s = 5.2;
  const pts = CRATE_AT.slice(0, n).map(([x, z]) => boatPt([x, 0.14, z], tv.heading)).sort((a, b) => a.y - b.y);
  const bob = Math.sin(t * 1.4) * 0.6;
  for (const p of pts) {
    const x = p.x - s / 2, y = p.y - s + bob;
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x, y + s * 0.45, s, s * 0.7);
    ctx.fillStyle = '#c29a5e'; ctx.fillRect(x, y, s, s * 0.55);
    ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 0.7; ctx.strokeRect(x, y, s, s * 1.15);
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.55); ctx.lineTo(x + s, y + s * 0.55); ctx.stroke();
  }
}
function drawPickup(ctx: CanvasRenderingContext2D, p: Pickup, t: number) {
  const bob = Math.sin(t * 2.4 + p.id) * 1.5;
  ctx.save(); ctx.translate(p.x, p.y + bob);
  ctx.strokeStyle = `rgba(255,226,140,${0.45 + 0.3 * Math.sin(t * 4 + p.id)})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 3, 15, 8, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(225,242,255,.4)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 4, 11, 5, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  const sp = p.kind === 'caja' ? null : boatSheet(p.kind);
  if (p.kind === 'caja') {
    // Caja de la carga flotando (se recupera pasando por encima)
    ctx.rotate(Math.sin(t * 1.3 + p.id) * 0.25);
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-6, -1, 12, 7);
    ctx.fillStyle = '#c29a5e'; ctx.fillRect(-6, -6, 12, 6);
    ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 1; ctx.strokeRect(-6, -6, 12, 12);
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, 6); ctx.stroke();
  } else if (sp) {
    const k = sp.len / sp.ppu;
    blitSheet(ctx, sp, t * 0.35 + p.id * 1.7, Math.floor(t * sp.fps + p.id), k, 3);
  } else if (p.kind === 'barril') {
    ctx.rotate(0.5 + Math.sin(t + p.id) * 0.2);
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3b2a1c'; ctx.lineWidth = 1.4;
    for (const x of [-5, 5]) { ctx.beginPath(); ctx.moveTo(x, -5.5); ctx.lineTo(x, 5.5); ctx.stroke(); }
    ctx.fillStyle = '#b07a44'; ctx.beginPath(); ctx.ellipse(-1, -2, 5, 2, 0, 0, TAU); ctx.fill();
  } else if (p.kind === 'restos') {
    ctx.rotate(Math.sin(t * 0.7 + p.id) * 0.3);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(-11, -3, 22, 4); ctx.save(); ctx.rotate(0.7); ctx.fillRect(-8, -2, 16, 3.5); ctx.restore();
    ctx.fillStyle = '#d9cdb4'; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(6, -9); ctx.lineTo(7, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b08a52'; ctx.fillRect(2, 1, 5, 5);
  } else {
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(-8, -5, 16, 10);
    ctx.fillStyle = '#9a6430'; ctx.fillRect(-8, -7, 16, 4);
    ctx.fillStyle = '#ffd27a'; ctx.fillRect(-8, -1, 16, 1.6); ctx.fillRect(-1.5, -3, 3, 4);
  }
  ctx.restore();
}

function drawBoat(ctx: CanvasRenderingContext2D, now: number) {
  const x = ((now * 16) % 760) - 380, y = 58 + Math.sin(now * 1.2) * 2, rock = Math.sin(now * 1.6) * 0.06;
  ctx.strokeStyle = 'rgba(220,240,255,.25)'; ctx.lineWidth = 1.5;
  for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.ellipse(x - i * 14, y + 6, 6 + i * 3, 2 + i, 0, 0, TAU); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rock);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(2, 7, 20, 4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6b3f22'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(20, 0); ctx.lineTo(14, 7); ctx.lineTo(-14, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5530'; ctx.fillRect(-18, -1, 38, 2.5);
  ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
  ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(1, -28); ctx.quadraticCurveTo(14 + Math.sin(now * 2) * 2, -16, 1, -3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9cdb4'; ctx.beginPath(); ctx.moveTo(-1, -24); ctx.lineTo(-12, -4); ctx.lineTo(-1, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(12, -3, 1.4, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawWeather(ctx: CanvasRenderingContext2D, zone: Zone, vw: number, vh: number, now: number, storm = false) {
  if (storm) {
    // Ruta de tormenta (Travesía): cielo más oscuro y lluvia fuerte en diagonal
    ctx.fillStyle = 'rgba(8,12,26,.22)'; ctx.fillRect(0, 0, vw, vh);
    ctx.strokeStyle = 'rgba(200,222,255,.3)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 170; i++) {
      const s = 0.7 + hash(i) * 0.9;
      const y = ((hash(i + 200) + now * 1.5 * s) % 1) * vh;
      const x = ((hash(i + 400) + now * 0.18 * s) % 1) * vw;
      ctx.moveTo(x, y); ctx.lineTo(x - 9 * s, y + 20 * s);
    }
    ctx.stroke();
    return;
  }
  if (zone.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,215,255,.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const s = 0.6 + hash(i) * 0.9;
      const y = ((hash(i + 200) + now * 0.9 * s) % 1) * vh;
      const x = ((hash(i + 400) + now * 0.06 * s) % 1) * vw;
      ctx.moveTo(x, y); ctx.lineTo(x - 4 * s, y + 14 * s);
    }
    ctx.stroke();
  } else if (zone.weather === 'snow') {
    ctx.fillStyle = 'rgba(240,248,255,.8)';
    for (let i = 0; i < 80; i++) {
      const s = 0.4 + hash(i) * 0.8;
      const y = ((hash(i + 200) + now * 0.12 * s) % 1) * vh;
      const x = (((hash(i + 400) + Math.sin(now * 0.8 + i) * 0.02) % 1) + 1) % 1 * vw;
      ctx.beginPath(); ctx.arc(x, y, 0.8 + s * 1.6, 0, TAU); ctx.fill();
    }
  } else {
    for (let i = 0; i < 70; i++) {
      const s = 0.4 + hash(i) * 0.8;
      const y = ((hash(i + 200) + now * 0.05 * s) % 1) * vh;
      const x = (((hash(i + 400) + now * 0.02 * s + Math.sin(now + i) * 0.01) % 1) + 1) % 1 * vw;
      const hot = i % 5 === 0;
      ctx.fillStyle = hot ? `rgba(255,140,60,${0.5 + 0.4 * Math.sin(now * 5 + i)})` : 'rgba(170,160,150,.45)';
      ctx.fillRect(x, y, hot ? 2 : 1.6, hot ? 2 : 1.6);
    }
  }
}

/* ---------- Iluminación ---------- */
let lm: HTMLCanvasElement | null = null;
let lctx: CanvasRenderingContext2D | null = null;
let LM_RES = 0.5;
const AMBIENT: Record<string, string> = {
  none: 'rgb(112,126,162)', ice: 'rgb(140,156,186)', lava: 'rgb(140,104,96)', dark: 'rgb(24,22,44)',
};

function lighting(ctx: CanvasRenderingContext2D, g: Game | null, zone: Zone, vw: number, vh: number, dpr: number, cam: { x: number; y: number; s: number }, lamp: number, now: number) {
  LM_RES = quality === 2 ? 0.5 : quality === 1 ? 0.33 : 0.25;
  const W = Math.max(1, Math.round(vw * LM_RES)), H = Math.max(1, Math.round(vh * LM_RES));
  if (!lm) { lm = document.createElement('canvas'); lctx = lm.getContext('2d'); }
  if (!lctx) return;
  if (lm.width !== W || lm.height !== H) { lm.width = W; lm.height = H; }
  const c = lctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = inBay(g) ? 'rgb(153,177,201)' : g || zone.mech === 'dark' ? AMBIENT[zone.mech] : AMBIENT.none;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  c.setTransform(LM_RES * cam.s, 0, 0, LM_RES * cam.s, LM_RES * cam.x, LM_RES * cam.y);
  const light = (x: number, y: number, r: number, rgb: string, a: number) => {
    if (a <= 0.01) return;
    c.fillStyle = radial(c, x, y, r, [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const pulse = 0.85 + 0.15 * Math.sin(now * 6);
  const costa = !!g && g.mode === 'costa';
  if (costa) {
    // Luz de luna difusa sobre el mar y la muralla
    light(0, -150, 330, '120,150,215', 0.4); light(-170, -70, 220, '110,140,205', 0.3); light(170, -70, 220, '110,140,205', 0.3); light(0, 20, 300, '150,160,190', 0.35);
    // Antorchas entre los huecos y luz en cada arma abierta
    if (paintedCosta()) {
      for (const tx of PAINT_TORCHES) light(tx, PAINT_TORCH_Y, 64, '255,176,96', 0.62 + 0.12 * Math.sin(now * 9 + tx));
      for (const sd of [-1, 1]) light(sd * 215, 38, 34, '255,200,130', 0.5);
      for (const [lx, ly] of PAINT_LIGHTS) light(lx, ly, 40, '255,200,120', 0.55 + 0.08 * Math.sin(now * 5 + lx));
    } else {
    for (const h of COSTA_HOUSES) for (const wx of [-0.22, 0.22]) light(h.x + wx * h.w, h.y - h.h * 0.45, 26, '255,200,120', 0.55);
    for (const lx of COSTA_LAMPS) light(lx, 30, 40, '255,210,140', 0.6);
    for (const sd of [-1, 1]) light(sd * 214, -40, 40, '255,200,130', 0.5);
    for (const x of COSTA.slotX) for (const dx of [26, -26]) if (Math.abs(x + dx) < 190 && (x + dx) % 52 !== 0) light(x + dx, -8, 46, '255,176,96', 0.5 + 0.12 * Math.sin(now * 9 + x + dx));
    }
    for (const s of g!.slots) {
      if (!s.open) continue;
      light(s.x, -12, s.w === 'luz' ? 80 : 46, s.w === 'luz' ? '255,236,170' : '255,200,140', s.w === 'luz' ? 0.8 : 0.4);
      if (s.fire > 0) light(s.x + Math.cos(s.aim) * 16, -8 + Math.sin(s.aim) * 16, 52, '255,190,110', s.fire * 4);
    }
  } else if (g?.tv) {
    const lit = 1 - view.dim, tv = g.tv;
    light(0, -4, 120, '255,210,150', 0.6 * lit); light(0, 0, 280, '130,150,205', 0.28 * lit);
    if (tv.lh) {
      // Linterna del faro, ventanas y farol del muelle (posiciones del modelo)
      const lp = tvfPt(TVF.lamp), pl = tvfPt(TVF.pierLamp);
      light(tv.lh.x, tv.lh.y - 40, 170, '190,205,255', 0.35 * lit);
      light(tv.lh.x + lp.x, tv.lh.y + lp.y, 90, '255,225,140', 0.8 * lit);
      light(tv.lh.x - 20, tv.lh.y - 30, 60, '255,210,130', 0.45 * lit);
      light(tv.lh.x + pl.x, tv.lh.y + pl.y, 50, '255,215,130', 0.6 * lit);
    }
    if (tv.dock) light(tv.dock.x, tv.dock.y + tv.dock.h * 0.7, tv.dock.w * 0.6, '255,200,130', 0.5 * lit);
    if (tv.gal) {
      const gl = tv.gal, L = GALEON.L;
      light(gl.x, gl.y - L * 0.15, 190, '255,190,120', 0.38 * lit);
      // Farol y ventanales de popa
      light(gl.x - gl.dir * L * 0.52, gl.y - L * 0.2, 70, '255,215,130', 0.55 * lit);
      if (gl.pose === 1) for (let i = 0; i < 6; i++) { const m = galMuzzle(i, gl.dir); light(gl.x + m.x, gl.y + m.y, 34, '255,160,70', 0.5 * lit); }
    }
    for (const b of g.bolts) if (b.kind === 'cball') light(b.x, b.y, 22, '255,170,90', 0.45);
  } else {
  const lit = 1 - view.dim;
  light(0, LAMP_Y, 150, '255,214,150', 0.75 * pulse * lit);
  light(0, 0, 95, '255,200,150', 0.35 * lit);
  if (g && zone.mech === 'dark') light(0, 0, g.range * 0.95, '90,80,140', 0.35);
  // cono del haz
  c.save();
  c.translate(0, LAMP_Y);
  c.rotate(lamp);
  const bg = c.createLinearGradient(0, 0, 330, 0);
  bg.addColorStop(0, `rgba(255,232,170,${0.85 * lit})`); bg.addColorStop(1, 'rgba(255,232,170,0)');
  c.fillStyle = bg;
  c.beginPath(); c.moveTo(0, -6); c.lineTo(330, -78); c.lineTo(330, 78); c.lineTo(0, 6); c.closePath(); c.fill();
  c.restore();
  }
  if (g) {
    for (const b of g.bolts) if (b.kind === 'light') light(b.x, b.y, b.crit ? 46 : 30, b.crit ? '255,210,90' : BEAM, 0.55);
    for (const s of g.eshots) light(s.x, s.y, 32, '90,240,150', 0.55);
    for (const s of g.slots) if (s.on) { light(s.tx, s.ty, 60, '255,236,170', 0.7); }
    for (const sh of g.shells) { const p = g.shellPos(sh); light(p.x, p.y - p.h, 30, '255,160,70', 0.5); }
    for (const f of g.fireballs) { if (f.ball || f.t < 0) continue; const p = g.fireballPos(f); light(p.x, p.y - p.h, 40, '255,140,50', 0.6); }
    for (const p of g.pickups) light(p.x, p.y, 30, '255,220,140', 0.4);
    for (const o of g.orbs) light(o.x, o.y, 16, '255,220,120', 0.55);
    if (g.ship && g.ship.phase !== 'gap') light(g.ship.x, g.ship.y, 46, '255,220,160', 0.45);
    if (g.fleet) { light(g.fleet.x, g.fleet.y, 60, '255,214,150', 0.55); if (g.fleet.fire > 0) light(g.fleet.x, g.fleet.y, 90, '255,190,110', g.fleet.fire * 3); }
    for (const e of g.enemies) {
      if (e.type === 'angler') { const aa = Math.atan2(-e.y, -e.x); light(e.x + Math.cos(aa) * 16, e.y + Math.sin(aa) * 16 - 8, 34, '94,231,255', 0.55); }
      else if (e.type === 'firefish' || e.type === 'lavacrab' || e.type === 'volturtle') light(e.x, e.y, e.type === 'volturtle' ? 34 : 26, '255,120,40', 0.4);
      else if (e.type === 'seahorse') light(e.x, e.y, 22, '126,240,192', 0.3);
      else if (e.kr && e.type === 'boss' && e.kr.sub <= 0) {
        // Jefe épico: luz propia para que se vea entero (el Leviatán brilla como criatura del fondo; más fuerte en mundos oscuros)
        const dark = zone.mech === 'dark', lev = e.kr.kind === 'leviatan';
        const W = e.r * 3.5, cy = e.y - W * 0.28;
        light(e.x, cy, W * (lev ? 0.95 : 0.75), lev ? '150,130,255' : '200,210,255', (lev ? 0.75 : 0.35) + (dark ? 0.2 : 0));
        if (lev) { for (const sx of [-1, 1]) light(e.x + sx * W * 0.16, cy - W * 0.05, W * 0.22, '120,255,220', 0.6); }
      } else if (e.type === 'bpart' && e.bp?.kind === 'lure') light(e.x, e.y - 14, 70, '140,255,230', 0.7);
    }
    for (const h of g.hazards) light(h.x, h.y, h.r * 2.2, '255,110,40', 0.35 + 0.35 * (1 - h.t / 1.3));
    for (const m of g.marks) if (m.t >= 0) light(m.x, m.y, m.r * 2, m.boss ? '255,220,140' : '200,210,255', 0.3 + 0.45 * (1 - m.t / m.max));
    for (const k of g.kelp) if (k.burn > 0) light(k.x, k.y, k.r * 2.4, '255,140,60', 0.5 * k.burn);
    for (const o of g.enemies) if (!o.dead && o.bp?.kind === 'orb') light(o.x, o.y, 46, '150,220,255', 0.55);
    for (const f of g.fx) {
      const k = f.t / f.max;
      if (f.kind === 'boom') light(f.x, f.y, (f.r || 40) * 2.4, '255,150,60', k);
      else if (f.kind === 'nova') light(0, LAMP_Y * 0.5, 260, '255,240,180', k * 0.9);
      else if (f.kind === 'strike') light(f.x, f.y, 90, '200,220,255', k);
      else if (f.kind === 'ring') light(f.x, f.y, 120, '255,200,140', k * 0.4);
      else if (f.kind === 'slam') light(f.x, f.y, (f.r || 80), '255,220,170', k * 0.25);
      else if (f.kind === 'zap') { const tx = f.tx ?? 0, ty = f.ty ?? 0; for (const p of [0, 0.5, 1]) light(f.x + (tx - f.x) * p, f.y + (ty - f.y) * p, 55, '120,255,190', k * 0.8); }
      else if (f.kind === 'sting') light(f.x, f.y, 40, '210,140,255', k * 0.6);
      else if (f.kind === 'wreck') light(f.x, f.y, (f.r || 16) * (f.c === 'big' ? 5 : 4), '255,140,50', 0.7 * k);
    }
    for (const e of g.enemies) {
      if (e.burnT > 0) light(e.x, e.y, e.r * 3, '255,130,40', 0.45);
      if (SHIP_SET.has(e.type) && e.hp < e.max * 0.34) light(e.x, e.y - e.r * 0.3, e.r * 2.6, '255,140,50', 0.35 + 0.1 * Math.sin(now * 11 + e.id));
      if (e.elite) light(e.x, e.y, e.r * 3, '255,210,120', 0.3);
      if (e.type === 'jelly' || e.type === 'mini') light(e.x, e.y, e.r * 3, '200,120,255', 0.28);
      if (e.type === 'eel' && e.chargeT > 0) light(e.x, e.y, 50, '100,255,180', 0.8 * (1 - e.chargeT / 0.5));
    }
    if (g.lightning > 0) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = `rgba(200,215,255,${Math.min(0.9, g.lightning * 2.4)})`;
      c.fillRect(0, 0, W, H);
    }
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(lm, 0, 0, vw, vh);
  ctx.globalCompositeOperation = 'source-over';
}

/** Polvo y gotas brillando dentro del haz. */
function beamDust(ctx: CanvasRenderingContext2D, lamp: number, now: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(0, LAMP_Y);
  ctx.rotate(lamp);
  for (let i = 0; i < 34; i++) {
    const d = (hash(i) * 280 + now * (10 + hash(i + 3) * 14)) % 280 + 20;
    const off = (hash(i + 9) - 0.5) * d * 0.42 + Math.sin(now * 1.5 + i) * 3;
    const a = (1 - d / 300) * (0.35 + 0.35 * Math.sin(now * 3 + i * 1.7));
    if (a <= 0) continue;
    ctx.fillStyle = `rgba(255,240,200,${a})`;
    ctx.fillRect(d, off, 1.6, 1.6);
  }
  ctx.restore();
}

/** Destello de lente en la linterna. */
function flare(ctx: CanvasRenderingContext2D, now: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const p = 0.8 + 0.2 * Math.sin(now * 6);
  for (const [w, h, a] of [[70, 1.6, 0.55], [26, 1, 0.4]] as const) {
    const lg = ctx.createLinearGradient(-w, 0, w, 0);
    lg.addColorStop(0, 'rgba(255,230,170,0)'); lg.addColorStop(0.5, `rgba(255,240,200,${a * p})`); lg.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-w, LAMP_Y - h / 2, w * 2, h);
  }
  ctx.fillStyle = radial(ctx, 0, LAMP_Y, 9, [[0, `rgba(255,255,240,${0.95 * p})`], [1, 'rgba(255,240,200,0)']]);
  ctx.beginPath(); ctx.arc(0, LAMP_Y, 9, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(255,210,150,${0.18 * p})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, LAMP_Y, 16 + Math.sin(now * 2) * 1.5, 0, TAU); ctx.stroke();
  ctx.restore();
}

/** Banco de kelp (mar 6): mancha oscura con hojas que se mecen; ardiendo, se encoge entre brasas. */
function drawKelp(ctx: CanvasRenderingContext2D, k: { x: number; y: number; r: number; burn: number }, now: number) {
  const burn = k.burn > 0 ? 1 - k.burn / 1.1 : 0, R = k.r * (1 - burn * 0.8), sd = k.x * 0.13 + k.y * 0.07;
  ctx.save(); ctx.translate(k.x, k.y);
  ctx.fillStyle = `rgba(14,48,28,${0.55 * (1 - burn)})`;
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.72, 0, 0, TAU); ctx.fill();
  ctx.lineCap = 'round';
  const n = Math.round(k.r / 4.5);
  for (let i = 0; i < n; i++) {
    const a = hash(i + sd) * TAU, d = Math.sqrt(hash(i * 3 + sd)) * R * 0.85, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.72;
    const L = 9 + hash(i * 7 + sd) * 9, sw = Math.sin(now * 1.6 + i * 1.3) * 4;
    ctx.strokeStyle = burn > 0 ? `rgba(255,${140 - burn * 80},60,${1 - burn})` : i % 3 ? 'rgba(84,150,70,.85)' : 'rgba(150,190,80,.85)';
    ctx.lineWidth = 3.2 - (i % 3) * 0.6;
    ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.quadraticCurveTo(x + sw, y - L * 0.5, x + sw * 1.6, y - L); ctx.stroke();
  }
  if (burn > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(ctx, 0, 0, k.r, [[0, `rgba(255,170,70,${0.5 * (1 - burn)})`], [1, 'rgba(255,90,30,0)']]);
    ctx.beginPath(); ctx.arc(0, 0, k.r, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}
/** Rayo marcado (mar 7): círculo que se llena hasta que cae el rayo; los del jefe, más fuertes. */
function drawMark(ctx: CanvasRenderingContext2D, m: { x: number; y: number; r: number; t: number; max: number; boss?: boolean }, now: number) {
  if (m.t < 0) return;
  const k = 1 - m.t / m.max, pulse = 0.5 + 0.5 * Math.sin(now * 16);
  ctx.save(); ctx.translate(m.x, m.y);
  const c = m.boss ? '255,215,120' : '200,212,255';
  ctx.fillStyle = `rgba(${c},${0.08 + 0.22 * k})`;
  ctx.beginPath(); ctx.ellipse(0, 0, m.r, m.r * 0.62, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${c},${0.55 + 0.4 * pulse})`; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, 0, m.r, m.r * 0.62, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = `rgba(${c},${0.35 + 0.4 * k})`;
  ctx.beginPath(); ctx.ellipse(0, 0, m.r * k, m.r * 0.62 * k, 0, 0, TAU); ctx.fill();
  // rayo pequeño en el centro
  ctx.fillStyle = `rgba(255,255,255,${0.7 + 0.3 * pulse})`;
  ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(-5, 1); ctx.lineTo(0, 1); ctx.lineTo(-3, 10); ctx.lineTo(6, -3); ctx.lineTo(1, -3); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Gaviotas en la pantalla de inicio. */
function drawGulls(ctx: CanvasRenderingContext2D, now: number) {
  ctx.strokeStyle = 'rgba(235,240,250,.85)';
  ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const sp = 14 + i * 3, x = ((now * sp + i * 170) % 620) - 310, y = -130 + i * 22 + Math.sin(now * 0.8 + i * 2) * 8;
    const flap = Math.sin(now * (6 + i) + i) * 3.5, s = 0.8 + hash(i) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y - flap * s); ctx.quadraticCurveTo(x - 3 * s, y - 3 * s, x, y);
    ctx.quadraticCurveTo(x + 3 * s, y - 3 * s, x + 7 * s, y - flap * s);
    ctx.stroke();
  }
}

/** Dibuja una criatura desde su hoja de sprites: fila = dirección (16), columna = cuadro de animación. */
/** Contacto de las criaturas con la superficie. Conserva la pose y sus 16 orientaciones. */
function drawBayBody(ctx: CanvasRenderingContext2D, e: Enemy, sh: Sheet, t: number, time: number,
                     sx:number, sy:number, k:number, born:number, detail:number, sink = 0, flash = 0) {
  const p = contacts[e.type]!, r = e.r, pulse = Math.sin(t*p.pulse), S = SEA;
  const swell = tide(e.x,e.y,time,S)*Math.min(1.25,S.amp);
  const line = r*(p.line + p.depth*S.depth*pulse + .11*swell);
  const deep = !p.width;
  const alpha = ctx.globalAlpha;
  const shift = deep ? r*(.22*S.depth + p.depth*S.depth*pulse + .12*swell) : r*.055*swell;
  const x = -sh.ox*k, y = -sh.oy*k + shift + sink, w = sh.px*k;
  const jelly = e.type === 'jelly' || e.type === 'mini';
  ctx.save();
  if (jelly) {
    ctx.globalAlpha = alpha*(.42 + .14*pulse);
    ctx.globalCompositeOperation = 'lighter';
    blit(ctx, sprite('bay-medusa',32,c=>{
      c.fillStyle=radial(c,0,-6,26,[[0,'#c780eb'],[.55,'#653ab7'],[1,'rgba(45,100,203,0)']]);
      c.fillRect(-32,-32,64,64);
    }),r*2.3);
    ctx.globalCompositeOperation = 'source-over';
  }
  // Las franjas refractadas se toman del mismo cuadro, sin leer los píxeles de la GPU.
  ctx.globalAlpha = alpha*Math.min(1,(p.opacity + .055*swell)*(deep ? S.clear : 1));
  const start = deep ? 0 : Math.max(0,Math.min(1,(line-y-r*.15)/w));
  const bands = detail === 2 ? 4 : detail === 1 ? 2 : 1; // fase 4: una franja menos por nivel (casi no se nota y ahorra dibujos)
  for (let i=0; i<bands && start<1; i++) {
    const u = start+(1-start)*i/bands, h = (1-start)/bands;
    const dx = bands===1 ? 0 : Math.sin(t*3.6+i*1.7)*Math.min(r*.09,1.35);
    ctx.drawImage(sh.img,sx,sy+u*sh.px,sh.px,h*sh.px,x+dx,y+u*w,w,h*w+.18);
  }
  ctx.globalAlpha = alpha;
  // Bajo el haz del faro, lo que nada sumergido se enciende: la luz entra al agua y lo saca de la penumbra
  const bl = deep && BEAM_ON > 0 ? BEAM_ON * beamLight(e.x, e.y, BEAM_A, LAMP_Y) * born : 0;
  if (bl > 0.03) {
    ctx.globalCompositeOperation = 'lighter';
    if (detail > 0) {
      ctx.globalAlpha = alpha * bl * 0.4;
      blit(ctx, sprite('bay-haz', 32, c => {
        c.fillStyle = radial(c, 0, 0, 30, [[0, 'rgba(255,240,200,1)'], [0.45, 'rgba(255,225,160,.45)'], [1, 'rgba(255,220,150,0)']]);
        c.fillRect(-32, -32, 64, 64);
      }), r * 2.4);
    }
    ctx.globalAlpha = alpha * bl * 0.55 * (deep ? S.clear : 1);
    ctx.drawImage(sh.img, sx, sy, sh.px, sh.px, x, y, w, w);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
  }
  if (!deep) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+w,y);
    for(let i=8;i>=0;i--) {
      const xx = x+w*i/8;
      ctx.lineTo(xx,line + Math.sin(xx*.27+time*3+e.id)*r*.085);
    }
    ctx.closePath(); ctx.clip();
    ctx.drawImage(sh.img,sx,sy,sh.px,sh.px,x,y,w,w);
    ctx.restore();
  }
  const fl = Math.max(e.hitT>0 ? Math.min(1,e.hitT*6) : 0, flash);
  if (fl>0) {
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=alpha*fl;
    ctx.drawImage(sh.img,sx,sy,sh.px,sh.px,x,y,w,w);
    ctx.globalCompositeOperation='source-over';
  }
  // Los reflejos se deslizan por encima de la silueta. Sin anillos bajo los pies.
  ctx.lineCap='round';
  const rx = r*(deep ? .82 : p.width);
  const cy = deep ? r*(-.55+.26*swell) : line;
  ctx.lineWidth=Math.max(.8,r*.1);
  ctx.strokeStyle=deep?S.rimDeep:S.rimTop;
  ctx.globalAlpha=alpha*(deep ? .32 : .74)*(e.type === 'eel' ? (.5+.5*pulse) : 1);
  ctx.beginPath();
  ctx.moveTo(-rx,cy); ctx.quadraticCurveTo(-rx*.65,cy+r*.2,-rx*.15,cy+r*.13);
  ctx.moveTo(rx*.24,cy+r*.12); ctx.quadraticCurveTo(rx*.72,cy+r*.14,rx,cy-r*.07);
  ctx.stroke();
  if (detail && deep) {
    for(let i=0;i<=detail;i++) {
      const a=(t*.78+i*.37)%1;
      ctx.globalAlpha=alpha*.72*(1-a);
      ctx.beginPath(); ctx.arc(r*(.85+.21*Math.sin(a*5+i)),r*(-.24-1.65*a),.52+a*.86,0,TAU); ctx.stroke();
    }
  } else if (detail && born===1 && e.type !== 'eel') {
    const a=(time*.82+e.id*.39)%1;
    ctx.globalAlpha=alpha*.38*(1-a);
    ctx.beginPath(); ctx.ellipse(0,cy,rx*(1.1+a*.78),r*(.28+.43*a),0,.28,2.75); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- Animación por especie (anim.ts): golpes, avisos, apariciones y muertes ---------- */
const POSE = newPose(), FPOSE = newPose();
/** Mar con profundidad de este cuadro (lo fija draw()). */
let SEA: Sea = SEAS.bahia;
/** Último golpe de cada criatura: `hitT` salta a 0.12 en cada impacto; aquí se anota cuándo y de qué fuente. */
const hitMemo = new WeakMap<Enemy, { h: number; hit: Hit | null }>();
function hitOf(e: Enemy, now: number): Hit | null {
  let m = hitMemo.get(e);
  if (!m) { m = { h: 0, hit: null }; hitMemo.set(e, m); }
  if (e.hitT > m.h + 1e-4) m.hit = { t0: now, src: e.src || 'beam' };
  m.h = e.hitT;
  return m.hit;
}
const JOLT = { x: 0, y: 0 };
function bossJolt(e: Enemy, now: number) {
  JOLT.x = JOLT.y = 0;
  const h = hitOf(e, now);
  if (!h) return JOLT;
  const k = 1 - (now - h.t0) / 0.22;
  if (k <= 0 || k > 1) return JOLT;
  const d = Math.hypot(e.x, e.y) || 1, m = h.src === 'turret' ? 3 : h.src === 'area' ? 2.2 : h.src === 'tap' ? 1.6 : 0.8;
  JOLT.x = (e.x / d) * m * k + (h.src === 'area' ? Math.sin(now * 80) * 1.5 * k : 0);
  JOLT.y = (e.y / d) * m * k + (h.src === 'tap' ? 1.2 * k : 0);
  return JOLT;
}
/** Brillos que acompañan la postura: aviso de ataque, aro de aparición y tinte de quemado o escarcha. */
function poseExtras(ctx: CanvasRenderingContext2D, e: Enemy, P: Pose, sp: { tell: string }, a: number, t: number) {
  const r = e.r;
  if (P.tell > 0.02) {
    // el aviso nace en la boca, el señuelo o las pinzas (delante del cuerpo)
    const hx = Math.cos(a) * r * (e.type === 'angler' ? 0.5 : 0.85), hy = Math.sin(a) * r * 0.55 - r * (e.type === 'angler' ? 1.05 : 0.45);
    ctx.save(); ctx.translate(hx, hy);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= P.tell * (0.65 + 0.35 * Math.sin(t * 22));
    blit(ctx, sprite('tell:' + sp.tell, 16, c => { c.fillStyle = radial(c, 0, 0, 16, [[0, `rgba(255,255,255,.95)`], [0.25, `rgba(${sp.tell},.8)`], [1, `rgba(${sp.tell},0)`]]); c.fillRect(-16, -16, 32, 32); }), r * (0.7 + 0.5 * P.tell));
    ctx.restore();
  }
  if (P.tint && P.tintK > 0.02) {
    ctx.save(); ctx.translate(0, -r * 0.35);
    if (P.tint === 1) { // quemado: brasa que titila y hollín
      ctx.globalAlpha *= P.tintK * 0.8;
      blit(ctx, sprite('soot', 16, c => { c.fillStyle = radial(c, 0, 0, 16, [[0, 'rgba(20,12,8,.7)'], [1, 'rgba(20,12,8,0)']]); c.fillRect(-16, -16, 32, 32); }), r * 1.6);
      ctx.globalCompositeOperation = 'lighter';
      blit(ctx, sprite('ember', 16, c => { c.fillStyle = radial(c, 0, 0, 16, [[0, 'rgba(255,170,70,.75)'], [1, 'rgba(255,80,20,0)']]); c.fillRect(-16, -16, 32, 32); }), r * (1.3 + 0.2 * Math.sin(t * 17)));
    } else { // escarcha: velo frío
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= P.tintK;
      blit(ctx, sprite('frost', 16, c => { c.fillStyle = radial(c, 0, 0, 16, [[0, 'rgba(200,235,255,.6)'], [1, 'rgba(160,210,255,0)']]); c.fillRect(-16, -16, 32, 32); }), r * 1.7);
    }
    ctx.restore();
  }
  if (P.ring > 0.02 && quality > 0) {
    // aro de agua al salir a la superficie
    ctx.save(); ctx.globalAlpha *= P.ring * 0.75; ctx.strokeStyle = 'rgba(225,245,255,1)'; ctx.lineWidth = Math.max(1, r * 0.12);
    const g = 1 - P.ring;
    ctx.beginPath(); ctx.ellipse(-P.dx, r * 0.3 - P.dy, r * (0.8 + g * 1.4), r * (0.3 + g * 0.5), 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}
/** Muertes en curso: se anotan al ver el fx `sink` y se dibujan con su propio reloj (más largas que el fx). */
interface Death { x: number; y: number; r: number; et: EType; h: number; t0: number; seed: number }
let deaths: Death[] = [];
let deathG: Game | null = null;
const seenSink = new WeakSet<object>();
function trackDeaths(g: Game) {
  for (const f of g.fx) if (f.kind === 'sink' && f.et && !seenSink.has(f)) {
    seenSink.add(f);
    if (species(f.et as EType) && sheetFor(BORROW[f.et as EType]?.[0] || f.et)) deaths.push({ x: f.x, y: f.y, r: f.r || 10, et: f.et as EType, h: f.h || 0, t0: g.t, seed: Math.round(f.x * 7 + f.y * 13) });
  }
  deaths = deaths.filter(d => g.t - d.t0 < FALL_T[species(d.et)!.fall] && g.t >= d.t0);
}
function drawDeath(ctx: CanvasRenderingContext2D, d: Death, g: Game, zone: Zone, lvl: number) {
  const borrow = BORROW[d.et], base = sheetFor(borrow ? borrow[0] : d.et);
  if (!base) return;
  const sh = borrow ? { ...base, len: borrow[3] } : base;
  const age = g.t - d.t0, k = Math.min(1, age / FALL_T[species(d.et)!.fall]);
  const skey = borrow ? borrow[0] : d.et, act = CLIP_SWIM.has(skey) ? actFor(skey) : null;
  const P = fallPose(d.et, k, d.r, d.seed, FPOSE, act ? CL_ACT : 0);
  const fsh = P.act >= 0 && act ? { ...sh, img: act.img, dirs: act.dirs } : sh, fx = P.act >= 0 && act ? P.act * sh.px : 0;
  const dir = Math.round(((((d.h % TAU) + TAU) % TAU) / (TAU / fsh.dirs))) % fsh.dirs;
  const s = (d.r * sh.len * 1.18) / sh.ppu, w = sh.px * s;
  const img = OWN_PALETTE.has(d.et) ? fsh.img : borrow ? tintedWith(fsh, borrow[1], borrow[2]) : tinted(fsh, zone);
  const wl = d.r * 0.3, a0 = ctx.globalAlpha;
  ctx.save(); ctx.translate(d.x + P.dx, d.y);
  // espuma donde cayó
  if (k < 0.7) { ctx.globalAlpha = a0 * (1 - k / 0.7) * 0.7; foamFront(ctx, d.r * (1 + k), wl, d.r * (0.35 + k * 0.3), Math.max(2, d.r * 0.15), age, d.seed); ctx.globalAlpha = a0; }
  ctx.translate(0, P.dy);
  const draw1 = (alpha: number, clipTop: boolean) => {
    ctx.save();
    ctx.beginPath(); if (clipTop) ctx.rect(-d.r * 4, -d.r * 8, d.r * 8, d.r * 8 + wl); else ctx.rect(-d.r * 4, wl, d.r * 8, d.r * 4); ctx.clip();
    ctx.translate(0, P.sink); ctx.rotate(P.rot); ctx.scale(P.sx, P.sy);
    ctx.globalAlpha = a0 * alpha;
    ctx.drawImage(img, fx, dir * sh.px, sh.px, sh.px, -sh.ox * s, -sh.oy * s, w, w);
    if (P.flash > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * alpha * P.flash; ctx.drawImage(fsh.img, fx, dir * sh.px, sh.px, sh.px, -sh.ox * s, -sh.oy * s, w, w); }
    ctx.restore();
  };
  const floats = P.sink < 0; // se deshace hacia arriba (medusas, marinero): sin agua que lo tape
  if (floats) draw1(P.alpha, true);
  else { draw1(P.alpha, true); if (lvl > 1) draw1(P.alpha * 0.22, false); }
  // burbujas, chispas de luz o bruma
  const bits = fallBits(d.et), n = lvl === 0 ? 3 : lvl === 1 ? 5 : 8;
  ctx.fillStyle = bits === 'l' ? 'rgba(230,200,255,1)' : bits === 'm' ? 'rgba(200,235,225,1)' : 'rgba(215,240,255,1)';
  if (bits === 'l') ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const q = (k * 1.4 + i / n) % 1, an = i * 2.39 + d.seed;
    ctx.globalAlpha = a0 * (1 - q) * (1 - k * 0.6) * (bits === 'm' ? 0.35 : 0.75);
    const rr = bits === 'm' ? d.r * (0.25 + q * 0.6) : 0.8 + q * 1.6;
    ctx.beginPath(); ctx.arc(Math.cos(an) * d.r * (0.3 + q * 0.6), wl - q * d.r * (bits === 'b' ? 2.2 : 1.6) + Math.sin(an) * d.r * 0.2, rr, 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = a0; ctx.globalCompositeOperation = 'source-over';
}

function drawFromSheet(ctx: CanvasRenderingContext2D, e: Enemy, sh: Sheet, t: number, dist: number, heading: number, zone: Zone, borrow?: [string, string, number, number], detail = -1, P: Pose | null = null, act: Sheet | null = null) {
  const moving = e.stun <= 0;
  let frame = moving ? Math.floor(t * sh.fps * (e.slowT > 0 ? 0.5 : 1)) % sh.frames : 0;
  // Bestiario 01: ataque o golpe con el cuadro del clip (misma medida y pivote que la hoja de nado)
  if (P && P.act >= 0 && act) { sh = { ...sh, img: act.img, dirs: act.dirs, frames: act.frames }; frame = P.act; }
  const dir = Math.round((((heading % TAU) + TAU) % TAU) / (TAU / sh.dirs)) % sh.dirs;
  let k = (e.r * sh.len * 1.18) / sh.ppu; // unidades del mundo por píxel de la hoja
  if (e.type === 'puffer' && dist < 95 && !(P && P.act >= 0 && act)) k *= 1 + ((95 - dist) / 95) * 0.45 + 0.04 * Math.sin(t * 20);
  // Al aparecer: crece y se vuelve opaca en 0.35 s
  const rising = e.type === 'boss' && e.kr?.st === 'enter';
  // con postura (anim.ts) la aparición la hace la especie; sin ella, crece y aparece en 0.35 s como antes
  const born = rising ? Math.min(1, e.kr!.t / KRAKEN.emerge) : P ? 1 : Math.min(1, e.age / 0.35);
  if (P) { ctx.globalAlpha *= P.alpha; if (P.rot) ctx.rotate(P.rot); if (P.sx !== 1 || P.sy !== 1) ctx.scale(P.sx, P.sy); }
  const sink = P ? P.sink : 0;
  const a0 = ctx.globalAlpha;
  if (rising) {
    // Kraken de la Costa: remolino oscuro y sube desde el fondo (más grande y nítido a medida que asoma)
    ctx.save();
    ctx.strokeStyle = `rgba(200,235,255,${0.5 * (1 - born) + 0.2})`; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, e.r * (0.6 + i * 0.35 + 0.1 * Math.sin(t * 3 + i)), e.r * (0.22 + i * 0.12), 0, t * (1 + i * 0.4), t * (1 + i * 0.4) + 4.5); ctx.stroke(); }
    ctx.restore();
    k *= 0.55 + 0.45 * born; ctx.globalAlpha = (0.15 + 0.85 * born * born) * a0;
    ctx.translate(0, (1 - born) * e.r * 0.5);
  } else if (born < 1) { k *= 0.5 + 0.5 * born; ctx.globalAlpha = born * a0; }
  const sx = frame * sh.px, sy = dir * sh.px, w = sh.px * k;
  if (detail >= 0 && contacts[e.type]) {
    drawBayBody(ctx,e,sh,t,t-e.wob,sx,sy,k,P ? Math.min(1, e.age / 0.35) : born,detail,sink,P ? P.flash : 0);
    ctx.globalAlpha = a0;
    return;
  }
  const wet = SWIMS(e) && e.type !== 'pirate' && e.type !== 'raider' && e.type !== 'captain';
  const wl = e.r * 0.3;
  if (wet) {
    // La parte de abajo queda bajo el agua: se ve apenas, azulada, a través de la superficie
    ctx.save(); ctx.globalAlpha = a0 * 0.2 * (rising ? born : P ? 1 : Math.min(1, e.age / 0.35));
    ctx.beginPath(); ctx.rect(-e.r * 3, wl, e.r * 6, e.r * 0.9 + sink); ctx.clip();
    ctx.drawImage(sh.img, sx, sy, sh.px, sh.px, -sh.ox * k, -sh.oy * k + e.r * 0.1 + sink, w, w);
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-e.r * 4, -e.r * 6); ctx.lineTo(e.r * 4, -e.r * 6); ctx.lineTo(e.r * 4, wl);
    for (let i = 12; i >= 0; i--) { const x = -e.r * 4 + (i / 12) * e.r * 8; ctx.lineTo(x, wl + Math.sin(x * 0.28 + t * 3 + e.id) * Math.max(0.8, e.r * 0.05)); }
    ctx.closePath(); ctx.clip();
  }
  ctx.drawImage(e.type === 'boss' || e.type === 'pirate' || e.type === 'captain' || e.type === 'raider' || OWN_PALETTE.has(e.type) ? sh.img : borrow ? tintedWith(sh, borrow[1], borrow[2]) : tinted(sh, zone), sx, sy, sh.px, sh.px, -sh.ox * k, -sh.oy * k + sink, w, w);
  ctx.globalAlpha = a0;
  const fl = Math.max(e.hitT > 0 ? Math.min(1, e.hitT * 6) : 0, P ? P.flash : 0);
  if (fl > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a0 * fl;
    ctx.drawImage(sh.img, sx, sy, sh.px, sh.px, -sh.ox * k, -sh.oy * k + sink, w, w);
    ctx.globalAlpha = a0;
    ctx.globalCompositeOperation = 'source-over';
  }
  if (wet) {
    ctx.restore();
    // Espuma pegada al cuerpo en la línea de flotación (solo el frente, no tapa al animal)
    const fa = a0 * (P ? 1 : Math.min(1, e.age / 0.35)) * (rising ? born : 1);
    ctx.save(); ctx.globalAlpha = fa;
    foamFront(ctx, e.r * 0.95, wl, e.r * 0.34, Math.max(2, e.r * 0.17), t, e.id);
    ctx.restore();
  }
}
/** Medio arco de espuma de grosor variable, delante del cuerpo (la mitad de abajo de una elipse). */
function foamFront(ctx: CanvasRenderingContext2D, rx: number, cy: number, ry: number, w: number, t: number, seed: number) {
  const N = 20, out: number[] = [], inn: number[] = [];
  for (let i = 0; i <= N; i++) {
    const th = 0.1 + (i / N) * (Math.PI - 0.2), u = i / N;
    const k = 0.5 + 0.5 * Math.sin(th * 3 + seed + t * 1.2), ww = w * (0.15 + 0.85 * Math.sin(u * Math.PI)) * (0.55 + 0.45 * k);
    const rxx = rx * (1 + 0.03 * Math.sin(th * 5 + t * 1.5 + seed));
    out.push(Math.cos(th) * (rxx + ww / 2), cy + Math.sin(th) * (ry + ww / 2));
    inn.push(Math.cos(th) * (rxx - ww / 2), cy + Math.sin(th) * (ry - ww / 2));
  }
  ctx.beginPath(); ctx.moveTo(out[0], out[1]);
  for (let i = 2; i < out.length; i += 2) ctx.lineTo(out[i], out[i + 1]);
  for (let i = inn.length - 2; i >= 0; i -= 2) ctx.lineTo(inn[i], inn[i + 1]);
  ctx.closePath(); ctx.fillStyle = 'rgba(238,249,255,.62)'; ctx.fill();
}

/* Tinte por zona: escarcha en Mar Helado, brasas en Volcán, frío violeta en el Abismo.
   Se calcula una vez por hoja y zona, y se guarda. */
const TINT: Record<string, [string, number] | undefined> = {
  ice: ['200,235,255', 0.28], lava: ['255,120,50', 0.2], dark: ['130,100,220', 0.18], kelp: ['110,190,110', 0.16], storm: ['170,180,255', 0.16],
};
function tinted(sh: Sheet, zone: Zone): CanvasImageSource {
  const t = TINT[zone.mech];
  return t ? tintedWith(sh, t[0], t[1]) : sh.img;
}
// Fase 4: la caché va por imagen (antes armaba un texto con el src de la imagen por criatura y cuadro)
const tintByImg = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>();
function tintedWith(sh: Sheet, rgb: string, alpha: number): CanvasImageSource {
  const t = [rgb, alpha] as const;
  if (!sh.img.naturalWidth) return sh.img; // aún no llegó: no guardar un lienzo vacío
  let per = tintByImg.get(sh.img);
  if (!per) { per = new Map(); tintByImg.set(sh.img, per); }
  const key = rgb + alpha;
  let c = per.get(key);
  // Memoria (23 dic): como mucho dos copias teñidas por hoja (el tinte del mar y el del cangrejito de lava, que usa la
  // hoja del cangrejo a la vez). Al pasar a un mar con otro tinte se sueltan, en vez de juntar una copia del tamaño de la
  // hoja por cada mar visitado.
  if (!c && per.size >= 2) per.clear();
  if (!c) {
    c = document.createElement('canvas');
    c.width = sh.img.naturalWidth; c.height = sh.img.naturalHeight;
    const x = c.getContext('2d')!;
    x.drawImage(sh.img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = `rgba(${t[0]},${t[1]})`;
    x.fillRect(0, 0, c.width, c.height);
    per.set(key, c);
  }
  return c;
}


/* ---------- Modo Costa: muralla abajo, el mar arriba ---------- */
/** Adornos subtiles de la franja de tierra (modelos deco-*.glb); las rocas con algas quedan fuera. */
const COSTA_DECO = [{ k: 'red', x: -150, y: 60, d: 3 }, { k: 'nasa', x: -84, y: 58, d: 5 }, { k: 'bote', x: 82, y: 62, d: 6 }, { k: 'boya', x: 168, y: 72, d: 0 }];

/** Tierra, cara de la muralla (hacia nosotros) y espuma en su base. Va antes que las criaturas. */
function drawCostaBase(ctx: CanvasRenderingContext2D, g: Game, t: number, now: number) {
  const X = 720, wall = costaPiece('muralla');
  if (paintedCosta()) { drawCostaPainted(ctx, g, now); return; }
  if (wall) { drawCostaScenery(ctx, g, now); return; }
  // Espuma del mar rompiendo contra la base norte de la muralla
  ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) foamLine(ctx, -X, X, x => (wall ? 2 : -27) - k * 5 + Math.sin(x * 0.045 + now * 1.4 + k) * 1.8, 4 - k * 1.4, 0.5 - k * 0.2, k * 3.1, now);
  // Tierra detrás
  const land = ctx.createLinearGradient(0, 10, 0, 240);
  land.addColorStop(0, '#6d7258'); land.addColorStop(0.4, '#5b6648'); land.addColorStop(1, '#46513a');
  ctx.fillStyle = land; ctx.fillRect(-X, wall ? 18 : 30, X * 2, 600);
  // Camino de tierra a lo largo de la muralla
  ctx.fillStyle = 'rgba(176,158,112,.5)'; ctx.fillRect(-X, 40, X * 2, 14);
  // Cara de la muralla (se ve desde atrás): sillares (si hay modelo 3D, la dibuja drawCostaFront)
  if (!wall) {
  const face = ctx.createLinearGradient(0, 8, 0, 34);
  face.addColorStop(0, '#6b717e'); face.addColorStop(1, '#4a505c');
  ctx.fillStyle = face; ctx.fillRect(-X, 8, X * 2, 26);
  ctx.strokeStyle = 'rgba(20,24,32,.35)'; ctx.lineWidth = 1;
  for (let r = 0; r < 2; r++) {
    const y = 8 + 13 * r;
    ctx.beginPath(); ctx.moveTo(-X, y + 13); ctx.lineTo(X, y + 13); ctx.stroke();
    for (let x = -X + (r ? 13 : 0); x < X; x += 26) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 13); ctx.stroke(); }
  }
  // Contrafuertes bajo cada hueco
  for (const x of COSTA.slotX) { ctx.fillStyle = '#585e6b'; ctx.fillRect(x - 6, 8, 12, 28); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x - 6, 8, 3, 28); }
  }
  // Sombra de la muralla sobre la tierra
  const sy0 = wall ? 24 : 34;
  const sh = ctx.createLinearGradient(0, sy0, 0, sy0 + 18); sh.addColorStop(0, 'rgba(0,8,20,.45)'); sh.addColorStop(1, 'rgba(0,8,20,0)');
  ctx.fillStyle = sh; ctx.fillRect(-X, sy0, X * 2, 18);
  // Adornos de la costa (sutiles)
  ctx.globalAlpha = 0.92;
  for (const d of COSTA_DECO) {
    const sp = decoSheet(d.k);
    if (!sp) continue;
    ctx.save(); ctx.translate(d.x, d.y);
    ctx.fillStyle = 'rgba(0,10,25,.28)'; ctx.beginPath(); ctx.ellipse(1, 3, sp.len * 0.42, sp.len * 0.2, 0, 0, TAU); ctx.fill();
    blitSheet(ctx, sp, (d.d / sp.dirs) * TAU, Math.floor(now * sp.fps + d.x * 0.05), sp.len / sp.ppu);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  void g; void t;
}

/** Pasillo de la muralla, parapeto, antorchas, huecos y armas. Va después de las criaturas (ellas quedan al otro lado). */
function drawCostaFront(ctx: CanvasRenderingContext2D, g: Game, t: number, now: number) {
  const X = 720;
  const wall = costaPiece('muralla'), torch = costaPiece('antorcha');
  if (paintedCosta()) {
    drawPaintedWall(ctx, now);
    drawWallDamage(ctx, g, now);
    // Siguiente hueco que se abre: es el único que muestra su oleada (los demás solo el candado)
    nextSlot = -1;
    g.slots.forEach((sl, i) => { if (!sl.open && !g.slotAvail(i) && (nextSlot < 0 || COSTA.slotWave[i] < COSTA.slotWave[nextSlot])) nextSlot = i; });
    for (let i = 0; i < g.slots.length; i++) drawSlot(ctx, g, i, t, now);
    drawCostaFx(ctx, g);
    return;
  }
  if (wall) {
    // Tramos del modelo 3D repetidos a lo ancho (1 unidad = 64 px)
    const k = wall.k, pitch = 64;
    for (let x = -Math.ceil(X / pitch) * pitch; x <= X; x += pitch) ctx.drawImage(wall.img, x - wall.ox * k, 16 - wall.oy * k, wall.w * k, wall.h * k);
    // Antorchas entre huecos
    for (const sx of COSTA.slotX) for (const dx of [26, -26]) {
      const x = sx + dx;
      if (Math.abs(x) > 190 || x % 52 === 0) continue;
      if (torch) ctx.drawImage(torch.img, x - torch.ox * torch.k, 2 - torch.oy * torch.k, torch.w * torch.k, torch.h * torch.k);
      const f = 1 + 0.25 * Math.sin(now * 11 + x), ty = 2 - 18;
      ctx.fillStyle = radial(ctx, x, ty, 7 * f, [[0, 'rgba(255,240,170,1)'], [0.5, 'rgba(255,150,50,.9)'], [1, 'rgba(255,90,20,0)']]);
      ctx.beginPath(); ctx.arc(x, ty, 7 * f, 0, TAU); ctx.fill();
    }
    drawBanners(ctx, now);
    drawWallDamage(ctx, g, now);
    for (const sd of [-1, 1]) drawCornerTower(ctx, sd * 214, sd, now);
    for (let i = 0; i < g.slots.length; i++) drawSlot(ctx, g, i, t, now);
    drawCostaFx(ctx, g);
    return;
  }
  // Parapeto (almenas) en el borde del mar
  ctx.fillStyle = '#7b8190'; ctx.fillRect(-X, -22, X * 2, 8);
  ctx.fillStyle = '#9097a6';
  for (let x = -X; x < X; x += 20) ctx.fillRect(x, -26, 12, 6);
  ctx.fillStyle = 'rgba(20,24,32,.35)'; ctx.fillRect(-X, -14, X * 2, 1.4);
  // Pasillo superior
  const walk = ctx.createLinearGradient(0, -14, 0, 8);
  walk.addColorStop(0, '#a3aab8'); walk.addColorStop(1, '#838a98');
  ctx.fillStyle = walk; ctx.fillRect(-X, -14, X * 2, 22);
  ctx.strokeStyle = 'rgba(30,36,46,.28)'; ctx.lineWidth = 1;
  for (let x = -X; x < X; x += 26) { ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x, 8); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-X, -14, X * 2, 1.6);
  // Antorchas entre huecos
  for (const sx of COSTA.slotX) for (const dx of [26, -26]) {
    const x = sx + dx;
    if (Math.abs(x) > 190 || x % 52 === 0) continue;
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x - 1.2, -14, 2.4, 9);
    const f = 1 + 0.25 * Math.sin(now * 11 + x);
    ctx.fillStyle = radial(ctx, x, -17, 7 * f, [[0, 'rgba(255,240,170,1)'], [0.5, 'rgba(255,150,50,.9)'], [1, 'rgba(255,90,20,0)']]);
    ctx.beginPath(); ctx.arc(x, -17, 7 * f, 0, TAU); ctx.fill();
  }
  // Huecos
  for (let i = 0; i < g.slots.length; i++) drawSlot(ctx, g, i, t, now);
}

/* ---------- Costa pintada: muralla, suelo y rompeolas de ChatGPT (docs/costa-pintado.md) ---------- */
/** Medidas en unidades del juego: la muralla (1080×360) escala 0.4488 para que sus 7 plataformas caigan en COSTA.slotX (paso 52). */
const PK = 0.4488, PW_W = 1080 * PK, PW_H = 360 * PK, PW_TOP = 1 - 137.5 * PK;
/** Antorchas pintadas en la muralla (x) y su altura. */
const PAINT_TORCHES = [-116.2, 0, 116.7], PAINT_TORCH_Y = PW_TOP + 208 * PK;
/** Suelo: 1080 px → 540 unidades; arranca un poco bajo la base de la muralla. */
const PS_K = 0.5, PS_TOP = PW_TOP + 283 * PK; // la base de la piedra termina en la fila 295 de la imagen (el resto es transparente)
/** Luces cálidas de las lámparas y ventanas del pueblo pintado (px del suelo → unidades). */
const PAINT_LIGHTS: [number, number][] = [[366, 176], [810, 176], [126, 180], [996, 184], [60, 300], [1016, 360]].map(([x, y]) => [(x - 540) * PS_K, PS_TOP + y * PS_K]);
/** Mitad visible de la pantalla en unidades (la pone draw) y siguiente hueco que se abre. */
let costaHalf = 200, nextSlot = -1;
const paintedCosta = () => !!(costaPaint('muralla') && costaPaint('suelo'));

/** Fondo: pueblo pintado, rompeolas con espuma y salpicaduras. */
function drawCostaPainted(ctx: CanvasRenderingContext2D, g: Game, now: number) {
  const suelo = costaPaint('suelo')!, romp = costaPaint('rompeolas');
  const sw = 1080 * PS_K, sh = 1280 * PS_K, E = Math.max(0, costaHalf - sw / 2);
  if (E > 0) { // pantallas más anchas: el borde del suelo se estira hacia los lados
    ctx.drawImage(suelo.img, 0, 0, 10, 1280, -sw / 2 - E, PS_TOP, E + 1, sh);
    ctx.drawImage(suelo.img, 1070, 0, 10, 1280, sw / 2 - 1, PS_TOP, E + 1, sh);
  }
  ctx.drawImage(suelo.img, -sw / 2, PS_TOP, sw, sh);
  // Sombra de la muralla sobre el pueblo
  const sy = PW_TOP + 293 * PK - 4, sd = ctx.createLinearGradient(0, sy, 0, sy + 22); sd.addColorStop(0, 'rgba(0,8,20,.5)'); sd.addColorStop(1, 'rgba(0,8,20,0)');
  ctx.fillStyle = sd; ctx.fillRect(-costaHalf, sy, costaHalf * 2, 22);
  // Agua revuelta y espuma al pie del rompeolas
  const band = ctx.createLinearGradient(0, -64, 0, -8); band.addColorStop(0, 'rgba(200,230,245,0)'); band.addColorStop(1, 'rgba(200,230,245,.14)');
  ctx.fillStyle = band; ctx.fillRect(-costaHalf, -64, costaHalf * 2, 56);
  if (romp) {
    const rw = 1080 * 0.5, rh = 160 * 0.5, ry = -49;
    for (let n = -Math.ceil(costaHalf / rw); n <= Math.ceil(costaHalf / rw); n++) {
      ctx.save(); ctx.translate(n * rw, ry); if (n % 2) ctx.scale(-1, 1);
      ctx.drawImage(romp.img, -rw / 2, 0, rw, rh); ctx.restore();
    }
  }
  ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) foamLine(ctx, -costaHalf, costaHalf, x => -12 - k * 6 + Math.sin(x * 0.05 + now * (1.2 + k * 0.3) + k * 2) * 2, 3.6 - k, 0.45 - k * 0.15, k * 2.3 + 1, now);
  // Olas que revientan en las rocas
  for (let i = 0; i < 9; i++) {
    const per = 2.6 + h01(i) * 2, ph = ((now + h01(i + 20) * per) % per) / per;
    if (ph > 0.35) continue;
    const k = ph / 0.35, x = (h01(i + 50) * 2 - 1) * Math.min(costaHalf, 270), y = -24;
    ctx.fillStyle = `rgba(240,250,255,${0.7 * (1 - k)})`;
    for (let j = 0; j < 6; j++) { const a = -Math.PI / 2 + (j - 2.5) * 0.35, rr = k * (10 + j % 3 * 4); ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr - k * 4, 1.8 * (1 - k) + 0.6, 0, TAU); ctx.fill(); }
  }
  void g;
}

/** Muralla pintada (con una extensión lisa si la pantalla es más ancha) y llamas de sus antorchas. */
function drawPaintedWall(ctx: CanvasRenderingContext2D, now: number) {
  const m = costaPaint('muralla')!, E = Math.max(0, costaHalf - PW_W / 2);
  if (E > 0) {
    ctx.drawImage(m.img, 118, 0, 8, 360, -PW_W / 2 - E, PW_TOP, E + 1, PW_H);
    ctx.drawImage(m.img, 954, 0, 8, 360, PW_W / 2 - 1, PW_TOP, E + 1, PW_H);
  }
  ctx.drawImage(m.img, -PW_W / 2, PW_TOP, PW_W, PW_H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const x of PAINT_TORCHES) {
    const f = 1 + 0.22 * Math.sin(now * 11 + x) + 0.1 * Math.sin(now * 17 + x * 2), y = PAINT_TORCH_Y - 3;
    ctx.fillStyle = radial(ctx, x, y, 17 * f, [[0, 'rgba(255,190,90,.55)'], [0.5, 'rgba(255,130,40,.25)'], [1, 'rgba(255,90,20,0)']]);
    ctx.beginPath(); ctx.arc(x, y, 17 * f, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawSlot(ctx: CanvasRenderingContext2D, g: Game, i: number, t: number, now: number) {
  const s = g.slots[i], x = s.x, y = -3;
  const avail = g.slotAvail(i);
  const dais = costaPiece('hueco'), painted = paintedCosta();
  // Base de piedra (con la muralla pintada la plataforma ya viene en el arte)
  if (painted) {
    if (!s.open) { ctx.fillStyle = 'rgba(8,16,30,.34)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 17, 8.4, 0, 0, TAU); ctx.fill(); }
  } else if (dais) {
    ctx.globalAlpha = s.open ? 1 : 0.8;
    ctx.drawImage(dais.img, x - dais.ox * dais.k, y + 4 - dais.oy * dais.k, dais.w * dais.k, dais.h * dais.k);
    ctx.globalAlpha = 1;
  } else {
  ctx.fillStyle = 'rgba(0,8,20,.3)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 5, 19, 9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = s.open ? '#6b7280' : '#5d6370'; ctx.beginPath(); ctx.ellipse(x, y + 2, 18, 9.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = s.open ? '#a7aebb' : '#7d8492'; ctx.beginPath(); ctx.ellipse(x, y, 15, 7.8, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(30,36,46,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, 15, 7.8, 0, 0, TAU); ctx.stroke();
  }
  if (s.open && s.w) {
    drawWeapon(ctx, s, x, y, t);
    if (s.ice && s.ice > 0) {
      // Congelada por la Serpiente: bloque de hielo encima
      const a = Math.min(1, s.ice * 2);
      ctx.fillStyle = `rgba(190,240,255,${0.55 * a})`; ctx.strokeStyle = `rgba(240,252,255,${0.9 * a})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 16, y + 4); ctx.lineTo(x - 13, y - 22); ctx.lineTo(x - 3, y - 30); ctx.lineTo(x + 10, y - 25); ctx.lineTo(x + 16, y - 6); ctx.lineTo(x + 9, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 6, y - 20); ctx.lineTo(x + 2, y - 8); ctx.stroke();
    }
    return;
  }
  ctx.textAlign = 'center';
  if (avail) {
    const p = 0.5 + 0.5 * Math.sin(now * 4 + i);
    ctx.strokeStyle = `rgba(63,215,196,${0.55 + 0.4 * p})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, 15 + p * 2, 7.8 + p, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = `rgba(190,255,245,${0.8 + 0.2 * p})`; ctx.fillRect(x - 5, y - 1, 10, 2); ctx.fillRect(x - 1, y - 5, 2, 10);
    ctx.font = '900 9px system-ui'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,10,20,.75)';
    const c = String(Math.min(...WEAPONS.map(w => g.openCost(i, w.id)))); ctx.strokeText(c, x, y + 20); ctx.fillStyle = '#8fe9ff'; ctx.fillText(c, x, y + 20);
  } else {
    // Hueco todavía cerrado: candado y la oleada en que se abre
    ctx.fillStyle = 'rgba(30,36,46,.55)'; ctx.fillRect(x - 4.5, y - 1, 9, 6.5);
    ctx.strokeStyle = 'rgba(30,36,46,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y - 1, 3, Math.PI, 0); ctx.stroke();
    if (!painted || i === nextSlot) {
      ctx.font = '900 8.5px system-ui'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,10,20,.75)';
      const c = L('Ola ', 'Wave ') + COSTA.slotWave[i]; ctx.strokeText(c, x, y + 20); ctx.fillStyle = 'rgba(210,220,235,.8)'; ctx.fillText(c, x, y + 20);
    }
  }
}

function drawWeapon(ctx: CanvasRenderingContext2D, s: Game['slots'][number], x: number, y: number, t: number) {
  const W = WEAPONS.find(w => w.id === s.w)!, k = s.br > 0 && hasEvoArt(s.w!, s.br) ? (s.lv >= COSTA.maxLv && hasMaxArt(s.w!, s.br) ? 1.12 : 1) : 1 + 0.07 * (s.lv - 1), rec = s.fire > 0 ? s.fire / 0.22 : 0;
  const dy = paintedCosta() ? 9 : 0; // el arte pintado tiene el centro de la plataforma más abajo que el arte 3D antiguo
  const fin = s.br > 0 && s.lv >= COSTA.maxLv && hasMaxArt(s.w!, s.br);
  const art = weaponArt(s.w!, s.br, fin), evo = s.br > 0, own = evo && hasEvoArt(s.w!, s.br);
  if (art) {
    // Forma evolucionada: aura del color de su rama y, mientras no haya modelo propio, la base más grande con su emblema
    if (evo) {
      const bc = WBRANCH_COL[s.w + '-' + s.br] || W.col, pu = 0.6 + 0.4 * Math.sin(t * 3 + x);
      ctx.fillStyle = radial(ctx, x, y - 6 + dy, 24, [[0, bc + '66'], [1, bc + '00']]); ctx.globalAlpha = 0.55 + 0.25 * pu; ctx.beginPath(); ctx.arc(x, y - 6 + dy, 24, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    const dir = Math.round((((s.aim % TAU) + TAU) % TAU) / (TAU / art.dirs)) % art.dirs;
    const frame = s.fire > 0 ? Math.min(art.frames - 1, 1 + Math.floor((1 - s.fire / 0.22) * (art.frames - 1))) : 0;
    const kk = art.k * k * (evo && !own ? 1.16 : 1), w = art.px * kk, ox = x - art.ox * kk, oy = y - 3 + dy - art.oy * kk;
    ctx.fillStyle = 'rgba(0,10,25,.28)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 3 + dy, 12 * k, 5 * k, 0, 0, TAU); ctx.fill();
    ctx.drawImage(art.base, ox, oy, w, w);
    ctx.drawImage(art.head, frame * art.px, dir * art.px, art.px, art.px, ox, oy, w, w);
    if (evo && !own) { const wb = WBRANCHES.find(q => q.w === s.w && q.br === s.br); if (wb) { ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(wb.icon, x, y - 34 * k + dy); } }
    for (let i = 0; i < s.lv; i++) { ctx.fillStyle = W.col; ctx.strokeStyle = 'rgba(0,10,20,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + (i - (s.lv - 1) / 2) * 5.4, y + 13, 1.9, 0, TAU); ctx.stroke(); ctx.fill(); }
    return;
  }
  ctx.save(); ctx.translate(x, y - 3); ctx.scale(k, k);
  if (s.w === 'canon') {
    ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.arc(-6, 3, 3.6, 0, TAU); ctx.arc(6, 3, 3.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(9, 2); ctx.lineTo(6, -5); ctx.lineTo(-6, -5); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -7); ctx.rotate(s.aim);
    const L1 = 16 - rec * 4;
    const bg = ctx.createLinearGradient(0, -4, 0, 4); bg.addColorStop(0, '#6a7282'); bg.addColorStop(0.5, '#3b414d'); bg.addColorStop(1, '#262a33');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-5 - rec * 4, -3.6); ctx.lineTo(L1, -3.1); ctx.lineTo(L1, 3.1); ctx.lineTo(-5 - rec * 4, 3.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a93a3'; ctx.fillRect(L1 - 3, -3.9, 3, 7.8);
    ctx.fillStyle = '#20242c'; ctx.beginPath(); ctx.arc(-5 - rec * 4, 0, 4, 0, TAU); ctx.fill();
    if (rec > 0.45) { ctx.fillStyle = `rgba(255,214,140,${rec})`; ctx.beginPath(); ctx.arc(L1 + 3, 0, 5 * rec + 1, 0, TAU); ctx.fill(); }
    ctx.restore();
  } else if (s.w === 'ballesta') {
    ctx.fillStyle = '#5b4026'; ctx.fillRect(-2, -3, 4, 7);
    ctx.save(); ctx.translate(0, -7); ctx.rotate(s.aim);
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(14, 0); ctx.stroke();
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, -10); ctx.quadraticCurveTo(13, 0, 6, 10); ctx.stroke();
    const pull = rec > 0 ? 0 : 3.5;
    ctx.strokeStyle = 'rgba(235,225,200,.9)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(6 - pull, 0); ctx.lineTo(6, 10); ctx.stroke();
    if (rec === 0) { ctx.strokeStyle = '#d9b37a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(3 - pull, 0); ctx.lineTo(15, 0); ctx.stroke(); ctx.fillStyle = '#e6e9ef'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(14, -2.2); ctx.lineTo(14, 2.2); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  } else if (s.w === 'mortero') {
    ctx.fillStyle = '#4a4f5a'; ctx.beginPath(); ctx.ellipse(0, 2, 11, 4.6, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(0, -2); ctx.rotate(-Math.PI / 2 + Math.cos(s.aim) * 0.32);
    const bg = ctx.createLinearGradient(0, -6, 0, 6); bg.addColorStop(0, '#6f5a48'); bg.addColorStop(0.5, '#3d3128'); bg.addColorStop(1, '#241c16');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-3 + rec * 2, -6); ctx.lineTo(13 - rec * 3, -7.5); ctx.lineTo(13 - rec * 3, 7.5); ctx.lineTo(-3 + rec * 2, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff9a52'; ctx.fillRect(11 - rec * 3, -8, 3, 16);
    ctx.fillStyle = '#16120e'; ctx.beginPath(); ctx.ellipse(14 - rec * 3, 0, 1.8, 6.2, 0, 0, TAU); ctx.fill();
    if (rec > 0.3) { ctx.fillStyle = `rgba(190,190,200,${rec * 0.7})`; ctx.beginPath(); ctx.arc(17, 0, 4 + (1 - rec) * 6, 0, TAU); ctx.fill(); }
    ctx.restore();
  } else {
    // Luz de costa: torre baja con lámpara
    ctx.fillStyle = '#8a8f9c'; ctx.fillRect(-6, -14, 12, 17);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(1, -14, 5, 17);
    ctx.fillStyle = '#5a5f6c'; ctx.fillRect(-7, -15, 14, 3);
    const p = 0.8 + 0.2 * Math.sin(t * 5 + s.x);
    ctx.fillStyle = radial(ctx, 0, -20, 11, [[0, `rgba(255,248,200,${p})`], [1, 'rgba(255,214,120,0)']]); ctx.beginPath(); ctx.arc(0, -20, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = s.on ? '#fff6c8' : '#ffe9a8'; ctx.beginPath(); ctx.arc(0, -20, 4.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3b414d'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, -20, 5.4, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#3b414d'; ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(0, -30); ctx.lineTo(6, -24); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Nivel: puntos bajo el hueco
  const n = s.lv;
  for (let i = 0; i < n; i++) { ctx.fillStyle = W.col; ctx.strokeStyle = 'rgba(0,10,20,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + (i - (n - 1) / 2) * 5.4, y + 13, 1.9, 0, TAU); ctx.stroke(); ctx.fill(); }
}

/** Haces de las luces de costa (en la pasada aditiva). */
function drawCostaBeams(ctx: CanvasRenderingContext2D, g: Game) {
  for (const s of g.slots) {
    if (!s.on || s.w !== 'luz') continue;
    const sy = COSTA.gunY - 12, dx = s.tx - s.x, dy = s.ty - sy, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    ctx.save(); ctx.translate(s.x, sy); ctx.rotate(a);
    const w = 5 + s.lv * 1.5;
    const bg = ctx.createLinearGradient(0, 0, d, 0); bg.addColorStop(0, 'rgba(255,240,180,.5)'); bg.addColorStop(1, 'rgba(255,240,180,.22)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(d, -w * 1.8); ctx.lineTo(d, w * 1.8); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = radial(ctx, s.tx, s.ty, 24 + s.lv * 3, [[0, 'rgba(255,246,200,.7)'], [1, 'rgba(255,230,150,0)']]);
    ctx.beginPath(); ctx.arc(s.tx, s.ty, 24 + s.lv * 3, 0, TAU); ctx.fill();
  }
}


/* ---------- Escenario de la Costa: rompeolas, aldea, torres, estandartes, daños ---------- */
const h01 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Casas de la aldea detrás de la muralla: x, y (frente, en el suelo), ancho, alto y colores. */
const COSTA_HOUSES = [
  { x: -176, y: 92, w: 34, h: 22, roof: '#2f7f86', wall: '#d9cdb2' }, { x: -112, y: 80, w: 28, h: 19, roof: '#a8553a', wall: '#cfc3a6' },
  { x: -38, y: 100, w: 36, h: 24, roof: '#4a5566', wall: '#e2d6bb' }, { x: 48, y: 86, w: 30, h: 20, roof: '#a8553a', wall: '#d4c8ab' },
  { x: 120, y: 98, w: 34, h: 23, roof: '#2f7f86', wall: '#ddd1b6' }, { x: 186, y: 82, w: 28, h: 19, roof: '#4a5566', wall: '#cfc3a6' },
  { x: -146, y: 146, w: 32, h: 22, roof: '#4a5566', wall: '#d4c8ab' }, { x: -66, y: 156, w: 30, h: 20, roof: '#2f7f86', wall: '#ddd1b6' },
  { x: 14, y: 146, w: 34, h: 23, roof: '#a8553a', wall: '#e2d6bb' }, { x: 94, y: 160, w: 30, h: 20, roof: '#4a5566', wall: '#cfc3a6' },
  { x: 168, y: 146, w: 32, h: 22, roof: '#a8553a', wall: '#d9cdb2' },
];
const COSTA_TREES = [[-206, 66], [-80, 118], [-2, 70], [84, 124], [154, 66], [-18, 182], [58, 196], [-188, 130], [204, 124], [-112, 196], [138, 200]];
const COSTA_LAMPS = [-182, -78, 26, 130];

let sceneryCv: HTMLCanvasElement | null = null, sceneryKey = '';
const SC_X0 = -270, SC_Y0 = 20, SC_W = 540, SC_H = 230;
/** Tierra, camino empedrado, aldea y árboles: se dibuja una vez por escala y se reusa. */
function costaScenery(scale: number): HTMLCanvasElement {
  const key = scale.toFixed(2);
  if (sceneryCv && sceneryKey === key) return sceneryCv;
  const cv = sceneryCv || document.createElement('canvas');
  cv.width = Math.ceil(SC_W * scale); cv.height = Math.ceil(SC_H * scale);
  const c = cv.getContext('2d')!;
  c.setTransform(scale, 0, 0, scale, -SC_X0 * scale, -SC_Y0 * scale);
  // Pasto con manchas y florecitas
  const gr = c.createLinearGradient(0, SC_Y0, 0, SC_Y0 + SC_H);
  gr.addColorStop(0, '#5f7348'); gr.addColorStop(0.5, '#4f6540'); gr.addColorStop(1, '#3e5234');
  c.fillStyle = gr; c.fillRect(SC_X0, SC_Y0, SC_W, SC_H);
  for (let i = 0; i < 900; i++) {
    const x = SC_X0 + h01(i) * SC_W, y = SC_Y0 + h01(i + 999) * SC_H, r = 1 + h01(i + 77) * 2.5;
    c.fillStyle = h01(i + 3) < 0.5 ? 'rgba(20,40,20,.18)' : 'rgba(160,190,110,.14)';
    c.beginPath(); c.ellipse(x, y, r * 1.4, r * 0.8, 0, 0, TAU); c.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = SC_X0 + h01(i + 5000) * SC_W, y = 50 + h01(i + 6000) * 180;
    c.fillStyle = ['#f2e7c9', '#f0b6c0', '#ffe9a8', '#bfe8ff'][i % 4]; c.globalAlpha = 0.7;
    c.beginPath(); c.arc(x, y, 0.9, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  // Camino empedrado junto a la muralla
  c.fillStyle = '#7d7768'; c.fillRect(SC_X0, 24, SC_W, 22);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 70; i++) {
    const x = SC_X0 + i * 8 + (row % 2) * 4 + h01(i * 7 + row) * 2, y = 26 + row * 5;
    const v = 120 + Math.floor(h01(i * 13 + row * 5) * 40);
    c.fillStyle = `rgb(${v},${v - 6},${v - 18})`;
    c.beginPath(); c.roundRect(x, y, 6.5, 4, 1.6); c.fill();
  }
  const edge = c.createLinearGradient(0, 44, 0, 50); edge.addColorStop(0, 'rgba(60,50,35,.45)'); edge.addColorStop(1, 'rgba(60,50,35,0)');
  c.fillStyle = edge; c.fillRect(SC_X0, 44, SC_W, 6);
  // Senderos a las casas
  c.fillStyle = 'rgba(150,135,100,.45)';
  for (const hx of [-112, 48, 186]) { c.beginPath(); c.moveTo(hx - 4, 46); c.lineTo(hx + 4, 46); c.lineTo(hx + 6, 80); c.lineTo(hx - 6, 80); c.closePath(); c.fill(); }
  // Árboles y casas ordenados por profundidad
  type Item = { y: number; d: () => void };
  const items: Item[] = [];
  for (const [x, y] of COSTA_TREES) items.push({ y, d: () => tree(c, x, y, 10 + h01(x) * 5) });
  for (const h of COSTA_HOUSES) items.push({ y: h.y, d: () => house(c, h) });
  for (const lx of COSTA_LAMPS) items.push({ y: 48, d: () => { c.fillStyle = '#2a2620'; c.fillRect(lx - 1, 32, 2, 16); c.fillStyle = '#3b3328'; c.fillRect(lx - 3, 29, 6, 4); c.fillStyle = '#ffe2a0'; c.fillRect(lx - 2, 30, 4, 2.5); } });
  items.sort((a, b) => a.y - b.y).forEach(i => i.d());
  sceneryCv = cv; sceneryKey = key;
  return cv;
}
function tree(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.fillStyle = 'rgba(0,10,10,.28)'; c.beginPath(); c.ellipse(x + 3, y + 1, r * 1.1, r * 0.45, 0, 0, TAU); c.fill();
  c.fillStyle = '#4a3524'; c.fillRect(x - 1.6, y - r * 0.9, 3.2, r * 0.9);
  const blobs = [[0, -r * 1.5, r], [-r * 0.6, -r * 1.05, r * 0.75], [r * 0.6, -r * 1.1, r * 0.75]];
  for (const [bx, by, br] of blobs) { c.fillStyle = '#2d4a2c'; c.beginPath(); c.arc(x + bx, y + by, br, 0, TAU); c.fill(); }
  for (const [bx, by, br] of blobs) { c.fillStyle = '#3f6a37'; c.beginPath(); c.arc(x + bx - br * 0.2, y + by - br * 0.25, br * 0.72, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(190,230,150,.35)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 1.85, r * 0.35, 0, TAU); c.fill();
}
function house(c: CanvasRenderingContext2D, h: { x: number; y: number; w: number; h: number; roof: string; wall: string }) {
  const { x, y, w } = h, H = h.h, d = w * 0.45, x0 = x - w / 2, x1 = x + w / 2, top = y - H;
  c.fillStyle = 'rgba(0,10,20,.3)'; c.beginPath(); c.ellipse(x + d * 0.4, y + 1, w * 0.7, 5, 0, 0, TAU); c.fill();
  // Costado (más oscuro) y frente
  c.fillStyle = shade(h.wall, -0.28); c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 + d * 0.5, y - d * 0.55); c.lineTo(x1 + d * 0.5, top - d * 0.55); c.lineTo(x1, top); c.closePath(); c.fill();
  c.fillStyle = h.wall; c.fillRect(x0, top, w, H);
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x0, y - 4, w, 4);
  // Vigas de madera
  c.fillStyle = '#5b4026'; c.fillRect(x0, top, w, 1.6); c.fillRect(x0, top, 1.6, H); c.fillRect(x1 - 1.6, top, 1.6, H);
  // Puerta y ventanas iluminadas
  c.fillStyle = '#4a3220'; c.beginPath(); c.roundRect(x - 3.5, y - 10, 7, 10, [3.5, 3.5, 0, 0]); c.fill();
  for (const wx of [-0.3, 0.3]) {
    const cx = x + wx * w;
    c.fillStyle = '#ffd68a'; c.fillRect(cx - 3, top + H * 0.3, 6, 5.5);
    c.strokeStyle = '#5b4026'; c.lineWidth = 1; c.strokeRect(cx - 3, top + H * 0.3, 6, 5.5);
    c.beginPath(); c.moveTo(cx, top + H * 0.3); c.lineTo(cx, top + H * 0.3 + 5.5); c.stroke();
  }
  // Techo a cuatro aguas
  const rh = H * 0.75;
  c.fillStyle = shade(h.roof, -0.25);
  c.beginPath(); c.moveTo(x1 + 3, top + 1); c.lineTo(x1 + d * 0.5 + 2, top - d * 0.55); c.lineTo(x1 + d * 0.25 - 2, top - rh - d * 0.3); c.lineTo(x1 - 5, top - rh); c.closePath(); c.fill();
  c.fillStyle = h.roof;
  c.beginPath(); c.moveTo(x0 - 3, top + 1); c.lineTo(x1 + 3, top + 1); c.lineTo(x1 - 5, top - rh); c.lineTo(x0 + 5, top - rh); c.closePath(); c.fill();
  c.strokeStyle = shade(h.roof, -0.18); c.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) { const yy = top + 1 - (rh * i) / 4, k = i / 4; c.beginPath(); c.moveTo(x0 - 3 + 8 * k, yy); c.lineTo(x1 + 3 - 8 * k, yy); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x0 + 5, top - rh, w - 10, 1.5);
  // Chimenea
  c.fillStyle = '#6b5a4a'; c.fillRect(x1 - 9, top - rh - 4, 5, 9); c.fillStyle = '#3a3028'; c.fillRect(x1 - 9.5, top - rh - 5, 6, 2);
}
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (k < 0 ? v * k : (255 - v) * k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

let rocksCv: HTMLCanvasElement | null = null, rocksKey = '';
/** Rompeolas: rocas en el agua pegadas a la muralla (se dibuja una vez por escala). */
function costaRocks(scale: number) {
  const key = scale.toFixed(2);
  if (rocksCv && rocksKey === key) return rocksCv;
  const cv = rocksCv || document.createElement('canvas');
  cv.width = Math.ceil(SC_W * scale); cv.height = Math.ceil(40 * scale);
  const c = cv.getContext('2d')!;
  c.setTransform(scale, 0, 0, scale, -SC_X0 * scale, 40 * scale);
  for (let i = 0; i < 60; i++) {
    const x = SC_X0 + i * 9.5 + h01(i + 40) * 5, y = -16 - h01(i + 90) * 12, r = 5 + h01(i + 7) * 6;
    c.fillStyle = 'rgba(0,15,30,.35)'; c.beginPath(); c.ellipse(x + 1, y + r * 0.35, r * 1.15, r * 0.45, 0, 0, TAU); c.fill();
    c.beginPath();
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, rr = r * (0.8 + h01(i * 11 + k) * 0.35); const px = x + Math.cos(a) * rr * 1.1, py = y + Math.sin(a) * rr * 0.62 - (Math.sin(a) < 0 ? r * 0.25 : 0); k ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath();
    const gr = c.createLinearGradient(0, y - r, 0, y + r * 0.6); gr.addColorStop(0, '#8b929e'); gr.addColorStop(0.55, '#5b616d'); gr.addColorStop(1, '#353a44');
    c.fillStyle = gr; c.fill();
    c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(x - r * 0.25, y - r * 0.5, r * 0.45, r * 0.18, -0.2, 0, TAU); c.fill();
    if (h01(i + 300) < 0.35) { c.fillStyle = 'rgba(70,110,60,.55)'; c.beginPath(); c.ellipse(x + r * 0.2, y - r * 0.05, r * 0.5, r * 0.18, 0, 0, TAU); c.fill(); }
  }
  rocksCv = cv; rocksKey = key;
  return cv;
}

/** Pasada de fondo de la Costa: espuma y rocas al pie de la muralla, y la aldea detrás. */
function drawCostaScenery(ctx: CanvasRenderingContext2D, g: Game, now: number) {
  const m = ctx.getTransform(), scale = Math.hypot(m.a, m.b);
  // Agua revuelta y espuma contra el rompeolas
  const band = ctx.createLinearGradient(0, -70, 0, -12); band.addColorStop(0, 'rgba(200,230,245,0)'); band.addColorStop(1, 'rgba(200,230,245,.16)');
  ctx.fillStyle = band; ctx.fillRect(SC_X0, -70, SC_W, 58);
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) foamLine(ctx, SC_X0, -SC_X0, x => -30 - k * 7 + Math.sin(x * 0.05 + now * (1.2 + k * 0.3) + k * 2) * 2.2, 4 - k * 1, 0.55 - k * 0.15, k * 1.9 + 0.5, now);
  ctx.drawImage(costaRocks(scale), SC_X0, -40, SC_W, 40);
  // Olas que revientan en las rocas (salpicaduras)
  for (let i = 0; i < 9; i++) {
    const per = 2.6 + h01(i) * 2, ph = ((now + h01(i + 20) * per) % per) / per;
    if (ph > 0.35) continue;
    const k = ph / 0.35, x = SC_X0 + 30 + h01(i + 50) * (SC_W - 60), y = -24;
    ctx.fillStyle = `rgba(240,250,255,${0.7 * (1 - k)})`;
    for (let j = 0; j < 6; j++) { const a = -Math.PI / 2 + (j - 2.5) * 0.35, rr = k * (10 + j % 3 * 4); ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr - k * 4, 1.8 * (1 - k) + 0.6, 0, TAU); ctx.fill(); }
  }
  // Tierra y aldea
  ctx.drawImage(costaScenery(scale), SC_X0, SC_Y0, SC_W, SC_H);
  // Humo de chimeneas
  for (const h of COSTA_HOUSES) {
    const cx = h.x + h.w / 2 - 6.5, cy = h.y - h.h - h.h * 0.75 - 6;
    for (let j = 0; j < 3; j++) {
      const p = ((now * 0.35 + j / 3 + h01(h.x)) % 1);
      ctx.fillStyle = `rgba(190,198,210,${0.28 * (1 - p)})`;
      ctx.beginPath(); ctx.arc(cx + Math.sin(p * 4 + h.x) * 3 + p * 6, cy - p * 22, 2 + p * 4, 0, TAU); ctx.fill();
    }
  }
  // Adornos de la costa (red, nasa y bote junto al camino)
  for (const d of COSTA_DECO) {
    if (d.k === 'boya') continue;
    const sp = decoSheet(d.k);
    if (!sp) continue;
    ctx.save(); ctx.translate(d.x, d.y);
    ctx.fillStyle = 'rgba(0,10,25,.28)'; ctx.beginPath(); ctx.ellipse(1, 3, sp.len * 0.42, sp.len * 0.2, 0, 0, TAU); ctx.fill();
    blitSheet(ctx, sp, (d.d / sp.dirs) * TAU, Math.floor(now * sp.fps + d.x * 0.05), sp.len / sp.ppu);
    ctx.restore();
  }
  // Sombra de la muralla sobre el camino
  const sh = ctx.createLinearGradient(0, 22, 0, 40); sh.addColorStop(0, 'rgba(0,8,20,.5)'); sh.addColorStop(1, 'rgba(0,8,20,0)');
  ctx.fillStyle = sh; ctx.fillRect(SC_X0, 22, SC_W, 18);
  void g;
}

/** Estandartes turquesa con un faro bordado, colgados en la cara de la muralla. */
function drawBanners(ctx: CanvasRenderingContext2D, now: number) {
  for (const sx of COSTA.slotX) for (const dx of [26, -26]) {
    const x = sx + dx;
    if (Math.abs(x) > 190 || x % 52 === 0) continue;
    const sw = Math.sin(now * 1.8 + x * 0.1) * 1.2, y0 = 6, L1 = 17;
    ctx.fillStyle = '#3b2c1d'; ctx.fillRect(x - 6.5, y0 - 1, 13, 2);
    ctx.fillStyle = '#1f6f78';
    ctx.beginPath(); ctx.moveTo(x - 5.5, y0); ctx.lineTo(x + 5.5, y0); ctx.lineTo(x + 5.5 + sw, y0 + L1); ctx.lineTo(x + sw, y0 + L1 - 4); ctx.lineTo(x - 5.5 + sw, y0 + L1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x - 5.5, y0, 2, L1 - 2);
    ctx.strokeStyle = '#e9dfc4'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(x - 4.5, y0 + 1.5); ctx.lineTo(x + 4.5, y0 + 1.5); ctx.stroke();
    // Faro bordado
    const cx = x + sw * 0.5, cy = y0 + 8;
    ctx.fillStyle = '#f2ead6'; ctx.beginPath(); ctx.moveTo(cx - 1.6, cy + 4); ctx.lineTo(cx + 1.6, cy + 4); ctx.lineTo(cx + 1, cy - 2.5); ctx.lineTo(cx - 1, cy - 2.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(cx, cy - 3.6, 1.3, 0, TAU); ctx.fill();
  }
}

/** Torre de esquina redonda con techo cónico y bandera. */
function drawCornerTower(ctx: CanvasRenderingContext2D, x: number, side: number, now: number) {
  const R = 25, base = 26, top = -46;
  ctx.fillStyle = 'rgba(0,8,20,.35)'; ctx.beginPath(); ctx.ellipse(x + 4, base + 2, R * 1.15, 8, 0, 0, TAU); ctx.fill();
  const gr = ctx.createLinearGradient(x - R, 0, x + R, 0);
  gr.addColorStop(0, '#5b616d'); gr.addColorStop(0.35, '#9aa1ae'); gr.addColorStop(0.7, '#6f7581'); gr.addColorStop(1, '#454a55');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(x - R, top); ctx.lineTo(x - R, base); ctx.ellipse(x, base, R, 7, 0, Math.PI, 0, true); ctx.lineTo(x + R, top); ctx.closePath(); ctx.fill();
  // Hileras de piedra
  ctx.strokeStyle = 'rgba(25,30,40,.35)'; ctx.lineWidth = 0.9;
  for (let y = top + 8, r = 0; y < base; y += 8, r++) {
    ctx.beginPath(); ctx.ellipse(x, y, R, 7, 0, 0, Math.PI); ctx.stroke();
    for (let k = 0; k < 6; k++) { const a = ((k + (r % 2) * 0.5) / 6) * Math.PI, px = x + Math.cos(a) * R; ctx.beginPath(); ctx.moveTo(px, y + Math.sin(a) * 7); ctx.lineTo(px, y + Math.sin(a) * 7 - 8); ctx.stroke(); }
  }
  // Ventana alta iluminada
  ctx.fillStyle = '#2a2520'; ctx.beginPath(); ctx.roundRect(x - side * 6 - 3, top + 14, 6, 11, [3, 3, 0, 0]); ctx.fill();
  ctx.fillStyle = `rgba(255,214,140,${0.85 + 0.1 * Math.sin(now * 3 + x)})`; ctx.beginPath(); ctx.roundRect(x - side * 6 - 2, top + 15, 4, 9, [2, 2, 0, 0]); ctx.fill();
  // Almenas
  ctx.fillStyle = '#8d94a1'; ctx.beginPath(); ctx.ellipse(x, top, R + 3, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#a9b0bc';
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI + 0.15, px = x + Math.cos(a) * (R + 1), py = top + Math.sin(a) * 7; ctx.fillRect(px - 3, py - 6, 6, 6); }
  // Techo cónico
  const rg = ctx.createLinearGradient(x - R, 0, x + R, 0); rg.addColorStop(0, '#24585e'); rg.addColorStop(0.4, '#3b8f96'); rg.addColorStop(1, '#1d454a');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(x - R - 2, top - 3); ctx.lineTo(x, top - 44); ctx.lineTo(x + R + 2, top - 3); ctx.ellipse(x, top - 3, R + 2, 7, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 0.8;
  for (let k = 1; k < 5; k++) { const yy = top - 3 - k * 8, rr = (R + 2) * (1 - k * 8 / 41); ctx.beginPath(); ctx.ellipse(x, yy, rr, rr * 0.28, 0, 0, Math.PI); ctx.stroke(); }
  // Bandera
  ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, top - 44); ctx.lineTo(x, top - 62); ctx.stroke();
  ctx.fillStyle = '#3fd7c4';
  ctx.beginPath(); ctx.moveTo(x, top - 62);
  for (let k = 0; k <= 6; k++) { const fx = x - side * k * 2.6, fy = top - 62 + Math.sin(now * 6 - k * 0.8) * 1.4 * (k / 6); ctx.lineTo(fx, fy); }
  for (let k = 6; k >= 0; k--) { const fx = x - side * k * 2.6, fy = top - 54 + Math.sin(now * 6 - k * 0.8) * 1.4 * (k / 6); ctx.lineTo(fx, fy); }
  ctx.closePath(); ctx.fill();
}

/** Grietas, humo y fuego en la muralla según la vida que le queda. */
function drawWallDamage(ctx: CanvasRenderingContext2D, g: Game, now: number) {
  const p = Math.max(0, g.hp) / g.st.hp, n = Math.floor((1 - p) * 16);
  ctx.strokeStyle = 'rgba(25,20,18,.75)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    let x = -185 + h01(i * 3 + 1) * 370, y = (paintedCosta() ? 22 : -6) + h01(i * 3 + 2) * (paintedCosta() ? 48 : 22);
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (h01(i * 17 + k) - 0.5) * 9; y += 2.5 + h01(i * 29 + k) * 3; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  if (p < 0.4) for (let i = 0; i < 3; i++) {
    const x = -140 + i * 140 + (h01(i + 70) - 0.5) * 40, y = paintedCosta() ? 24 : -4;
    ctx.fillStyle = radial(ctx, x, y, 7, [[0, 'rgba(255,220,120,.9)'], [0.5, 'rgba(255,120,40,.7)'], [1, 'rgba(255,60,20,0)']]);
    ctx.beginPath(); ctx.arc(x, y - 2 + Math.sin(now * 12 + i) * 1, 6 + Math.sin(now * 9 + i) * 1.5, 0, TAU); ctx.fill();
    for (let j = 0; j < 4; j++) {
      const q = (now * 0.5 + j / 4 + i * 0.3) % 1;
      ctx.fillStyle = `rgba(60,58,62,${0.4 * (1 - q)})`;
      ctx.beginPath(); ctx.arc(x + Math.sin(q * 5 + i) * 4 + q * 8, y - 6 - q * 40, 3 + q * 7, 0, TAU); ctx.fill();
    }
  }
}

/** Humo de los disparos y pedacitos de piedra de la muralla. */
function drawCostaFx(ctx: CanvasRenderingContext2D, g: Game) {
  for (const f of g.fx) {
    const k = f.t / f.max;
    if (f.kind === 'smoke') {
      const r = (f.r || 6) * (1 + (1 - k) * 2.2);
      ctx.fillStyle = `rgba(200,204,212,${0.45 * k})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(235,238,242,${0.3 * k})`;
      ctx.beginPath(); ctx.arc(f.x - r * 0.3, f.y - r * 0.3, r * 0.55, 0, TAU); ctx.fill();
    } else if (f.kind === 'chip') {
      ctx.fillStyle = f.c; ctx.globalAlpha = Math.min(1, k * 2);
      ctx.fillRect(f.x - 1.4, f.y - 1.4, 2.8, 2.8);
      ctx.globalAlpha = 1;
    }
  }
}

/** Flechas arriba de la pantalla: por dónde van a entrar las próximas criaturas. */
function drawCostaArrows(ctx: CanvasRenderingContext2D, g: Game, cam: { x: number; y: number; s: number }, now: number) {
  const arr = g.costaArrows;
  if (!arr.length) return;
  const top = (250 - cam.y) / cam.s;
  const col: Record<string, string> = { armor: '201,210,224', fast: '143,233,255', swarm: '255,179,92' };
  arr.forEach((a, i) => {
    const p = 0.55 + 0.45 * Math.sin(now * 5 - i * 0.6), y = top + Math.sin(now * 5 - i) * 2.5;
    ctx.fillStyle = `rgba(${col[a.k]},${(0.85 - i * 0.15) * p})`;
    ctx.strokeStyle = 'rgba(0,10,20,.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(a.x - 9, y); ctx.lineTo(a.x + 9, y); ctx.lineTo(a.x, y + 11); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(a.x - 6, y - 7); ctx.lineTo(a.x + 6, y - 7); ctx.lineTo(a.x, y + 1); ctx.closePath(); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
  });
}


/** Buque de guerra aliado: barco con estela, banderín turquesa y fogonazos al disparar. */
function drawWarship(ctx: CanvasRenderingContext2D, f: NonNullable<Game['fleet']>, t: number) {
  ctx.save(); ctx.translate(f.x, f.y);
  // Espuma en la proa
  const fx = Math.cos(f.hd), fy = Math.sin(f.hd), wob = Math.sin(t * 9) * 1.2;
  ctx.fillStyle = 'rgba(235,247,255,.75)';
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx * 16 - fy * sg * 6, fy * 16 + fx * sg * 6 + 3, 5 + wob, 2.2, f.hd + sg * 0.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,10,25,.35)'; ctx.beginPath(); ctx.ellipse(3, 6, 24, 15, 0, 0, TAU); ctx.fill();
  const own = boatSheet('guerra'), sp = own || boatSheet('jugador');
  if (sp) blitSheet(ctx, sp, f.hd, Math.floor(t * sp.fps), (sp.len / sp.ppu) * (own ? 1 : 1.4), 5);
  else {
    ctx.rotate(f.hd);
    ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(0, 0, 21, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a2f3a'; for (const x of [-12, -4, 4, 12]) { ctx.fillRect(x - 1.5, -10, 3, 3); ctx.fillRect(x - 1.5, 7, 3, 3); }
    ctx.rotate(-f.hd);
  }
  // Banderín turquesa en lo alto del mástil (el modelo propio ya trae el suyo)
  if (own) { ctx.restore(); return; }
  const my = -34, wv = Math.sin(t * 7) * 1.5;
  ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(0, my + 12); ctx.lineTo(0, my); ctx.stroke();
  ctx.fillStyle = '#3fd7c4'; ctx.beginPath(); ctx.moveTo(0, my); ctx.lineTo(-13, my + 2.5 + wv); ctx.lineTo(0, my + 5); ctx.closePath(); ctx.fill();
  ctx.restore();
}


/* ---------- Estela del buque de guerra ---------- */
let wakePts: { x: number; y: number; hd: number; t: number }[] = [];
/** Estela en V que se abre y se desvanece por donde pasó el buque (se guarda en el render, no en la partida). */
function drawWake(ctx: CanvasRenderingContext2D, g: Game, now: number) {
  const f = g.fleet, LIFE = 3.2;
  if (f) {
    const last = wakePts[wakePts.length - 1];
    if (!last || Math.hypot(f.x - last.x, f.y - last.y) > 5) wakePts.push({ x: f.x, y: f.y, hd: f.hd, t: now });
  }
  wakePts = wakePts.filter(p => now - p.t < LIFE && now >= p.t);
  if (wakePts.length < 2) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Agua revuelta al centro
  for (let i = 1; i < wakePts.length; i++) {
    const a = wakePts[i - 1], b = wakePts[i], k = 1 - (now - b.t) / LIFE;
    ctx.strokeStyle = `rgba(200,232,250,${0.22 * k})`; ctx.lineWidth = 10 + (1 - k) * 10;
    ctx.beginPath(); ctx.moveTo(a.x, a.y + 4); ctx.lineTo(b.x, b.y + 4); ctx.stroke();
  }
  // Dos brazos de espuma que se abren
  for (const sg of [-1, 1]) {
    for (let i = 1; i < wakePts.length; i++) {
      const a = wakePts[i - 1], b = wakePts[i];
      const ka = 1 - (now - a.t) / LIFE, kb = 1 - (now - b.t) / LIFE;
      const oa = 7 + (1 - ka) * 26, ob = 7 + (1 - kb) * 26;
      const ax = a.x - Math.sin(a.hd) * sg * oa, ay = a.y + Math.cos(a.hd) * sg * oa + 4;
      const bx = b.x - Math.sin(b.hd) * sg * ob, by = b.y + Math.cos(b.hd) * sg * ob + 4;
      ctx.strokeStyle = `rgba(238,248,255,${0.65 * kb})`; ctx.lineWidth = 1.2 + kb * 1.6;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
  }
  // Burbujas de espuma sueltas
  for (let i = 0; i < wakePts.length; i += 2) {
    const p = wakePts[i], k = 1 - (now - p.t) / LIFE, h = Math.sin(i * 12.9898) * 43758.5453;
    const r = (h - Math.floor(h)) * 2 - 1;
    ctx.fillStyle = `rgba(240,250,255,${0.5 * k})`;
    ctx.beginPath(); ctx.arc(p.x - Math.sin(p.hd) * r * 12 * (1.4 - k), p.y + Math.cos(p.hd) * r * 12 * (1.4 - k) + 4, 1 + k, 0, TAU); ctx.fill();
  }
}

/** Luces del buque (pasada aditiva): farol de popa, luces de navegación y un reflector que alumbra hacia adelante. En niebla, más fuertes. */
function drawWarshipLights(ctx: CanvasRenderingContext2D, f: NonNullable<Game['fleet']>, now: number, fog: boolean) {
  const k = fog ? 1 : 0.55, ux = Math.cos(f.hd), uy = Math.sin(f.hd);
  // Reflector: cono de luz cálida hacia donde navega
  ctx.save(); ctx.translate(f.x + ux * 10, f.y + uy * 10 - 6); ctx.rotate(f.hd);
  const L = fog ? 150 : 90, gr = ctx.createLinearGradient(0, 0, L, 0);
  gr.addColorStop(0, `rgba(255,236,180,${0.32 * k})`); gr.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(L, -L * 0.32); ctx.lineTo(L, L * 0.32); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Halo y farol
  const pulse = 0.85 + 0.15 * Math.sin(now * 4);
  ctx.fillStyle = radial(ctx, f.x, f.y - 8, fog ? 70 : 40, [[0, `rgba(255,214,150,${0.45 * k * pulse})`], [1, 'rgba(255,214,150,0)']]);
  ctx.beginPath(); ctx.arc(f.x, f.y - 8, fog ? 70 : 40, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,236,170,${pulse})`; ctx.beginPath(); ctx.arc(f.x - ux * 12, f.y - uy * 12 - 10, 2.6, 0, TAU); ctx.fill();
  // Luces de navegación: babor roja y estribor turquesa, parpadean suave
  const blink = 0.6 + 0.4 * Math.sin(now * 6);
  for (const [sg, col] of [[-1, '255,90,90'], [1, '63,215,196']] as const) {
    const lx = f.x - uy * sg * 9, ly = f.y + ux * sg * 9 - 6;
    ctx.fillStyle = radial(ctx, lx, ly, 10 * (fog ? 1.6 : 1), [[0, `rgba(${col},${blink})`], [1, `rgba(${col},0)`]]);
    ctx.beginPath(); ctx.arc(lx, ly, 10 * (fog ? 1.6 : 1), 0, TAU); ctx.fill();
  }
}


/** Barril explosivo (herramienta): flota con la mecha encendida y un anillo que avisa dónde va a estallar. */
function drawToolBarrel(ctx: CanvasRenderingContext2D, sh: { tx: number; ty: number; R: number }, k: number, now: number) {
  const x = sh.tx, y = sh.ty + Math.sin(now * 3) * 1.5, blink = (Math.sin(now * (8 + k * 20)) + 1) / 2;
  ctx.strokeStyle = `rgba(255,${120 - 80 * k},70,${0.35 + 0.5 * blink})`; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.ellipse(sh.tx, sh.ty, sh.R, sh.R * 0.62, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(0,10,25,.3)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 4, 11, 4, 0, 0, TAU); ctx.fill();
  const sp = boatSheet('barril');
  if (sp) { ctx.save(); ctx.translate(x, y); blitSheet(ctx, sp, now * 0.6, 0, (sp.len / sp.ppu) * 1.2, 0); ctx.restore(); }
  else {
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.ellipse(x, y - 4, 8, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3b2a1c'; ctx.lineWidth = 1.5; for (const dy of [-9, 1]) { ctx.beginPath(); ctx.moveTo(x - 8, y + dy); ctx.lineTo(x + 8, y + dy); ctx.stroke(); }
    ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 5, y - 6, 10, 4);
  }
  // Mecha que chispea
  const fx = x + 2, fy = y - 16;
  ctx.fillStyle = `rgba(255,230,150,${0.6 + 0.4 * blink})`; ctx.beginPath(); ctx.arc(fx, fy, 2 + blink * 1.5, 0, TAU); ctx.fill();
  for (let i = 0; i < 3; i++) { const a = now * 9 + i * 2.1; ctx.fillStyle = 'rgba(255,190,90,.8)'; ctx.fillRect(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4 - 2, 1.5, 1.5); }
}

/* ---------- Travesía «Ruta de entrega» ---------- */

/** Lo que va pegado al agua: muelle, remolinos, marcas del galeón y balas en el aire. */
/* ---------- Espuma pintada (sin puntitos) ----------
 * Bandas de espuma de grosor variable, como un trazo de pincel: gruesas en unas partes y casi invisibles en otras,
 * y se mueven despacio. Sustituyen a las líneas punteadas en el agua (Victor no quiere puntitos). */
/** Anillo de espuma alrededor de (x, y): radio r, achatado por sq, grosor máximo w, opacidad a. */
export function foamRing(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, sq: number, w: number, a: number, seed: number, t: number) {
  if (a <= 0.01 || r <= 0) return;
  const N = 60, out: number[] = [], inn: number[] = [];
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * TAU;
    const rr = r * (1 + 0.035 * Math.sin(th * 3 + seed + t * 0.5) + 0.02 * Math.sin(th * 7 - seed * 1.3 - t * 0.8));
    const k = 0.5 + 0.5 * Math.sin(th * 2 + seed * 2.1 + t * 0.6) * Math.sin(th * 3 - seed + t * 0.35);
    const ww = w * (0.08 + 0.92 * k * k);
    out.push(x + Math.cos(th) * (rr + ww / 2), y + Math.sin(th) * (rr + ww / 2) * sq);
    inn.push(x + Math.cos(th) * (rr - ww / 2), y + Math.sin(th) * (rr - ww / 2) * sq);
  }
  ctx.beginPath(); ctx.moveTo(out[0], out[1]);
  for (let i = 2; i < out.length; i += 2) ctx.lineTo(out[i], out[i + 1]);
  for (let i = inn.length - 2; i >= 0; i -= 2) ctx.lineTo(inn[i], inn[i + 1]);
  ctx.closePath(); ctx.fillStyle = `rgba(235,248,255,${a})`; ctx.fill();
}
/** Franja de espuma horizontal de x0 a x1 a la altura y(x), grosor máximo w, opacidad a. */
function foamLine(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: (x: number) => number, w: number, a: number, seed: number, t: number) {
  const top: number[] = [], bot: number[] = [];
  for (let x = x0; x <= x1 + 0.1; x += 8) {
    const k = 0.5 + 0.5 * Math.sin(x * 0.021 + seed + t * 0.7) * Math.sin(x * 0.047 - seed * 1.7 - t * 0.45);
    const ww = w * (0.1 + 0.9 * k), yy = y(x);
    top.push(x, yy - ww / 2); bot.push(x, yy + ww / 2);
  }
  ctx.beginPath(); ctx.moveTo(top[0], top[1]);
  for (let i = 2; i < top.length; i += 2) ctx.lineTo(top[i], top[i + 1]);
  for (let i = bot.length - 2; i >= 0; i -= 2) ctx.lineTo(bot[i], bot[i + 1]);
  ctx.closePath(); ctx.fillStyle = `rgba(235,246,255,${a})`; ctx.fill();
}

/* ---------- Estela del barco de la Travesía ----------
 * Mismo estilo que la orilla del faro del juego principal: una línea de espuma que abraza el casco, anillos
 * punteados que se abren y se desvanecen, un halo turquesa suave y espuma en V con partículas finas.
 * Todo lo que suelta queda fijo en el AGUA (coordenadas del mar: x = tv.sx, y = tv.sy − tvScroll), así que no
 * se mueve ni gira con el barco: se queda atrás, se abre y se borra. Depende de la velocidad respecto al agua. */
type WakeBit = { k: 0 | 1 | 2 | 3; x: number; y: number; vx: number; vy: number; t: number; max: number; a: number; r: number; s?: number };
const wakeBits: WakeBit[] = [];
let wakeG: Game | null = null, wakeT = 0, wakePX = 0, wakePY = 0, wakeEmit = 0, wakeRing = 0, wakeSpd = 0;
const WSN = Math.sin((32 * Math.PI) / 180);
/** Vector del rumbo (sobre el agua) visto con la cámara del juego. */
const gdir = (h: number, d: number) => ({ x: Math.cos(h) * d, y: Math.sin(h) * d * WSN });
function drawShipWake(ctx: CanvasRenderingContext2D, g: Game, tv: Voyage, t: number) {
  const Sc = g.tvScroll, PX = tv.sx, PY = tv.sy - Sc;
  if (wakeG !== g || t < wakeT) { wakeG = g; wakeBits.length = 0; wakeT = t; wakePX = PX; wakePY = PY; wakeSpd = 0; }
  const dt = Math.min(0.1, t - wakeT); wakeT = t;
  if (dt > 0) {
    // Velocidad respecto al agua (joystick + el mar que corre por debajo), suavizada
    const v = Math.hypot(PX - wakePX, PY - wakePY) / dt;
    wakeSpd += (Math.min(160, v) - wakeSpd) * Math.min(1, dt * 6);
    wakePX = PX; wakePY = PY;
    const h = tv.heading, k = Math.min(1, wakeSpd / 110), moving = wakeSpd > 10;
    const st = gdir(h, -33), side = gdir(h + Math.PI / 2, 1);
    // Halo turquesa y espuma en V que salen de la popa hacia los lados
    // Se suelta por distancia recorrida (no por tiempo): misma densidad lento o rápido, sin líneas continuas
    wakeEmit -= wakeSpd * dt;
    if (moving && wakeEmit <= 0) {
      wakeEmit = 7;
      wakeBits.push({ k: 0, x: PX + st.x, y: PY + st.y, vx: 0, vy: 0, t: 0, max: 1.7, a: h, r: 9 });
      for (const sg of [-1, 1]) {
        const out = (14 + wakeSpd * 0.22) * (0.8 + Math.random() * 0.4), j = (Math.random() - 0.5) * 3;
        wakeBits.push({ k: 2, x: PX + st.x + side.x * (sg * 11 + j), y: PY + st.y + side.y * (sg * 11 + j), vx: side.x * sg * out - st.x * 0.25, vy: side.y * sg * out - st.y * 0.25, t: 0, max: 1.5, a: h, r: 0.3 + k * 0.7, s: sg });
      }
    }
    // Anillos punteados: se abren desde la popa al avanzar, o alrededor del casco con el barco quieto
    wakeRing -= dt;
    if (wakeRing <= 0) {
      wakeRing = moving ? 0.5 : 1.3;
      const c = moving ? { x: PX + st.x * 0.6, y: PY + st.y * 0.6 } : { x: PX, y: PY };
      wakeBits.push({ k: 1, x: c.x, y: c.y, vx: 0, vy: 0, t: 0, max: moving ? 1.8 : 2.4, a: h, r: moving ? 10 : 28 });
    }
    for (const b of wakeBits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.pow(0.3, dt); b.vx *= f; b.vy *= f; }
    for (let i = wakeBits.length - 1; i >= 0; i--) if (wakeBits[i].t >= wakeBits[i].max) wakeBits.splice(i, 1);
    if (wakeBits.length > 420) wakeBits.splice(0, wakeBits.length - 420);
  }
  // Del mar a la pantalla del mundo (el barco está en 0,0)
  const ox = -tv.sx, oy = Sc - tv.sy;
  ctx.save();
  // 1) Halo turquesa suave (como las franjas claras alrededor de la isla)
  for (const b of wakeBits) if (b.k === 0) {
    const p = b.t / b.max, r = b.r + p * 18;
    ctx.fillStyle = `rgba(110,200,225,${0.075 * (1 - p) * Math.min(1, wakeSpd / 40)})`;
    ctx.beginPath(); ctx.ellipse(b.x + ox, b.y + oy, r, r * 0.55, 0, 0, TAU); ctx.fill();
  }
  // 2) Anillos de espuma (trazo de pincel) que se abren y se desvanecen
  ctx.lineCap = 'round';
  for (const b of wakeBits) if (b.k === 1) {
    const p = b.t / b.max, r = b.r + p * (b.r > 20 ? 26 : 38);
    foamRing(ctx, b.x + ox, b.y + oy, r, 0.55, 3.2 * (1 - p * 0.6), 0.5 * (1 - p) * Math.min(1, p * 6), b.a * 3 + b.max * 7, t);
  }
  // 3) Espuma en V: dos cintas continuas (una por costado) que nacen en la popa, se abren, se ensanchan y se borran
  for (const sg of [-1, 1]) {
    const pts = wakeBits.filter(b => b.k === 2 && b.s === sg);
    if (pts.length < 2) continue;
    const L: number[] = [], R: number[] = [], A: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const b = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      let dx = q.x - o.x, dy = q.y - o.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const p = b.t / b.max, w = (1.2 + p * 3.2) * (0.6 + b.r * 0.5) * (0.75 + 0.25 * Math.sin(i * 1.3 + t * 2));
      L.push(b.x + ox - dy * w, b.y + oy + dx * w); R.push(b.x + ox + dy * w, b.y + oy - dx * w);
      A.push(0.42 * (1 - p) * (1 - p) * (0.4 + b.r * 0.6));
    }
    // En tramos de 4 puntos que comparten bordes: la opacidad baja con la edad sin dejar costuras ni cuentas
    for (let i = 0; i < pts.length - 1; i += 3) {
      const j = Math.min(pts.length - 1, i + 3);
      ctx.fillStyle = `rgba(236,248,255,${(A[i] + A[j]) / 2})`;
      ctx.beginPath(); ctx.moveTo(L[i * 2], L[i * 2 + 1]);
      for (let m = i + 1; m <= j; m++) ctx.lineTo(L[m * 2], L[m * 2 + 1]);
      for (let m = j; m >= i; m--) ctx.lineTo(R[m * 2], R[m * 2 + 1]);
      ctx.closePath(); ctx.fill();
    }
  }
  // 5) Espuma que abraza el casco (como la orilla de la isla): una banda pegada y otra más suave que respira
  const h = tv.heading, br = Math.sin(t * 2.4);
  ctx.translate(0, 3); ctx.scale(1, WSN); ctx.rotate(h);
  foamRing(ctx, 1, 0, 37 + br, (15 + br * 0.6) / (37 + br), 3.4, 0.4 + 0.1 * br, 1.7, t);
  foamRing(ctx, 0, 0, 46 + br * 2, (22 + br) / (46 + br * 2), 2.6, 0.2 + 0.07 * br, 4.2, t);
  ctx.restore();
}

function drawTvFlat(ctx: CanvasRenderingContext2D, g: Game, tv: Voyage, t: number, zoneId: string) {
  const d = tv.dock;
  if (d) {
    const im = tvArt('muelle-' + zoneId) || tvArt('muelle-bahia');
    if (im) ctx.drawImage(im, d.x - d.w / 2, d.y, d.w, d.h);
    else {
      // muelle por código: muelle de tablas hasta el atracadero y la orilla
      ctx.fillStyle = '#6b4a2c'; ctx.fillRect(d.x - 26, d.y + d.h * 0.12, 52, d.h * 0.62);
      ctx.fillStyle = '#8a6a44'; for (let y = d.y + d.h * 0.12; y < d.y + d.h * 0.74; y += 8) ctx.fillRect(d.x - 26, y, 52, 5);
      ctx.fillStyle = '#5b5148'; ctx.fillRect(d.x - d.w / 2, d.y + d.h * 0.72, d.w, d.h * 0.28);
    }
  }
  for (const o of tv.obst) if (o.kind === 'remolino') {
    const im = tvArt('ruta-remolino'), R = o.r * 1.5;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(1, 0.7); ctx.rotate(-t * 1.6); ctx.globalAlpha = 0.85;
    if (im) ctx.drawImage(im, -R, -R, R * 2, R * 2);
    else { ctx.strokeStyle = 'rgba(220,245,255,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, R * (0.35 + i * 0.25), i, i + 4); ctx.stroke(); } }
    ctx.restore();
  }
  // Marcas donde caerán las balas del galeón: círculo rojo que se cierra
  for (const m of tv.marks) {
    const k = Math.max(0, Math.min(1, m.t / m.max)), blink = 0.5 + 0.5 * Math.sin(t * 18);
    ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1, 0.62);
    ctx.fillStyle = `rgba(255,60,50,${0.1 + 0.22 * k})`; ctx.beginPath(); ctx.arc(0, 0, m.R, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,90,70,${0.55 + 0.4 * blink * k})`; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(0, 0, m.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,220,200,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, m.R * (1 - k) + 3, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}
/** Balas del galeón en el aire (encima de todo). */
function drawTvBalls(ctx: CanvasRenderingContext2D, tv: Voyage) {
  for (const m of tv.marks) {
    if (m.t < 0) continue; // su cañón todavía no dispara
    const p = Math.min(1, m.t / m.max), x = m.gx + (m.x - m.gx) * p, y0 = m.gy + (m.y - m.gy) * p, h = Math.sin(Math.PI * p) * 110;
    ctx.fillStyle = 'rgba(0,10,25,.3)'; ctx.beginPath(); ctx.ellipse(x, y0, 5, 2.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a2d33'; ctx.beginPath(); ctx.arc(x, y0 - h, 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,90,.7)'; ctx.beginPath(); ctx.arc(x - 1.2, y0 - h - 1.2, 1.6, 0, TAU); ctx.fill();
  }
}
/** Cartel de bifurcación (Travesía §4.3): boya con un letrero de madera que dice a qué ruta lleva, con flechas hacia su lado. */
function drawForkSign(ctx: CanvasRenderingContext2D, o: TvObst, t: number) {
  const k = o.fk!, col = TV_FORK.col[k], side = o.sd || (o.x < 0 ? -1 : 1), bob = Math.sin(t * 2 + o.id) * 2;
  ctx.save(); ctx.translate(o.x, o.y + bob);
  // el del lado por donde va el barco se ve más grande y brillante; el otro, apagado
  if (o.sel === false) ctx.globalAlpha = 0.55;
  if (o.sel) { ctx.scale(1.12, 1.12); ctx.shadowColor = col; ctx.shadowBlur = 16 + 6 * Math.sin(t * 6); }
  // espuma, boya y poste
  ctx.strokeStyle = `rgba(225,245,255,${0.4 + 0.2 * Math.sin(t * 3 + o.id)})`; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 3, 20, 8, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#b8322c'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(-2, -46, 4, 46);
  // letrero
  const name = forkName(k), w = Math.max(84, name.length * 6.6 + 34), h = 34, y0 = -86;
  ctx.fillStyle = 'rgba(0,10,20,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 2, y0 + 3, w, h, 7); ctx.fill();
  const gr = ctx.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#9a6b3f'); gr.addColorStop(1, '#6b4526');
  ctx.fillStyle = gr; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-w / 2, y0, w, h, 7); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '15px "Lilita One", sans-serif'; ctx.fillText(TV_FORK.icon[k], 0, y0 + 10);
  ctx.font = '11px "Lilita One", sans-serif'; ctx.fillStyle = '#fff6e4'; ctx.fillText(name.toUpperCase(), 0, y0 + 25);
  // flechas hacia su lado
  const p = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.fillStyle = col;
  for (let i = 0; i < 2; i++) {
    const ax = side * (w / 2 + 10 + i * 11 + p * 4), ay = y0 + h / 2;
    ctx.globalAlpha = 0.9 - i * 0.35;
    ctx.beginPath(); ctx.moveTo(ax + side * 8, ay); ctx.lineTo(ax - side * 2, ay - 8); ctx.lineTo(ax - side * 2, ay + 8); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.restore();
}
function drawObst(ctx: CanvasRenderingContext2D, o: TvObst, t: number) {
  if (o.kind === 'cartel') return drawForkSign(ctx, o, t);
  const im = tvArt('ruta-' + o.kind), S = o.kind === 'roca' ? o.r * 2.9 : o.kind === 'mina' ? o.r * 3.2 : o.r * 4.2;
  const bob = o.kind === 'roca' ? 0 : Math.sin(t * 2.2 + o.id) * 1.6;
  ctx.save(); ctx.translate(o.x, o.y + bob);
  // espuma alrededor
  ctx.strokeStyle = `rgba(225,245,255,${0.35 + 0.2 * Math.sin(t * 3 + o.id)})`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 2, o.r * 1.15, o.r * 0.55, 0, 0, TAU); ctx.stroke();
  if (im) ctx.drawImage(im, -S / 2, -S * 0.78, S, S);
  else {
    ctx.fillStyle = o.kind === 'roca' ? '#6f7680' : o.kind === 'mina' ? '#4a3a30' : '#c0392b';
    ctx.beginPath(); ctx.arc(0, -o.r * 0.4, o.r, 0, TAU); ctx.fill();
  }
  if (o.kind === 'mina') { const b = 0.5 + 0.5 * Math.sin(t * 7 + o.id); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,60,40,${0.35 * b})`; ctx.beginPath(); ctx.arc(0, -S * 0.62, 8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** Faro de la vuelta: siempre derecho aunque la cámara gire. */
function drawTvFaro(ctx: CanvasRenderingContext2D, tv: Voyage, L: { x: number; y: number }, t: number) {
  const sp = boatSheet('faroTv');
  if (!sp) return drawTvFaroFlat(ctx, L);
  ctx.save(); ctx.translate(L.x, L.y);
  // Oleaje alrededor del islote y de los pilotes del muelle
  const sn = Math.sin(TVF.elev);
  ctx.strokeStyle = `rgba(225,245,255,${0.28 + 0.12 * Math.sin(t * 2.2)})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 2, 0.5 * TVF.L + 6 + Math.sin(t * 1.7) * 2, 0.42 * sn * TVF.L + 4, 0, 0, TAU); ctx.stroke();
  blitSheet(ctx, sp, 0, Math.floor(t * sp.fps), TVF.L / sp.ppu, 0);
  // Cajas entregadas: se apilan en la punta del muelle (Supply_Drop) mientras se descarga, y se quedan
  const n = tv.phase === 'turn' ? Math.max(0, Math.min(5, Math.floor((tv.turnP - 0.36) / 0.065))) : tv.phase === 'back' ? 5 : 0;
  const D = tvfPt(TVF.drop), spots = [[-7, 0], [6, 1], [-1, -5], [-8, -8], [5, -9]];
  for (let i = 0; i < n; i++) {
    const [ox, oy] = spots[i], x = D.x + ox, y = D.y + oy - (i >= 2 ? 6 : 0);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - 5, y + 1, 11, 3);
    ctx.fillStyle = '#9a7442'; ctx.fillRect(x - 5, y - 6, 10, 7);
    ctx.fillStyle = '#c9a265'; ctx.fillRect(x - 5, y - 9, 10, 3.5);
    ctx.strokeStyle = '#5b4128'; ctx.lineWidth = 0.8; ctx.strokeRect(x - 5, y - 9, 10, 10);
  }
  ctx.restore();
}
/** Respaldo mientras no cargue el modelo: el dibujo plano de antes. */
function drawTvFaroFlat(ctx: CanvasRenderingContext2D, L: { x: number; y: number }) {
  const im = tvArt('faro-vuelta'), W = 150, H = W * 683 / 512;
  ctx.save(); ctx.translate(L.x, L.y);
  ctx.strokeStyle = 'rgba(225,245,255,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 4, W * 0.42, W * 0.16, 0, 0, TAU); ctx.stroke();
  if (im) ctx.drawImage(im, -W / 2, -H * 0.86, W, H);
  else {
    ctx.fillStyle = '#5b5148'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#efe6d2'; ctx.fillRect(-12, -120, 24, 118);
    ctx.fillStyle = '#c0392b'; for (let y = -100; y < 0; y += 36) ctx.fillRect(-12, y, 24, 14);
  }
  ctx.restore();
}
/** Galeón pirata que cruza: el barco del capitán en 3D (16 vistas), tocando el agua, con estela y espuma en la proa. */
const GAL_R = 36;
/** Galeón pirata de la Travesía: modelo 3D propio (barco-galeon), cruza de lado y dispara por las bocas reales de estribor. */
function drawGaleon(ctx: CanvasRenderingContext2D, gl: NonNullable<Voyage['gal']>, t: number) {
  const d = gl.dir, hd = d > 0 ? 0 : Math.PI, L = GALEON.L, sp = boatSheet('galeon');
  if (!sp) return drawGaleonOld(ctx, gl, t, hd);
  const bob = Math.sin(t * 1.3) * 1.2;
  // Estela en V desde la popa, espuma en la proa y agua revuelta a lo largo del casco
  const sx = gl.x - d * L * 0.5, sy = gl.y;
  ctx.lineCap = 'round';
  for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) {
    const ex = sx - d * L * (1.1 + k * 0.5), ey = sy + sg * L * (0.16 + k * 0.12);
    const gr = ctx.createLinearGradient(sx, sy, ex, ey);
    gr.addColorStop(0, `rgba(235,247,255,${k ? 0.3 : 0.55})`); gr.addColorStop(1, 'rgba(235,247,255,0)');
    ctx.strokeStyle = gr; ctx.lineWidth = k ? 1.4 : 2.4;
    ctx.beginPath(); ctx.moveTo(sx, sy + sg * L * 0.05); ctx.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 + Math.sin(t * 3 + sg + k) * 3, ex, ey); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,10,25,.38)'; ctx.beginPath(); ctx.ellipse(gl.x, gl.y + 2, L * 0.56, L * 0.12, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(230,245,255,${0.3 + 0.15 * Math.sin(t * 3)})`; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(gl.x, gl.y + 2, L * 0.58 + Math.sin(t * 2) * 2, L * 0.135, 0, 0, TAU); ctx.stroke();
  // Espuma que levanta la proa (manchas sueltas, no una flecha)
  const bx = gl.x + d * L * 0.5;
  for (let i = 0; i < 5; i++) {
    const q = (t * 0.9 + i / 5) % 1, sg = i % 2 ? 1 : -1;
    ctx.fillStyle = `rgba(240,250,255,${0.5 * (1 - q)})`;
    ctx.beginPath(); ctx.ellipse(bx - d * q * 26, gl.y + 4 + sg * (6 + q * 14), 7 + q * 5, 2.5 + q * 1.5, 0, 0, TAU); ctx.fill();
  }
  ctx.save(); ctx.translate(gl.x, gl.y + bob);
  blitSheet(ctx, sp, hd, Math.floor(t * sp.fps), L / sp.ppu, 0);
  ctx.restore();
  // Aviso antes de la andanada: las bocas de estribor (las que miran hacia ti) se encienden
  if (gl.pose === 1) {
    const k = 0.5 + 0.5 * Math.sin(t * 22);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const m = galMuzzle(i, d), x = gl.x + m.x, y = gl.y + m.y + bob;
      ctx.fillStyle = radial(ctx, x, y, 11, [[0, `rgba(255,190,90,${0.85 * k})`], [1, 'rgba(255,120,40,0)']]);
      ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
/** Respaldo mientras no cargue la hoja del galeón: el barco del capitán. */
function drawGaleonOld(ctx: CanvasRenderingContext2D, gl: NonNullable<Voyage['gal']>, t: number, hd: number) {
  const sp = boatSheet('captain');
  shipWake(ctx, { x: gl.x, y: gl.y, hd, r: GAL_R, age: gl.t, id: 77, type: 'captain' } as unknown as Enemy, t);
  ctx.fillStyle = 'rgba(0,10,25,.35)'; ctx.beginPath(); ctx.ellipse(gl.x, gl.y + GAL_R * 0.25, GAL_R * 1.5, GAL_R * 0.45, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(gl.x, gl.y + Math.sin(t * 1.3) * 1.2);
  if (sp) blitSheet(ctx, sp, hd, 0, (GAL_R * sp.len * 1.18) / sp.ppu, 0);
  else { ctx.fillStyle = '#4a2a1a'; ctx.fillRect(-GAL_R * 1.3, -10, GAL_R * 2.6, 26); ctx.fillStyle = '#222'; ctx.fillRect(-4, -GAL_R * 1.6, 6, GAL_R * 1.5); }
  ctx.restore();
}

