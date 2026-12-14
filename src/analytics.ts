// Analítica mínima de la web (Fase 3, dic 2026): unos pocos eventos a Firestore (`events`, la misma colección
// que usa la app nativa con Feedback.kt) para saber si los testers vuelven al día siguiente y dónde se atascan.
// Sin datos personales: un id anónimo de Firebase, el día desde la primera vez, el idioma y lo que pasó en el juego.
// Si no hay red o Firebase no responde, el evento se descarta sin molestar.
import { FIREBASE } from './firebase.config';
import { fbAuth } from './leaderboard';
import { isApp, appVersion } from './platform';

export const WEB_VERSION = 'web-2026.12.05';
/** Versión que va en cada evento: `apk-<versionName> (<versionCode>)` dentro del APK, `web-…` en la web. */
declare const __BUILD__: string;
export const buildStamp = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev';
export const versionTag = () => (isApp ? 'apk-' + (appVersion || '?') : WEB_VERSION) + ' · ' + buildStamp;
type Val = string | number | boolean;
const queue: ({ __col: string } & Record<string, Val>)[] = [];
let sending = false, ctx: Record<string, Val> = {};

/** Datos que van con todos los eventos (día desde la primera vez, beta, idioma). */
export function setAnalyticsContext(c: Record<string, Val>) { ctx = { ...ctx, ...c }; }

/** Anota un evento: `name` corto en inglés (como en la nativa: app_open, run_start, run_end…). */
export function ev(name: string, fields: Record<string, Val> = {}) { push('events', { name, ...fields }); }
/** Comentario escrito por un tester (colección `feedback`, la misma que la app nativa). */
export function sendFeedback(text: string, screen: string) { push('feedback', { text, screen }); }
/** Reporte de un compañero del gremio (colección `reports`): quién, en qué gremio y por qué. Sin texto libre. */
export function sendReport(gid: string, target: string, name: string, why: string) { push('reports', { gid, target, name: name.slice(0, 20), why }); }
function push(col: string, f: Record<string, Val>) {
  if (!FIREBASE.apiKey || /dev/.test(location.hash)) return;
  queue.push({ __col: col, ...ctx, ...f, ts: Date.now() });
  if (queue.length > 40) queue.shift();
  void flush();
}

const fv = (v: Val) => typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v).slice(0, 300) };

async function flush() {
  if (sending || !queue.length) return;
  sending = true;
  try {
    const a = await fbAuth();
    if (!a) { queue.length = 0; return; }
    const base = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/`;
    while (queue.length) {
      const { __col, ...rest } = queue[0];
      const e = { ...rest, uid: a.uid, version: versionTag(), platform: isApp ? 'apk' : 'web', device: navigator.userAgent.slice(0, 120) };
      const fields: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(e)) fields[k] = fv(v);
      const r = await fetch(base + __col, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${a.token}` }, body: JSON.stringify({ fields }), keepalive: true });
      if (!r.ok) { queue.length = 0; break; }
      queue.shift();
    }
  } catch { queue.length = 0; } finally { sending = false; }
}
