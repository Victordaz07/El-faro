import { Game } from './game';
import { L } from './i18n';
import { DEFS } from './data';

// Preferencias de dispositivo. Nunca se exportan perlas, niveles ni derechos.
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* modo privado */ } };
const $ = (id: string) => document.getElementById(id)!;
const toggles = [
  { id: 'planWait', key: 'faro.wait', initial: true, label: () => L('Preparar sin reloj', 'Untimed setup') },
  { id: 'planFlash', key: 'faro.autoFlash', initial: false, label: () => L('Destello automático', 'Auto Flash') },
].map(t => ({ ...t, on: (read(t.key) ?? String(t.initial)) === 'true' }));

export function campaignSettings() {
  $('planTip').textContent = L('Solo campaña. Con más de 60 perlas iniciales puedes comprar hasta pulsar LISTO. El Destello automático respeta la recarga. Ambas opciones se aplican en la próxima partida.',
    'Campaign only. With over 60 starting pearls, shop until you press READY. Auto Flash respects cooldowns. Both settings apply next run.');
  for (const t of toggles) {
    const btn = $(t.id), label = t.label();
    $(t.id + 'Label').textContent = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(t.on));
    btn.classList.toggle('on', t.on);
    btn.onclick = () => { t.on = !t.on; write(t.key, String(t.on)); campaignSettings(); };
  }
}

const planKey = (game: Game) => 'faro.setup.' + game.level!.g;
let rendered: Game | undefined, renderedCount = -1;
let last: string[] = [], lastCost: number | null = null;
export function beginSetup(game: Game) {
  game.configureCampaign(toggles[0].on, toggles[1].on);
  rendered = undefined;
  ($('prepList') as HTMLDetailsElement).open = false;
  last = [];
  lastCost = null;
  if (game.preparing) {
    try {
      const ids = JSON.parse(read(planKey(game)) || '[]');
      if (Array.isArray(ids)) last = ids;
    } catch { /* plan dañado */ }
    lastCost = game.previewPrep(last);
  }
}

export function launch(game: Game) {
  if (game.preparing && game.canUndoPrep) write(planKey(game), JSON.stringify(game.prepPlan));
  game.skipPrep();
}

export function showSetup(game: Game, refresh: () => void) {
  const panel = $('prepPanel');
  const count = game.preparing && !game.over ? game.buys : -1;
  if (rendered === game && count === renderedCount) return;
  rendered = game;
  renderedCount = count;
  panel.hidden = count < 0;
  $('dock').classList.toggle('planning', !panel.hidden);
  if (panel.hidden) {
    $('prepUndo').onclick = $('prepRepeat').onclick = null;
    return;
  }
  const undo = $('prepUndo') as HTMLButtonElement, repeat = $('prepRepeat') as HTMLButtonElement;
  undo.hidden = !game.canUndoPrep;
  repeat.hidden = game.canUndoPrep || lastCost === null;
  const spent = game.pearlsSpent;
  $('prepHeading').textContent = L('Nivel ', 'Level ') + (game.level!.zi + 1) + '–' + game.level!.n +
    (game.level!.boss ? L(' · Jefe', ' · Boss') : L(' · Preparación', ' · Setup'));
  $('prepDetail').textContent = L('Elige mejoras abajo y pulsa LISTO.', 'Pick upgrades below and press READY.');
  if (game.canUndoPrep) {
    $('prepDetail').textContent = L('Gastadas', 'Spent') + ' ' + spent + ' · ' + L('Saldo', 'Left') + ' ' + game.pearls;
    undo.textContent = L('Deshacer', 'Undo');
    undo.onclick = () => { if (game.undoPrep()) refresh(); };
  } else if (lastCost !== null) {
    $('prepDetail').textContent = L('Plan anterior', 'Last setup') + ' · ' + lastCost + ' / ' + game.pearls + L(' perlas', ' pearls');
    repeat.textContent = L('Repetir', 'Repeat');
    repeat.onclick = () => { if (game.repeatPrep(last)) refresh(); };
  }
  const ids = game.canUndoPrep ? game.prepPlan : lastCost === null ? [] : last;
  const list = $('prepList');
  list.hidden = !ids.length;
  $('prepItems').textContent = DEFS.map(d => {
    const n = ids.filter(x => x === d.id).length;
    return n ? d.name + ' ×' + n : '';
  }).filter(Boolean).join(' · ');
  $('prepSummary').textContent = L('Ver mejoras', 'View upgrades');
}
