// Pantalla de la tienda: productos, Club del Farero, doblones y «continuar partida». Quién cobra está en `pay.ts`.
import { JEST, SHOP_SIM } from './jestFlag';
import { L } from './i18n';
import { SKINS } from './data';
import { today, type Save } from './save';
import { jestSync } from './jest';
import { OIL_MAX, OIL_ON } from './oil';
import { ALBA_KEY } from './alba';
import { getPay, simReset, type Pay } from './pay';
import * as S from './store';
import { emo } from './art';

/** Encender cuando Jest invite el juego a mostrar anuncios con recompensa. */
export const ADS_ON = false;

export interface ShopHost {
  save: Save;
  persist: () => void;
  toast: (title: string, sub: string) => void;
  open: () => void;
  /** Vuelve a dibujar lo que muestra saldos (menú o aceite). */
  changed: () => void;
}
let host: ShopHost;
let club = false;
let subPrice = '';
const prices: Record<string, string> = {};
let busy = false;

export const isClub = () => club;
let pay: Pay | null = null;
const sdk = () => (JEST ? window.JestSDK : undefined);
/** El aceite solo se menciona donde está encendido (hoy, jest.com). */
const oil = (es: string, en: string) => (OIL_ON ? L(es, en) : '');

const NAMES: Record<string, () => [string, string]> = {
  welcome_pack: () => [L('Combo de Bienvenida', 'Welcome Bundle'), L('200 doblones · 150 coral', '200 doubloons · 150 coral') + oil(' · 10 aceite', ' · 10 oil') + L(' · Faro coral. Una sola vez.', ' · Coral lighthouse. One time only.')],
  captain_pack: () => [L('Combo del Capitán', "Captain's Bundle"), L('300 coral · 40 fragmentos · 2 de cada provisión', '300 coral · 40 shards · 2 of each supply') + oil(' · 10 aceite', ' · 10 oil')],
  gold_100: () => [L('100 doblones', '100 doubloons'), ''],
  gold_550: () => [L('550 doblones', '550 doubloons'), L('10% extra', '10% extra')],
  gold_1200: () => [L('1,200 doblones', '1,200 doubloons'), L('20% extra', '20% extra')],
  alba_set: () => [L('Guardián del Alba', 'Dawn Keeper'), L('Foto y marco exclusivos. Solo cambia tu aspecto.', 'Exclusive portrait and frame. Looks only.')],
};

function commit() { host.persist(); jestSync(); host.changed(); }

/** Entrega, guarda y solo entonces confirma la compra. */
async function deliver(p: { sku: string; token: string }) {
  const isNew = S.grant(host.save, p.sku, p.token);
  if (isNew && p.sku === 'alba_set') localStorage.setItem(ALBA_KEY, '1');
  commit();
  await pay!.flush();
  await pay!.done(p.token);
}

async function recover() {
  for (let i = 0; i < 10; i++) {
    const list = await pay!.pending();
    if (!list.length) break;
    for (const p of list) await deliver(p);
  }
}

async function readClub() {
  const c = await pay!.club();
  club = c.active; subPrice = c.price;
  document.body.classList.toggle('club', club);
  if (club) {
    const n = S.claimClub(host.save, today());
    if (n) { commit(); host.toast('⭐ ' + L('Club del Farero', "Keeper's Club"), L(`+${n} doblones de hoy`, `+${n} doubloons for today`)); }
  }
}

async function buy(sku: string): Promise<boolean> {
  if (!pay || busy) return false;
  busy = true;
  try {
    const p = await pay.buy(sku, NAMES[sku]()[0]);
    if (!p) return false;
    await deliver(p); host.toast('✅ ' + L('¡Compra lista!', 'Purchase complete!'), NAMES[sku]()[0]);
    return true;
  } catch {
    host.toast(L('No se pudo comprar', 'Purchase failed'), L('Si se hizo el cobro, lo recibirás al volver a entrar.', 'If you were charged, you will get it next time you open the game.'));
    return false;
  } finally { busy = false; host.changed(); }
}

async function subscribe() {
  if (!pay || busy || club) return;
  busy = true;
  try {
    // A los invitados Jest les muestra su propio registro: no se hace nada más
    if (await pay.joinClub()) { await readClub(); host.changed(); }
  } catch { /* sin cambios */ } finally { busy = false; render(); }
}

async function watchAd(kind: S.AdKind) {
  const j = sdk();
  if (!j) return;
  S.shopOf(host.save).ad = kind; commit(); await j.data.flush();
  const r = await j.ads.showRewardedAd();
  if (r.result === 'no_fill') host.toast(L('No hay anuncios ahora', 'No ads right now'), '');
}
async function claimAds() {
  const j = sdk()!;
  for (const r of (await j.ads.getIncompleteRewards()).rewards) {
    S.grantAd(host.save); commit(); await j.data.flush();
    await j.ads.completeReward({ rewardId: r.rewardId });
    host.toast('🎁 ' + L('¡Premio recibido!', 'Reward received!'), '');
  }
}

function row(title: string, desc: string, btn: string, id: string, off = false, hot = false) {
  return `<div class="jrow${hot ? ' hot' : ''}"><div><b>${title}</b>${desc ? `<small>${desc}</small>` : ''}</div><button data-j="${id}"${off ? ' disabled' : ''}>${btn}</button></div>`;
}
const gold = (n: number) => `🪙 ${n}`;

function render() {
  const box = document.getElementById('jshopbody');
  if (!box || !host) return;
  const sh = S.shopOf(host.save), s = host.save;
  const product = (p: S.Product) => {
    const [n, d] = NAMES[p.sku](), own = S.owns(s, p);
    return row(n, d, own ? L('Tuyo ✓', 'Owned ✓') : prices[p.sku] || L('Pronto', 'Soon'), 'buy:' + p.sku, own || !prices[p.sku], p.sku === 'welcome_pack' && !own);
  };
  const by = (ids: string[]) => ids.map(id => product(S.PRODUCTS.find(p => p.sku === id)!)).join('');
  box.innerHTML = emo(`<div class="jbal">${gold(sh.gold)} <small>${L('doblones', 'doubloons')}</small></div>
    ${SHOP_SIM ? `<p class="jsim">${L('TIENDA DE PRUEBA · no se cobra nada', 'TEST STORE · nothing is charged')}</p>` : !pay && !JEST ? `<p class="jsim">${L('Las compras llegarán pronto.', 'Purchases are coming soon.')}</p>` : ''}
    <h3>${L('Combos', 'Bundles')}</h3>${by(['welcome_pack', 'captain_pack'])}
    <h3>${L('Club del Farero', "Keeper's Club")}</h3>
    ${row(L('Membresía mensual', 'Monthly membership'), L(`${S.CLUB.daily} doblones al día`, `${S.CLUB.daily} doubloons a day`) + oil(' · aceite sin límite', ' · unlimited oil') + L(' · +25% de coral · brillo dorado en tu foto', ' · +25% coral · golden glow on your portrait'),
    club ? L('Activa ✓', 'Active ✓') : subPrice ? subPrice + L('/mes', '/mo') : L('Pronto', 'Soon'), 'club', club || !subPrice, !club)}
    <h3>${L('Doblones', 'Doubloons')}</h3>${by(['gold_100', 'gold_550', 'gold_1200'])}
    <h3>${L('Aspectos', 'Looks')}</h3>${by(['alba_set'])}
    ${SKINS.filter(k => S.SKIN_PRICE[k.id] && !s.coll!.faros[k.id]).map(k => row(k.name, '', gold(S.SKIN_PRICE[k.id]), 'skin:' + k.id, sh.gold < S.SKIN_PRICE[k.id])).join('')}
    <h3>${L('Gastar doblones', 'Spend doubloons')}</h3>
    ${!OIL_ON ? '' : row(L('Aceite a tope', 'Refill oil'), L(`+${OIL_MAX} de aceite`, `+${OIL_MAX} oil`), gold(S.PRICE_GOLD.oil), 'oil', sh.gold < S.PRICE_GOLD.oil)}
    ${row(L('Vida extra', 'Extra life'), L(`Para seguir cuando caiga el faro. Tienes ${sh.lives}.`, `To keep going when the lighthouse falls. You have ${sh.lives}.`), gold(S.PRICE_GOLD.life), 'life', sh.gold < S.PRICE_GOLD.life)}
    ${row(L(`${S.CORAL_PACK} de coral`, `${S.CORAL_PACK} coral`), '', gold(S.PRICE_GOLD.coral), 'coral', sh.gold < S.PRICE_GOLD.coral)}
    ${ADS_ON ? `<h3>${L('Gratis', 'Free')}</h3>` + (['oil', 'coral', 'chest', 'life'] as S.AdKind[]).map(k => row(
      { oil: L('+3 de aceite', '+3 oil'), coral: L('Coral extra', 'Extra coral'), chest: L('Cofre doble', 'Double chest'), life: L('Vida extra', 'Extra life') }[k],
      L('Prueba otro juego de Jest', 'Try another Jest game'), L('VER', 'PLAY'), 'ad:' + k)).join('') : ''}
    ${SHOP_SIM ? `<button class="big sec" data-j="reset">${L('PRUEBA: EMPEZAR DE CERO', 'TEST: START OVER')}</button>` : ''}`);
}

function click(id: string) {
  const [k, v] = id.split(':'), s = host.save;
  if (k === 'buy') void buy(v).then(render);
  else if (k === 'club') void subscribe();
  else if (k === 'reset') void simReset();
  else if (k === 'ad') void watchAd(v as S.AdKind);
  else {
    const ok = k === 'oil' ? S.buyOil(s, OIL_MAX) : k === 'life' ? S.buyLife(s) : k === 'coral' ? S.buyCoral(s) : k === 'skin' ? S.buySkin(s, v) : false;
    if (ok) commit();
    render();
  }
}

export function openShop() {
  if (!host) return;
  host.open(); render();
}

export function initShop(h: ShopHost) {
  if (JEST && !sdk()) return;
  host = h; pay = getPay();
  document.getElementById('jshopbody')!.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-j]');
    if (b && !b.disabled) click(b.dataset.j!);
  });
  const step = (f: () => Promise<unknown>) => f().catch(() => { /* se reintenta al volver a entrar */ });
  if (pay) void (async () => {
    await step(async () => { Object.assign(prices, await pay!.prices()); });
    await step(recover);
    await step(readClub);
    if (ADS_ON) await step(claimAds);
    render(); h.changed();
  })();
}

/** El faro cayó: ofrece seguir (vida guardada, doblones o comprando doblones). `done(true)` = sigue la partida. */
export function offerContinue(done: (go: boolean) => void): boolean {
  if (!host) return false;
  const el = document.getElementById('jcont')!;
  const draw = () => {
    const sh = S.shopOf(host.save), pack = S.PRODUCTS.find(p => p.sku === 'gold_100')!;
    const pay = sh.lives > 0 ? [L(`USAR VIDA EXTRA (${sh.lives})`, `USE EXTRA LIFE (${sh.lives})`), 'life']
      : sh.gold >= S.PRICE_GOLD.continue ? [`${L('CONTINUAR', 'CONTINUE')} · ${gold(S.PRICE_GOLD.continue)}`, 'gold']
      : prices[pack.sku] ? [`${NAMES[pack.sku]()[0]} · ${prices[pack.sku]}`, 'pack'] : null;
    if (!pay) return false;
    el.innerHTML = emo(`<h2 class="rib" data-rc="red">${L('¡EL FARO CAE!', 'THE LIGHTHOUSE IS FALLING!')}</h2>
      <p>${L('Sigue esta misma partida con el 40% de vida.', 'Keep this same run going with 40% health.')}${JEST ? '' : `<br><small>${L('Para el ranking cuenta lo que llevas hasta aquí.', 'Rankings count what you have reached so far.')}</small>`}</p>
      <button class="big" data-c="${pay[1]}">${pay[0]}</button>
      <button class="big sec" data-c="no">${L('NO, TERMINAR', 'NO, END RUN')}</button>`);
    el.querySelectorAll<HTMLButtonElement>('[data-c]').forEach(b => b.onclick = () => {
      const c = b.dataset.c;
      if (c === 'pack') { void buy(pack.sku).then(draw); return; }
      const ok = c === 'life' ? (sh.lives > 0 && (sh.lives--, true)) : c === 'gold' ? S.spend(host.save, S.PRICE_GOLD.continue) : false;
      if (ok) commit();
      el.classList.remove('on'); done(ok);
    });
    return true;
  };
  if (!draw()) return false;
  el.classList.add('on');
  return true;
}
