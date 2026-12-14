// Datos de diseño: mejoras, taller, zonas y misiones. Los textos se escriben en español;
// localize() (al final) los traduce al leerlos según el idioma elegido.
import { localize, L, t } from './i18n';

export interface UpDef {
  id: string;
  /** Nivel máximo en una partida (más allá el valor ya tocaba su tope o desbalanceaba). */
  max: number;
  tab: number;
  name: string;
  base: number;
  fmt: (v: number) => string;
  /** Oleada en la que aparece en el panel (al principio solo hay unas pocas mejoras). */
  at: number;
}

export const TABS = ['LUZ', 'MURALLA', 'MAREAS', 'ISLA'];

export const DEFS: UpDef[] = [
  { id: 'dmg', tab: 0, name: 'Daño', base: 10, max: 25, at: 1, fmt: v => v.toFixed(1) },
  { id: 'spd', tab: 0, name: 'Cadencia', base: 8, max: 25, at: 1, fmt: v => v.toFixed(2) + '/s' },
  { id: 'cc', tab: 0, name: 'Crítico', base: 7, max: 25, at: 2, fmt: v => (v * 100).toFixed(0) + '%' },
  { id: 'cf', tab: 0, name: 'Mult. crítico', base: 10, max: 20, at: 5, fmt: v => '×' + v.toFixed(2) },
  { id: 'rng', tab: 0, name: 'Alcance', base: 14, max: 12, at: 3, fmt: v => Math.round(v) + '' },
  { id: 'chain', tab: 0, name: 'Rebote', base: 16, max: 12, at: 7, fmt: v => (v * 100).toFixed(0) + '%' },
  { id: 'tap', tab: 0, name: 'Toque', base: 9, max: 15, at: 2, fmt: v => v.toFixed(1) },
  { id: 'hp', tab: 1, name: 'Integridad', base: 8, max: 25, at: 1, fmt: v => Math.round(v) + '' },
  { id: 'rep', tab: 1, name: 'Reparación', base: 9, max: 20, at: 2, fmt: v => v.toFixed(1) + '/s' },
  { id: 'arm', tab: 1, name: 'Armadura', base: 10, max: 20, at: 4, fmt: v => (v * 100).toFixed(0) + '%' },
  { id: 'bar', tab: 1, name: 'Barrera', base: 8, max: 20, at: 4, fmt: v => Math.round(v) + '' },
  { id: 'thorn', tab: 1, name: 'Espinas', base: 12, max: 15, at: 9, fmt: v => (v * 100).toFixed(0) + '%' },
  { id: 'vamp', tab: 1, name: 'Vida/baja', base: 14, max: 15, at: 7, fmt: v => '+' + v.toFixed(1) },
  { id: 'pk', tab: 2, name: 'Perlas/baja', base: 10, max: 20, at: 3, fmt: v => '×' + v.toFixed(2) },
  { id: 'pw', tab: 2, name: 'Perlas/oleada', base: 12, max: 20, at: 3, fmt: v => '+' + Math.round(v) },
  { id: 'int', tab: 2, name: 'Interés', base: 15, max: 12, at: 10, fmt: v => (v * 100).toFixed(0) + '%' },
  { id: 'ck', tab: 2, name: 'Coral/baja', base: 12, max: 15, at: 6, fmt: v => '×' + v.toFixed(2) },
  { id: 'cw', tab: 2, name: 'Coral/oleada', base: 14, max: 15, at: 8, fmt: v => '+' + v.toFixed(1) },
  { id: 'fcd', tab: 2, name: 'Destello', base: 12, max: 9, at: 5, fmt: v => Math.round(v) + 's' },
  { id: 'tA', tab: 3, name: 'Arponero', base: 60, max: 10, at: 6, fmt: v => (v ? Math.round(v) + L(' daño', ' dmg') : L('Construir', 'Build')) },
  { id: 'tR', tab: 3, name: 'Lanzarredes', base: 70, max: 10, at: 8, fmt: v => (v ? Math.round(v) + L(' daño', ' dmg') : L('Construir', 'Build')) },
  { id: 'tN', tab: 3, name: 'Ancla', base: 90, max: 10, at: 11, fmt: v => (v ? Math.round(v) + L(' daño', ' dmg') : L('Construir', 'Build')) },
];

/** Descripción corta que se muestra al mantener presionada la mejora. */
export const HINTS: Record<string, string> = {
  rng: 'Dispara más lejos',
  tap: 'Daño y recarga de tus toques sobre las criaturas',
  chain: 'Probabilidad de que el rayo rebote a otra criatura',
  thorn: 'Devuelve daño a quien golpea el faro',
  vamp: 'Repara el faro con cada baja',
  int: 'Al final de cada oleada ganas un % de tus perlas guardadas',
  fcd: 'Recarga del Destello',
  tA: 'Torreta que lanza arpones pesados a la criatura con más vida',
  tR: 'Lanza redes al grupo más denso: frena y daña',
  tN: 'Golpe en área alrededor de la isla cada pocos segundos',
};

export interface ModDef { id: string; name: string; desc: string; good?: boolean; }
export const MODS: ModDef[] = [
  { id: 'niebla', name: 'NIEBLA', desc: 'Alcance −35%' },
  { id: 'corriente', name: 'CORRIENTE', desc: 'Todos llegan por un lado' },
  { id: 'marea', name: 'MAREA ALTA', desc: '+40% criaturas' },
  { id: 'frenesi', name: 'FRENESÍ', desc: 'Criaturas +30% veloces' },
  { id: 'caparazon', name: 'CAPARAZÓN', desc: 'Criaturas +35% vida' },
  { id: 'tregua', name: 'CALMA', desc: '+60% perlas esta oleada', good: true },
];

/* ---------- Investigación (árbol permanente) ---------- */
export interface PermDef {
  id: string;
  branch: number; // 0 Luz, 1 Muralla, 2 Mareas
  name: string;
  desc: string;
  base: number;
  max: number;
  req?: string;
  big?: boolean; // desbloquea una habilidad
}

export const BRANCHES = ['LUZ', 'MURALLA', 'MAREAS'];

export const PERM: PermDef[] = [
  { id: 'dmg', branch: 0, name: 'Lente pulida', desc: '+10% daño', base: 8, max: 15 },
  { id: 'spd', branch: 0, name: 'Engranaje ligero', desc: '+5% cadencia', base: 10, max: 15 },
  { id: 'pcrit', branch: 0, name: 'Prisma de cuarzo', desc: '+2% crítico', base: 14, max: 10, req: 'dmg' },
  { id: 'twin', branch: 0, name: 'Haz gemelo', desc: '+5% de disparar doble', base: 30, max: 5, req: 'spd' },
  { id: 'turret', branch: 0, name: 'Planos del arponero', desc: 'Empiezas con un Arponero construido', base: 120, max: 1, req: 'pcrit', big: true },
  { id: 'hull', branch: 1, name: 'Muros de piedra', desc: '+10% integridad', base: 8, max: 15 },
  { id: 'prep', branch: 1, name: 'Argamasa', desc: '+0.3 reparación/s', base: 12, max: 10, req: 'hull' },
  { id: 'pbar', branch: 1, name: 'Barrera inicial', desc: '+15 barrera', base: 14, max: 10, req: 'hull' },
  { id: 'flash', branch: 1, name: 'Bobina de destello', desc: '−8% recarga del Destello', base: 12, max: 10, req: 'prep' },
  { id: 'revive', branch: 1, name: 'Segunda llama', desc: 'Una vez por partida, el faro revive al 40%', base: 150, max: 1, req: 'pbar', big: true },
  { id: 'pearl', branch: 2, name: 'Buzo experto', desc: '+10% perlas', base: 9, max: 15 },
  { id: 'coral', branch: 2, name: 'Cazador de coral', desc: '+10% coral', base: 10, max: 15 },
  { id: 'start', branch: 2, name: 'Reservas del faro', desc: '+25 perlas al empezar', base: 7, max: 15 },
  { id: 'interest', branch: 2, name: 'Banquero', desc: '+1% interés por oleada', base: 20, max: 5, req: 'pearl' },
  { id: 'cards', branch: 2, name: 'Cartógrafo', desc: 'Eliges entre 4 cartas en vez de 3', base: 100, max: 1, req: 'start', big: true },
  { id: 'reroll', branch: 2, name: 'Brújula', desc: '+1 re-tirada de cartas por partida', base: 60, max: 3, req: 'cards' },
];

/** Investigación: más cara desde el principio y con curva más empinada (dic 2026: se subía demasiado fácil). */
export const permCost = (p: PermDef, lv: number) => Math.ceil(p.base * 1.4 * Math.pow(+(globalThis.process?.env?.PCG ?? 1.85), lv));
/** Coral de la partida: por criatura (× recompensa), por oleada superada y extra al ganar un modo. */
export const CORAL_KILL = 0.015, CORAL_WAVE = 1, CORAL_MODE = 12;

/* ---------- Bendiciones (cartas cada 5 oleadas) ---------- */
export interface Blessing { id: string; name: string; desc: string; icon: string; max: number; }
export const BLESSINGS: Blessing[] = [
  { id: 'fuego', name: 'Rayos ígneos', desc: 'Tus rayos queman: +40% del golpe como daño en 2 s', icon: '🔥', max: 3 },
  { id: 'prisma', name: 'Prisma', desc: '+20% de rebote', icon: '🔷', max: 3 },
  { id: 'doble', name: 'Haz gemelo', desc: '+20% de disparar un rayo extra', icon: '✨', max: 3 },
  { id: 'voraz', name: 'Destello voraz', desc: 'Cada baja recarga 0.25 s el Destello', icon: '⚡', max: 3 },
  { id: 'gigante', name: 'Lente gigante', desc: '+20% de alcance', icon: '🔭', max: 2 },
  { id: 'coral', name: 'Coraza de coral', desc: '+12% de armadura', icon: '🪸', max: 3 },
  { id: 'marea', name: 'Marea curativa', desc: 'Al terminar cada oleada, recuperas 20% de vida', icon: '🌊', max: 3 },
  { id: 'escudo', name: 'Escudo vivo', desc: '+30 barrera que se regenera durante la oleada', icon: '🛡️', max: 3 },
  { id: 'avaricia', name: 'Avaricia', desc: '+35% perlas, pero −15% vida máxima', icon: '💰', max: 2 },
  { id: 'verdugo', name: 'Verdugo', desc: 'Las criaturas con menos de 12% de vida mueren al instante', icon: '💀', max: 1 },
  { id: 'torretas', name: 'Taller de campo', desc: 'Torretas +40% de daño', icon: '🔧', max: 3 },
  { id: 'hielo', name: 'Rayos helados', desc: 'Los críticos frenan a la criatura 50%', icon: '❄️', max: 1 },
  { id: 'tormenta', name: 'Hijo de la tormenta', desc: 'Los relámpagos caen más seguido y golpean criaturas', icon: '🌩️', max: 2 },
  { id: 'cofre', name: 'Cofre hundido', desc: 'Recibes un montón de perlas ahora', icon: '🧰', max: 9 },
  { id: 'vampiro', name: 'Sangre de kraken', desc: '+1.5 de vida por cada baja', icon: '🩸', max: 3 },
  { id: 'furia', name: 'Furia del farero', desc: '+20% de cadencia', icon: '💢', max: 3 },
];

/* ---------- Campaña: 10 niveles por mundo ---------- */
export const LEVELS_PER_WORLD = 10;
/** Oleadas de cada nivel (el 10 termina con el jefe del mundo). */
export const LEVEL_WAVES = [5, 6, 6, 7, 7, 8, 8, 9, 9, 10];
/** Oleada de dificultad con la que empieza cada nivel (la dificultad sigue la de una partida larga). */
export const LEVEL_START = [1, 2, 4, 6, 8, 10, 12, 14, 17, 20];
/** Perlas que junta un buen jugador hasta el inicio de cada oleada (medido con el bot de la simulación). */
const PEARL_CURVE = [0, 0, 16, 37, 62, 106, 160, 253, 383, 566, 743, 960, 1177, 1570, 1872, 2308, 2949, 3542, 4414, 5254, 6285, 6985];
/** Perlas iniciales de un nivel: una parte de lo que habrías juntado hasta ahí, para no empezar de cero. */
/** Ajuste fino por nivel (medido con `npm run sim:camp`): los primeros niveles son más generosos para enseñar y el 9 menos para que no sea un paseo. */
export const LEVEL_PEARL_MULT = [1, 1.55, 2.2, 1.75, 1.3, 1.15, 1, 1, 0.5, 0.9];
/** Perlas iniciales para empezar en una oleada de dificultad cualquiera (las Pruebas del faro). */
export const pearlsAt = (w: number) => Math.round(0.9 * (PEARL_CURVE[Math.min(w, PEARL_CURVE.length - 1)] || 0));
export const levelPearls = (n: number) => Math.round(LEVEL_PEARL_MULT[n - 1] * (PEARL_CURVE[LEVEL_START[n - 1]] || 0));
/** Coral por superar un nivel por primera vez (índice global 1-50). */
export const levelClearCoral = (g: number) => 6 + 3 * g;
/** Estrellas según la vida que quede al ganar. */
export const starsFor = (hpRatio: number) => (hpRatio >= 0.7 ? 3 : hpRatio >= 0.35 ? 2 : 1);

/* ---------- Modos de juego ---------- */
/** Reglas de cada modo. unlock = nivel de campaña ('mundo-nivel') que hay que superar para abrirlo. */
export const MODE_RULES = {
  aguante: { unlock: '0-4' },
  escolta: { unlock: '0-8', total: 6, shipHp: +(globalThis.process?.env?.SHP ?? 24), speed: 30, dock: 70, unload: 10, gap: 3, aggro: +(globalThis.process?.env?.AGG ?? 0.9) },
  travesia: { unlock: '0-10', speed: 16, total: +(globalThis.process?.env?.TVLEN ?? 5200), hp: +(globalThis.process?.env?.TVHP ?? 2.2) },
  asedio: { unlock: '1-5', waves: 12, hp: +(globalThis.process?.env?.ASHP ?? 1.25) },
  costa: { unlock: '0-6', waves: 15 },
  endless: { unlock: '0-10' },
};
export interface ModeInfo { id: 'aguante' | 'escolta' | 'travesia' | 'asedio' | 'costa' | 'endless'; icon: string; name: string; desc: string; }
export const MODES: ModeInfo[] = [
  { id: 'costa', icon: '🏰', name: 'Modo Costa', desc: 'Defiende tu muralla en la costa: piratas y monstruos vienen del mar. Arma huecos con cañón, ballesta, mortero y luz a medida que avanzas. 15 oleadas.' },
  { id: 'aguante', icon: '⏳', name: 'Aguante', desc: 'Sin comprar nada: juegas con tu investigación y tu nivel de farero. ¿Cuántas oleadas aguantas?' },
  { id: 'escolta', icon: '⚓', name: 'Escolta', desc: 'Llegan barcos con comida y suministros. Protégelos hasta que descarguen: si hunden uno, pierdes. Gana con 6 entregas.' },
  { id: 'travesia', icon: '⛵', name: 'Travesía', desc: 'Sal del muelle, rodea el faro y vuelve. Mueves el barco con el dedo, dispara solo y esquivas al galeón pirata. Sin tienda: hundir criaturas te da cartas para el viaje; cuida las cajas de la carga.' },
  { id: 'asedio', icon: '🏴', name: 'Asedio pirata', desc: 'Barcos piratas rodean el faro cañoneando: los que escapan vuelven con refuerzos. Resiste 12 oleadas y al capitán, que pasa una y otra vez.' },
  { id: 'endless', icon: '♾️', name: 'Infinito', desc: 'Oleadas sin fin, con todas las mejoras desde el principio. Llega lo más lejos que puedas.' },
];

/* ---------- Modo Costa: muralla abajo, enemigos desde arriba, huecos para armas ---------- */
export type WeaponId = 'canon' | 'ballesta' | 'mortero' | 'luz';
export const COSTA = {
  /** Semiancho de la muralla (unidades del juego); las criaturas atacan el punto de la muralla que tienen delante. */
  half: 175,
  /** Posición de cada hueco: el centro primero y luego hacia los lados. */
  slotX: [0, 52, -52, 104, -104, 156, -156],
  /** Oleada desde la que se puede abrir cada hueco, y lo que cuesta abrirlo (además del arma). */
  slotWave: [0, 1, 3, 5, 7, 9, 11],
  slotCost: [0, 25, 48, 78, 110, 160, 220],
  maxLv: 6,
  /** La vida de las criaturas sube hasta ×(1+hp) en la última oleada, con curva cuadrática (balance: npm run sim:costa). */
  hp: 22,
  /** Altura (y) de la boca de las armas. */
  gunY: -8,
  /** Segundos de calma entre oleadas (para comprar y ver lo que viene) y perlas por segundo al adelantar la oleada. */
  pause: 9, early: 0.9,
  /** Andanada: recarga (s) y multiplicador del daño de cada arma. */
  volleyCd: 24, volleyDmg: 1.7,
};
/** Buque de guerra aliado: cruza en U por detrás del faro disparando. */
/** Se llama con el botón del barquito; `recharge` = segundos de recarga, `first` = recarga al empezar. */
export const FLEET = { recharge: 45, first: 15, speed: 46, leg: 150, R: 150, startY: 400, range: 200, cd: 1.15, dmg: 1.3, shots: 2 };
/** Dificultad global de todo el juego (todos los modos): multiplica la vida y el daño de las criaturas. Probar con los sim:* tras tocarla. */
export const DIFFICULTY = { hp: +(globalThis.process?.env?.DHP ?? 1.25), dmg: +(globalThis.process?.env?.DDMG ?? 1.1) };
/** Clase de criatura en la Costa: cada arma es buena contra una. */
export type CostaKind = 'armor' | 'fast' | 'swarm';
export function costaKind(type: string): CostaKind {
  if (type === 'turtle' || type === 'hermit' || type === 'pirate' || type === 'captain' || type === 'mega' || type === 'megagun' || type === 'boss' || type === 'volturtle' || type === 'lobster') return 'armor';
  if (type === 'sardine' || type === 'eel' || type === 'raider' || type === 'seahorse' || type === 'narwhal' || type === 'lavacrab') return 'fast';
  return 'swarm';
}
/** Criaturas de cada clase que puede traer una oleada temática de la Costa. */
export const KIND_POOL: Record<CostaKind, string[]> = {
  armor: ['turtle', 'hermit', 'pirate'],
  fast: ['raider', 'eel', 'sardine', 'seahorse'],
  swarm: ['crab', 'jelly', 'star', 'puffer'],
};
export const KIND_INFO: Record<CostaKind, { icon: string; name: string; col: string; best: WeaponId }> = {
  armor: { icon: '🛡️', name: 'Blindados', col: '#c9d2e0', best: 'canon' },
  fast: { icon: '💨', name: 'Rápidos', col: '#8fe9ff', best: 'ballesta' },
  swarm: { icon: '🫧', name: 'Enjambre', col: '#ffb35c', best: 'mortero' },
};
/** Multiplicador de daño de cada arma según la clase de criatura. */
export const WEAK: Record<WeaponId, Record<CostaKind, number>> = {
  canon: { armor: 1.8, fast: 0.4, swarm: 0.7 },
  ballesta: { armor: 0.35, fast: 1.8, swarm: 0.9 },
  mortero: { armor: 0.6, fast: 0.6, swarm: 1.8 },
  luz: { armor: 0.5, fast: 1.2, swarm: 1.4 },
};
/** Especialización al llegar al nivel 4: cada arma elige una de dos ramas. */
export interface WBranch { w: WeaponId; br: 1 | 2; icon: string; name: string; desc: string; }
export const WBRANCHES: WBranch[] = [
  { w: 'canon', br: 1, icon: '💥', name: 'Bombarda', desc: 'Bala enorme y lenta que también golpea alrededor.' },
  { w: 'canon', br: 2, icon: '🎯', name: 'Metralla', desc: 'Dispara tres balas a la vez a criaturas distintas.' },
  { w: 'ballesta', br: 1, icon: '🦂', name: 'Escorpión', desc: 'Virote pesado que atraviesa corazas: ya no sufre contra blindados.' },
  { w: 'ballesta', br: 2, icon: '⚡', name: 'Repetidora', desc: 'Casi el doble de rápida y un virote más.' },
  { w: 'mortero', br: 1, icon: '🔥', name: 'Incendiario', desc: 'Las criaturas alcanzadas arden unos segundos.' },
  { w: 'mortero', br: 2, icon: '🎆', name: 'Racimo', desc: 'La bomba se parte en cuatro explosiones más.' },
  { w: 'luz', br: 1, icon: '✨', name: 'Cegadora', desc: 'Cada poco deslumbra y aturde a todo lo que alumbra.' },
  { w: 'luz', br: 2, icon: '☀️', name: 'Lupa ardiente', desc: 'Haz más estrecho que quema el doble.' },
];
/** Color de cada forma evolucionada (aura en la muralla y tarjeta del menú de ramas). */
export const WBRANCH_COL: Record<string, string> = {
  'canon-1': '#ff8a3d', 'canon-2': '#9fc4ff', 'ballesta-1': '#d9b37a', 'ballesta-2': '#7dffb0',
  'mortero-1': '#ff5a2a', 'mortero-2': '#ffd45a', 'luz-1': '#fff3b0', 'luz-2': '#ffb347',
};
/** Cambios de cada rama frente a la forma base, para las fichas del menú (texto corto [es, en]). */
export const WBRANCH_CHIPS: Record<string, [string, string][]> = {
  'canon-1': [['Daño ×1.9', 'Damage ×1.9'], ['Cadencia ×0.7', 'Rate ×0.7'], ['Área', 'Area']],
  'canon-2': [['Daño ×0.55', 'Damage ×0.55'], ['3 balas', '3 shots'], ['Objetivos distintos', 'Different targets']],
  'ballesta-1': [['Daño ×2.3', 'Damage ×2.3'], ['Cadencia ×0.55', 'Rate ×0.55'], ['Sin penalización', 'No armor penalty']],
  'ballesta-2': [['Cadencia ×1.6', 'Rate ×1.6'], ['Daño ×0.7', 'Damage ×0.7'], ['+1 virote', '+1 bolt']],
  'mortero-1': [['Quema', 'Burns'], ['Daño en el tiempo', 'Damage over time']],
  'mortero-2': [['4 explosiones extra', '4 extra blasts'], ['Mucha área', 'Wide area']],
  'luz-1': [['Aturde', 'Stuns'], ['Más frenado', 'More slow']],
  'luz-2': [['Daño ×2', 'Damage ×2'], ['Haz estrecho', 'Narrow beam']],
};
export interface WeaponInfo { id: WeaponId; icon: string; name: string; desc: string; cost: number; up: number; col: string; }
export const WEAPONS: WeaponInfo[] = [
  { id: 'canon', icon: '💣', name: 'Cañón', desc: 'Bala pesada: mucho daño a un solo objetivo.', cost: 22, up: 30, col: '#c9d2e0' },
  { id: 'ballesta', icon: '🏹', name: 'Ballesta', desc: 'Dispara muy rápido. Desde el nivel 3 lanza dos virotes.', cost: 22, up: 26, col: '#d9b37a' },
  { id: 'mortero', icon: '🧨', name: 'Mortero', desc: 'Lento, pero su bomba explota en área sobre los grupos.', cost: 40, up: 40, col: '#ff9a52' },
  { id: 'luz', icon: '🔦', name: 'Luz de costa', desc: 'Haz que quema, frena y revela a los fantasmas.', cost: 32, up: 34, col: '#ffe9a8' },
];

/* ---------- Progresión del farero, colección y premios diarios ---------- */
/** Experiencia que pide el nivel lv para pasar al siguiente. */
export const xpNeed = (lv: number) => 80 + 55 * (lv - 1);
/** Experiencia que da una partida. */
export const runXp = (wave: number, kills: number, bosses: number) => wave * 12 + Math.floor(kills / 4) + bosses * 60;
/** Coral al subir al nivel lv. */
export const levelCoral = (lv: number) => 8 + 3 * lv;
/** Nivel y experiencia dentro del nivel a partir de la experiencia total. */
export function levelOf(xp: number) {
  let lv = 1, rest = xp;
  while (rest >= xpNeed(lv)) { rest -= xpNeed(lv); lv++; }
  return { lv, rest, need: xpNeed(lv) };
}

/** Faros: recolorean las franjas rojas del sprite. hue = tono nuevo (grados), sat y lum multiplican. */
export interface SkinDef { id: string; name: string; lv: number; hue: number; sat: number; lum: number; }
export const SKINS: SkinDef[] = [
  { id: 'clasico', name: 'Faro clásico', lv: 1, hue: 0, sat: 1, lum: 1 },
  { id: 'marino', name: 'Faro marino', lv: 2, hue: 212, sat: 1, lum: 1 },
  { id: 'esmeralda', name: 'Faro esmeralda', lv: 4, hue: 150, sat: 0.9, lum: 1 },
  { id: 'nocturno', name: 'Faro nocturno', lv: 6, hue: 220, sat: 0.15, lum: 0.45 },
  { id: 'coral', name: 'Faro coral', lv: 9, hue: 340, sat: 0.85, lum: 1.25 },
  { id: 'aurora', name: 'Faro aurora', lv: 12, hue: 275, sat: 0.95, lum: 1.05 },
  { id: 'solar', name: 'Faro solar', lv: 16, hue: 38, sat: 1, lum: 1.2 },
  // Faros nuevos: solo se ganan en las Pruebas del faro (lv 99 = nunca por nivel de farero)
  { id: 'granito', name: 'Faro de granito', lv: 99, hue: 210, sat: 0.08, lum: 0.78 },
  { id: 'mercante', name: 'Faro mercante', lv: 99, hue: 44, sat: 0.55, lum: 1.05 },
  { id: 'arsenal', name: 'Faro arsenal', lv: 99, hue: 18, sat: 0.65, lum: 0.62 },
  { id: 'tormenta', name: 'Faro de la tormenta', lv: 99, hue: 200, sat: 0.45, lum: 0.88 },
  { id: 'abisal', name: 'Faro abisal', lv: 99, hue: 252, sat: 0.75, lum: 0.48 },
];
/** Color de la luz del faro (haz, rayos y reflejo en el agua). */
export interface BeamDef { id: string; name: string; lv: number; rgb: string; }
export const BEAMS: BeamDef[] = [
  { id: 'calida', name: 'Bombilla de aceite', lv: 1, rgb: '255,236,160' },
  { id: 'turquesa', name: 'Bombilla de espuma', lv: 3, rgb: '140,250,230' },
  { id: 'rosa', name: 'Bombilla de nácar', lv: 5, rgb: '255,170,200' },
  { id: 'verde', name: 'Bombilla de bengala', lv: 7, rgb: '170,255,150' },
  { id: 'violeta', name: 'Bombilla abisal', lv: 10, rgb: '205,170,255' },
  { id: 'helada', name: 'Bombilla de escarcha', lv: 14, rgb: '215,240,255' },
  // Bombillas nuevas: solo se fabrican con elementos
  { id: 'relampago', name: 'Bombilla relámpago', lv: 99, rgb: '170,255,190' },
  { id: 'prisma', name: 'Bombilla prisma', lv: 99, rgb: '235,215,255' },
  { id: 'magma', name: 'Bombilla de magma', lv: 99, rgb: '255,150,90' },
  { id: 'perla', name: 'Bombilla de perla negra', lv: 99, rgb: '200,205,255' },
];
/** Premio diario: 7 días que se repiten; perder un día no reinicia la racha. */
export const STREAK = [10, 15, 20, 30, 40, 55, 100];
/** Cofre del faro: coral por hora sin jugar, según tu mejor oleada; se llena en 8 horas. */
export const chestRate = (bestWave: number) => 1.5 + bestWave * 0.15;
export const CHEST_HOURS = 8;

/* ---------- Criaturas nuevas por mundo ---------- */
/** Ficha que se muestra la primera vez que aparece cada criatura especial. */
export interface CreatureInfo { id: string; name: string; desc: string; zone: number; }
export const CREATURES: CreatureInfo[] = [
  { id: 'seahorse', zone: 0, name: 'Caballito sanador', desc: 'Se queda lejos y cura a las criaturas cercanas. Elimínalo primero: tócalo o pon el objetivo en PELIGRO.' },
  { id: 'star', zone: 0, name: 'Estrella de mar', desc: 'Al hundirse se parte en dos estrellas pequeñas.' },
  { id: 'lobster', zone: 1, name: 'Langosta acorazada', desc: 'Su caparazón resiste la luz del faro. Tócala, o usa el Arponero y el Ancla, para romperlo.' },
  { id: 'lionfish', zone: 1, name: 'Pez león', desc: 'Sus púas envenenan el faro: pierde vida durante unos segundos después de cada picadura.' },
  { id: 'narwhal', zone: 2, name: 'Narval', desc: 'Se detiene, apunta y embiste con fuerza. Tócalo mientras apunta para aturdirlo.' },
  { id: 'seal', zone: 2, name: 'Foca', desc: 'Se sumerge y la luz no la alcanza. Tócala bajo el agua para sacarla a la superficie.' },
  { id: 'firefish', zone: 3, name: 'Pez ígneo', desc: 'Lanza bolas de fuego desde lejos. Toca las bolas en el aire para apagarlas.' },
  { id: 'volturtle', zone: 3, name: 'Tortuga volcánica', desc: 'Muy resistente. Al hundirse suelta cuatro cangrejitos de lava.' },
  { id: 'angler', zone: 4, name: 'Rape abisal', desc: 'Su farolillo debilita tu luz: el faro dispara más lento mientras esté cerca.' },
  { id: 'ghost', zone: 4, name: 'Medusa fantasma', desc: 'A ratos se vuelve intangible y la luz la atraviesa. Tus toques sí la alcanzan.' },
  { id: 'kelpdragon', zone: 5, name: 'Dragón de algas', desc: 'Camuflado: la luz no lo ve hasta que se acerca. Tócalo, usa el Destello o quema el kelp para descubrirlo antes.' },
  { id: 'drowned', zone: 5, name: 'Marinero ahogado', desc: 'Cuando lo hundes vuelve una vez del fondo con poca vida. Remátalo con un toque o un golpe en área para que se quede abajo.' },
  { id: 'ray', zone: 6, name: 'Raya relámpago', desc: 'Se carga y embiste a toda velocidad. Las redes la dejan enredada y un toque mientras se carga la aturde.' },
  { id: 'shark', zone: 6, name: 'Tiburón de tormenta', desc: 'Nada lo frena y bajo la mitad de su vida entra en frenesí. El arpón le hace mucho daño.' },
  { id: 'pirate', zone: 0, name: 'Barco pirata', desc: 'Pasa rodeando el faro y dispara cañonazos en arco. Si se escapa, vuelve con otro barco: húndelo antes de que salga. Toca las balas para desviarlas.' },
  { id: 'raider', zone: 0, name: 'Bote de abordaje', desc: 'Rápido y frágil: rema directo a tu isla. Que no se junten muchos.' },
];

/* ---------- Zonas ---------- */
export type Mech = 'none' | 'ice' | 'lava' | 'dark' | 'kelp' | 'storm';
export type Weather = 'rain' | 'snow' | 'ash';
export interface Zone {
  id: string;
  name: string;
  desc: string;
  hp: number;
  dmg: number;
  reward: number;
  boss: string;
  sky0: string;
  sky1: string;
  ring: string; // "r,g,b"
  tint: string;
  minion: string;
  bossTitle: string;
  mech: Mech;
  weather: Weather;
}

export const UNLOCK_WAVE = 15;

export const ZONES: Zone[] = [
  {
    id: 'bahia', name: 'Bahía Tranquila', desc: 'Donde empieza todo.',
    hp: 1, dmg: 1, reward: 1, boss: 'KRAKEN', bossTitle: 'Señor de la Bahía', mech: 'none', weather: 'rain',
    sky0: '#10405a', sky1: '#04101c', ring: '120,200,255', tint: '#4b2377', minion: 'jelly',
  },
  {
    id: 'arrecife', name: 'Arrecife Rojo', desc: 'Criaturas más duras. Coral ×1.8',
    hp: 1.7, dmg: 1.4, reward: 1.8, boss: 'REY CANGREJO', bossTitle: 'Tirano del Arrecife', mech: 'none', weather: 'rain',
    sky0: '#4a1e2e', sky1: '#12060c', ring: '255,160,140', tint: '#8a2a1a', minion: 'crab',
  },
  {
    id: 'helado', name: 'Mar Helado', desc: 'La escarcha congela tu faro. Coral ×2.4',
    hp: 2.2, dmg: 1.6, reward: 2.4, boss: 'SERPIENTE DE HIELO', bossTitle: 'Guardiana del Hielo Eterno', mech: 'ice', weather: 'snow',
    sky0: '#2d5a78', sky1: '#08141f', ring: '200,235,255', tint: '#2f7fa6', minion: 'turtle',
  },
  {
    id: 'volcan', name: 'Volcán Submarino', desc: 'Erupciones que dañan a todos. Coral ×2.8',
    hp: 2.6, dmg: 1.8, reward: 2.8, boss: 'TITÁN DE MAGMA', bossTitle: 'Corazón del Volcán', mech: 'lava', weather: 'ash',
    sky0: '#4a2410', sky1: '#120604', ring: '255,170,90', tint: '#b3401a', minion: 'puffer',
  },
  {
    id: 'abismo', name: 'El Abismo', desc: 'Solo ves lo que alumbra tu faro. Coral ×3.5',
    hp: 3.2, dmg: 2.2, reward: 3.5, boss: 'LEVIATÁN', bossTitle: 'Lo que vive en el fondo', mech: 'dark', weather: 'rain',
    sky0: '#1a1240', sky1: '#03020a', ring: '170,140,255', tint: '#1f6f6a', minion: 'eel',
  },
  {
    id: 'naufragios', name: 'Bosque de los Naufragios', desc: 'El kelp esconde a las criaturas. Tócalo para quemarlo. Coral ×4.2',
    hp: 3.8, dmg: 2.5, reward: 4.2, boss: 'HIDRA DEL KELP', bossTitle: 'La que crece entre los pecios', mech: 'kelp', weather: 'rain',
    sky0: '#16402e', sky1: '#030d08', ring: '150,230,160', tint: '#2f6b3a', minion: 'kelpdragon',
  },
  {
    id: 'tormenta', name: 'Ojo de la Tormenta', desc: 'Los rayos marcados cargan a las criaturas. Toca los círculos para desviarlos. Coral ×5',
    hp: 4.4, dmg: 2.8, reward: 5, boss: 'SEÑOR DE LA TORMENTA', bossTitle: 'El fin de los siete mares', mech: 'storm', weather: 'rain',
    sky0: '#242a4a', sky1: '#04050c', ring: '190,200,255', tint: '#4a4f9a', minion: 'ray',
  },
];

export type MKind = 'kills' | 'wave' | 'boss' | 'buys' | 'crits' | 'runs' | 'flash';

export interface MDef {
  kind: MKind;
  text: (n: number) => string;
  goals: number[];
  rewards: number[];
}

export const MPOOL: MDef[] = [
  { kind: 'kills', text: n => L(`Hunde ${n} criaturas`, `Sink ${n} creatures`), goals: [80, 160, 260], rewards: [8, 14, 22] },
  { kind: 'wave', text: n => L(`Llega a la oleada ${n}`, `Reach wave ${n}`), goals: [8, 12, 18], rewards: [8, 14, 24] },
  { kind: 'boss', text: n => L(`Derrota ${n} jefe${n > 1 ? 's' : ''}`, `Defeat ${n} boss${n > 1 ? 'es' : ''}`), goals: [1, 2], rewards: [12, 22] },
  { kind: 'buys', text: n => L(`Compra ${n} mejoras`, `Buy ${n} upgrades`), goals: [30, 60], rewards: [8, 14] },
  { kind: 'crits', text: n => L(`Asesta ${n} críticos`, `Land ${n} crits`), goals: [25, 70], rewards: [8, 15] },
  { kind: 'runs', text: n => L(`Juega ${n} partidas`, `Play ${n} runs`), goals: [2, 4], rewards: [6, 12] },
  { kind: 'flash', text: n => L(`Usa el Destello ${n} veces`, `Use the Flash ${n} times`), goals: [3, 8], rewards: [6, 12] },
];

export const DAILY_BONUS = 25;

/* ---------- Logros ---------- */
export interface LifeStats {
  kills: number; bosses: number; elites: number; puffers: number; crits: number;
  runs: number; cards: number; time: number; bestWave: number; flashes: number;
  dailyDone: number; noScratch10: boolean; allTurrets: boolean;
  /** Bajas por tipo de criatura. */
  by?: Record<string, number>;
}
/** Contexto de los logros: investigación, mundos, colección y campaña. */
export interface AchCtx { research: number; zones: number; faros: number; bulbs: number; bulbMax: number; rares: number; pearl: number; trials: number; trials3: number; worldBosses: number; stars: number; oath: number; gifts: number; }
/** Premios de un logro además del coral: elementos, bono permanente, pieza del Arsenal o título. */
export interface AchDef {
  id: string; name: string; desc: string; reward: number; prog: (s: LifeStats, x: AchCtx) => [number, number];
  el?: Record<string, number>; fx?: import('./collection').CBonus; fxText?: string; gear?: string; title?: string;
}
const n = (v: number, goal: number): [number, number] => [Math.min(v, goal), goal];
const b = (v: boolean): [number, number] => [v ? 1 : 0, 1];
export const ACHIEVEMENTS: AchDef[] = [
  { id: 'w5', name: 'Primera noche', desc: 'Llega a la oleada 5', reward: 5, prog: s => n(s.bestWave, 5) },
  { id: 'w20', name: 'Guardián', desc: 'Llega a la oleada 20', reward: 20, prog: s => n(s.bestWave, 20) },
  { id: 'w30', name: 'Leyenda del faro', desc: 'Llega a la oleada 30', reward: 40, prog: s => n(s.bestWave, 30) },
  { id: 'w40', name: 'Inmortal', desc: 'Llega a la oleada 40', reward: 80, prog: s => n(s.bestWave, 40), title: 'Inmortal' },
  { id: 'k500', name: 'Cazador', desc: 'Hunde 500 criaturas', reward: 15, prog: s => n(s.kills, 500) },
  { id: 'k5000', name: 'Exterminador', desc: 'Hunde 5000 criaturas', reward: 50, prog: s => n(s.kills, 5000) },
  { id: 'b1', name: 'Matakraken', desc: 'Derrota a tu primer jefe', reward: 10, prog: s => n(s.bosses, 1) },
  { id: 'b10', name: 'Domador de bestias', desc: 'Derrota 10 jefes', reward: 40, prog: s => n(s.bosses, 10), title: 'Domador' },
  { id: 'el10', name: 'Oro falso', desc: 'Hunde 10 élites', reward: 15, prog: s => n(s.elites, 10) },
  { id: 'puf', name: 'Desactivador', desc: 'Hunde 100 peces globo', reward: 15, prog: s => n(s.puffers, 100) },
  { id: 'crit', name: 'Ojo de halcón', desc: 'Asesta 1000 críticos', reward: 20, prog: s => n(s.crits, 1000) },
  { id: 'cards', name: 'Coleccionista', desc: 'Elige 20 bendiciones', reward: 15, prog: s => n(s.cards, 20) },
  { id: 'tur', name: 'Artillero', desc: 'Construye las 3 torretas en una partida', reward: 15, prog: s => b(s.allTurrets) },
  { id: 'clean', name: 'Sin un rasguño', desc: 'Llega a la oleada 10 sin perder vida', reward: 25, prog: s => b(s.noScratch10) },
  { id: 'runs', name: 'Farero de oficio', desc: 'Juega 25 partidas', reward: 15, prog: s => n(s.runs, 25) },
  { id: 'daily', name: 'Puntual', desc: 'Completa 3 desafíos diarios', reward: 20, prog: s => n(s.dailyDone, 3) },
  { id: 'res', name: 'Investigador', desc: 'Suma 25 niveles de investigación', reward: 20, prog: (_s, x) => n(x.research, 25) },
  { id: 'z3', name: 'Explorador', desc: 'Desbloquea el Mar Helado', reward: 20, prog: (_s, x) => n(x.zones, 3) },
  { id: 'z5', name: 'Hasta el fondo', desc: 'Desbloquea El Abismo', reward: 60, prog: (_s, x) => n(x.zones, 5), title: 'Abisal' },
  // Logros con premios para jugar
  { id: 'trial1', name: 'Primera prueba', desc: 'Supera una Prueba del faro', reward: 10, prog: (_s, x) => n(x.trials, 1), el: { espuma: 4 } },
  { id: 'faros5', name: 'Guardián de faros', desc: 'Consigue 5 faros', reward: 20, prog: (_s, x) => n(x.faros, 5), fx: { hp: 0.03 }, fxText: '+3% vida para siempre' },
  { id: 'faros12', name: 'Señor de los faros', desc: 'Consigue los 12 faros', reward: 60, prog: (_s, x) => n(x.faros, 12), gear: 'linterna', title: 'Señor de los faros' },
  { id: 'trials9', name: 'Probado en la tormenta', desc: 'Supera 9 pruebas en nivel 3', reward: 50, prog: (_s, x) => n(x.trials3, 9), fx: { dmg: 0.03 }, fxText: '+3% daño para siempre' },
  { id: 'bulb1', name: 'Inventor', desc: 'Fabrica tu primera bombilla', reward: 10, prog: (_s, x) => n(x.bulbs, 2), title: 'Inventor' },
  { id: 'bulb3', name: 'Maestro vidriero', desc: 'Sube una bombilla a nivel 3', reward: 30, prog: (_s, x) => n(x.bulbMax, 3), fx: { spd: 0.03 }, fxText: '+3% cadencia para siempre' },
  { id: 'bulbs6', name: 'Taller completo', desc: 'Fabrica 6 bombillas', reward: 30, prog: (_s, x) => n(x.bulbs, 7), el: { perlanegra: 1 } },
  { id: 'rare10', name: 'Buscatesoros', desc: 'Junta 10 elementos raros', reward: 20, prog: (_s, x) => n(x.rares, 10), el: { perlanegra: 1 } },
  { id: 'pearl1', name: 'Perla negra', desc: 'Encuentra una perla negra', reward: 15, prog: (_s, x) => n(x.pearl, 1), title: 'Cazatesoros' },
  { id: 'bosses5', name: 'Rompemundos', desc: 'Derrota al jefe de los 5 mundos', reward: 80, prog: (_s, x) => n(x.worldBosses, 5), gear: 'corona', title: 'Rompemundos' },
  { id: 'codigo', name: 'Guardián del Código', desc: 'Jura el Código del Farero y manda 10 regalos a tu gremio', reward: 20, prog: (_s, x) => n(x.oath ? x.gifts : 0, 10), title: 'Guardián del Código' },
  { id: 'stars60', name: 'Noche estrellada', desc: 'Junta 60 estrellas en la campaña', reward: 30, prog: (_s, x) => n(x.stars, 60), fx: { pk: 0.04 }, fxText: '+4% perlas para siempre' },
  { id: 'eel300', name: 'Electricista', desc: 'Hunde 300 anguilas', reward: 20, prog: s => n(s.by?.eel || 0, 300), el: { chispa: 2 } },
  { id: 'crab1k', name: 'Pesadilla de cangrejos', desc: 'Hunde 1000 cangrejos', reward: 20, prog: s => n(s.by?.crab || 0, 1000), fx: { arm: 0.02 }, fxText: '+2% armadura para siempre' },
  { id: 'jelly500', name: 'Sin picaduras', desc: 'Hunde 500 medusas', reward: 20, prog: s => n(s.by?.jelly || 0, 500), fx: { rep: 0.2 }, fxText: '+0.2 reparación/s para siempre' },
];

/* ---------- Traducción: los textos de estas listas se leen en el idioma activo ---------- */
localize(DEFS, ['name']);
localize(MODS, ['name', 'desc']);
localize(PERM, ['name', 'desc']);
localize(BLESSINGS, ['name', 'desc']);
localize(ZONES, ['name', 'desc', 'boss', 'bossTitle']);
localize(ACHIEVEMENTS, ['name', 'desc', 'fxText', 'title']);
localize(CREATURES, ['name', 'desc']);
localize(SKINS, ['name']);
localize(BEAMS, ['name']);
localize(MODES, ['name', 'desc']);
localize(WEAPONS, ['name', 'desc']);
localize(WBRANCHES, ['name', 'desc']);
localize(Object.values(KIND_INFO), ['name']);
for (const k of Object.keys(HINTS)) { const es = HINTS[k]; Object.defineProperty(HINTS, k, { get: () => t(es), enumerable: true }); }
/** Nombre de pestaña / rama en el idioma activo. */
export const tabName = (i: number) => t(TABS[i]);
export const branchName = (i: number) => t(BRANCHES[i]);
