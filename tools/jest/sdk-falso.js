// SDK de Jest SIMULADO para probar en tu PC (npm run probar:jest). No cobra nada. No va en el build real.
(() => {
  const K = 'sim_jest';
  if (location.hash === '#reiniciar') { localStorage.clear(); history.replaceState(null, '', location.pathname); }
  const st = JSON.parse(localStorage.getItem(K) || '{"data":{},"registered":false,"club":false,"pending":[]}');
  const save = () => localStorage.setItem(K, JSON.stringify(st));
  const price = { welcome_pack: 1.99, captain_pack: 4.99, gold_100: 0.99, gold_550: 4.99, gold_1200: 9.99, alba_set: 2.99 };
  const ask = text => window.confirm('[SIMULADO, no se cobra] ' + text);
  window.JestSDK = {
    init: async () => {},
    getPlayer: () => ({ playerId: 'prueba', registered: st.registered }),
    data: { getAll: () => st.data, set: o => { Object.assign(st.data, o); save(); }, flush: async () => {} },
    login: async () => { st.registered = ask('¿Registrarte como jugador de prueba?'); save(); },
    notifications: { scheduleNotification: n => console.log('Aviso día ' + n.scheduledInDays + ': ' + n.body) },
    lifecycle: { onHide: () => {} },
    markGameLoaded: () => {},
    payments: {
      getProducts: async () => Object.entries(price).map(([sku, p]) => ({ sku, name: sku, price: p, currency: 'USD' })),
      beginPurchase: async ({ productSku }) => {
        if (!ask('¿Comprar ' + productSku + ' por $' + price[productSku] + '?')) return { result: 'cancel' };
        const purchase = { productSku, purchaseToken: 'sim-' + Date.now() };
        st.pending.push(purchase); save();
        return { result: 'success', purchase };
      },
      completePurchase: async ({ purchaseToken }) => { st.pending = st.pending.filter(p => p.purchaseToken !== purchaseToken); save(); return { result: 'success' }; },
      getIncompletePurchases: async () => ({ hasMore: false, purchases: st.pending }),
      getSubscriptions: async () => ({ subscriptions: [{ sku: 'keeper_club', price: 4.99, currency: 'USD', status: st.club ? 'active' : 'inactive' }] }),
      beginSubscription: async () => {
        if (!ask('¿Activar el Club del Farero por $4.99 al mes?')) return { result: 'cancel' };
        st.club = true; save(); return { result: 'success' };
      },
    },
  };
})();
