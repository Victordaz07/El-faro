/**
 * Fondo animado del menú principal: la pintura del faro con el mar ondulando,
 * el haz girando, el farol latiendo, lluvia, niebla y relámpagos.
 * Todo por código sobre una sola imagen (sin GIF ni video).
 * Solo dibuja mientras el menú está visible y a ~30 cuadros por segundo.
 */

// Puntos de la pintura (fracciones de la imagen 1080×1920)
const LAMP = { x: 0.2796, y: 0.2047 };
const SEA_Y = 0.325; // desde aquí hacia abajo el agua ondula (horizonte)
// Capa del faro con la isla, recortada: va quieta encima del mar que ondula
const FG = { x: 29 / 1080, y: 275 / 1920, w: 845 / 1080, h: 818 / 1920 };

interface Drop { x: number; y: number; l: number; v: number }
interface Foam { x: number; y: number; len: number; w: number; t: number; life: number }

const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// Espuma en zonas de olas de la pintura (px de la imagen 1080×1920)
const newFoam = (): Foam => ({ x: 40 + Math.random() * 1040, y: 650 + Math.pow(Math.random(), 1.6) * 520, len: 6 + Math.random() * 14, w: Math.random() * 1.2, t: 0, life: 1.6 + Math.random() * 2.2 });

/**
 * Haz del faro visto de lado: gira alrededor de la torre, así que se acorta y se ensancha
 * al pasar de frente o de espaldas (sin saltos), con bordes suaves y un brillo más fuerte en el centro.
 */
function beam(c: CanvasRenderingContext2D, lx: number, ly: number, a: number, dw: number, k: number) {
  const ca = Math.cos(a), toward = Math.sin(a);
  const reach = Math.abs(ca);
  if (reach < 0.02) return;
  const L = dw * 1.3 * reach, dir = Math.sign(ca);
  const ex = lx + dir * L, ey = ly + L * 0.07;
  const w0 = dw * 0.012, w1 = dw * (0.05 + 0.16 * (1 - reach) + (toward > 0 ? 0.04 : 0));
  const base = (0.1 + 0.08 * (toward > 0 ? toward : 0)) * k;
  c.globalCompositeOperation = 'lighter';
  for (const [m, al] of [[1, base * 0.6], [0.55, base * 0.8], [0.22, base]] as const) {
    const g = c.createLinearGradient(lx, ly, ex, ey);
    g.addColorStop(0, `rgba(255,236,175,${al * 1.4})`); g.addColorStop(0.35, `rgba(255,232,170,${al * 0.7})`); g.addColorStop(1, 'rgba(255,230,170,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(lx, ly - w0 * m); c.lineTo(ex, ey - w1 * m); c.lineTo(ex, ey + w1 * m); c.lineTo(lx, ly + w0 * m);
    c.closePath(); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}

/** Gaviotas que planean cerca de la torre. */
function gulls(c: CanvasRenderingContext2D, lx: number, ly: number, dw: number, t: number) {
  c.strokeStyle = 'rgba(225,235,245,.75)'; c.lineWidth = 1.4; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = dw * (0.18 + i * 0.07), sp = 0.12 + i * 0.03;
    const x = lx + Math.cos(t * sp + i * 2.1) * r, y = ly - dw * 0.05 + Math.sin(t * sp * 2 + i) * dw * 0.025 + i * 10;
    const flap = Math.sin(t * (5 + i) + i) * 3, sz = 5 + i;
    c.beginPath(); c.moveTo(x - sz, y - flap); c.quadraticCurveTo(x - sz * 0.4, y - 2, x, y); c.quadraticCurveTo(x + sz * 0.4, y - 2, x + sz, y - flap); c.stroke();
  }
}

export function startMenuFx(cv: HTMLCanvasElement, url: string, fgUrl: string, visible: () => boolean, onFlash: () => void) {
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const img = new Image();
  img.src = url;
  const fg = new Image();
  if (fgUrl) fg.src = fgUrl;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1;
  const drops: Drop[] = [];
  const tc = document.createElement('canvas'); // capa de los tentáculos
  const foam: Foam[] = Array.from({ length: 26 }, () => { const f = newFoam(); f.t = Math.random() * f.life; return f; });
  let bolt: { pts: number[][]; t: number } | null = null;
  let flash = 0, nextBolt = 4 + Math.random() * 6, last = 0, acc = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    drops.length = 0;
    const n = Math.round((W * H) / 5200);
    for (let i = 0; i < n; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, l: 10 + Math.random() * 16, v: 520 + Math.random() * 380 });
  }
  addEventListener('resize', resize);

  function makeBolt() {
    const x0 = W * (0.12 + Math.random() * 0.76);
    const pts = [[x0, -10]];
    let x = x0, y = -10;
    while (y < H * (0.22 + Math.random() * 0.12)) { y += 10 + Math.random() * 18; x += (Math.random() - 0.5) * 26; pts.push([x, y]); }
    bolt = { pts, t: 0 };
  }

  function draw(t: number, dt: number) {
    const c = ctx!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#061b2c'; c.fillRect(0, 0, W, H);
    if (!img.complete || !img.naturalWidth) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // Encuadre tipo "cover" con un acercamiento lento
    const zoom = 1.04 + 0.025 * Math.sin(t * 0.045);
    const s = Math.max(W / iw, H / ih) * zoom;
    const dw = iw * s, dh = ih * s;
    // Bajamos la pintura para que el farol quede debajo del título; arriba se rellena con el color del cielo
    const ox = (W - dw) * 0.42 + Math.sin(t * 0.03) * 6, oy = Math.max(0, H * 0.27 - dh * LAMP.y);
    c.drawImage(img, ox, oy, dw, dh);
    if (oy > 0) { // unión suave entre el relleno y el borde de la pintura
      const fade = c.createLinearGradient(0, oy, 0, oy + 40);
      fade.addColorStop(0, '#061b2c'); fade.addColorStop(1, 'rgba(6,27,44,0)');
      c.fillStyle = fade; c.fillRect(0, oy, W, 40);
    }
    const lx = ox + dw * LAMP.x, ly = oy + dh * LAMP.y;
    const ky = (y: number) => oy + y * dh / 1920, kx = (x: number) => ox + x * dw / 1080; // px de la pintura → pantalla
    if (!still) {
      // Tentáculos del fondo: se mecen desde la base y de vez en cuando se alzan un poco
      const TB = 627, TT = 430, X0 = 640, rise = Math.pow(0.5 + 0.5 * Math.sin(t * 0.3 - 1), 3) * 0.3;
      // Se dibuja en una capa aparte con el borde izquierdo difuminado para que no se note el corte
      const bw = Math.ceil(dw * (1080 - X0) / 1080), bh = Math.ceil((TB - TT) * dh / 1920) + 2;
      if (tc.width !== bw || tc.height !== bh) { tc.width = bw; tc.height = bh; }
      const tx = tc.getContext('2d')!;
      tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, bw, bh);
      for (let y = TT; y < TB; y += 2) {
        const u = (TB - y) / (TB - TT);
        const w = Math.pow(u, 1.4) * (1 - smooth(0.7, 1, u));
        const dx = w * (Math.sin(t * 0.7) * 22 + Math.sin(t * 1.6 + y * 0.03) * 6);
        const src = y + rise * (TB - y) * (1 - u) * 1.6;
        tx.drawImage(img, X0 - 40, src, 1080 - X0 + 40, 2, (dx - 40) * dw / 1080, (y - TT) * dh / 1920, dw * (1080 - X0 + 40) / 1080, (2 * dh) / 1920 + 0.6);
      }
      tx.globalCompositeOperation = 'destination-in';
      const mg = tx.createLinearGradient(0, 0, bw * 0.25, 0);
      mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,1)');
      tx.fillStyle = mg; tx.fillRect(0, 0, bw, bh);
      c.drawImage(tc, kx(X0), ky(TT));
      // Mar: cada franja se corre de lado y toma su color de un poco más arriba o abajo, como olas que pasan
      const sy0 = Math.max(0, Math.floor(ky(1920 * SEA_Y))), strip = 3;
      for (let y = sy0; y < Math.min(H, oy + dh); y += strip) {
        const k = Math.min(1, (y - sy0) / Math.max(1, (H - sy0) * 0.6));
        const dx = Math.sin(y * 0.05 + t * 1.5) * (1.5 + k * 6) + Math.sin(y * 0.013 - t * 0.6) * k * 4;
        const dy = Math.sin(y * 0.035 - t * 1.9) * (0.5 + k * 5);
        const srcY = (y - oy + dy) / s;
        c.drawImage(img, 0, srcY, iw, strip / s, ox + dx, y, dw, strip + 0.5);
      }
      // Espuma: trazos claros que aparecen sobre las crestas, se corren con el viento y se apagan
      c.lineCap = 'round';
      for (const f of foam) {
        f.t += dt;
        if (f.t > f.life) Object.assign(f, newFoam());
        const a = Math.sin((f.t / f.life) * Math.PI) * 0.5;
        const fx = kx(f.x) - f.t * 9, fy = ky(f.y) + Math.sin(t * 1.9 - f.y * 0.035) * 3;
        c.strokeStyle = `rgba(215,245,245,${a})`; c.lineWidth = 1.2 + f.w;
        c.beginPath(); c.moveTo(fx - f.len, fy + 2); c.quadraticCurveTo(fx, fy - 3, fx + f.len, fy + 1); c.stroke();
      }
    }
    const a = t * 0.62;
    if (fg.complete && fg.naturalWidth) c.drawImage(fg, kx(FG.x * 1080), ky(FG.y * 1920), dw * FG.w, dh * FG.h);
    if (!still) gulls(c, lx, ly, dw, t);
    // Dos lentes opuestas: la que mira hacia nosotros brilla más (sin cambios bruscos)
    beam(c, lx, ly, a + Math.PI, dw, 0.45 + 0.55 * (0.5 - 0.5 * Math.sin(a)));
    beam(c, lx, ly, a, dw, 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(a)));
    // Polvo y gotas que brillan dentro del haz delantero
    const ca = Math.cos(a), face = Math.max(0, Math.sin(a));
    c.globalCompositeOperation = 'lighter';
    if (Math.abs(ca) > 0.08) for (let i = 0; i < 40; i++) {
      const L = Math.max(W, H) * 0.9 * Math.abs(ca), d = ((hash(i) * L + t * (30 + hash(i + 3) * 40)) % L) + 10;
      const off = (hash(i + 9) - 0.5) * (8 + d * 0.22) + Math.sin(t * 1.5 + i) * 2;
      const al = (1 - d / L) * (0.3 + 0.3 * Math.sin(t * 3 + i * 1.7)) * Math.abs(ca);
      if (al <= 0) continue;
      c.fillStyle = `rgba(255,240,200,${al})`;
      c.fillRect(lx + Math.sign(ca) * d, ly + d * 0.06 + off, 1.6, 1.6);
    }
    // Farol: late y destella con rayas de lente cuando el haz mira de frente
    const pr = dw * 0.05 * (1 + 0.12 * Math.sin(t * 3.1)) * (1 + face * 0.9);
    const gl = c.createRadialGradient(lx, ly, 0, lx, ly, pr);
    gl.addColorStop(0, `rgba(255,244,210,${0.45 + face * 0.4})`); gl.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = gl; c.fillRect(lx - pr, ly - pr, pr * 2, pr * 2);
    const fp = Math.pow(face, 3);
    if (fp > 0.02) {
      for (const [w, h, al] of [[W * 0.7, 2, 0.6], [W * 0.25, 1.2, 0.45]] as const) {
        const lg = c.createLinearGradient(lx - w, 0, lx + w, 0);
        lg.addColorStop(0, 'rgba(255,230,170,0)'); lg.addColorStop(0.5, `rgba(255,240,205,${al * fp})`); lg.addColorStop(1, 'rgba(255,230,170,0)');
        c.fillStyle = lg; c.fillRect(lx - w, ly - h / 2, w * 2, h);
      }
      c.fillStyle = `rgba(255,236,190,${0.07 * fp})`; c.fillRect(0, 0, W, H);
    }
    c.globalCompositeOperation = 'source-over';
    // Niebla que pasa a media altura
    for (let i = 0; i < 3; i++) {
      const fx = ((t * (8 + i * 5) + i * 400) % (W + 600)) - 300, fy = H * (0.34 + i * 0.07);
      const fr = 220 + i * 60;
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, fr);
      fg.addColorStop(0, 'rgba(150,185,215,0.05)'); fg.addColorStop(1, 'rgba(150,185,215,0)');
      c.fillStyle = fg; c.save(); c.translate(fx, fy); c.scale(1.8, 0.45); c.translate(-fx, -fy);
      c.fillRect(fx - fr, fy - fr, fr * 2, fr * 2); c.restore();
    }
    if (still) return;
    // Relámpagos
    nextBolt -= dt;
    if (nextBolt <= 0) { makeBolt(); flash = 1; nextBolt = 7 + Math.random() * 9; onFlash(); }
    if (flash > 0) {
      const f = flash * (0.6 + 0.4 * Math.sin(flash * 40));
      c.fillStyle = `rgba(200,225,255,${0.22 * f})`; c.fillRect(0, 0, W, H);
      flash = Math.max(0, flash - dt * 2.2);
    }
    if (bolt) {
      bolt.t += dt;
      const ba = Math.max(0, 1 - bolt.t * 3);
      if (ba <= 0) bolt = null;
      else {
        c.strokeStyle = `rgba(220,235,255,${ba})`; c.lineWidth = 2.2; c.shadowColor = '#9cc8ff'; c.shadowBlur = 14;
        c.beginPath(); bolt.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
        c.shadowBlur = 0;
      }
    }
    // Lluvia
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(190,215,240,0.22)'; c.lineWidth = 1;
    c.beginPath();
    for (const d of drops) {
      d.y += d.v * dt; d.x -= d.v * dt * 0.22;
      if (d.y > H) { d.y = -d.l; d.x = Math.random() * (W + 80); }
      if (d.x < -20) d.x += W + 40;
      c.moveTo(d.x, d.y); c.lineTo(d.x + d.l * 0.22, d.y - d.l);
    }
    c.stroke();
  }

  function loop(now: number) {
    requestAnimationFrame(loop);
    const t = now / 1000, dt = Math.min(0.1, t - (last || t)); last = t;
    if (!visible()) return;
    if (cv.clientWidth !== W || cv.clientHeight !== H) resize();
    acc += dt;
    if (acc < 1 / 32) return; // ~30 fps es suficiente para el fondo
    draw(t, acc); acc = 0;
  }
  resize();
  requestAnimationFrame(loop);
}
