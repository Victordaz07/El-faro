// Ranking con tres modos, en este orden:
// 1) Compartido en Claude (cuando el juego corre como artifact y la base de datos está disponible)
// 2) Firebase (cuando llenas src/firebase.config.ts: pensado para la app de Android/web propia)
// 3) Local (solo este dispositivo)
import { FIREBASE } from './firebase.config';

export interface Entry {
  name: string;
  best: number;
  zone: string;
  daily: { date: string; score: number; wave: number } | null;
  /** Perfil: foto y marco (ids de profile.ts). */
  av?: string; fr?: string;
}
export interface Row {
  id: string; name: string; best: number; zone: string;
  dailyDate: string; daily: number; dailyWave: number; me: boolean;
  av: string; fr: string;
}
export interface Board {
  kind: 'claude' | 'firebase' | 'local';
  label: string;
  needsName: boolean;
  submit(e: Entry): Promise<void>;
  /** Los mejores por récord y por el desafío de `date` (más tu propia fila), ya filtrados. */
  list(date: string): Promise<Row[]>;
}

const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 40) : '');
/** Topes de lo que un jugador real puede llegar a tener; lo de más arriba se descarta (puntajes falsos). */
export const MAX_WAVE = 2000, MAX_DAILY = 50_000_000;
const plausible = (r: Row) => Number.isInteger(r.best) && r.best >= 0 && r.best <= MAX_WAVE &&
  r.daily >= 0 && r.daily <= MAX_DAILY && r.dailyWave >= 0 && r.dailyWave <= MAX_WAVE;
/** Cuántos de arriba se piden por tabla. */
const TOP = 100;
/** Junta las filas sin repetir y deja solo las creíbles. */
function merge(...lists: Row[][]): Row[] {
  const m = new Map<string, Row>();
  for (const l of lists) for (const r of l) m.set(r.id, r);
  return [...m.values()].filter(r => r.me || plausible(r));
}
const clampEntry = (e: Entry): Entry => ({
  ...e, best: Math.max(0, Math.min(MAX_WAVE, Math.floor(e.best))),
  daily: e.daily ? { ...e.daily, score: Math.max(0, Math.min(MAX_DAILY, Math.floor(e.daily.score))), wave: Math.max(0, Math.min(MAX_WAVE, Math.floor(e.daily.wave))) } : null,
});

/* ---------- 1) Claude ---------- */
type Snap = { docs: { id: string; data(): Record<string, unknown> | undefined }[] };
interface CQuery { where(f: string, op: string, v: unknown): CQuery; orderBy(f: string, dir?: string): CQuery; limit(n: number): CQuery; get(): Promise<Snap> }
interface ClaudeDB {
  doc(p: string): { set(d: Record<string, unknown>): Promise<void>; get(): Promise<{ id: string; data(): Record<string, unknown> | undefined } | null> };
  collection(p: string): CQuery;
}
interface ClaudeUser { id(): Promise<string | null>; profiles(ids: string[]): Promise<Record<string, { name?: string }>>; }

async function claudeBoard(): Promise<Board | null> {
  const c = (window as unknown as { claude?: { use(n: string): Promise<unknown> } }).claude;
  if (!c || typeof c.use !== 'function') return null;
  const wait = <T>(p: Promise<T>) => Promise.race([p, new Promise<null>(r => setTimeout(() => r(null), 6000))]);
  try {
    const db = (await wait(c.use('db'))) as ClaudeDB | null;
    const user = (await wait(c.use('user'))) as ClaudeUser | null;
    if (!db || !user) return null;
    const me = await user.id();
    if (!me) return null;
    let last = '';
    return {
      kind: 'claude', label: 'Ranking compartido con quienes tienen este juego', needsName: false,
      async submit(e) {
        e = clampEntry(e);
        const body = { best: e.best, zone: e.zone, dailyDate: e.daily?.date || '', daily: e.daily?.score || 0, dailyWave: e.daily?.wave || 0, av: e.av || '', fr: e.fr || '' };
        const key = JSON.stringify(body);
        if (key === last) return; // escribir solo si cambió
        await db.doc('scores/' + me).set(body);
        last = key;
      },
      async list(date) {
        const col = () => db.collection('scores');
        const run = async (q: () => CQuery, fallback?: () => CQuery) => {
          try { return (await q().get()).docs; } catch { return fallback ? (await fallback().get().catch(() => ({ docs: [] } as Snap))).docs : []; }
        };
        // Los mejores por récord y los de hoy por puntaje; si la base no sabe ordenar ese filtro, se ordena aquí
        const [top, day, mine] = await Promise.all([
          run(() => col().orderBy('best', 'desc').limit(TOP)),
          run(() => col().where('dailyDate', '==', date).orderBy('daily', 'desc').limit(TOP), () => col().where('dailyDate', '==', date).limit(300)),
          db.doc('scores/' + me).get().then(d => (d ? [d] : [])).catch(() => []),
        ]);
        const docs = [...top, ...day, ...mine];
        const ids = [...new Set(docs.map(d => d.id))];
        const ps = ids.length ? await user.profiles(ids).catch(() => ({} as Record<string, { name?: string }>)) : {};
        const toRow = (d: Snap['docs'][number]): Row => {
          const v = d.data() || {};
          return {
            id: d.id, name: ps[d.id]?.name || 'Farero', best: num(v.best), zone: str(v.zone),
            dailyDate: str(v.dailyDate), daily: num(v.daily), dailyWave: num(v.dailyWave), me: d.id === me, av: str(v.av), fr: str(v.fr),
          };
        };
        return merge(docs.map(toRow));
      },
    };
  } catch { return null; }
}

/* ---------- 2) Firebase (REST, sin SDK) ---------- */
const FB_KEY = 'faro_fb_auth';
export async function fbAuth(): Promise<{ uid: string; token: string } | null> {
  try {
    const saved = JSON.parse(localStorage.getItem(FB_KEY) || 'null') as { uid: string; token: string; refresh: string; exp: number } | null;
    if (saved && saved.exp > Date.now() + 60000) return saved;
    let r: Response;
    if (saved?.refresh) {
      r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(saved.refresh)}`,
      });
      const j = await r.json();
      if (!j.id_token) return null;
      const a = { uid: j.user_id, token: j.id_token, refresh: j.refresh_token, exp: Date.now() + Number(j.expires_in) * 1000 };
      localStorage.setItem(FB_KEY, JSON.stringify(a));
      return a;
    }
    r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE.apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
    });
    const j = await r.json();
    if (!j.idToken) return null;
    const a = { uid: j.localId, token: j.idToken, refresh: j.refreshToken, exp: Date.now() + Number(j.expiresIn) * 1000 };
    localStorage.setItem(FB_KEY, JSON.stringify(a));
    return a;
  } catch { return null; }
}

function firebaseBoard(): Board | null {
  if (!FIREBASE.apiKey || !FIREBASE.projectId) return null;
  const base = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/scores`;
  type FV = { stringValue?: string; integerValue?: string; doubleValue?: number };
  const val = (f: FV | undefined) => (f?.integerValue ? Number(f.integerValue) : f?.doubleValue ?? 0);
  let me = '';
  return {
    kind: 'firebase', label: 'Ranking online (Firebase)', needsName: true,
    async submit(e) {
      e = clampEntry(e);
      const a = await fbAuth();
      if (!a) return;
      me = a.uid;
      const fields = {
        name: { stringValue: e.name.slice(0, 20) || 'Farero' }, best: { integerValue: String(e.best) }, zone: { stringValue: e.zone },
        dailyDate: { stringValue: e.daily?.date || '' }, daily: { integerValue: String(e.daily?.score || 0) }, dailyWave: { integerValue: String(e.daily?.wave || 0) },
        av: { stringValue: (e.av || '').slice(0, 16) }, fr: { stringValue: (e.fr || '').slice(0, 16) },
      };
      await fetch(`${base}/${a.uid}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token }, body: JSON.stringify({ fields }) });
    },
    async list(date) {
      const a = await fbAuth();
      if (a) me = a.uid;
      const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(a ? { Authorization: 'Bearer ' + a.token } : {}) };
      const toRow = (d: { name: string; fields: Record<string, FV> }): Row => {
        const id = d.name.split('/').pop()!, f = d.fields || {};
        return {
          id, name: str(f.name?.stringValue) || 'Farero', best: val(f.best), zone: str(f.zone?.stringValue),
          dailyDate: str(f.dailyDate?.stringValue), daily: val(f.daily), dailyWave: val(f.dailyWave), me: id === me, av: str(f.av?.stringValue), fr: str(f.fr?.stringValue),
        };
      };
      // runQuery: los mejores por récord (índice de un campo, automático) y los de hoy (solo igualdad: tampoco pide índice)
      const query = async (sq: Record<string, unknown>) => {
        try {
          const r = await fetch(base.replace(/\/scores$/, '') + ':runQuery', { method: 'POST', headers, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'scores' }], ...sq } }) });
          const j = await r.json() as { document?: { name: string; fields: Record<string, FV> } }[];
          return (Array.isArray(j) ? j : []).filter(x => x.document).map(x => toRow(x.document!));
        } catch { return []; }
      };
      const mine = async () => {
        if (!a) return [];
        try { const r = await fetch(`${base}/${a.uid}`, { headers }); const d = await r.json(); return d.name ? [toRow(d)] : []; } catch { return []; }
      };
      const [top, day, own] = await Promise.all([
        query({ orderBy: [{ field: { fieldPath: 'best' }, direction: 'DESCENDING' }], limit: TOP }),
        query({ where: { fieldFilter: { field: { fieldPath: 'dailyDate' }, op: 'EQUAL', value: { stringValue: date } } }, limit: 300 }),
        mine(),
      ]);
      return merge(top, day, own);
    },
  };
}

/* ---------- 3) Local ---------- */
function localBoard(): Board {
  const KEY = 'faro_local_board';
  return {
    kind: 'local', label: 'Solo en este dispositivo', needsName: true,
    async submit(e) {
      try { localStorage.setItem(KEY, JSON.stringify(e)); } catch { /* ignorar */ }
    },
    async list() {
      try {
        const e = JSON.parse(localStorage.getItem(KEY) || 'null') as Entry | null;
        if (!e) return [];
        return [{ id: 'me', name: e.name || 'Tú', best: e.best, zone: e.zone, dailyDate: e.daily?.date || '', daily: e.daily?.score || 0, dailyWave: e.daily?.wave || 0, me: true, av: e.av || '', fr: e.fr || '' }];
      } catch { return []; }
    },
  };
}

let boardP: Promise<Board> | null = null;
export function getBoard(): Promise<Board> {
  if (!boardP) boardP = (async () => (await claudeBoard()) || firebaseBoard() || localBoard())();
  return boardP;
}
