// Casa de Mareas (22 dic 2026, PROPUESTA en prueba): aspectos de puro adorno por mar. Lógica pura (sin DOM).
// Cada mar trae 4 piezas con su propio identificador: el aspecto del faro, el tinte del casco, el tinte de las velas y
// la celebración de victoria. Todo vive en el PERFIL VISUAL (`save.prof.look`): nunca en el inventario de combate,
// collBonus, botín ni desbloqueos, así que no cambia ni un número de la partida (tests/casa.ts lo comprueba).
// Va oculta tras una bandera de prueba (`casaOn`) y sin cobros: el precio es solo una hipótesis de diseño.
// El faro y el cofre Almirante quedan fuera del catálogo (propuesta de premio gratuito por los siete mares; sin decidir).
import { L } from './i18n';

export type MarId = 'bahia' | 'arrecife' | 'helado' | 'volcan' | 'abismo' | 'naufragios' | 'tormenta';
export type Slot = 'faro' | 'casco' | 'velas' | 'fiesta';
export const SLOTS: Slot[] = ['faro', 'casco', 'velas', 'fiesta'];

export interface Marea {
  id: MarId;
  /** Nombre del mar, de la colección, color del casco y de las velas, historia y celebración. */
  mar: string; nombre: string; casco: string; velas: string; historia: string; efecto: string;
}
const m = (id: MarId, mar: [string, string], nombre: [string, string], casco: string, velas: string, historia: [string, string], efecto: [string, string]): Marea => ({
  id, casco, velas,
  get mar() { return L(...mar); }, get nombre() { return L(...nombre); },
  get historia() { return L(...historia); }, get efecto() { return L(...efecto); },
});
/** Catálogo de la propuesta (catalogo.js del paquete), en el orden de los mundos. */
export const MAREAS: Marea[] = [
  m('bahia', ['Bahía Tranquila', 'Calm Bay'], ['Brisa de jade', 'Jade Breeze'], '#12c4be', '#ebe1b0', ['Una campana de bronce anuncia el regreso a puerto.', 'A bronze bell announces the return to port.'], ['Burbujas de jade', 'Jade bubbles']),
  m('arrecife', ['Arrecife Rojo', 'Red Reef'], ['Corona de coral', 'Coral Crown'], '#ef5143', '#ff9677', ['Las perlas del arrecife guardan el último sol de la tarde.', "The reef's pearls keep the last sun of the evening."], ['Lluvia de perlas', 'Pearl rain']),
  m('helado', ['Mar Helado', 'Frozen Sea'], ['Luz del norte', 'Northern Light'], '#49a3ef', '#b9faff', ['La escarcha talla una corona bajo las estrellas.', 'The frost carves a crown under the stars.'], ['Nevada polar', 'Polar snowfall']),
  m('volcan', ['Volcán Submarino', 'Undersea Volcano'], ['Forja de lava', 'Lava Forge'], '#ff641c', '#ee3822', ['El basalto se abre y deja ver el fuego del fondo.', 'The basalt opens and shows the fire below.'], ['Ascuas', 'Embers']),
  m('abismo', ['El Abismo', 'The Abyss'], ['Pulso abisal', 'Abyssal Pulse'], '#9a58fa', '#e089ff', ['Una luz violeta responde desde las profundidades.', 'A violet light answers from the depths.'], ['Destellos abisales', 'Abyssal sparks']),
  m('naufragios', ['Bosque de los Naufragios', 'Shipwreck Forest'], ['Madera viva', 'Living Wood'], '#17b774', '#9ed675', ['El bosque vuelve a crecer entre los mástiles perdidos.', 'The forest grows again among the lost masts.'], ['Hojas al viento', 'Leaves in the wind']),
  m('tormenta', ['Ojo de la Tormenta', 'Eye of the Storm'], ['Cielo partido', 'Split Sky'], '#306bf3', '#9cc4ff', ['En el centro del vendaval, un instante de calma.', 'In the heart of the gale, a moment of calm.'], ['Relámpagos', 'Lightning']),
];
/** Mares que la tienda ya muestra. Esta prueba empieza solo por la Bahía. */
export const ABIERTOS: MarId[] = ['bahia'];
/** Hipótesis de diseño, no se cobra: el juego no tiene ningún botón de compra para la Casa de Mareas. */
export const PRECIO_HIPOTESIS = 'US$2.99';

/** Identificador de una pieza: `<pieza>-<mar>` (p. ej. `velas-bahia`). */
export const pieceId = (slot: Slot, mar: MarId) => `${slot}-${mar}`;
const ALL_IDS = new Set(MAREAS.flatMap(x => SLOTS.map(s => pieceId(s, x.id))));

/** Perfil visual de la Casa de Mareas: piezas que tienes y lo que llevas puesto en cada hueco. */
export interface LookSave {
  own: string[];
  faro?: MarId; casco?: MarId; velas?: MarId; fiesta?: MarId;
  /** Piezas obtenidas con el botón de prueba (sin cobro): se pueden borrar todas juntas. */
  test?: boolean;
}
export const freshLook = (): LookSave => ({ own: [] });

/** Limpia lo que venga en el guardado (perfiles anteriores, importados o dañados): nunca falla y nunca inventa piezas. */
export function cleanLook(raw: unknown): LookSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const own = Array.isArray(r.own) ? [...new Set(r.own.filter((x): x is string => typeof x === 'string' && ALL_IDS.has(x)))] : [];
  const out: LookSave = { own };
  for (const s of SLOTS) {
    const v = r[s];
    if (typeof v === 'string' && own.includes(pieceId(s, v as MarId))) out[s] = v as MarId;
  }
  if (r.test === true) out.test = true;
  return out;
}

export const owns = (l: LookSave, slot: Slot, mar: MarId) => l.own.includes(pieceId(slot, mar));
export const isOpen = (mar: MarId) => ABIERTOS.includes(mar);

/** Equipa una pieza que ya tienes (o `null` = la original). Devuelve false si no la tienes: probar no es tener. */
export function equip(l: LookSave, slot: Slot, mar: MarId | null): boolean {
  if (mar === null) { delete l[slot]; return true; }
  if (!isOpen(mar) || !owns(l, slot, mar)) return false;
  l[slot] = mar;
  return true;
}

/** Solo con la bandera de prueba: da las 4 piezas de un mar abierto sin cobrar, para mirarlas en partida. */
export function grantTest(l: LookSave, mar: MarId): boolean {
  if (!isOpen(mar)) return false;
  for (const s of SLOTS) { const id = pieceId(s, mar); if (!l.own.includes(id)) l.own.push(id); }
  l.test = true;
  return true;
}
/** Quita todo lo que dio el botón de prueba y vuelve a lo original. */
export function clearTest(l: LookSave) {
  if (!l.test) return;
  l.own = []; for (const s of SLOTS) delete l[s]; delete l.test;
}

/** Lo que se dibuja: solo con la bandera encendida, y solo piezas tuyas de mares abiertos. Sin bandera, todo original. */
export function worn(raw: unknown, on: boolean): Partial<Record<Slot, Marea>> {
  if (!on || !raw) return {};
  const l = cleanLook(raw);
  const out: Partial<Record<Slot, Marea>> = {};
  for (const s of SLOTS) {
    const id = l[s];
    if (id && isOpen(id) && owns(l, s, id)) out[s] = MAREAS.find(x => x.id === id);
  }
  return out;
}

/** Probador: lo que muestra la vista previa. Es estado de la pantalla, nunca se guarda ni equipa nada. */
export type Fitting = Record<Slot, MarId | null>;
export const fittingFrom = (l: LookSave): Fitting => ({ faro: l.faro || null, casco: l.casco || null, velas: l.velas || null, fiesta: l.fiesta || null });
/** Equipa lo que muestra el probador. Solo pasan las piezas tuyas; devuelve los huecos que no se pudieron poner. */
export function equipFitting(l: LookSave, f: Fitting): Slot[] {
  const fail: Slot[] = [];
  for (const s of SLOTS) if (!equip(l, s, f[s])) fail.push(s);
  return fail;
}

/** Bandera de prueba: el build de vista previa (`VITE_CASA=1`) o `#casa` en la dirección. */
export function casaOn(env: string | undefined, hash: string): boolean {
  return env === '1' || /(^|[#&])casa(=on)?($|&)/.test(hash);
}
