// Casa de Mareas (prueba): pantalla dentro del Perfil y celebración de victoria. Solo dibujo y botones; la lógica está
// en casa.ts. El probador es estado de esta pantalla: probar un color o un faro nunca lo equipa ni lo guarda.
import { MAREAS, SLOTS, ABIERTOS, PRECIO_HIPOTESIS, type LookSave, type Marea, type MarId, type Slot, type Fitting,
  fittingFrom, equipFitting, grantTest, clearTest, owns, isOpen } from './casa';
import { faroArt, boatSheet, casaFaroUrl, CASA_COFRE, ready } from './art';
import { drawPlayerShipSprite } from './render';
import { BOAT } from './game';
import { L } from './i18n';

export interface CasaDeps {
  look: () => LookSave;
  /** Guarda y vuelve a aplicar lo equipado en el dibujo del juego. */
  saved: () => void;
  click: () => void; buy: () => void;
  toast: (title: string, sub: string) => void;
  esc: (s: string) => string;
  reduce: () => boolean;
}

const SLOT_NAME: Record<Slot, () => string> = {
  faro: () => L('Faro', 'Lighthouse'), casco: () => L('Casco', 'Hull'), velas: () => L('Velas', 'Sails'), fiesta: () => L('Victoria', 'Victory'),
};
const marOf = (id: MarId | null) => (id ? MAREAS.find(x => x.id === id) || null : null);

let fit: Fitting | null = null, sea: MarId = 'bahia', hd = Math.PI / 2 + Math.PI / 8, raf = 0, fxStart = -1;
/** Al salir de la pantalla: se olvida lo que se estaba probando (nunca queda puesto). */
export function leaveCasa() { fit = null; if (raf) cancelAnimationFrame(raf); raf = 0; }

export function drawCasa(panel: HTMLElement, d: CasaDeps) {
  const look = d.look();
  if (!fit) fit = fittingFrom(look);
  const m = MAREAS.find(x => x.id === sea)!;
  const mine = SLOTS.every(s => owns(look, s, sea));
  const row = (s: Slot) => {
    const opts: (MarId | null)[] = [null, ...ABIERTOS];
    return `<div class="casaRow"><span>${SLOT_NAME[s]()}</span>${opts.map(o => {
      const mm = marOf(o), label = mm ? (s === 'fiesta' ? mm.efecto : mm.nombre) : L('Original', 'Original');
      const sw = s === 'casco' || s === 'velas' ? `<i style="--sw:${mm ? (s === 'casco' ? mm.casco : mm.velas) : 'linear-gradient(135deg,#805339 50%,#fff1d1 50%)'}"></i>` : '';
      return `<button data-slot="${s}" data-mar="${o || ''}" aria-pressed="${fit![s] === o}">${sw}${d.esc(label)}${o && !owns(look, s, o) ? ' <em>' + L('probar', 'try') + '</em>' : ''}</button>`;
    }).join('')}</div>`;
  };
  ready(faroArt.img); // adelanta la imagen del faro original si aún no bajó
  const tried = SLOTS.filter(s => fit![s] !== (look[s] || null));
  panel.style.setProperty('--sea', m.casco); panel.style.setProperty('--sail', m.velas);
  panel.innerHTML = `<div class="casaHead"><small>${L('PRUEBA · SIN COBROS', 'TEST · NO PAYMENTS')}</small><h3>${L('Casa de Mareas', 'House of Tides')}</h3></div>
    <div class="casaSeas">${MAREAS.map(x => `<button data-sea="${x.id}" aria-pressed="${x.id === sea}" ${isOpen(x.id) ? '' : 'disabled'} title="${d.esc(x.mar)}">${isOpen(x.id) ? `<img alt="" src="${casaFaroUrl(x.id)}">` : `<i style="--c:${x.casco}"></i>`}<span>${d.esc(isOpen(x.id) ? x.mar : L('Pronto', 'Soon'))}</span></button>`).join('')}</div>
    <div class="casaStage"><img class="casaTower" alt="" src="${fit.faro ? casaFaroUrl(fit.faro) : faroArt.img.src || ''}"><canvas class="casaShip" width="300" height="240" aria-label="${L('Vista previa del barco', 'Ship preview')}"></canvas><canvas class="casaFx" width="300" height="240" aria-hidden="true"></canvas></div>
    <div class="casaInfo"><b>${d.esc(m.nombre)}</b><span>${d.esc(m.historia)}</span></div>
    ${SLOTS.map(row).join('')}
    <div class="casaTools"><button id="casaTurn">⟳ ${L('Girar', 'Turn')}</button><button id="casaWin">✦ ${L('Ver celebración', 'See celebration')}</button><button id="casaChest">🎁 ${L('Abrir cofre', 'Open chest')}</button></div>
    <p class="casaNote" aria-live="polite">${tried.length ? L('Estás probando. Nada cambia hasta que toques EQUIPAR.', 'You are trying it on. Nothing changes until you tap EQUIP.') : L('Esto es lo que llevas puesto.', 'This is what you are wearing.')}</p>
    ${mine ? `<button class="big" id="casaEquip" ${tried.length ? '' : 'disabled'}>${L('EQUIPAR', 'EQUIP')}</button>`
      : `<button class="big gold" id="casaGrant">${L('DESBLOQUEAR PARA PROBAR', 'UNLOCK TO TEST')}</button><small>${L('Solo en esta prueba. No cobra nada.', 'Only in this test. No charge.')}</small>`}
    ${look.test ? `<button class="big sec" id="casaClear">${L('Quitar piezas de prueba', 'Remove test pieces')}</button>` : ''}
    <small class="casaPrice">${L(`Precio por decidir · hipótesis ${PRECIO_HIPOTESIS} por colección · no está a la venta`, `Price to be decided · ${PRECIO_HIPOTESIS} per collection is only a guess · not for sale`)}</small>
    <small>${L('Solo cambia el aspecto. Tus estadísticas, premios y faros de la colección siguen igual.', 'Only the look changes. Your stats, rewards and collection lighthouses stay the same.')}</small>
    <dialog class="casaBox" id="casaBox"><img alt="" id="casaLoot" src="${CASA_COFRE[sea] || ''}"><b>${d.esc(m.mar)} · ${d.esc(m.nombre)}</b>
      <span>${L(`Faro, tinte de casco, tinte de velas y celebración «${m.efecto}». Incluye solo este mar.`, `Lighthouse, hull tint, sail tint and the “${m.efecto}” celebration. This sea only.`)}</span>
      <button class="big sec" id="casaClose">${L('CERRAR', 'CLOSE')}</button></dialog>`;
  const redraw = () => drawCasa(panel, d);
  panel.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach(b => b.onclick = () => {
    fit![b.dataset.slot as Slot] = (b.dataset.mar || null) as MarId | null; d.click(); redraw();
  });
  panel.querySelectorAll<HTMLButtonElement>('[data-sea]').forEach(b => b.onclick = () => { sea = b.dataset.sea as MarId; d.click(); redraw(); });
  panel.querySelector<HTMLButtonElement>('#casaTurn')!.onclick = () => { hd += Math.PI / 8; d.click(); };
  panel.querySelector<HTMLButtonElement>('#casaWin')!.onclick = () => { fxStart = performance.now(); d.click(); };
  const box = panel.querySelector<HTMLDialogElement>('#casaBox')!;
  panel.querySelector<HTMLButtonElement>('#casaChest')!.onclick = () => { d.click(); box.showModal?.(); };
  panel.querySelector<HTMLButtonElement>('#casaClose')!.onclick = () => box.close();
  const eq = panel.querySelector<HTMLButtonElement>('#casaEquip');
  if (eq) eq.onclick = () => {
    const fail = equipFitting(look, fit!);
    d.saved(); d.buy();
    if (fail.length) d.toast(L('No se pudo equipar', 'Could not equip'), fail.map(s => SLOT_NAME[s]()).join(', ') + ' · ' + L('no es tuyo', 'not yours'));
    else d.toast(L('Equipado', 'Equipped'), m.nombre);
    fit = fittingFrom(look); redraw();
  };
  const gr = panel.querySelector<HTMLButtonElement>('#casaGrant');
  if (gr) gr.onclick = () => { if (grantTest(look, sea)) { d.saved(); d.buy(); d.toast(L('Piezas de prueba', 'Test pieces'), m.nombre); } redraw(); };
  const cl = panel.querySelector<HTMLButtonElement>('#casaClear');
  if (cl) cl.onclick = () => { clearTest(look); d.saved(); d.click(); fit = fittingFrom(look); redraw(); };
  loop(panel, d);
}

function loop(panel: HTMLElement, d: CasaDeps) {
  if (raf) cancelAnimationFrame(raf);
  const cv = panel.querySelector<HTMLCanvasElement>('.casaShip'), fx = panel.querySelector<HTMLCanvasElement>('.casaFx');
  if (!cv || !fx) return;
  const c = cv.getContext('2d')!, f = fx.getContext('2d')!;
  const t0 = performance.now();
  const frame = (ms: number) => {
    if (!cv.isConnected || !cv.offsetParent) { raf = 0; fit = null; return; } // pantalla cerrada: se olvida lo probado
    const still = d.reduce(), t = still ? 0 : (ms - t0) / 1000;
    c.clearRect(0, 0, cv.width, cv.height);
    const sp = boatSheet('jugador');
    if (sp && fit) {
      const step = Math.PI / 8, h = Math.round(hd / step) * step, S = 120;
      c.save(); c.translate(150, 150 + Math.sin(t * 1.4) * 1.5); c.scale(S / BOAT.L, S / BOAT.L);
      drawPlayerShipSprite(c, sp, t, h, h, { casco: marOf(fit.casco)?.casco || null, velas: marOf(fit.velas)?.velas || null });
      c.restore();
    }
    f.clearRect(0, 0, fx.width, fx.height);
    const mm = marOf(fit?.fiesta || null);
    if (mm && fxStart >= 0) { const p = (ms - fxStart) / 2300; if (p < 1) bubbles(f, fx.width, fx.height, mm, still ? 0.5 : p); else fxStart = -1; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}

/** Burbujas de jade (Bahía): círculos dibujados, sin depender de los símbolos de la fuente del teléfono. */
function bubbles(c: CanvasRenderingContext2D, w: number, h: number, m: Marea, p: number) {
  const fade = Math.min(1, (1 - p) * 4);
  for (let i = 0; i < 42; i++) {
    const x = ((i * 137) % 100) / 100 * w, r = 3 + (i % 7) * 1.6, sp = 0.35 + ((i * 53) % 40) / 100;
    const y = h * (1.05 - ((p * sp * 1.6 + (i % 9) / 14) % 1.1)) + Math.sin(p * 9 + i) * 3;
    c.globalAlpha = 0.85 * fade;
    c.strokeStyle = i % 3 ? m.casco : m.velas; c.lineWidth = 1.6;
    c.beginPath(); c.arc(x + Math.sin(p * 6 + i) * 6, y, r, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 0.5 * fade; c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x + Math.sin(p * 6 + i) * 6 - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

/** Celebración al ganar (solo en la pantalla final, nunca en plena partida). Con animación reducida, un cuadro quieto. */
export function celebrate(host: HTMLElement, m: Marea, reduce: boolean) {
  const cv = document.createElement('canvas');
  cv.className = 'casaWinFx'; cv.setAttribute('aria-hidden', 'true');
  const r = Math.min(devicePixelRatio || 1, 2), w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight;
  cv.width = Math.round(w * r); cv.height = Math.round(h * r);
  host.appendChild(cv);
  const c = cv.getContext('2d')!; c.scale(r, r);
  const t0 = performance.now();
  const step = (ms: number) => {
    const p = (ms - t0) / 2300;
    c.clearRect(0, 0, w, h);
    if (p >= 1 || !cv.isConnected) { cv.remove(); return; }
    bubbles(c, w, h, m, reduce ? 0.5 : p);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
