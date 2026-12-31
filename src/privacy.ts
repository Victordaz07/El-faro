// Privacidad (5 dic, antes del APK de la beta): borrar los datos en línea del jugador desde Ajustes.
// Borra también la cuenta del juego en Firebase Authentication (con el Google enlazado, si lo hay).
// Borra su fila del ranking, su ficha de gremio, sus puntos de guerra y de cacería (esta semana y la anterior)
// y los eventos/comentarios que mandó; después olvida la cuenta anónima (la próxima vez es otra).
// El progreso del dispositivo NO se toca (eso es «exportar/importar»). Necesita las reglas de firestore.rules.
import { auth, req, query, url, on, S } from './guild';
import { weekId } from './leaderboard';
import { FIREBASE } from './firebase.config';
import { cloudAvailable, cloudLink, cloudState, cloudUnlink } from './cloud';

/** Semana ISO anterior a `wk` ('2026-W49' → '2026-W48'; la 1 pasa a la 52 del año anterior, aproximado). */
export function prevWeek(wk: string) {
  const [y, w] = wk.split('-W').map(Number);
  return w > 1 ? `${y}-W${String(w - 1).padStart(2, '0')}` : `${y - 1}-W52`;
}
export const privacyOnline = on;
/** Borra todo lo del jugador en Firestore. Devuelve cuántos documentos borró. Lanza error si falla algo. */
export async function deleteOnline(): Promise<number> {
  const a = await auth(), me = a.uid, wk = weekId();
  let n = 0;
  const del = async (p: string) => { await req('DELETE', url(p)); n++; };
  await del(`/scores/${me}`);
  await del(`/members/${me}`);
  await del(`/saves/${me}`);
  for (const w of [wk, prevWeek(wk)]) { await del(`/war/${w}/players/${me}`); await del(`/hunt/${w}/players/${me}`); }
  // eventos, comentarios y fallos que mandó este jugador (la regla deja leer y borrar solo los propios)
  for (const coll of ['events', 'feedback', 'crashes', 'reports']) {
    for (let round = 0; round < 20; round++) {
      const docs = await query('', coll, { where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: me } } }, limit: 200 });
      if (!docs.length) break;
      for (const d of docs) { if (S(d.fields || {}, 'uid') === me) { await req('DELETE', 'https://firestore.googleapis.com/v1/' + d.name); n++; } }
      if (docs.length < 200) break;
    }
  }
  await deleteAccount();
  return n;
}
/** Borra la cuenta en Firebase Authentication (anónima o enlazada a Google). Va al final: sin cuenta no hay permisos. */
export async function deleteAccount(): Promise<void> {
  const call = async () => {
    const a = await auth();
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE.apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: a.token }),
    });
    if (res.ok) return '';
    const j = await res.json().catch(() => null);
    return String(j?.error?.message || 'auth');
  };
  let err = await call();
  // Google pide haber iniciado sesión hace poco: se vuelve a entrar y se intenta otra vez
  if (err.startsWith('CREDENTIAL_TOO_OLD') && cloudState()) { await cloudLink(); err = await call(); }
  if (err && !err.startsWith('USER_NOT_FOUND')) throw new Error(err);
}
/** Olvida la cuenta anónima y la fila local del ranking: la próxima conexión crea otra cuenta. */
export function forgetIdentity() {
  if (cloudAvailable()) void cloudUnlink(); // cierra la sesión de Google del teléfono
  try { localStorage.removeItem('faro_cloud'); localStorage.removeItem('faro_fb_auth'); localStorage.removeItem('faro_local_board'); } catch { /* sin almacenamiento */ }
}
