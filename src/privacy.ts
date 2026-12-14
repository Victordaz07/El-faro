// Privacidad (5 dic, antes del APK de la beta): borrar los datos en línea del jugador desde Ajustes.
// Borra su fila del ranking, su ficha de gremio, sus puntos de guerra y de cacería (esta semana y la anterior)
// y los eventos/comentarios que mandó; después olvida la cuenta anónima (la próxima vez es otra).
// El progreso del dispositivo NO se toca (eso es «exportar/importar»). Necesita las reglas de firestore.rules.
import { auth, req, query, url, on, S } from './guild';
import { weekId } from './leaderboard';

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
  return n;
}
/** Olvida la cuenta anónima y la fila local del ranking: la próxima conexión crea otra cuenta. */
export function forgetIdentity() {
  try { localStorage.removeItem('faro_cloud'); localStorage.removeItem('faro_fb_auth'); localStorage.removeItem('faro_local_board'); } catch { /* sin almacenamiento */ }
}
