// Privacidad (5 dic, antes del APK de la beta): borrar los datos en línea del jugador desde Ajustes.
// Borra su fila del ranking, su ficha de gremio, su partida en la nube, sus puntos de guerra y de cacería
// (todas las semanas) y los eventos/comentarios que mandó; main.ts borra después la cuenta de acceso.
// El progreso del dispositivo NO se toca (eso es «exportar/importar»). Necesita las reglas de firestore.rules.
import { auth, req, query, url, on, S } from './guild';
import { weekId } from './leaderboard';

/** Todas las semanas desde que pudo haber datos en línea (no se pueden buscar por jugador: se borra una a una). */
function allWeeks(now = Date.now()) {
  const weeks = new Set([weekId(now)]);
  for (let t = Date.UTC(2026, 0, 1); t < now; t += 7 * 86400000) weeks.add(weekId(t));
  return [...weeks];
}
export const privacyOnline = on;
/** Borra todo lo del jugador en Firestore. Devuelve cuántos documentos borró. Lanza error si falla algo. */
export async function deleteOnline(): Promise<number> {
  const a = await auth(), me = a.uid;
  let n = 0;
  const del = async (p: string) => { await req('DELETE', url(p)); n++; };
  await del(`/scores/${me}`);
  await del(`/members/${me}`);
  await del(`/saves/${me}`);
  // De diez en diez; no se cuentan, porque casi todas esas semanas están vacías
  const paths = allWeeks().flatMap(w => [`/war/${w}/players/${me}`, `/hunt/${w}/players/${me}`]);
  for (let i = 0; i < paths.length; i += 10) await Promise.all(paths.slice(i, i + 10).map(p => req('DELETE', url(p))));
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
