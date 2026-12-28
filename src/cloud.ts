// Cuenta de Google y partida en la nube (14 dic, Victor: «conectar la cuenta de Google para guardar las partidas»).
// En el APK: inicio de sesión de Google con @capacitor-firebase/authentication (solo devuelve la credencial; skipNativeAuth),
// y con ella la cuenta anónima del juego se enlaza a Google por REST (identitytoolkit accounts:signInWithIdp).
// Así el mismo uid sirve para ranking, gremio y bandos, y en otro teléfono se recupera la misma cuenta.
// La partida se guarda en Firestore `saves/{uid}` (campo `data` = el guardado en texto). Sin SDK web de Firebase.
import { FIREBASE } from './firebase.config';
import { fbAuth } from './leaderboard';
import { isApp } from './platform';
import type { Save } from './save';

const FB_KEY = 'faro_fb_auth', CLOUD_KEY = 'faro_cloud';
/** at: fecha de la última subida confirmada; tried: de la última intentada; hold: falta elegir partida. */
export interface CloudState { email: string; uid: string; at: number; tried?: number; hold?: boolean; }
export const cloudState = (): CloudState | null => { try { return JSON.parse(localStorage.getItem(CLOUD_KEY) || 'null'); } catch { return null; } };
const setState = (s: CloudState | null) => { if (s) localStorage.setItem(CLOUD_KEY, JSON.stringify(s)); else localStorage.removeItem(CLOUD_KEY); };
/** Se puede conectar en este equipo (por ahora solo dentro del APK). */
export const cloudAvailable = () => isApp && !!FIREBASE.apiKey;

/** Resumen de una partida para comparar la del teléfono con la de la nube. */
export interface SaveInfo { stars: number; xp: number; runs: number; at: number; }
export function saveInfo(s: Save, at = 0): SaveInfo {
  const stars = Object.values(s.camp || {}).reduce((a, b) => a + (b || 0), 0);
  return { stars, xp: s.xp || 0, runs: s.runs || 0, at };
}

/** Inicia sesión con Google y enlaza la cuenta del juego. Devuelve el correo o lanza un Error con el motivo. */
export async function cloudLink(): Promise<CloudState> {
  if (!cloudAvailable()) throw new Error('web');
  const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
  const r = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true });
  const idt = r.credential?.idToken;
  if (!idt) throw new Error('google');
  const anon = await fbAuth();
  const call = async (link: boolean) => {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${FIREBASE.apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postBody: `id_token=${idt}&providerId=google.com`, requestUri: 'http://localhost', returnSecureToken: true, returnIdpCredential: true, ...(link && anon ? { idToken: anon.token } : {}) }),
    });
    return res.json();
  };
  // Primero se enlaza la cuenta anónima de este teléfono; si esa cuenta de Google ya tenía partida, se entra en ella
  let j = await call(true);
  if (!j.idToken) j = await call(false);
  if (!j.idToken) throw new Error(String(j.error?.message || 'auth'));
  localStorage.setItem(FB_KEY, JSON.stringify({ uid: j.localId, token: j.idToken, refresh: j.refreshToken, exp: Date.now() + Number(j.expiresIn) * 1000 }));
  const prev = cloudState();
  const st: CloudState = { ...(prev?.uid === j.localId ? prev! : { at: 0 }), email: String(j.email || ''), uid: j.localId };
  setState(st);
  return st;
}
/** Desconecta la cuenta de Google de este teléfono (la partida local se queda). */
export async function cloudUnlink() {
  setState(null);
  try { const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication'); await FirebaseAuthentication.signOut(); } catch { /* sin sesión nativa */ }
}

const docUrl = (uid: string) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/saves/${uid}`;

/** El documento de la nube, o null si no existe. Si no se puede leer, lanza: «no pude leer» no es «no hay partida». */
async function readDoc(uid: string, token: string) {
  const res = await fetch(docUrl(uid), { headers: { Authorization: 'Bearer ' + token } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('http ' + res.status);
  const j = await res.json();
  return { data: String(j.fields?.data?.stringValue || ''), at: Number(j.fields?.at?.integerValue || 0), rev: String(j.updateTime || '') };
}
/** Deja la subida en espera hasta que el jugador elija partida. Queda guardado aunque se cierre la app. */
export function cloudHold() { const st = cloudState(); if (st) setState({ ...st, hold: true }); }
/** El jugador ya decidió sobre la partida de la nube con fecha `at`: esa se puede reemplazar. */
export function cloudResolve(at: number) { const st = cloudState(); if (st) setState({ ...st, at, hold: false }); }

/** 'ok': subida. 'conflict': en la nube hay una partida que este teléfono no escribió y falta elegir.
 *  'error': no se pudo leer o escribir (no se ha pisado nada). */
export type PushResult = 'ok' | 'conflict' | 'error';
/** Sube la partida, sin pisar una que este teléfono no haya visto. */
export async function cloudPush(s: Save): Promise<PushResult> {
  const st = cloudState(); if (!st) return 'error';
  if (st.hold) return 'conflict';
  const a = await fbAuth(); if (!a || a.uid !== st.uid) return 'error';
  const remote = await readDoc(a.uid, a.token);
  // La sesión puede haberse cerrado mientras se esperaba
  const cur = cloudState(); if (cur?.uid !== a.uid) return 'error';
  // Es nuestra si es la última que confirmamos, o la última que intentamos subir (respuesta perdida)
  if (remote && !(remote.at && (remote.at === cur.at || remote.at === cur.tried))) { cloudHold(); return 'conflict'; }
  const i = saveInfo(s), at = Date.now();
  setState({ ...cur, tried: at });
  // Firestore rechaza la escritura si otro teléfono escribió entre la lectura y este momento
  const pre = remote ? 'currentDocument.updateTime=' + encodeURIComponent(remote.rev) : 'currentDocument.exists=false';
  const res = await fetch(docUrl(a.uid) + '?' + pre, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token },
    body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(s) }, at: { integerValue: String(at) }, stars: { integerValue: String(i.stars) }, xp: { integerValue: String(i.xp) }, runs: { integerValue: String(i.runs) }, v: { integerValue: '2' } } }),
  }).catch(() => null);
  if (!res?.ok) return 'error';
  const now = cloudState(); if (now?.uid !== a.uid) return 'error';
  setState({ ...now, at });
  return 'ok';
}
/** Baja la partida de la nube (o null si no hay). Lanza si no se puede leer. */
export async function cloudPull(): Promise<{ save: Save; info: SaveInfo } | null> {
  const st = cloudState(); if (!st) throw new Error('off');
  const a = await fbAuth(); if (!a || a.uid !== st.uid) throw new Error('auth');
  const doc = await readDoc(a.uid, a.token);
  if (!doc) return null;
  const save = JSON.parse(doc.data || 'null') as Save | null;
  if (!save || typeof save.coral !== 'number') throw new Error('data');
  return { save, info: saveInfo(save, doc.at) };
}
/** Borra la cuenta de acceso de Firebase (la anónima o la enlazada a Google). */
export async function accountDelete() {
  const a = await fbAuth(); if (!a) throw new Error('offline');
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: a.token }),
  });
  if (!res.ok) throw new Error(String((await res.json().catch(() => null))?.error?.message || 'http ' + res.status));
}
/** Borra la partida de la nube (Privacidad → BORRAR MIS DATOS). */
export async function cloudDelete(uid: string, token: string) {
  await fetch(docUrl(uid), { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } }).catch(() => null);
}
