// Quién cobra en la tienda. La pantalla (`shop.ts`) y las entregas (`store.ts`) son las mismas en todas las versiones.
//   jest.com → su SDK · build de prueba → ventana que simula el pago · web y Android → null (los productos dicen «Pronto»).
// Android de verdad: falta un proveedor con Google Play y la verificación en el servidor (docs/tienda.md).
/// <reference types="@jest-com/types" />
import { JEST, SHOP_SIM } from './jestFlag';
import { L } from './i18n';
import { CLUB, PRODUCTS } from './store';

export interface Purchase { sku: string; token: string }
export interface Pay {
  /** Precio que se muestra de cada producto (con su moneda). */
  prices(): Promise<Record<string, string>>;
  /** Cobra. null = cancelado. Si algo falla, lanza un error. */
  buy(sku: string, name: string): Promise<Purchase | null>;
  /** Pagos hechos que todavía no se entregaron (se cerró el juego a media compra). */
  pending(): Promise<Purchase[]>;
  /** Confirma que la compra ya se entregó y se guardó. */
  done(token: string): Promise<void>;
  club(): Promise<{ active: boolean; price: string }>;
  /** true = quedó suscrito. */
  joinClub(): Promise<boolean>;
  /** Espera a que la partida quede guardada donde corresponda. */
  flush(): Promise<void>;
}

const money = (n: number, cur = 'USD') => (cur === 'USD' ? '$' : cur + ' ') + n.toFixed(2);

function jestPay(): Pay | null {
  const j = window.JestSDK;
  if (!j) return null;
  return {
    async prices() { const r: Record<string, string> = {}; for (const p of await j.payments.getProducts()) r[p.sku] = money(p.price, p.currency); return r; },
    async buy(sku) {
      const r = await j.payments.beginPurchase({ productSku: sku });
      if (r.result === 'success') return { sku: r.purchase.productSku, token: r.purchase.purchaseToken };
      if (r.result === 'error') throw Error('purchase');
      return null;
    },
    async pending() {
      const r = await j.payments.getIncompletePurchases();
      return r.purchases.map(p => ({ sku: p.productSku, token: p.purchaseToken }));
    },
    async done(token) { await j.payments.completePurchase({ purchaseToken: token }); },
    async club() {
      const c = (await j.payments.getSubscriptions()).subscriptions.find(s => s.sku === CLUB.sku);
      return { active: c?.status === 'active', price: c ? money(c.price, c.currency) : '' };
    },
    async joinClub() { return (await j.payments.beginSubscription({ subscriptionSku: CLUB.sku })).result === 'success'; },
    async flush() { await j.data.flush(); },
  };
}

/* ---------- Pagos simulados ---------- */
const SIM_KEY = 'faro_tienda_prueba';
interface SimState { club: boolean; pending: Purchase[]; n: number }
const simRead = (): SimState => { try { return { club: false, pending: [], n: 0, ...JSON.parse(localStorage.getItem(SIM_KEY) || '{}') }; } catch { return { club: false, pending: [], n: 0 }; } };
const simWrite = (s: SimState) => localStorage.setItem(SIM_KEY, JSON.stringify(s));

/** Ventana propia (window.confirm no funciona en el artifact ni en la app). */
export function simAsk(text: string, yes: string): Promise<boolean> {
  return new Promise(res => {
    const o = document.createElement('div');
    o.className = 'simpay';
    o.innerHTML = `<div role="dialog" aria-modal="true"><small>${L('PRUEBA · NO SE COBRA NADA', 'TEST · NOTHING IS CHARGED')}</small><p></p><button class="big" data-y="1"></button><button class="big sec" data-y="">${L('CANCELAR', 'CANCEL')}</button></div>`;
    o.querySelector('p')!.textContent = text;
    o.querySelector('button')!.textContent = yes;
    o.querySelectorAll('button').forEach(b => { b.onclick = () => { o.remove(); res(!!b.dataset.y); }; });
    document.body.append(o);
  });
}

function simPay(): Pay {
  const usd = (sku: string) => money(PRODUCTS.find(p => p.sku === sku)!.usd);
  return {
    async prices() { return Object.fromEntries(PRODUCTS.map(p => [p.sku, money(p.usd)])); },
    async buy(sku, name) {
      if (!(await simAsk(L(`${name} por ${usd(sku)}`, `${name} for ${usd(sku)}`), L('PAGAR (SIMULADO)', 'PAY (SIMULATED)')))) return null;
      const s = simRead(), p = { sku, token: `sim-${Date.now()}-${++s.n}` };
      s.pending.push(p); simWrite(s);
      return p;
    },
    async pending() { return simRead().pending; },
    async done(token) { const s = simRead(); s.pending = s.pending.filter(p => p.token !== token); simWrite(s); },
    async club() { return { active: simRead().club, price: money(CLUB.usd) }; },
    async joinClub() {
      if (!(await simAsk(L(`¿Simular la membresía de ${money(CLUB.usd)} al mes?`, `Simulate the ${money(CLUB.usd)}/month membership?`), L('ACTIVAR (SIMULADO)', 'ACTIVATE (SIMULATED)')))) return false;
      const s = simRead(); s.club = true; simWrite(s); return true;
    },
    async flush() { /* ya está en el teléfono */ },
  };
}

/** Borra toda la partida de prueba y vuelve a empezar (solo existe en el build simulado). */
export async function simReset() {
  if (!SHOP_SIM || !(await simAsk(L('¿Borrar la partida de prueba y empezar de cero?', 'Erase the test game and start over?'), L('BORRAR', 'ERASE')))) return;
  Object.keys(localStorage).filter(k => k === SIM_KEY || k.startsWith('faro_tormenta_prueba') || k === 'faro_alba_tienda').forEach(k => localStorage.removeItem(k));
  Storage.prototype.setItem = () => {}; // el juego guarda al salir: que no reaparezca lo borrado
  location.reload();
}

export const getPay = (): Pay | null => (JEST ? jestPay() : SHOP_SIM ? simPay() : null);
