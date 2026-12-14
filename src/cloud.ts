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
export interface CloudState { email: string; uid: string; at: number; }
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
  const st: CloudState = { email: String(j.email || ''), uid: j.localId, at: cloudState()?.uid === j.localId ? cloudState()!.at : 0 };
  setState(st);
  return st;
}
/** Desconecta la cuenta de Google de este teléfono (la partida local se queda). */
export async function cloudUnlink() {
  setState(null);
  try { const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication'); await FirebaseAuthentication.signOut(); } catch { /* sin sesión nativa */ }
}

const docUrl = (uid: string) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/saves/${uid}`;

/** Sube la partida. */
export async function cloudPush(s: Save): Promise<boolean> {
  const st = cloudState(); if (!st) return false;
  const a = await fbAuth(); if (!a || a.uid !== st.uid) return false;
  const i = saveInfo(s), at = Date.now();
  const res = await fetch(docUrl(a.uid), {
    method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token },
    body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(s) }, at: { integerValue: String(at) }, stars: { integerValue: String(i.stars) }, xp: { integerValue: String(i.xp) }, runs: { integerValue: String(i.runs) }, v: { integerValue: '2' } } }),
  }).catch(() => null);
  if (!res?.ok) return false;
  setState({ ...st, at });
  return true;
}
/** Baja la partida de la nube (o null si no hay). */
export async function cloudPull(): Promise<{ save: Save; info: SaveInfo } | null> {
  const st = cloudState(); if (!st) return null;
  const a = await fbAuth(); if (!a) return null;
  const res = await fetch(docUrl(a.uid), { headers: { Authorization: 'Bearer ' + a.token } }).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json();
  try {
    const save = JSON.parse(j.fields?.data?.stringValue || 'null') as Save;
    if (!save || typeof save.coral !== 'number') return null;
    return { save, info: saveInfo(save, Number(j.fields?.at?.integerValue || 0)) };
  } catch { return null; }
}
/** Borra la partida de la nube (Privacidad → BORRAR MIS DATOS). */
export async function cloudDelete(uid: string, token: string) {
  await fetch(docUrl(uid), { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } }).catch(() => null);
}
