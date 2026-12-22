import { createServer } from 'node:http';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { GoogleAuth, Impersonated, OAuth2Client } from 'google-auth-library';
import { verify, reconcile, account, sku, appId } from './verify.mjs';

const { PUSH_EMAIL, PUSH_AUDIENCE, PLAY_SERVICE_ACCOUNT, PLAY_MODE, TEST_UIDS = '', PORT = 8080 } = process.env;
initializeApp();
const base = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + appId + '/purchases/';
let client;
async function api(path, method = 'GET') {
  client ??= new Impersonated({
    sourceClient: await new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] }).getClient(),
    targetPrincipal: PLAY_SERVICE_ACCOUNT, targetScopes: ['https://www.googleapis.com/auth/androidpublisher'],
    delegates: [], lifetime: 1800
  });
  return (await client.request({ url: base + path, method, timeout: 10000, ...(method === 'POST' ? {data:{}} : {}) })).data;
}
const play = {
  read: t => api('productsv2/tokens/' + encodeURIComponent(t)),
  ack: t => api('products/' + sku + '/tokens/' + encodeURIComponent(t) + ':acknowledge', 'POST')
};
const record = (id, data) => getFirestore().collection('playReceipts').doc(id)
  .set({ ...data, checked: FieldValue.serverTimestamp() });

const oidc = new OAuth2Client();
const allowed = uid => PLAY_MODE === 'live' || (PLAY_MODE === 'test' && TEST_UIDS.split(',').includes(uid));
const binding = id => getFirestore().collection('playAccounts').doc(id);
async function lookup(id) {
  const uid = (await binding(id).get()).data()?.uid;
  return uid && allowed(uid) ? uid : null;
}

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://localhost');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, body) => res.writeHead(code, {'Content-Type':'application/json'}).end(JSON.stringify(body));
  if (req.method === 'OPTIONS') return send(204, {});
  if (req.method !== 'POST' || !['/alba','/play-notify'].includes(req.url)) return send(404, {});
  try {
    const bearer = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!bearer) return send(401, {});
    if (req.url === '/play-notify') {
      if (!PUSH_EMAIL || !PUSH_AUDIENCE || !PLAY_SERVICE_ACCOUNT) return send(403,{});
      const ticket = await oidc.verifyIdToken({ idToken:bearer, audience:PUSH_AUDIENCE }).catch(()=>null);
      const claims = ticket?.getPayload();
      if (claims?.email !== PUSH_EMAIL || claims.email_verified !== true) return send(403,{});
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 65536) return send(413,{});
      }
      const event = JSON.parse(Buffer.from(JSON.parse(raw).message.data,'base64').toString());
      const result = await reconcile(event, { play, lookup, record, allowReal:PLAY_MODE === 'live' });
      return send(result === 'unavailable' ? 503 : 204, {});
    }
    const user = await getAuth().verifyIdToken(bearer, true).catch(() => null);
    if (!user?.firebase.identities?.['google.com']?.length || !user.email_verified) return send(403, {});
    const uid = user.uid, allowReal = PLAY_MODE === 'live';
    if (!PLAY_SERVICE_ACCOUNT || !allowed(uid)) return send(403, {});
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 5000) return send(413, {});
    }
    const { token, action } = JSON.parse(body);
    if (action === 'session') {
      const id = account(uid);
      const ref = binding(id);
      if (!(await ref.get()).exists) await ref.set({uid});
      return send(200, { account:id, mode:PLAY_MODE });
    }
    if (action !== 'verify' || typeof token !== 'string' || !token || token.length > 4096 || /^\.+$/.test(token)) return send(400, {});
    const status = await verify({ uid, token, play, record, allowReal });
    return send(200, { status });
  } catch {
    // No registrar recibos, credenciales ni URLs con tokens.
    return send(503, {status:'unavailable'});
  }
}).listen(PORT);
