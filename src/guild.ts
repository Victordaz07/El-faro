// Gremios (5 dic): lógica pura + Firestore por REST (sin SDK). La pantalla está en main.ts (`buildGuild`).
// Colecciones:
//   guilds/{código}            nombre, emblema, líder, experiencia del gremio (xp), miembros (n), lema, fecha
//   guilds/{código}/chat/{id}  mensajes: frase (f), sticker (s) o aviso automático (e)
//   guilds/{código}/gifts/{id} regalos de un miembro a otro (el que lo recibe lo cobra y lo borra)
//   guilds/{código}/kicked/{uid} expulsados por el líder (no pueden volver; su fila de miembro la borra su propio juego)
//   members/{uid}              en qué gremio está cada jugador y lo que aporta esta semana
// Sin índices compuestos: solo igualdad o un orden de un campo.
import { FIREBASE } from './firebase.config';
import { fbAuth, weekId } from './leaderboard';

export const GUILD_MAX = 20;
export const GUILD_COST = 30; // coral para fundar uno (evita gremios basura)
export const GIFT_CORAL = 4;  // lo que vale un regalo (+1 por cada 3 niveles del gremio)

/** Emblemas pintados (assets/art/comunidad/gremio-<id>.webp) con su color. */
export const EMBLEMS: { id: string; col: string; icon: string }[] = [
  { id: 'faro', col: '#ffcf5a', icon: '🗼' }, { id: 'ancla', col: '#7fb8ff', icon: '⚓' }, { id: 'kraken', col: '#c084fc', icon: '🐙' },
  { id: 'calavera', col: '#e5e7eb', icon: '💀' }, { id: 'gaviota', col: '#f5f5f4', icon: '🕊' }, { id: 'perla', col: '#f0abfc', icon: '🦪' },
  { id: 'rayo', col: '#fde047', icon: '⚡' }, { id: 'timon', col: '#d6a36a', icon: '☸' }, { id: 'tridente', col: '#5eead4', icon: '🔱' },
  { id: 'volcan', col: '#fb7185', icon: '🌋' },
];
/** Stickers pintados (assets/art/comunidad/sticker-<id>.webp). */
export const STICKERS: { id: string; icon: string }[] = [
  { id: 'hola', icon: '👋' }, { id: 'gg', icon: '🏆' }, { id: 'gracias', icon: '🙏' }, { id: 'bien', icon: '👍' },
  { id: 'jaja', icon: '😂' }, { id: 'wow', icon: '😮' }, { id: 'fiesta', icon: '🎉' }, { id: 'jefe', icon: '👑' },
  { id: 'ayuda', icon: '🆘' }, { id: 'triste', icon: '😢' }, { id: 'enojo', icon: '😠' }, { id: 'dormir', icon: '😴' },
];
/** Frases del chat: se guarda el id y cada quien la lee en su idioma (no hay texto libre que vigilar). */
export const PHRASES: { id: string; es: string; en: string }[] = [
  { id: 'hola', es: '¡Hola, fareros!', en: 'Hi, keepers!' },
  { id: 'bienvenido', es: '¡Bienvenido al gremio!', en: 'Welcome to the guild!' },
  { id: 'gg', es: '¡Buena partida!', en: 'Good game!' },
  { id: 'gracias', es: '¡Gracias!', en: 'Thanks!' },
  { id: 'cofre', es: '¡Vamos por el cofre de la semana!', en: "Let's get this week's chest!" },
  { id: 'regalo', es: '¡Te mandé un regalo!', en: 'I sent you a gift!' },
  { id: 'jefe', es: '¡Le gané al jefe!', en: 'I beat the boss!' },
  { id: 'casi', es: '¡Casi lo logro!', en: 'So close!' },
  { id: 'ayuda', es: '¿Algún consejo para este nivel?', en: 'Any tips for this level?' },
  { id: 'travesia', es: '¿Quién juega la Travesía?', en: 'Who is sailing the Voyage?' },
  { id: 'animo', es: '¡Ánimo, que se puede!', en: 'You can do it!' },
  { id: 'felicidades', es: '¡Felicidades!', en: 'Congrats!' },
  { id: 'juego', es: 'Voy a jugar ahora', en: 'Playing now' },
  { id: 'mejores', es: '¡Somos los mejores!', en: 'We are the best!' },
  { id: 'noches', es: 'Buenas noches, fareros', en: 'Good night, keepers' },
  { id: 'jaja', es: 'Jajaja', en: 'Hahaha' },
];
/** Lemas para el gremio (uno de la lista, igual que el chat). */
export const MOTTOS: { id: string; es: string; en: string }[] = [
  { id: 'luz', es: 'Que nunca se apague la luz', en: 'May the light never fade' },
  { id: 'juntos', es: 'Juntos contra la tormenta', en: 'Together against the storm' },
  { id: 'casual', es: 'Jugamos tranquilos, sin presión', en: 'Chill players, no pressure' },
  { id: 'cofre', es: 'Cada semana, el cofre completo', en: 'Full chest every week' },
  { id: 'jefes', es: 'Cazadores de jefes', en: 'Boss hunters' },
  { id: 'novatos', es: 'Novatos bienvenidos', en: 'Beginners welcome' },
];

/* ---------- Códigos ---------- */
/** El Código del Farero: las reglas de la comunidad. Se jura una vez antes de entrar a un gremio. */
export const OATH: { es: [string, string]; en: [string, string] }[] = [
  { es: ['La luz es para todos', 'Trata a cada farero con respeto, sin importar su nivel ni de dónde venga.'], en: ['The light is for everyone', 'Treat every keeper with respect, whatever their level or where they come from.'] },
  { es: ['Nunca apagues el faro de otro', 'Nada de burlas, insultos ni acoso. Si no lo dirías en persona, no lo mandes.'], en: ["Never put out another's light", 'No mocking, insults or harassment. If you would not say it in person, do not send it.'] },
  { es: ['El novato es tu tripulación', 'Ayuda con paciencia a quien empieza: todos fuimos grumetes alguna vez.'], en: ['Beginners are your crew', 'Help newcomers patiently: we were all deckhands once.'] },
  { es: ['Se gana con el mar, no con trampas', 'Juego limpio: sin trucos, programas ni puntajes falsos.'], en: ['Win by the sea, not by cheating', 'Fair play: no tricks, hacks or fake scores.'] },
  { es: ['Lo del gremio se cuida', 'Aporta, regala y celebra los logros de tus compañeros.'], en: ["Look after the guild", "Contribute, give gifts and celebrate your guildmates' wins."] },
  { es: ['Tu nombre es tu bandera', 'Elige un nombre digno: sin groserías ni datos personales.'], en: ['Your name is your flag', 'Pick a decent name: no profanity and no personal details.'] },
  { es: ['Si algo anda mal, avisa', 'Repórtalo en Ajustes → COMENTARIOS. El faro te escucha.'], en: ['If something is wrong, tell us', 'Report it in Settings → FEEDBACK. The lighthouse is listening.'] },
];
/** Código de cada gremio: lo elige quien lo funda (y el líder lo puede cambiar). Cada uno da un beneficio pequeño. */
export const CODES: { id: string; icon: string; col: string; name: [string, string]; perk: [string, string]; rules: [string, string][] }[] = [
  { id: 'farero', icon: '🗼', col: '#7ff0e0', name: ['Código del Farero', "Keeper's Code"], perk: ['Regalos +2 ◆', 'Gifts +2 ◆'],
    rules: [['Ningún compañero sin regalo', 'No guildmate without a gift'], ['La luz se comparte', 'The light is shared'], ['Se celebra cada victoria', 'Every win is celebrated']] },
  { id: 'pirata', icon: '☠️', col: '#ff8a7a', name: ['Código Pirata', 'Pirate Code'], perk: ['+5 % coral', '+5% coral'],
    rules: [['El botín se reparte entre todos', 'The loot is shared by all'], ['Nadie se queda atrás en el barco', 'No one is left behind on the ship'], ['La palabra de un pirata es ley', "A pirate's word is law"]] },
  { id: 'corsario', icon: '⚓', col: '#ffcf5a', name: ['Carta de Corsario', "Privateer's Charter"], perk: ['+10 % puntos del cofre', '+10% chest points'],
    rules: [['Cada semana, el cofre completo', 'Full chest every week'], ['Se navega con honor', 'We sail with honor'], ['Se cumple la misión', 'The mission gets done']] },
  { id: 'cazador', icon: '🔱', col: '#c084fc', name: ['Juramento del Cazador', "Hunter's Oath"], perk: ['+5 % experiencia', '+5% XP'],
    rules: [['Ningún jefe queda en pie', 'No boss is left standing'], ['Se estudia a la bestia antes de cazarla', 'Know the beast before the hunt'], ['El trofeo es del gremio', 'The trophy belongs to the guild']] },
];
export const codeOf = (id?: string) => CODES.find(c => c.id === id) || CODES[0];

/* ---------- Nivel y beneficios ---------- */
/** Experiencia total del gremio para cada nivel (1-10). Todos los miembros la suben jugando. */
export const GUILD_XP = [0, 300, 900, 2000, 4000, 7000, 11000, 16000, 22000, 30000];
export function guildLevel(xp: number) {
  let lv = 1;
  while (lv < GUILD_XP.length && xp >= GUILD_XP[lv]) lv++;
  const from = GUILD_XP[lv - 1], to = GUILD_XP[lv] ?? from;
  return { lv, rest: xp - from, need: Math.max(1, to - from), max: lv >= GUILD_XP.length };
}
/** Beneficios de estar en un gremio de nivel `lv` (se suman al terminar cada partida). */
export function guildPerks(lv: number, code = 'farero') {
  return {
    coral: 0.02 * lv + (code === 'pirata' ? 0.05 : 0),                    // +2 % de coral por nivel (+5 % Código Pirata)
    xp: (lv >= 2 ? 0.03 * (lv - 1) : 0) + (code === 'cazador' ? 0.05 : 0), // +3 % de experiencia por nivel desde el 2 (+5 % Cazador)
    chest: lv >= 3 ? 0.1 * (lv - 2) : 0,                                  // el cofre semanal da +10 % por nivel desde el 3
    gift: GIFT_CORAL + Math.floor(lv / 3) + (code === 'farero' ? 2 : 0),   // lo que vale cada regalo (+2 Código del Farero)
    pts: code === 'corsario' ? 1.1 : 1,                                    // puntos para el cofre (+10 % Corsario)
  };
}

/* ---------- Cofre semanal ---------- */
/** Puntos de todo el gremio en la semana para abrir cada parte del cofre, y su premio. */
export const WEEK_TIERS = [
  { pts: 80, coral: 15, frag: 1 },
  { pts: 250, coral: 30, frag: 2 },
  { pts: 600, coral: 60, frag: 4 },
];
/** Puntos que aporta una partida: oleadas aguantadas + 5 si ganaste (tope 60). */
export const runPoints = (waves: number, won: boolean) => Math.max(0, Math.min(60, Math.floor(waves) + (won ? 5 : 0)));

/* ---------- Guardado local ---------- */
export interface GuildSave {
  gid: string; name: string; emb: string;
  code?: string;       // código del gremio (CODES)
  lv: number;          // nivel del gremio (copia para aplicar beneficios sin conexión)
  wk: string; pts: number; tot: number; // lo que aporto: esta semana y en total
  claimed: { wk: string; tiers: number[] }; // partes del cofre semanal ya cobradas
  giftDay: string;     // último día (UTC) en que mandé un regalo
  lastChat: number;    // último mensaje visto (para el punto de «nuevo»)
  pend: number;        // puntos que aún no se pudieron subir (sin conexión)
}
export const freshGuild = (gid: string, name: string, emb: string): GuildSave =>
  ({ gid, name, emb, lv: 1, wk: weekId(), pts: 0, tot: 0, claimed: { wk: weekId(), tiers: [] }, giftDay: '', lastChat: 0, pend: 0 });

/** Código de gremio: 6 letras y números fáciles de dictar (sin 0/O, 1/I). */
export function guildCode(rnd: () => number = Math.random) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += A[Math.floor(rnd() * A.length)];
  return s;
}
export const cleanGuildName = (v: string) => v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);

/* ---------- Tipos de lo que viene de Firestore ---------- */
export interface Guild { id: string; name: string; emb: string; lead: string; xp: number; n: number; motto: string; code: string; ts: number }
export interface Member { id: string; gid: string; name: string; av: string; fr: string; lv: number; wk: string; pts: number; tot: number; seen: number; oath: boolean; sd: string }
export interface Msg { id: string; uid: string; name: string; av: string; fr: string; k: 'f' | 's' | 'e'; v: string; ts: number }
export interface Gift { id: string; from: string; name: string; to: string; v: number }

/* ---------- Firestore REST ---------- */
export type FV = { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; nullValue?: null };
export type Fields = Record<string, FV>;
export const on = () => !!(FIREBASE.apiKey && FIREBASE.projectId);
export const root = () => `projects/${FIREBASE.projectId}/databases/(default)/documents`;
export const url = (p = '') => `https://firestore.googleapis.com/v1/${root()}${p}`;
export const enc = (o: Record<string, string | number | boolean>): Fields => {
  const f: Fields = {};
  for (const [k, v] of Object.entries(o)) f[k] = typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { integerValue: String(Math.round(v)) };
  return f;
};
export const S = (f: Fields, k: string) => (f[k]?.stringValue ?? '').slice(0, 40);
export const N = (f: Fields, k: string) => (f[k]?.integerValue ? Number(f[k].integerValue) : f[k]?.doubleValue ?? 0);
export const idOf = (name: string) => name.split('/').pop()!;

export async function auth() {
  const a = await fbAuth();
  if (!a) throw new Error('offline');
  return a;
}
export async function req(method: string, path: string, body?: unknown) {
  const a = await auth();
  const r = await fetch(path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok && r.status !== 404) throw new Error('http ' + r.status);
  return r.status === 404 ? null : r.json();
}
export async function query(parent: string, coll: string, sq: Record<string, unknown>) {
  const j = await req('POST', url(parent) + ':runQuery', { structuredQuery: { from: [{ collectionId: coll }], ...sq } }) as { document?: { name: string; fields: Fields } }[] | null;
  return (Array.isArray(j) ? j : []).filter(x => x.document).map(x => x.document!);
}
const eq = (field: string, v: string) => ({ fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: v } } });

const toGuild = (d: { name: string; fields: Fields }): Guild => {
  const f = d.fields || {};
  return { id: idOf(d.name), name: S(f, 'name') || '?', emb: S(f, 'emb'), lead: S(f, 'lead'), xp: N(f, 'xp'), n: N(f, 'n'), motto: S(f, 'motto'), code: S(f, 'code') || 'farero', ts: N(f, 'ts') };
};
const toMember = (d: { name: string; fields: Fields }): Member => {
  const f = d.fields || {};
  return { id: idOf(d.name), gid: S(f, 'gid'), name: S(f, 'name') || '?', av: S(f, 'av'), fr: S(f, 'fr'), lv: N(f, 'lv'), wk: S(f, 'wk'), pts: N(f, 'pts'), tot: N(f, 'tot'), seen: N(f, 'seen'), oath: !!f.oath?.booleanValue, sd: S(f, 'sd') };
};
const toMsg = (d: { name: string; fields: Fields }): Msg => {
  const f = d.fields || {}, k = S(f, 'k');
  return { id: idOf(d.name), uid: S(f, 'uid'), name: S(f, 'name') || '?', av: S(f, 'av'), fr: S(f, 'fr'), k: (k === 's' || k === 'e' ? k : 'f'), v: S(f, 'v'), ts: N(f, 'ts') };
};

/** Lo que el jugador manda de sí mismo en cada escritura. */
export interface Me { name: string; av: string; fr: string; lv: number; oath: boolean; sd?: string }

export const guildOnline = on;
export async function myUid() { return (await auth()).uid; }

/** Gremio por código (null si no existe). */
export async function getGuild(gid: string): Promise<Guild | null> {
  const d = await req('GET', url(`/guilds/${gid}`)) as { name?: string; fields: Fields } | null;
  return d?.name ? toGuild(d as { name: string; fields: Fields }) : null;
}
/** Los gremios con más experiencia (sirve de lista para unirse y de ranking de gremios). */
export async function topGuilds(n = 30): Promise<Guild[]> {
  const docs = await query('', 'guilds', { orderBy: [{ field: { fieldPath: 'xp' }, direction: 'DESCENDING' }], limit: n });
  return docs.map(toGuild);
}
export async function members(gid: string): Promise<Member[]> {
  const [docs, out] = await Promise.all([query('', 'members', { where: eq('gid', gid), limit: 40 }), kicked(gid).catch(() => [] as string[])]);
  return docs.map(toMember).filter(m => m.gid === gid && !out.includes(m.id));
}
/** Uids expulsados de un gremio. */
export async function kicked(gid: string): Promise<string[]> {
  const docs = await query(`/guilds/${gid}`, 'kicked', { limit: 100 });
  return docs.map(d => idOf(d.name));
}
/** ¿Me expulsaron de este gremio? */
export async function amKicked(gid: string) {
  const a = await auth();
  return !!(await req('GET', url(`/guilds/${gid}/kicked/${a.uid}`)));
}
/** El líder expulsa a un miembro: queda en la lista negra del gremio y deja de contar. */
export async function kickMember(gid: string, uid: string, name: string, me: Me) {
  const a = await auth();
  await req('PATCH', url(`/guilds/${gid}/kicked/${uid}`), { fields: enc({ by: a.uid, ts: Date.now() }) });
  await bump(gid, 0, -1).catch(() => {});
  await post(gid, me, 'e', 'kick:' + name.slice(0, 16)).catch(() => {});
}
/** Mi juego borra mi fila de miembro cuando descubre que me expulsaron. */
export async function dropMe() {
  const a = await auth();
  await req('DELETE', url(`/members/${a.uid}`));
}
/** Mi fila de miembro (para saber si sigo en un gremio desde otro dispositivo o si me sacaron). */
export async function myMember(): Promise<Member | null> {
  const a = await auth();
  const d = await req('GET', url(`/members/${a.uid}`)) as { name?: string; fields: Fields } | null;
  return d?.name ? toMember(d as { name: string; fields: Fields }) : null;
}
export async function chat(gid: string, n = 40): Promise<Msg[]> {
  const docs = await query(`/guilds/${gid}`, 'chat', { orderBy: [{ field: { fieldPath: 'ts' }, direction: 'DESCENDING' }], limit: n });
  return docs.map(toMsg).reverse();
}
export async function post(gid: string, me: Me, k: 'f' | 's' | 'e', v: string) {
  const a = await auth();
  await req('POST', url(`/guilds/${gid}/chat`), { fields: enc({ uid: a.uid, name: me.name.slice(0, 20), av: me.av.slice(0, 16), fr: me.fr.slice(0, 16), k, v: v.slice(0, 24), ts: Date.now() }) });
}

/** Sube la experiencia y el número de miembros del gremio con incrementos (sin pisar lo de otros). */
async function bump(gid: string, xp: number, n: number) {
  const fieldTransforms: unknown[] = [];
  if (xp) fieldTransforms.push({ fieldPath: 'xp', increment: { integerValue: String(Math.round(xp)) } });
  if (n) fieldTransforms.push({ fieldPath: 'n', increment: { integerValue: String(n) } });
  if (!fieldTransforms.length) return;
  await req('POST', url() + ':commit', { writes: [{ transform: { document: `${root()}/guilds/${gid}`, fieldTransforms } }] });
}
function memberFields(gid: string, me: Me, gs: { wk: string; pts: number; tot: number }) {
  return enc({ gid, name: me.name.slice(0, 20), av: me.av.slice(0, 16), fr: me.fr.slice(0, 16), lv: me.lv, wk: gs.wk, pts: gs.pts, tot: gs.tot, seen: Date.now(), oath: me.oath, sd: me.sd || '' });
}

/** Funda un gremio con un código nuevo y entra como líder. */
export async function createGuild(name: string, emb: string, motto: string, code: string, me: Me): Promise<GuildSave> {
  const a = await auth();
  for (let i = 0; i < 4; i++) {
    const gid = guildCode();
    // currentDocument.exists=false: si el código ya existe, falla y se prueba otro
    const r = await fetch(url(`/guilds/${gid}`) + '?currentDocument.exists=false', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token },
      body: JSON.stringify({ fields: enc({ name, emb, lead: a.uid, xp: 0, n: 1, motto, code, ts: Date.now() }) }),
    });
    if (!r.ok) continue;
    const gs = freshGuild(gid, name, emb);
    gs.code = code;
    await req('PATCH', url(`/members/${a.uid}`), { fields: memberFields(gid, me, gs) });
    await post(gid, me, 'e', 'create').catch(() => {});
    return gs;
  }
  throw new Error('create');
}
/** Entra a un gremio (si hay lugar). Devuelve el guardado local o un motivo. */
export async function joinGuild(gid: string, me: Me): Promise<GuildSave | 'full' | 'none' | 'kicked'> {
  const g = await getGuild(gid);
  if (!g) return 'none';
  if (await amKicked(gid)) return 'kicked';
  const list = await members(gid);
  if (list.length >= GUILD_MAX) return 'full';
  const a = await auth();
  const gs = freshGuild(gid, g.name, g.emb);
  gs.lv = guildLevel(g.xp).lv; gs.code = g.code;
  await req('PATCH', url(`/members/${a.uid}`), { fields: memberFields(gid, me, gs) });
  await bump(gid, 0, 1).catch(() => {});
  await post(gid, me, 'e', 'join').catch(() => {});
  return gs;
}
/** Sale del gremio. Si era el líder, pasa el mando al que más aportó; si no queda nadie, el gremio se borra. */
export async function leaveGuild(gs: GuildSave, me: Me) {
  const a = await auth();
  const [g, list] = await Promise.all([getGuild(gs.gid), members(gs.gid)]);
  const rest = list.filter(m => m.id !== a.uid).sort((x, y) => y.tot - x.tot);
  await post(gs.gid, me, 'e', 'leave').catch(() => {});
  if (g && g.lead === a.uid) {
    if (rest.length) await req('PATCH', url(`/guilds/${gs.gid}`) + '?updateMask.fieldPaths=lead', { fields: enc({ lead: rest[0].id }) });
    else await req('DELETE', url(`/guilds/${gs.gid}`));
  }
  await req('DELETE', url(`/members/${a.uid}`));
  if (g && rest.length) await bump(gs.gid, 0, -1).catch(() => {});
}
/** Al terminar una partida: suma mis puntos de la semana y la experiencia del gremio. */
export async function report(gs: GuildSave, me: Me) {
  const a = await auth();
  const p = gs.pend;
  await req('PATCH', url(`/members/${a.uid}`), { fields: memberFields(gs.gid, me, gs) });
  if (p > 0) await bump(gs.gid, p, 0);
  return p;
}
/** El líder cambia el lema o el emblema. */
export async function editGuild(gid: string, patch: { motto?: string; emb?: string; code?: string }) {
  const keys = Object.keys(patch);
  if (!keys.length) return;
  await req('PATCH', url(`/guilds/${gid}`) + '?' + keys.map(k => 'updateMask.fieldPaths=' + k).join('&'), { fields: enc(patch as Record<string, string>) });
}

/* ---------- Regalos ---------- */
export async function sendGift(gid: string, to: string, me: Me, v: number) {
  const a = await auth();
  await req('POST', url(`/guilds/${gid}/gifts`), { fields: enc({ from: a.uid, name: me.name.slice(0, 20), to, v, ts: Date.now() }) });
}
/** Cobra los regalos que me mandaron (los borra) y devuelve cuántos y de quién. */
export async function takeGifts(gid: string): Promise<Gift[]> {
  const a = await auth();
  const docs = await query(`/guilds/${gid}`, 'gifts', { where: eq('to', a.uid), limit: 30 });
  const out: Gift[] = [];
  for (const d of docs) {
    const f = d.fields || {};
    try { await req('DELETE', `https://firestore.googleapis.com/v1/${d.name}`); } catch { continue; } // si no se pudo borrar, no se cobra (sin dobles)
    out.push({ id: idOf(d.name), from: S(f, 'from'), name: S(f, 'name') || '?', to: a.uid, v: Math.max(1, Math.min(10, N(f, 'v'))) });
  }
  return out;
}

/* ---------- Cuentas de la semana ---------- */
/** Puntos del gremio esta semana (solo cuentan las filas de la semana actual). */
export const weekPoints = (list: Member[], wk = weekId()) => list.reduce((s, m) => s + (m.wk === wk ? m.pts : 0), 0);
/** Partes del cofre semanal listas para cobrar. */
export function tiersReady(gs: GuildSave, pts: number, wk = weekId()) {
  const got = gs.claimed.wk === wk ? gs.claimed.tiers : [];
  return WEEK_TIERS.map((t, i) => i).filter(i => pts >= WEEK_TIERS[i].pts && !got.includes(i));
}
/** Pasa a la semana nueva (mis puntos y el cofre empiezan de cero). */
export function rollWeek(gs: GuildSave, wk = weekId()) {
  if (gs.wk !== wk) { gs.wk = wk; gs.pts = 0; }
  if (gs.claimed.wk !== wk) gs.claimed = { wk, tiers: [] };
}
/** Suma una partida a lo que aporto (se sube después con `report`). */
export function addRun(gs: GuildSave, pts: number) {
  rollWeek(gs);
  gs.pts += pts; gs.tot += pts; gs.pend += pts;
}
