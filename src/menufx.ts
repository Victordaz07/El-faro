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
    // Mar: franjas desplazadas en ondas (más fuerte cerca de la orilla)
    if (!still) {
      const sy0 = Math.max(0, Math.floor(oy + dh * SEA_Y)), strip = 3;
      for (let y = sy0; y < Math.min(H, oy + dh); y += strip) {
        const k = (y - sy0) / Math.max(1, H - sy0);
        const dx = Math.sin(y * 0.045 + t * 1.6) * (0.6 + k * 2.6) + Math.sin(y * 0.011 - t * 0.7) * k * 2;
        const srcY = (y - oy) / s;
        c.drawImage(img, 0, srcY, iw, strip / s, ox + dx, y, dw, strip);
      }
    }
    if (fg.complete && fg.naturalWidth) c.drawImage(fg, ox + dw * FG.x, oy + dh * FG.y, dw * FG.w, dh * FG.h);
    const lx = ox + dw * LAMP.x, ly = oy + dh * LAMP.y;
    c.globalCompositeOperation = 'lighter';
    // Haz del faro: gira de un lado a otro con perspectiva
    const a = t * 0.55, dir = Math.cos(a), face = Math.max(0, Math.sin(a));
    const len = Math.max(W, H) * 1.1, half = 0.05 + 0.1 * (1 - Math.abs(dir));
    const ang = dir >= 0 ? -0.08 : Math.PI + 0.08;
    const g = c.createRadialGradient(lx, ly, 0, lx, ly, len * (0.35 + 0.65 * Math.abs(dir)));
    const al = 0.12 + 0.12 * Math.abs(dir);
    g.addColorStop(0, `rgba(255,233,168,${al})`); g.addColorStop(0.5, `rgba(255,233,168,${al * 0.35})`); g.addColorStop(1, 'rgba(255,233,168,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(lx, ly);
    c.arc(lx, ly, len, ang - half, ang + half); c.closePath(); c.fill();
    // Farol: late, y destella cuando el haz mira de frente
    const pr = dw * 0.05 * (1 + 0.12 * Math.sin(t * 3.1)) * (1 + face * 0.8);
    const gl = c.createRadialGradient(lx, ly, 0, lx, ly, pr);
    gl.addColorStop(0, `rgba(255,244,210,${0.45 + face * 0.35})`); gl.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = gl; c.fillRect(lx - pr, ly - pr, pr * 2, pr * 2);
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
