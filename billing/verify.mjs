import { createHash } from 'node:crypto';
export const sku = 'guardian_del_alba';
export const appId = 'com.victordiaz.farotormenta';
export const digest = value => createHash('sha256').update(value).digest('hex');
export const account = uid => digest(appId + '/' + uid);

// Google es la fuente de verdad. El registro es de auditoría, nunca una caché de acceso.
export async function verify({ uid, token, play, record, allowReal }) {
  const purchase = await play.read(token);
  const lines = purchase.productLineItem;
  if (purchase.obfuscatedExternalAccountId !== account(uid) ||
      lines?.length !== 1 || lines[0].productId !== sku) return 'mismatch';
  if (!purchase.testPurchaseContext && !allowReal) return 'disabled';
  const state = purchase.purchaseStateContext?.purchaseState;
  if (state === 'PENDING') return 'pending';
  const receipt = { uid, sku, test: !!purchase.testPurchaseContext };
  const id = digest(token);
  if (state === 'CANCELLED') {
    await record(id, { ...receipt, active: false });
    return 'revoked';
  }
  if (state !== 'PURCHASED') return 'unavailable';
  const ack = purchase.acknowledgementState;
  if (!['ACKNOWLEDGEMENT_STATE_PENDING', 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'].includes(ack)) return 'unavailable';
  await record(id, { ...receipt, active: true });
  if (ack === 'ACKNOWLEDGEMENT_STATE_PENDING') await play.ack(token);
  return 'owned';
}

// El aviso solo inicia una consulta. Nunca se confía en su estado de compra.
export async function reconcile(event, { play, lookup, record, allowReal }) {
  if (event.packageName !== appId) return 'ignored';
  const notice = event.oneTimeProductNotification || event.voidedPurchaseNotification;
  const token = notice?.purchaseToken;
  if (typeof token !== 'string' || !token || token.length > 4096 || /^\.+$/.test(token)) return 'ignored';
  const purchase = await play.read(token);
  const id = purchase.obfuscatedExternalAccountId;
  if (!/^[0-9a-f]{64}$/.test(id)) return 'ignored';
  const uid = await lookup(id);
  if (!uid) return 'ignored';
  return verify({ uid, token, play:{read:async()=>purchase,ack:t=>play.ack(t)}, record, allowReal });
}
