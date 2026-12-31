// SDK de Jest SIMULADO para probar en tu PC (npm run probar:jest). No cobra nada. No va en el build real.
(() => {
  const K = 'sim_jest';
  if (location.hash === '#reiniciar') { localStorage.clear(); history.replaceState(null, '', location.pathname); }
  const st = JSON.parse(localStorage.getItem(K) || '{"data":{},"registered":false,"club":false,"pending":[]}');
  const save = () => localStorage.setItem(K, JSON.stringify(st));
  const price = { welcome_pack: 1.99, captain_pack: 4.99, gold_100: 0.99, gold_550: 4.99, gold_1200: 9.99, alba_set: 2.99 };
  // Ventana propia (window.confirm no funciona en todas las vistas previas)
  const ask = text => new Promise(done => {
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.7);padding:24px';
    o.innerHTML = '<div style="background:#fff;color:#111;border-radius:14px;padding:18px;max-width:320px;font:600 15px system-ui;text-align:center"><small style="color:#a15c00">SIMULADO · no se cobra</small><p></p><button data-y="1">Aceptar</button> <button data-y="">Cancelar</button></div>';
    o.querySelector('p').textContent = text;
    o.querySelectorAll('button').forEach(x => { x.style.cssText = 'padding:10px 18px;border-radius:9px;border:0;font:700 14px system-ui;background:' + (x.dataset.y ? '#14b8a6' : '#ddd'); x.onclick = () => { o.remove(); done(!!x.dataset.y); }; });
    document.body.append(o);
  });
  window.JestSDK = {
    init: async () => {},
    getPlayer: () => ({ playerId: 'prueba', registered: st.registered }),
    data: { getAll: () => st.data, set: o => { Object.assign(st.data, o); save(); }, flush: async () => {} },
    login: async () => { st.registered = await ask('¿Registrarte como jugador de prueba?'); save(); },
    notifications: { scheduleNotification: n => console.log('Aviso día ' + n.scheduledInDays + ': ' + n.body) },
    lifecycle: { onHide: () => {} },
    markGameLoaded: () => {
      // Solo en la prueba: botón en Ajustes para volver a ver todo como un jugador nuevo
      const back = document.querySelector('#settings .back');
      if (!back) return;
      const b = document.createElement('button');
      b.className = 'big sec';
      b.textContent = 'PRUEBA: EMPEZAR DE CERO';
      b.onclick = async () => {
        if (!(await ask('¿Borrar la partida de prueba?'))) return;
        // El juego guarda al salir: se bloquea el guardado para que no reaparezca la partida borrada
        localStorage.clear(); Storage.prototype.setItem = () => {}; location.reload();
      };
      back.before(b);
    },
    payments: {
      getProducts: async () => Object.entries(price).map(([sku, p]) => ({ sku, name: sku, price: p, currency: 'USD' })),
      beginPurchase: async ({ productSku }) => {
        if (!(await ask('¿Comprar ' + productSku + ' por $' + price[productSku] + '?'))) return { result: 'cancel' };
        const purchase = { productSku, purchaseToken: 'sim-' + Date.now() };
        st.pending.push(purchase); save();
        return { result: 'success', purchase };
      },
      completePurchase: async ({ purchaseToken }) => { st.pending = st.pending.filter(p => p.purchaseToken !== purchaseToken); save(); return { result: 'success' }; },
      getIncompletePurchases: async () => ({ hasMore: false, purchases: st.pending }),
      getSubscriptions: async () => ({ subscriptions: [{ sku: 'keeper_club', price: 4.99, currency: 'USD', status: st.club ? 'active' : 'inactive' }] }),
      beginSubscription: async () => {
        if (!(await ask('¿Activar el Club del Farero por $4.99 al mes?'))) return { result: 'cancel' };
        st.club = true; save(); return { result: 'success' };
      },
    },
  };
})();
