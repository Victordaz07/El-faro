import { Capacitor, registerPlugin } from '@capacitor/core';
import { cloudState } from './cloud';
import { fbAuth } from './leaderboard';
import { L } from './i18n';
import { JEST, SHOP_SIM } from './jestFlag';
/** La compra es de la tienda del juego (jest.com y la prueba). En Android la maneja Google Play, más abajo. */
const STORE = JEST || SHOP_SIM;
export const ALBA_KEY = JEST ? 'faro_alba_jest' : 'faro_alba_tienda';
// '1' puesto, '0' comprado y guardado, nada = no comprado.
const jestAlba = () => localStorage.getItem(ALBA_KEY);

declare const __ALBA_URL__: string;
const url = typeof __ALBA_URL__ === 'string' ? __ALBA_URL__ : '';
const enabled = Capacitor.getPlatform() === 'android' && /^https:\/\/[^/]+\/alba$/.test(url);
const play = registerPlugin<{
  price(): Promise<{price:string; enabled:boolean}>;
  restore(): Promise<{token?:string; pending?:boolean}>;
  buy(opts:{account:string; price:string}): Promise<{restore?:boolean} | undefined>;
  addListener(name:string, fn:(e:{status:string}) => void): Promise<unknown>;
}>('Alba');

type Status = 'link'|'busy'|'pending'|'owned'|'mismatch'|'unavailable'|'ready'|'cancelled'|'checking'|'empty';
let owner = '', price = '', state: Status = 'link', serial = 0;
let refresh = () => {};
const uid = () => cloudState()?.uid || '';
const owned = () => !!owner && owner === uid();
const pref = () => 'faro.alba.' + owner;
export function wearingAlba() {
  if (STORE) return typeof localStorage !== 'undefined' && jestAlba() === '1';
  try { return owned() && localStorage.getItem(pref()) === '1'; } catch { return false; }
}
export function removeAlba() {
  if (STORE) { if (jestAlba()) localStorage.setItem(ALBA_KEY, '0'); return; }
  if (owned()) localStorage.removeItem(pref());
}
async function request(id:string, token?:string) {
  const auth = await fbAuth();
  if (!id || auth?.uid !== id || uid() !== id) throw Error('account');
  const response = await fetch(url, {
    method:'POST', headers:{ Authorization:'Bearer ' + auth.token, 'Content-Type':'application/json' },
    body:JSON.stringify(token ? { action:'verify', token } : {action:'session'}),
    signal: AbortSignal.timeout(18000), redirect:'error'
  });
  if (!response.ok || uid() !== id) throw Error('verification');
  return response.json();
}
function timed<T>(task:Promise<T>) {
  return new Promise<T>((resolve,reject) => {
    const timer = setTimeout(() => reject(Error('Play timeout')), 25000);
    task.then(resolve,reject).finally(() => clearTimeout(timer));
  });
}
async function sync(buy = false, cancelled = false) {
  if (!enabled) return;
  const run = ++serial, id = uid(), quoted = price;
  const current = () => run === serial && id === uid();
  owner = ''; price = ''; state = id ? 'busy' : 'link'; refresh();
  if (!id) return;
  try {
    const session = await request(id);
    if (!current() || !/^[a-f0-9]{64}$/.test(session.account)) throw Error('session');
    if (buy && quoted) {
      const result = await timed(play.buy({account:session.account, price:quoted}));
      if (!current()) return;
      if (!result?.restore) { state = 'checking'; refresh(); return; }
    }
    const purchase = await timed(play.restore());
    if (!current()) return;
    if (purchase.token) {
      const {status} = await request(id, purchase.token);
      if (!current()) return;
      if (status === 'owned') { owner = id; state = 'owned'; }
      else state = status === 'pending' || status === 'mismatch' ? status : 'unavailable';
    } else if (purchase.pending) state = 'pending';
    else {
      const offer = await timed(play.price());
      if (!current()) return;
      price = offer.enabled ? offer.price : '';
      state = cancelled ? 'cancelled' : price ? 'ready' : 'empty';
    }
  } catch { if (current()) state = 'unavailable'; }
  if (current()) refresh();
}
export function checkAlba() { void sync(); }
export function startAlba(update:()=>void) {
  if (enabled || STORE) refresh = update;
  if (!enabled) return;
  void play.addListener('updated', e => void sync(false,e.status === 'cancelled')).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkAlba(); });
  checkAlba();
}
export function albaControls(panel: HTMLElement) {
  if (STORE) {
    panel.querySelector('strong')!.remove();
    panel.querySelector('small:last-child')!.remove();
    const b = document.createElement('button');
    b.className = 'big';
    const label = () => b.textContent = !jestAlba() ? L('Disponible en la Tienda', 'Available in the Store') : wearingAlba() ? L('Quitar conjunto', 'Remove set') : L('Equipar conjunto', 'Equip set');
    b.onclick = () => { if (jestAlba()) { localStorage.setItem(ALBA_KEY, wearingAlba() ? '0' : '1'); label(); refresh(); } };
    label(); panel.append(b);
    return;
  }
  if (!enabled) return;
  const labels: Record<Status,string> = {
    link:L('Conecta Google en Ajustes para comprar o restaurar.', 'Link Google in Settings to buy or restore.'),
    busy:L('Consultando Google Play…','Checking Google Play…'),
    checking:L('Esperando a Google Play…','Waiting for Google Play…'),
    ready:L('Compra única · Google Play','One-time purchase · Google Play'),
    empty:L('Ventas desactivadas','Sales disabled'),
    pending:L('Pago pendiente de confirmación.','Payment pending.'),
    cancelled:L('Compra cancelada.','Purchase cancelled.'),
    unavailable:L('No se pudo verificar. Intenta restaurar más tarde.','Verification failed. Try restoring later.'),
    mismatch:L('Usa la cuenta vinculada a tu compra.','Use the account linked to this purchase.'),
    owned:L('Conjunto adquirido','Set owned')
  };
  panel.querySelector('strong')!.remove();
  panel.querySelector('small:last-child')!.remove();
  const status = document.createElement('strong');
  status.textContent = labels[state]; status.setAttribute('role','status'); panel.append(status);
  const row = document.createElement('div'); row.className = 'dchoices'; panel.append(row);
  function button(label:string, click:()=>void) {
    const b = document.createElement('button'); b.textContent = label; b.onclick = click; row.append(b);
  }
  if (owned()) button(wearingAlba() ? L('Quitar conjunto','Remove set') : L('Equipar conjunto','Equip set'), () => {
    if (!owned()) return;
    if (wearingAlba()) removeAlba(); else localStorage.setItem(pref(),'1');
    refresh();
  });
  else if (price && uid()) button(L('Comprar · ','Buy · ') + price, () => void sync(true));
  if (uid() && state !== 'busy') button(L('Restaurar compras','Restore purchases'), checkAlba);
}
