import test from 'node:test';
import assert from 'node:assert/strict';
import {account, verify, sku} from './verify.mjs';

const purchase = {
  productLineItem:[{productId:sku}], purchaseStateContext:{purchaseState:'PURCHASED'},
  obfuscatedExternalAccountId:account('A'), testPurchaseContext:{},
  acknowledgementState:'ACKNOWLEDGEMENT_STATE_PENDING'
};
const calls = [];
const opts = {
  uid:'A', token:'test-token', allowReal:false,
  play:{ read:async () => purchase, ack:async () => calls.push('ack') },
  record:async (id,r) => {assert.equal(id.length,64); calls.push(r.active);}
};
for (const [name,fields,expected,events] of [
  ['compra',{},'owned',[true,'ack']],
  ['restauración',{acknowledgementState:'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'},'owned',[true]],
  ['pendiente',{purchaseStateContext:{purchaseState:'PENDING'}},'pending',[]],
  ['revocación',{purchaseStateContext:{purchaseState:'CANCELLED'}},'revoked',[false]],
  ['otra cuenta',{obfuscatedExternalAccountId:account('B')},'mismatch',[]],
  ['otro producto',{productLineItem:[{productId:'otro'}]},'mismatch',[]],
  ['sin vínculo',{obfuscatedExternalAccountId:null},'mismatch',[]],
  ['recibo real en pruebas',{testPurchaseContext:null},'disabled',[]],
  ['estado desconocido',{purchaseStateContext:{}},'unavailable',[]]
]) test(name, async () => {
  calls.length = 0;
  assert.equal(await verify({...opts,play:{...opts.play,read:async()=>({...purchase,...fields})}}),expected);
  assert.deepEqual(calls,events);
});
test('fallo al guardar impide confirmar', async () => {
  calls.length = 0;
  await assert.rejects(verify({...opts,record:async()=>{throw Error('offline');}}));
  assert.deepEqual(calls,[]);
});
test('reintento tras fallo de confirmación',async()=>{
  await assert.rejects(verify({...opts,play:{...opts.play,ack:async()=>{throw Error('timeout');}}}));
  assert.equal(await verify(opts),'owned');
});
import {appId, reconcile} from './verify.mjs';
const event = {packageName:appId,oneTimeProductNotification:{purchaseToken:opts.token}};
test('aviso con app cerrada vuelve a consultar Play',async()=>{
  calls.length = 0;
  assert.equal(await reconcile(event,{...opts,lookup:async id=>id===account('A')?'A':null}),'owned');
  assert.deepEqual(calls,[true,'ack']);
});
test('ignora otro paquete o una cuenta sin vínculo',async()=>{
  assert.equal(await reconcile({...event,packageName:'otro'},opts),'ignored');
  assert.equal(await reconcile(event,{...opts,lookup:async()=>null}),'ignored');
});
test('aviso de anulación usa el estado de Google',async()=>{
  calls.length = 0;
  const refund = {packageName:appId,voidedPurchaseNotification:{purchaseToken:opts.token}};
  const play = {...opts.play,read:async()=>({...purchase,purchaseStateContext:{purchaseState:'CANCELLED'}})};
  assert.equal(await reconcile(refund,{...opts,play,lookup:async()=>'A'}),'revoked');
  assert.deepEqual(calls,[false]);
});
