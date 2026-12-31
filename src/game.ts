// Lógica pura de una partida (sin DOM): se puede simular en Node.
import { Loadout, loadoutOf, gearBonus, emptyLoadout, TOOLS, ToolId, toolCd, toolPow } from './gear';
import { collBonus, emptyCB, rollDrop, faroDef, trialSpec, ElemId, CBKey } from './collection';
import { HUNT_TIME } from './hunt';
import { CORAL_KILL, CORAL_WAVE, CORAL_MODE, DEFS, MODS, ModDef, Zone, BLESSINGS, Blessing, ZONES, CREATURES, LEVEL_WAVES, LEVEL_START, levelPearls, pearlsAt, levelOf, MODE_RULES, COSTA, WEAPONS, WeaponId, costaKind, WEAK, KIND_POOL, CostaKind, DIFFICULTY, FLEET } from './data';
import { localize, t, L } from './i18n';
import { yardBonus, YardBonus, YardSave, WOOD_GAIN } from './shipyard';
import { TvCard, TvFx, tvFx, tvDeal, tvNeed } from './tvcards';
/** Alias de L para usarlo donde una variable local se llama L (el faro de la Travesía). */
const L_ = L;
import type { Save } from './save';

export interface Stats {
  dmg: number; spd: number; cc: number; cf: number; rng: number; chain: number; twin: number;
  hp: number; rep: number; arm: number; bar: number; thorn: number; vamp: number;
  pk: number; pw: number; int: number; ck: number; cw: number; fcd: number;
  tA: number; tR: number; tN: number;
  /** Daño del toque y segundos para recargar una carga. */
  tap: number; tapCd: number;
}
export type EType = 'crab' | 'jelly' | 'mini' | 'sardine' | 'eel' | 'puffer' | 'turtle' | 'hermit' | 'boss'
  | 'seahorse' | 'star' | 'starlet' | 'lobster' | 'lionfish' | 'narwhal' | 'seal' | 'firefish' | 'volturtle' | 'lavacrab' | 'angler' | 'ghost'
  | 'kelpdragon' | 'drowned' | 'ray' | 'shark'
  | 'pirate' | 'raider' | 'captain' | 'mega' | 'megagun' | 'tentacle' | 'bpart' | 'capgun';
export type Aim = 'cerca' | 'peligro' | 'fuerte' | 'debil';
export const AIMS: { id: Aim; name: string }[] = [
  { id: 'cerca', name: 'CERCANO' }, { id: 'peligro', name: 'PELIGRO' },
  { id: 'fuerte', name: 'FUERTE' }, { id: 'debil', name: 'DÉBIL' },
];
localize(AIMS, ['name']);

/** Ruta fija (Asedio): puntos a recorrer en orden; al terminarla, el barco escapa. */
export interface Route { pts: [number, number][]; i: number; }
/** Capitán pirata del Asedio: pasa por un lado distinto en cada vuelta. */
export interface CapState { side: number; gap: number; passes: number; guns: number; }
export interface Enemy {
  id: number; x: number; y: number; type: EType; hp: number; max: number; spd: number; r: number;
  dmg: number; rew: number; stop: number; atkRate: number; atk: number; armor: number;
  dead: boolean; wob: number; stun: number; hitT: number; elite: boolean;
  age: number; summonT: number; enraged: boolean; wakeT: number;
  slowT: number; burn: number; burnT: number;
  /** Mini jefe de una Prueba del faro. */
  mini?: boolean;
  /** Asedio: ruta en L (barcos piratas) o pasadas por los lados (capitán). */
  route?: Route;
  cap?: CapState;
  /** Cañón del capitán: barco al que va pegado y su posición en la cubierta. */
  cg?: { hull: Enemy; i: number };
  /** Carga de la descarga (anguila) y embestida al atacar (resto). */
  chargeT: number; lungeT: number;
  /** Caparazón de la langosta (se rompe antes de dañar la vida). */
  shell: number; shellMax: number;
  /** Reloj de ciclos: buceo de la foca, fase de la medusa fantasma. */
  phase: number;
  /** Foca bajo el agua: la luz no la apunta. */
  under: boolean;
  /** Narval: 0 se acerca, 1 apunta, 2 embiste, 3 ya embistió. */
  mode: number;
  /** Rumbo hacia su objetivo (para dibujarla) y si ataca al barco de suministros. */
  hd: number; toShip: boolean;
  /** Mega barco (casco): su coreografía. Arma del mega barco: a qué casco pertenece. */
  mega?: MegaState; gun?: MegaGun;
  /** Kraken de la Costa: estado de su pelea; tentáculo: a qué Kraken pertenece y cuánto le falta para salir. */
  kr?: EpicState;
  /** Pieza de un jefe épico (pinza, anillo, placa, señuelo). */
  bp?: { hull: Enemy; kind: PartKind; i: number; wind: number; dive: number; act: number; hold: number; ox: number; oy: number };
  tn?: { hull: Enemy; wind: number; hits: number; dive: number; hit: boolean; /** visitante a mitad de oleada: sin jefe detrás, golpea más suave */ guest?: boolean };
  /** Mares 6-7: dragón de algas camuflado; marinero que ya volvió; criatura cargada por un rayo; tiburón en frenesí; dentro del kelp. */
  camo?: boolean; back?: boolean; charged?: boolean; rage?: boolean; inK?: boolean;
  /** Última fuente de daño (el marinero ahogado solo se queda en el fondo con toques y áreas). */
  src?: 'beam' | 'turret' | 'tap' | 'area';
}
/** Estado del casco del mega barco pirata (mini jefe de la Costa). */
export interface MegaState { ph: number; wait: number; dead: boolean[]; lvl: number; exit: number; said: number; }
/** Una de sus 10 armas: es una criatura aparte, siempre pegada al casco, que solo se apunta cuando le toca. */
export interface MegaGun { hull: Enemy; i: number; on: boolean; atk: number; }
/** Bola de fuego del pez ígneo: vuela en arco hacia el faro y se puede apagar tocándola. */
export interface Fireball { sx: number; sy: number; tx: number; ty: number; t: number; max: number; d: number; ball?: boolean; toShip?: boolean; gone?: boolean; }
/** Modos de juego. */
export type Mode = 'campaign' | 'endless' | 'aguante' | 'escolta' | 'travesia' | 'asedio' | 'costa' | 'prueba';
/** Barco de suministros (Escolta) o barco propio (Travesía). */
export interface Ship { x: number; y: number; hp: number; max: number; phase: 'gap' | 'in' | 'dock' | 'out'; t: number; ang: number; n: number; hitT: number; }
/** Objetos a la deriva en la Travesía. */
export interface Pickup { x: number; y: number; kind: 'barril' | 'restos' | 'cofre' | 'caja'; id: number; }
/** Travesía: espuma dorada (experiencia para las cartas) y minas que suelta el barco por la popa. */
export interface TvOrb { x: number; y: number; v: number; id: number; pull?: boolean }
export interface TvMine { x: number; y: number; t: number; id: number }
export interface Bolt {
  x: number; y: number; px: number; py: number; t: Enemy | null; d: number; crit: boolean; bounce: boolean;
  kind: 'light' | 'harpoon' | 'cball' | 'quarrel'; speed: number; gone?: boolean;
  /** Modo Costa: arma y rama que lo disparó (debilidades y especializaciones). */
  w?: WeaponId; br?: number;
  /** Forma final (nivel 6) de su rama. */
  fin?: boolean;
  /** Modo Costa: dirección fija (las balas y virotes vuelan en línea recta) y distancia que les queda. */
  vx?: number; vy?: number; left?: number;
  /** Vuela en línea recta aunque no sea de la Costa (balas del buque de guerra). */
  straight?: boolean;
  /** Vuela libre en línea recta porque su objetivo murió en el camino (no se redirige). */
  free?: boolean;
}
/** Hueco de la muralla (Modo Costa): arma, nivel y estado para dibujarla. */
export interface Slot { /** Congelado por el aliento de la Serpiente (s). */ ice?: number; x: number; open: boolean; w: WeaponId | null; lv: number; cd: number; aim: number; fire: number; on: boolean; tx: number; ty: number; /** Rama elegida en el nivel 4 (0 = ninguna). */ br: number; pulse: number; /** Para no llenar de textos: último aviso de eficaz/resiste. */ say: number; }
/** Bomba de mortero en el aire: cae en (tx, ty) y explota en área. */
export interface Shell { sx: number; sy: number; tx: number; ty: number; t: number; max: number; R: number; d: number; gone?: boolean; /** mortar = mortero, volley = Andanada, bomblet = racimo. */ kind?: 'mortar' | 'volley' | 'bomblet' | 'barrel'; burn?: boolean; cluster?: boolean; /** Forma final (nivel 6). */ fin?: boolean; }
export interface EShot { x: number; y: number; d: number; c: string; gone?: boolean; }
/** Jefes épicos: el Kraken y los 4 jefes de mundo, en la Costa (frente a la muralla) y en el nivel 10 de la campaña (frente al faro). */
export type EpicKind = 'kraken' | 'cangrejo' | 'serpiente' | 'titan' | 'leviatan' | 'hidra' | 'tormenta';
export type PartKind = 'claw' | 'coil' | 'plate' | 'lure' | 'head' | 'orb';
export interface EpicState {
  kind: EpicKind; st: 'enter' | 'fight' | 'wind' | 'ram' | 'back'; t: number;
  /** tent: espera para sacar otra pieza; ram: espera para embestir; hp0: vida al empezar a tomar impulso; cut/out: piezas rotas/sacadas. */
  tent: number; ram: number; hp0: number; cut: number; out: number;
  /** cy: altura donde se planta; act: espera del ataque especial; at: tiempo del ataque especial en curso (0 = ninguno). */
  cy: number; act: number; at: number;
  /** shell: cangrejo encerrado; sub: leviatán sumergido; cov: titán con el núcleo al descubierto; nx: siguiente inmersión. */
  shell: number; shellCd: number; sub: number; nx: number; cov: number;
  /** Hidra: segundos para que vuelva a crecer cada cabeza cortada. Señor de la Tormenta: calma del ojo y espera de la andanada de rayos. */
  rg: number[]; calm: number; bar: number;
}
export interface Fx {
  kind: 'p' | 'ring' | 'nova' | 'wake' | 'splash' | 'boom' | 'net' | 'slam' | 'warn' | 'strike' | 'sink'
    | 'zap' | 'bite' | 'sting' | 'bash' | 'netfly' | 'spray' | 'tap' | 'heal' | 'crack' | 'cannon' | 'smoke' | 'chip' | 'spout' | 'krdie' | 'breath'
    /** Barco que se hunde: explota, se inclina y se va al fondo (la oleada espera a que termine). */
    | 'wreck';
  /** Para 'zap' y 'netfly': punto de destino. */
  tx?: number; ty?: number;
  x: number; y: number; vx: number; vy: number; t: number; max: number; c: string; r?: number;
  /** Para 'sink': tipo de criatura y rumbo, para dibujarla hundiéndose. */
  et?: string; h?: number;
}
export interface Txt { x: number; y: number; s: string; c: string; t: number; max: number; big: boolean; }
export interface Hazard { x: number; y: number; t: number; r: number; /** Charco del Titán: fracción de la vida del faro/muralla que quita al estallar (si no, 2 % de ceniza). */ pw?: number; }
export type GEvent = 'shot' | 'elem' | 'crit' | 'kill' | 'hurt' | 'wave' | 'boss' | 'bossdown' | 'over' | 'flash' | 'buy'
  | 'thunder' | 'boom' | 'enrage' | 'elite' | 'cards' | 'revive' | 'frostwarn' | 'frost' | 'erupt' | 'harpoon' | 'net' | 'slam'
  | 'zap' | 'charge' | 'bite' | 'combo' | 'reveal' | 'win' | 'delivery' | 'sunk' | 'pickup' | 'cannon' | 'tap' | 'tapmiss' | 'heal' | 'crack' | 'fire' | 'poison' | 'newtype' | 'early' | 'volley' | 'blind' | 'fleet'
  | 'megahorn' | 'megaturn' | 'megashot' | 'megabreak' | 'megaflee' | 'megasunk'
  /** Travesía: subes de nivel (cartas), recoges espuma, se cae / recuperas una caja, el escudo bloquea. */
  | 'tvcards' | 'orb' | 'cratelost' | 'crate' | 'shieldblock'
  /** Asedio: un barco pirata escapó (volverá) y el capitán vuelve a pasar. */
  | 'escape' | 'caphorn' | 'visit' | 'tide'
  /** Travesía: zarpar, choque con roca, galeón (aparece / dispara), vuelta al faro y llegada al muelle. */
  | 'zarpa' | 'rock' | 'galeon' | 'galfire' | 'turn' | 'arrive' | 'supply' | 'tvroute' | 'tvstorm' | 'tvsplit' | 'tvfork'
  /** Golpe a un barco (astillas) y barco hundido (d = 1 si es grande). */
  | 'shiphit' | 'wreck'
  /** Jefe épico: d = índice del jefe (EPIC_KINDS) × 10 + momento (EPIC_SND). */
  | 'epic';
/** Orden de los jefes épicos (también el mundo que custodian). */
export const EPIC_KINDS: EpicKind[] = ['kraken', 'cangrejo', 'serpiente', 'titan', 'leviatan', 'hidra', 'tormenta'];
/** Momentos con sonido propio de cada jefe épico. */
export const EPIC_SND = { rise: 0, roar: 1, expose: 2, hit: 3, part: 4, die: 5, special: 6 } as const;

interface Proto { hp: number; spd: number; r: number; dmg: number; rew: number; stop: number; atk: number; armor: number; }
export const P: Record<EType, Proto> = {
  crab: { hp: 20, spd: 26, r: 10, dmg: 5, rew: 2, stop: 36, atk: 0.9, armor: 0 },
  jelly: { hp: 12, spd: 46, r: 9, dmg: 3.5, rew: 2, stop: 34, atk: 0.8, armor: 0 },
  mini: { hp: 4, spd: 64, r: 5, dmg: 1.5, rew: 1, stop: 32, atk: 0.7, armor: 0 },
  sardine: { hp: 5, spd: 80, r: 5, dmg: 1.2, rew: 1, stop: 32, atk: 0.7, armor: 0 },
  eel: { hp: 14, spd: 36, r: 9, dmg: 6, rew: 4, stop: 150, atk: 2.0, armor: 0 },
  puffer: { hp: 18, spd: 30, r: 11, dmg: 24, rew: 3, stop: 36, atk: 0, armor: 0 },
  turtle: { hp: 60, spd: 16, r: 13, dmg: 9, rew: 6, stop: 40, atk: 1.4, armor: 0 },
  hermit: { hp: 30, spd: 22, r: 11, dmg: 7, rew: 5, stop: 36, atk: 1.0, armor: 4 },
  boss: { hp: 160, spd: 15, r: 32, dmg: 15, rew: 40, stop: 72, atk: 2.2, armor: 0 },
  // Criaturas de cada mundo
  seahorse: { hp: 20, spd: 30, r: 9, dmg: 0, rew: 5, stop: 118, atk: 2.6, armor: 0 },
  star: { hp: 26, spd: 28, r: 10, dmg: 5, rew: 3, stop: 36, atk: 1.0, armor: 0 },
  starlet: { hp: 7, spd: 42, r: 6, dmg: 2, rew: 1, stop: 33, atk: 0.8, armor: 0 },
  lobster: { hp: 36, spd: 20, r: 12, dmg: 8, rew: 6, stop: 38, atk: 1.2, armor: 0 },
  lionfish: { hp: 21, spd: 34, r: 9, dmg: 3, rew: 4, stop: 34, atk: 1.0, armor: 0 },
  narwhal: { hp: 46, spd: 22, r: 12, dmg: 20, rew: 7, stop: 38, atk: 1.3, armor: 0 },
  seal: { hp: 29, spd: 36, r: 10, dmg: 6, rew: 5, stop: 35, atk: 1.0, armor: 0 },
  firefish: { hp: 19, spd: 32, r: 9, dmg: 7, rew: 5, stop: 155, atk: 2.6, armor: 0 },
  volturtle: { hp: 84, spd: 14, r: 14, dmg: 10, rew: 8, stop: 40, atk: 1.5, armor: 0 },
  lavacrab: { hp: 6, spd: 55, r: 6, dmg: 2, rew: 1, stop: 32, atk: 0.8, armor: 0 },
  angler: { hp: 34, spd: 26, r: 11, dmg: 6, rew: 7, stop: 36, atk: 1.2, armor: 0 },
  ghost: { hp: 23, spd: 38, r: 9, dmg: 5, rew: 5, stop: 34, atk: 0.9, armor: 0 },
  // Mar 6 (Bosque de los Naufragios) y mar 7 (Ojo de la Tormenta)
  kelpdragon: { hp: 40, spd: 30, r: 11, dmg: 8, rew: 7, stop: 36, atk: 1.1, armor: 0 },
  drowned: { hp: 36, spd: 22, r: 11, dmg: 8, rew: 7, stop: 38, atk: 1.3, armor: 0 },
  ray: { hp: 32, spd: 34, r: 12, dmg: 11, rew: 7, stop: 38, atk: 1.4, armor: 0 },
  shark: { hp: 56, spd: 30, r: 13, dmg: 8.5, rew: 9, stop: 38, atk: 1.0, armor: 0 },
  // Piratas (Asedio)
  pirate: { hp: 60, spd: 20, r: 16, dmg: 11, rew: 8, stop: 180, atk: 3.4, armor: 0 },
  raider: { hp: 13, spd: 58, r: 8, dmg: 4, rew: 3, stop: 34, atk: 0.9, armor: 0 },
  captain: { hp: 150, spd: 13, r: 26, dmg: 16, rew: 60, stop: 190, atk: 2.4, armor: 0 },
  capgun: { hp: 1, spd: 0, r: 8, dmg: 0, rew: 10, stop: 0, atk: 99, armor: 0 },
  // Mega barco pirata (Costa): el casco solo recibe daño al final; cada arma tiene su vida y su daño (ver MEGA)
  mega: { hp: 70, spd: 28, r: 40, dmg: 0, rew: 140, stop: 0, atk: 99, armor: 0 },
  megagun: { hp: 10, spd: 0, r: 15, dmg: 5, rew: 14, stop: 0, atk: 2.6, armor: 0 },
  // Tentáculo del Kraken de la Costa: sale del agua frente a la muralla y la golpea (ver KRAKEN)
  tentacle: { hp: 10, spd: 0, r: 14, dmg: 6, rew: 5, stop: 0, atk: 3.2, armor: 0 },
  // Pieza de un jefe épico (ver EPIC): la vida, el daño y el tamaño los ajusta cada jefe
  bpart: { hp: 10, spd: 0, r: 16, dmg: 6, rew: 6, stop: 0, atk: 3, armor: 0 },
};
// [tipo, oleada mínima, peso, mundo donde aparece]. En su mundo salen a partir de esa oleada;
// en los mundos siguientes salen antes (3 oleadas antes, mínimo la 2) y con algo menos de peso.
const TABLE: [EType, number, number, number][] = [
  ['crab', 1, 10, 0], ['jelly', 1, 7, 0], ['sardine', 6, 3, 0], ['eel', 4, 4, 0],
  ['puffer', 5, 3, 0], ['turtle', 7, 3, 0], ['hermit', 9, 3, 0],
  ['seahorse', 5, 2, 0], ['star', 8, 3, 0],
  ['lobster', 4, 3, 1], ['lionfish', 6, 3, 1],
  ['narwhal', 5, 2.5, 2], ['seal', 4, 3, 2],
  ['firefish', 5, 3, 3], ['volturtle', 7, 2.5, 3],
  ['angler', 5, 2.5, 4], ['ghost', 4, 3, 4],
  ['kelpdragon', 4, 3, 5], ['drowned', 5, 2.5, 5],
  ['ray', 4, 3, 6], ['shark', 6, 2.5, 6],
];
/** Máximo de cargas de toque. */
export const TAP_MAX = 5;
export const COLORS: Record<EType, string> = {
  crab: '#ff7a5c', jelly: '#d28bff', mini: '#e3b3ff', sardine: '#cfe3f2', eel: '#4ade80',
  puffer: '#ffd166', turtle: '#9be15d', hermit: '#e8c39e', boss: '#ffd27a',
  seahorse: '#7ef0c0', star: '#ff9f6b', starlet: '#ffbe8f', lobster: '#e0442e', lionfish: '#ff8c6b',
  narwhal: '#cfe6f5', seal: '#9fb3c4', firefish: '#ff8a3d', volturtle: '#6b5a4e', lavacrab: '#ff7a2e',
  angler: '#5ee7ff', ghost: '#e8e6ff', kelpdragon: '#8fc65a', drowned: '#7fb8a8', ray: '#9f8cff', shark: '#7f8ea8', pirate: '#6b4a2c', raider: '#a0764a', captain: '#3b2a20', capgun: '#ff7a2e', mega: '#3b2a20', megagun: '#ff7a2e', tentacle: '#b04a8a', bpart: '#ff9ad5',
};
export const LAMP_Y = -48;

/* ---------- Mega barco pirata (mini jefe de la Costa) ----------
   Modelo barco-mega.glb (sprite de 24 direcciones). Las posiciones de las armas son las del modelo
   (x a un lado, y arriba, z hacia la proa) y se proyectan igual que el sprite (cámara a 32°). */
export type MegaGunKind = 'cannon' | 'bow' | 'mortar' | 'ballista';
export const MEGA = {
  /** Largo del barco en unidades del juego, y distancia a la que se planta frente a la muralla. */
  L: 230, stopY: -205, dirs: 24, elev: (32 * Math.PI) / 180,
  /** Oleadas en las que aparece (la segunda vez vuelve más fuerte). */
  waves: [8, 12],
  /** Grupo = fase en que se puede apuntar: 1 proa, 2 un costado, 3 el otro, 4 popa. */
  guns: [
    { n: 'Bow_Cannon', k: 'bow', g: 1, p: [0, 0.2873, 0.2241], hp: 1.5, dmg: 2.4, rate: 4.2 },
    { n: 'Mortar_Center', k: 'mortar', g: 1, p: [0, 0.2449, 0.0486], hp: 1.3, dmg: 1.8, rate: 5.4 },
    { n: 'Cannon_L1', k: 'cannon', g: 2, p: [-0.1365, 0.2539, 0.1016], hp: 1, dmg: 1, rate: 2.7 },
    { n: 'Cannon_L2', k: 'cannon', g: 2, p: [-0.1568, 0.2448, -0.0576], hp: 1, dmg: 1, rate: 2.7 },
    { n: 'Cannon_L3', k: 'cannon', g: 2, p: [-0.1608, 0.2482, -0.2086], hp: 1, dmg: 1, rate: 2.7 },
    { n: 'Cannon_R1', k: 'cannon', g: 3, p: [0.1365, 0.2539, 0.1016], hp: 1, dmg: 1, rate: 2.7 },
    { n: 'Cannon_R2', k: 'cannon', g: 3, p: [0.1568, 0.2448, -0.0576], hp: 1, dmg: 1, rate: 2.7 },
    { n: 'Cannon_R3', k: 'cannon', g: 3, p: [0.1608, 0.2482, -0.2086], hp: 1, dmg: 1, rate: 2.7 },
    { n: 'Ballista_L', k: 'ballista', g: 4, p: [-0.1061, 0.3714, -0.3637], hp: 1.1, dmg: 0.8, rate: 1.7 },
    { n: 'Ballista_R', k: 'ballista', g: 4, p: [0.1061, 0.3714, -0.3637], hp: 1.1, dmg: 0.8, rate: 1.7 },
  ] as { n: string; k: MegaGunKind; g: number; p: number[]; hp: number; dmg: number; rate: number }[],
  /** Coreografía: llega de frente, se pone de un lado, luego del otro, da la espalda y huye. g = armas activas; h = rumbo (continuo, sin dar la vuelta corta). */
  phases: [
    { t: 'enter', h: Math.PI / 2 },
    { t: 'fight', g: 1, h: Math.PI / 2 },
    { t: 'turn', h: 0 },
    { t: 'fight', g: 2, h: 0 },
    { t: 'turn', h: Math.PI },
    { t: 'fight', g: 3, h: Math.PI },
    { t: 'turn', h: Math.PI * 1.5 },
    { t: 'fight', g: 4, h: Math.PI * 1.5 },
    { t: 'flee', h: Math.PI * 1.5 },
  ] as { t: 'enter' | 'fight' | 'turn' | 'flee'; g?: number; h: number }[],
  turn: 0.85, enterSpd: 70, driftSpd: 5, fleeSpd: 9, rest: 0.9,
};
/** Número de diseño que los bots pueden cambiar por variable de entorno (npm run sim:costa con KHP=…). */
const ev = (k: string, d: number) => +(globalThis.process?.env?.[k] ?? d);
/** Qué parte de la dureza de cada mundo (vida y daño de `ZONES`) se lleva a la Costa. */
const COSTA_WORLD = ev('CWK', 0.5);
/** Peso de los golpes de los jefes épicos en la campaña (el faro aguanta menos que la muralla). */
const EPIC_CAMP_DMG = ev('ECD', 0.4);
/** Asedio pirata (30 nov): los barcos pasan rodeando el faro en L y, si escapan, vuelven con otro; el capitán pasa por un lado distinto en cada vuelta. */
/** Barcos: al golpearlos saltan astillas y humo. */
const SHIP_TYPES = new Set<string>(['pirate', 'raider', 'captain', 'capgun', 'mega', 'megagun']);
/** Travesía «Ruta de entrega» (dic 2026): sale del muelle, rodea el faro y vuelve. Unidades del mundo (≈ 400 de ancho en el celular). */
export const ROUTE = {
  /** Velocidad del mar (avance) y aceleración del barco con el joystick. */
  speed: 20, shipSpd: 125, accel: 5,
  /** Parada en el faro: duración (s) del atraque, la descarga y la media vuelta. */
  turnT: 6,
  /** Galeón: en qué punto del viaje cruza (fracción del total), velocidad, cada cuánto dispara y aviso antes de caer. */
  galAt: (globalThis.process?.env?.GALAT ?? '0.2,0.66').split(',').map(Number), galSpd: 22, galEvery: +(globalThis.process?.env?.GALE ?? 1.8), warn: 1.2, markR: 32,
  /** Daño por bala del galeón y por golpe de obstáculo (fracción de la vida máxima). */
  markDmg: +(globalThis.process?.env?.MARK ?? 0.3), rockDmg: 0.1, mineDmg: 0.22,
  /** Andanada del barco: recarga, balas y daño (× daño del faro). */
  volleyCd: 7, volleyN: 6, volleyDmg: 2.6,
  /** Barriles: cuánto reparan (fracción de la vida máxima). La vida no se regenera sola. */
  barrel: +(globalThis.process?.env?.BARREL ?? 0.16),
  /** Lo que repara el farero al entregar las provisiones (fracción de la vida máxima). */
  lhRepair: +(globalThis.process?.env?.LHFIX ?? 0.5),
  /** Cada cuántos segundos (más 0-3) flota un barril mientras cruza el galeón. */
  galBarrel: +(globalThis.process?.env?.GALB ?? 14),
  /** Probabilidad de que cada criatura llegue con otra. */
  pack: +(globalThis.process?.env?.PACK ?? 0.6),
};
export type TvPhase = 'dock' | 'out' | 'turn' | 'back' | 'arrive';
export interface TvMark { x: number; y: number; t: number; max: number; R: number; gx: number; gy: number }
export interface TvObst { kind: 'roca' | 'mina' | 'remolino' | 'boya' | 'cartel'; x: number; y: number; r: number; hitT: number; gone?: boolean; id: number; /** cartel de bifurcación: qué ruta anuncia */ fk?: TvForkKind; sel?: boolean; sd?: number }
/** Travesía §4.3: bifurcaciones. Tramos que se eligen virando a un lado (ver `forkUpdate`). */
export type TvForkKind = 'calma' | 'arrecife' | 'fuerte' | 'niebla' | 'noche';
export const TV_FORK = {
  /** En qué parte del viaje se divide el mar (fracción del total; el galeón cruza en 0.2 y 0.66). */
  at: [0.3, 0.53, 0.78],
  /** Largo de cada tramo (fracción del total) y segundos para elegir (el lado del barco al acabarse gana). */
  len: 0.085, pick: 6,
  kinds: ['calma', 'arrecife', 'fuerte', 'niebla', 'noche'] as TvForkKind[],
  icon: { calma: '🌊', arrecife: '🪸', fuerte: '☠️', niebla: '🌫️', noche: '🌙' } as Record<TvForkKind, string>,
  col: { calma: '#7fe3f0', arrecife: '#ff9a7a', fuerte: '#ffcf5a', niebla: '#c9d4e6', noche: '#b9a6ff' } as Record<TvForkKind, string>,
};
export interface Voyage {
  phase: TvPhase; t: number; init: boolean;
  /** Posición del barco en la pantalla (unidades del mundo desde el centro) y su velocidad; joystick (−1..1). */
  sx: number; sy: number; vx: number; vy: number; jx: number; jy: number;
  /** Muelle de salida / llegada (borde de arriba al centro, ancho y alto del dibujo) y faro de la vuelta. */
  dock: { x: number; y: number; w: number; h: number; arrive: boolean } | null;
  lh: { x: number; y: number } | null;
  /** Vuelta al faro (solo para dibujar): avance 0-1, giro de la cámara, aplastado y dónde va el barco. */
  turnP: number; rot: number; sq: number; off: { x: number; y: number; hd: number }; turnFrom?: { x: number; y: number };
  gal: { x: number; y: number; t: number; shot: number; pose: number; strong: boolean; dir: number; rip?: number; guns?: number[] } | null;
  galDone: number;
  marks: TvMark[]; obst: TvObst[]; obstT: number;
  bcd: number; heading: number;
  /** Hacia dónde apunta el cañón giratorio (ángulo de pantalla) y cuánto hace que no tiene a quién. */
  aim: number; aimIdle: number;
}
/** Alto del muelle y punto de atraque (fracción del alto del dibujo, desde arriba). */
export const DOCK_ASPECT = 720 / 1080, DOCK_BERTH = 0.3;
/** Dónde termina el muelle de cada ciudad (fracción del alto del dibujo, desde arriba): el barco atraca en el agua, justo frente a la punta. */
export const DOCK_PIER: Record<string, number> = { bahia: 0.33, arrecife: 0.17, helado: 0.17, volcan: 0.17, abismo: 0.17, naufragios: 0.17, tormenta: 0.17 };
/** Punto de atraque relativo al borde de arriba del muelle (unidades del mundo). */
export const dockBerthY = (d: { h: number }, zone: string) => d.h * (DOCK_PIER[zone] ?? 0.17) - 36;


export const SIEGE = {
  shipHp: ev('SPHP', 2.7), shipDmg: ev('SPDMG', 1.1), shipSpd: ev('SPSPD', 1.35), shipRate: ev('SPRATE', 2),
  /** Desde la oleada `lateFrom` + 1, cada oleada da a los barcos (y abordadores) este extra de vida. */
  late: ev('SPLATE', 0.14), lateFrom: 8,
  /** Carril de paso de los barcos (distancia al faro). */
  lane: [125, 170] as const,
  /** Segundos hasta que un barco que escapó vuelve con otro, y máximo de barcos a la vez. */
  back: 6, maxShips: 7,
  /** Capitán: vida (× la de antes), carril, velocidad, pausa fuera de la pantalla entre pasadas. */
  capHp: ev('CAPHP', 25), capLane: 138, capSpd: ev('CAPSPD', 46), capGap: 3,
  /** Cañones del costado (cada uno con esta fracción de la vida del capitán) y daño de cada bala. */
  guns: 4, gunHp: ev('CGHP', 0.09), capBall: ev('CAPBALL', 0.11), capRate: ev('CAPRATE', 1.6),
  /** Posición de cada cañón en la cubierta (adelante, costado) en radios del barco. */
  gunAt: [[0.45, 0.42], [-0.25, 0.42], [0.45, -0.42], [-0.25, -0.42]] as [number, number][],
};
/** Vida del cuerpo del jefe épico en el Infinito y en las Pruebas (× la de la campaña). */
const HUNT_PEARLS = ev('HK', 7);
/** Cacería justa: todos cazan con la misma investigación (la que pide cada mundo), sin equipo, colección ni logros. */
export const HUNT_PERM_LV = [2, 6, 6, 8, 10, 10, 10];
export const HUNT_PERM_KEYS = ['dmg', 'spd', 'hull', 'flash', 'pearl', 'coral', 'start', 'pcrit', 'prep', 'pbar'];
const huntPerm = (zi: number) => Object.fromEntries(HUNT_PERM_KEYS.map(k => [k, HUNT_PERM_LV[Math.min(zi, HUNT_PERM_LV.length - 1)]]));
/** Ruta de tormenta de la Travesía: más grupitos, criaturas más fuertes y el doble de madera en la vuelta. */
export const forkName = (k: TvForkKind) => ({ calma: t('Corriente tranquila'), arrecife: t('Arrecife del tesoro'), fuerte: t('Fuerte pirata'), niebla: t('Banco de niebla'), noche: t('Mar de noche') })[k];
export const TV_STORM = { pack: ev('STPACK', 0.25), hp: ev('STHP', 1.15), wood: 2 };
/** Tope de lo que suman juntos equipo, faro, bombilla y logros en cada estadística (balance 14 dic: antes se multiplicaban sin límite). */
export const EQUIP_CAP: Record<string, number> = { dmg: ev('ECAP', 0.5), spd: 0.3, hp: 0.5, rng: 0.25, cc: 0.08, cf: 0.4, arm: 0.12, rep: 1.2, pk: 0.4, ck: 0.4, tur: 0.5, tap: 0.5, fcd: 0.35, chain: 0.25, splash: 0.4, burn: 0.4, slow: 0.5 };
/** Costa: tope de Daño y Cadencia globales (balance: GMAX=… npm run sim:costa). */
export const COSTA_GLOBAL_MAX = ev('GMAX', 10);
const EPIC_END = ev('EEND', 1), EPIC_TRIAL = ev('ETRI', 1);
/** Refuerzo del mega barco: vida y daño de sus armas, y del casco (balance: npm run sim:costa con MGHP / MGDMG / MHULL). */
export const MEGA_POWER = { gunHp: +(globalThis.process?.env?.MGHP ?? 10), gunDmg: +(globalThis.process?.env?.MGDMG ?? 1.8), hull: +(globalThis.process?.env?.MHULL ?? 6),
  /** La segunda vez (oleada 12, con las armas casi al máximo) vuelve mucho más duro. */
  second: { hp: +(globalThis.process?.env?.M2HP ?? 3.6), dmg: +(globalThis.process?.env?.M2D ?? 0.75) } };
/** Kraken de la Costa (jefe de la oleada 15): enorme, emerge frente a la muralla. Fase 1: sus `tentTotal` tentáculos
 *  (hasta `tentMax` a la vez) golpean la muralla y el cuerpo es invulnerable. Fase 2 (todos cortados): el cuerpo queda
 *  expuesto y cada cierto tiempo embiste; si le haces `ramBreak` de su vida mientras se prepara, la embestida se detiene.
 *  Cuerpo blindado (cañón), tentáculos de enjambre (mortero / luz). Balance: npm run sim:costa con KHP / KTHP / KRAM. */
export const KRAKEN = {
  r: 80, stopY: -185, enterSpd: 24, emerge: 3.2, camp: ev('KCAMP', 2),
  hp: +(globalThis.process?.env?.KHP ?? 19),
  tentHp: +(globalThis.process?.env?.KTHP ?? 6.5), tentEvery: 3.2, tentMax: 4, tentTotal: 8, tentWind: 1.6, tentRate: 3.4, tentY: -62, tentAnim: 0.7, tentHits: 3, tentDive: 0.8, tentDmg: +(globalThis.process?.env?.KTD ?? 4.2), tentBody: 0.025,
  ramEvery: 18, ramWind: 3.2, ramBreak: 0.05, ramDmg: +(globalThis.process?.env?.KRAM ?? 0.14),
};
/** Jefes épicos (además de KRAKEN). y: dónde se plantan en la Costa (en la campaña, a `campR` del faro);
 *  hp: vida del cuerpo (× la escala de la oleada; `camp` en la campaña); parts/max/partHp/partDmg: piezas;
 *  body/part: clase para la debilidad por arma de la Costa. Balance: npm run sim:costa (ZI=1..4) y sim:camp (NIVELES=10). */
export const EPIC: Record<Exclude<EpicKind, 'kraken'>, {
  r: number; y: number; hp: number; camp: number; parts: number; max: number; partHp: number; partDmg: number; partR: number;
  body: CostaKind; part: CostaKind; ramEvery: number; ramDmg: number; summon: number;
  /** Fracción de su vida que hay que quitarle mientras toma impulso para detener la embestida. */ brk: number;
}> = {
  // Pinzas que atrapan y aprietan; a ratos se encierra en el caparazón
  cangrejo: { r: 74, y: -130, hp: ev('CHP', 14), camp: ev('CCAMP', 2.2), parts: 2, max: 2, partHp: ev('CPHP', 90), partDmg: ev('CPD', 1.1), partR: 22,
    body: 'armor', part: 'fast', ramEvery: 13, ramDmg: ev('CRAM', 0.22), summon: 11, brk: 0.07 },
  // Anillos que salen y se hunden y golpean con la cola; el aliento congela
  serpiente: { r: 64, y: -195, hp: ev('SHP2', 26), camp: ev('SCAMP', 2.2), parts: 4, max: 3, partHp: ev('SPHP', 60), partDmg: ev('SPD', 1.6), partR: 20,
    body: 'swarm', part: 'swarm', ramEvery: 15, ramDmg: ev('SRAM', 0.16), summon: 10, brk: 0.07 },
  // Placas de roca que tapan el núcleo; lanza rocas de lava y golpea el agua
  titan: { r: 78, y: -190, hp: ev('THP', 34), camp: ev('TCAMP', 1.8), parts: 6, max: 6, partHp: ev('TPHP', 8), partDmg: 1, partR: 18,
    body: 'armor', part: 'armor', ramEvery: Infinity, ramDmg: 0, summon: 12, brk: 1 },
  // Señuelos que atraen los disparos; se sumerge y reaparece; muerde
  leviatan: { r: 80, y: -185, hp: ev('LHP', 38), camp: ev('LCAMP', 2.4), parts: 3, max: 3, partHp: ev('LPHP', 22), partDmg: 0, partR: 16,
    body: 'armor', part: 'swarm', ramEvery: ev('LRE', 6.5), ramDmg: ev('LRAM', 0.28), summon: 8, brk: ev('LBRK', 0.12) },
  // Hidra del Kelp: 3 cabezas que vuelven a crecer si no se cortan juntas; la del centro escupe esporas que tapan el haz
  hidra: { r: 80, y: -170, hp: ev('HYHP', 62), camp: ev('HYCAMP', 2.4), parts: 3, max: 3, partHp: ev('HYPHP', 34), partDmg: 1, partR: 24,
    body: 'armor', part: 'swarm', ramEvery: 14, ramDmg: ev('HYRAM', 0.2), summon: 9, brk: 0.08 },
  // Señor de la Tormenta (jefe final): 4 orbes que giran; con orbes vivos, andanada de rayos; luego la calma del ojo
  tormenta: { r: 84, y: -180, hp: ev('THHP', 75), camp: ev('THCAMP', 3.2), parts: 4, max: 4, partHp: ev('ORHP', 40), partDmg: 1, partR: 18,
    body: 'armor', part: 'fast', ramEvery: Infinity, ramDmg: 0, summon: 9, brk: 1 },
};
/** Detalles de cada mecánica (en segundos, o fracción de la vida del faro/muralla). */
/** (Los daños de los ataques son fracción de la vida máxima del faro o la muralla, como la embestida.) */
export const EPX = {
  claw: { every: 6.5, reach: 0.55, hold: 3.6, tick: 0.5, ox: 0.34, oy: 0.1, dps: ev('CPS', 0.07) },
  shell: { every: 15, time: 4, mul: 0.25 },
  coil: { wind: 1.2, stay: 8, dive: 0.8, rate: 3.2, hit: ev('SPH', 0.06) },
  breath: { every: 9, wind: 1.3, freeze: 5, campFreeze: 4.5, hit: 0.02 },
  throw: { every: 3.4, wind: 0.55, hit: ev('TFB', 0.038) },
  slam: { every: 13, wind: 0.9, pools: 3, pw: ev('TPW', 0.03), hit: 0.04 },
  core: { time: 12, mul: 1.5, regrow: 3 },
  lure: { pull: 0.6 },
  dive: { every: 13, time: 3.4 },
  /** Hidra: cada cabeza cortada vuelve a crecer en `regrow` s; el centro escupe esporas (el haz dispara ×sporeMul `spore` s); los lados muerden. */
  hydra: { regrow: 12, regrowHp: 0.5, spit: 8.5, wind: 0.9, spore: 3.5, sporeMul: 0.55, bite: ev('HYB', 0.035), biteEvery: 5.5, open: 14 },
  /** Tormenta: andanada de `n` rayos marcados cada `every` s con orbes vivos; expuesto, un rayo cada `bolt` s y la calma del ojo (×calmMul). */
  storm: { every: 15, wind: 1.6, n: 5, hit: ev('THB', 0.04), bolt: 6.5, calmEvery: 11, calm: 5, calmMul: 2, open: 24, regrow: 2 },
  /** Orbes: radio de la órbita (fracción del ancho), altura y vueltas por segundo (radianes). */
  orb: { R: 0.63, y: -0.25, spd: 0.45 },
};
/** Centro de cada cabeza de la Hidra sobre el cuerpo (fracción del ancho; medido en la hoja horneada, bake-jefes-v3.py). */
export const HYDRA_HEADS: [number, number][] = [[-0.36, -0.59], [-0.025, -0.79], [0.315, -0.59]];
/** Mecánicas de los mares 6 y 7: bancos de kelp y rayos marcados. */
export const KELP = { n: 4, r: [36, 50] as [number, number], d: [95, 205] as [number, number], slow: 0.55 };
export const STORM = { every: [8, 11] as [number, number], wind: 1.5, r: 44, hit: 0.12, lh: 0.025, charge: { spd: 1.3, dmg: 1.25, rew: 1.6 } };
/** Dónde va cada placa del Titán sobre el cuerpo (x, y en fracciones del ancho dibujado; salen del modelo). */
// Centros de las 6 placas del Titán (fracción del ancho), los mismos que usa tools/glb-sprite/bake-jefes-v3.py (PLATES3)
export const TITAN_PLATES: [number, number][] = [[-0.075, -0.226], [0.075, -0.226], [-0.075, -0.127], [0.075, -0.127], [-0.3, -0.352], [0.3, -0.352]];
/** Ancho dibujado de un jefe épico (1 unidad del modelo) en píxeles del juego. */
export const epicW = (e: Enemy) => e.r * 3.5;
const PART_KIND: Record<PartKind, keyof typeof EPIC> = { claw: 'cangrejo', coil: 'serpiente', plate: 'titan', lure: 'leviatan', head: 'hidra', orb: 'tormenta' };
/** Clase de cada arma del mega barco (para la debilidad por arma de la Costa). */
const MEGA_KIND: Record<MegaGunKind, CostaKind> = { bow: 'armor', mortar: 'armor', cannon: 'armor', ballista: 'fast' };
/** Punto del modelo (lx, ly, lz) en pantalla, respecto a la base del casco, para un rumbo h del juego. */
export function megaPt(h: number, p: number[]) {
  const th = Math.PI / 2 - h, c = Math.cos(th), s = Math.sin(th);
  const X = p[0] * c + p[2] * s, Z = -p[0] * s + p[2] * c;
  return { x: X * MEGA.L, y: (Z * Math.sin(MEGA.elev) - p[1] * Math.cos(MEGA.elev)) * MEGA.L };
}
/** Rumbo del casco ajustado a las direcciones del sprite (para que las armas caigan donde se ven). */
export const megaHd = (h: number) => Math.round((((h % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2 / MEGA.dirs)) * (Math.PI * 2 / MEGA.dirs);

/** Galeón de la Travesía (assets/models/barco-galeon.glb): L = píxeles del juego por unidad del modelo (el casco mide 1).
 *  Bocas de los 6 cañones de estribor (−X, de proa a popa; barco-galeon-muzzles.json): es el costado que siempre mira
 *  al jugador (en la ida cruza arriba hacia la derecha; en la vuelta, abajo hacia la izquierda). */
/** Barco del jugador (assets/models/barco-jugador.glb, marcadores de barco-jugador-markers.json): L = píxeles del
 *  juego por unidad del modelo (el casco mide 1), dy = cuánto se baja el dibujo. Cañón giratorio en `pivot` con la
 *  boca a `gun` unidades hacia donde apunta; 3 cañones por costado (babor +X, estribor −X). */
export const BOAT = {
  L: 72, dy: 4, elev: (32 * Math.PI) / 180,
  pivot: [0.047, 0.3218, 0.279], gun: 0.128, stern: [0, 0.02, -0.478], lantern: [0.114, 0.486, -0.462],
  side: [[0.2069, 0.1305, 0.201], [0.2218, 0.1305, 0.014], [0.2225, 0.1305, -0.172]],
};
/** Punto del barco [x, y, z] con rumbo hd, visto con la cámara del juego, relativo a su centro (ya con dy). */
export function boatPt(p: number[], hd: number) {
  const th = Math.PI / 2 - hd, c = Math.cos(th), sn = Math.sin(th);
  const X = p[0] * c + p[2] * sn, Z = -p[0] * sn + p[2] * c;
  return { x: X * BOAT.L, y: (Z * Math.sin(BOAT.elev) - p[1] * Math.cos(BOAT.elev)) * BOAT.L + BOAT.dy, z: Z };
}
/** Boca del cañón giratorio apuntando a `aim` con el barco en rumbo `hd`. */
export function boatMuzzle(hd: number, aim: number) {
  const p = boatPt(BOAT.pivot, hd), r = BOAT.gun * BOAT.L;
  return { x: p.x + Math.cos(aim) * r, y: p.y + Math.sin(aim) * r * Math.sin(BOAT.elev) };
}
/** Faro de la Travesía (assets/models/faro-travesia.glb, marcadores de faro-travesia-markers.json): L = píxeles del juego
 *  por unidad del modelo (el islote mide 1; así el barco del jugador, 0.24 del modelo, mide sus 60 px). */
export const TVF = {
  L: 250, elev: (32 * Math.PI) / 180,
  berth: [0, 0.02, 0.822], drop: [0, 0.061, 0.742], lamp: [0.039, 0.971, -0.118], pierLamp: [0.075, 0.2, 0.78],
  /** Orilla (N, NE, E, SE, S, SW, O, NO): contorno sólido. El muelle va de la orilla S hasta z = 0.802 y mide 0.14 de ancho. */
  shore: [[0, -0.4004], [0.2665, -0.2665], [0.4883, 0], [0.2814, 0.2814], [0, 0.4001], [-0.3185, 0.3185], [-0.4829, 0], [-0.3244, -0.3244]],
  pierHalf: 0.07, pierEnd: 0.802,
};
/** Punto del modelo del faro [x, y, z] visto con la cámara del juego, relativo al centro del islote. */
export function tvfPt(p: number[]) {
  return { x: p[0] * TVF.L, y: (p[2] * Math.sin(TVF.elev) - p[1] * Math.cos(TVF.elev)) * TVF.L };
}
/** El barco no atraviesa el islote ni el muelle: devuelve cuánto hay que empujarlo (rx, ry = barco respecto al islote). */
export function tvfPush(rx: number, ry: number, pad = 12): [number, number] {
  const sn = Math.sin(TVF.elev), pts = TVF.shore.map(([x, z]) => { const q = { x: x * TVF.L, y: z * sn * TVF.L }, d = Math.hypot(q.x, q.y) || 1; return { x: q.x * (1 + pad / d), y: q.y * (1 + pad / d) }; });
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a.y > ry) !== (b.y > ry) && rx < ((b.x - a.x) * (ry - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  if (inside) {
    let best = Infinity, bx = 0, by = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[j], b = pts[i], ex = b.x - a.x, ey = b.y - a.y, u = Math.max(0, Math.min(1, ((rx - a.x) * ex + (ry - a.y) * ey) / (ex * ex + ey * ey)));
      const cx = a.x + ex * u, cy = a.y + ey * u, d = Math.hypot(rx - cx, ry - cy);
      if (d < best) { best = d; bx = cx - rx; by = cy - ry; }
    }
    return [bx, by];
  }
  // Muelle: un rectángulo angosto que baja desde la orilla
  const ph = TVF.pierHalf * TVF.L + pad * 0.8, y0 = 0.38 * sn * TVF.L, y1 = TVF.pierEnd * sn * TVF.L + 4;
  if (Math.abs(rx) < ph && ry > y0 && ry < y1) {
    const sx = (rx < 0 ? -ph : ph) - rx, sy = y1 - ry;
    return Math.abs(sx) < Math.abs(sy) ? [sx, 0] : [0, sy];
  }
  return [0, 0];
}
/** Segundos entre cañonazo y cañonazo de la andanada del galeón. */
const GAL_RIP = 0.11;
export const GALEON = {
  L: 220, elev: (32 * Math.PI) / 180,
  muzzles: [[-0.174, 0.0995, 0.285], [-0.19305, 0.0995, 0.167], [-0.19816, 0.0995, 0.049], [-0.19931, 0.0995, -0.069], [-0.19813, 0.0995, -0.187], [-0.1938, 0.0995, -0.305]],
};
/** Boca del cañón i (0-5) del galeón, relativa a su centro, vista con la cámara del juego. */
export function galMuzzle(i: number, dir: number) {
  const p = GALEON.muzzles[i], th = Math.PI / 2 - (dir > 0 ? 0 : Math.PI), c = Math.cos(th), s = Math.sin(th);
  const X = p[0] * c + p[2] * s, Z = -p[0] * s + p[2] * c;
  return { x: X * GALEON.L, y: (Z * Math.sin(GALEON.elev) - p[1] * Math.cos(GALEON.elev)) * GALEON.L };
}

/** Posición de cada torreta sobre la isla. */
export const TURRET_POS: Record<'tA' | 'tR' | 'tN', { x: number; y: number }> = {
  // Centros de las plataformas de isla-base.glb (mundo × 40, vistas con la cámara de 32°)
  tA: { x: -24, y: -2 }, tR: { x: 24, y: -2 }, tN: { x: 0, y: 5 },
};
const BOSS_ENRAGE = 40;

export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Nivel de la campaña: mundo (0-4) y número (1-10). Sin nivel = modo infinito. */
export interface GameOpts { seed?: number; daily?: boolean; level?: { zi: number; n: number }; mode?: Mode; /** Equipo del Arsenal; si falta se toma del guardado. */ gear?: Loadout;
  /** Astillero de la Travesía; si falta se toma del guardado. */ yard?: YardSave;
  /** Prueba del faro: qué faro y en qué nivel (1-3). */ trial?: { id: string; tier: number };
  /** Cacería semanal: el nivel 10 del mundo empieza directo en la oleada del jefe y se puntúa (hunt.ts). */ hunt?: boolean; }
/** La investigación pesa un 28% menos desde que existe el Arsenal: el equipo llena ese hueco. */
export const RESEARCH_W = 0.72;
const startingBonus = (lv: number) => Math.round(25 * lv * RESEARCH_W);
const flashFactor = (lv: number) => Math.pow(0.92, lv * RESEARCH_W);

/** Suma de investigación antes de equipo, topes y bonos de la partida. */
export function researchDescription(p: { id: string; desc: string; max: number }, lv: number) {
  if (p.max === 1) return p.desc;
  const increments: Record<string, number> = {
    dmg: 10, spd: 5, pcrit: 2, twin: 5, hull: 10, prep: 0.3, pbar: 15, pearl: 10, coral: 10, interest: 1,
  };
  const value = p.id === 'start' ? startingBonus(lv) : p.id === 'flash' ? 100 * (1 - flashFactor(lv))
    : p.id === 'reroll' ? lv : increments[p.id] * lv * RESEARCH_W;
  if (!Number.isFinite(value)) return p.desc;
  return p.desc.replace(/\d+(?:\.\d+)?/, String(Math.round(value * 1000) / 1000));
}
export interface LevelInfo { zi: number; n: number; start: number; waves: number; boss: boolean; g: number; }

export class Game {
  /** Cacería semanal: daño al cuerpo y a las piezas del jefe y tiempo desde que empezó su oleada. */
  hunt: { t: number; body: number; bodyMax: number; /** piezas rotas (fracción) y cuántas trae el jefe */ parts: number; partMax: number; timeout: boolean } | null = null;
  lv: Record<string, number> = {};
  bl: Record<string, number> = {};
  perm: Record<string, number>;
  st: Stats;
  hp: number;
  shield = 0;
  pearls: number;
  coral = 0;
  wave = 0;
  enemies: Enemy[] = [];
  bolts: Bolt[] = [];
  eshots: EShot[] = [];
  fireballs: Fireball[] = [];
  /** Cargas de toque, recarga, veneno sobre el faro y rapes cerca (luz debilitada). */
  taps = TAP_MAX; tapT = 0; poisonT = 0; poisonDps = 0; dim = 0;
  /** Criaturas especiales vistas en esta partida (para mostrar su ficha una vez). */
  seenRun = new Set<string>();
  /** Redes en el aire: se aplican al caer. */
  nets: { x: number; y: number; R: number; t: number; hold?: number }[] = [];
  fx: Fx[] = [];
  texts: Txt[] = [];
  hazards: Hazard[] = [];
  aim: Aim = 'cerca';
  mod: ModDef | null = null;
  cd = 0; lamp = 0; hurtT = 0; shake = 0; t = 0; over = false;
  state: 'spawn' | 'clear' | 'pause' | 'cards' = 'pause';
  pauseT = 1.0;
  queue: EType[] = [];
  spawnT = 0;
  waveTotal = 1;
  waveDone = 0;
  /** Asedio: barcos que escaparon y vuelven (con uno más) dentro de t segundos. */
  siegeBack: { t: number; n: number }[] = [];
  /** Barcos piratas que escaparon en la partida. */
  escaped = 0;
  /** Mitad del ancho y del alto visibles (en unidades del juego); el Asedio la usa para que los barcos entren y salgan justo por el borde. */
  viewHalf: () => [number, number] = () => [this.spawnR(), this.spawnR()];
  current = 0;
  flashCd = 4;
  lightning = 0;
  nextLightning = 6;
  bolt: { x: number; y: number }[] = [];
  cardOpts: Blessing[] = [];
  rerolls: number;
  revived = false;
  frostT = 18; frozen = 0; frostWarned = false;
  eruptT = 10;
  /** Mar 6: bancos de kelp (esconden y frenan; `burn` > 0 = ardiendo). Mar 7: rayos marcados (caen al llegar t a 0) y esporas sobre el haz. */
  kelp: { x: number; y: number; r: number; burn: number }[] = [];
  marks: { x: number; y: number; r: number; t: number; max: number; boss?: boolean }[] = [];
  stormT = 9; spore = 0;
  tcd = { tA: 0, tR: 2, tN: 1 };
  tAim = { tA: -2.4, tR: -0.7 };
  slamT = 0;
  /** Solo para dibujar: tiempo desde el último disparo de cada torreta. */
  tFire = { tA: 0, tR: 0 };
  // estadísticas de la partida
  tapsUsed = 0;
  /** Combo: bajas seguidas con menos de 1.3 s entre una y otra. */
  combo = 0; comboT = 0; bestCombo = 0;
  kills = 0; crits = 0; buys = 0; bosses = 0; flashes = 0; earned = 0; elites = 0; puffers = 0; cards = 0;
  hpLost10 = 0;
  /** Daño que recibió el faro (o la muralla) por criatura, para explicar al perder qué te hundió (id del Bestiario). */
  dmgBy: Record<string, number> = {};
  /** Marea (dificultad adaptativa): multiplica la vida de las criaturas (y un poco el daño). Se reajusta cada 2 oleadas según cómo te va. */
  adapt = 1;
  private adaptHurt = 0;
  /** Visita a mitad de oleada: cuántas piezas quedan por salir y cuándo (criaturas que faltan por aparecer). */
  private visit = 0; private visitAt = 0;
  pearlsEarned = 0;
  pearlsSpent = 0;
  pearlsStart: number;
  seed: number;
  daily: boolean;
  /** Nivel de la campaña que se juega (null = modo infinito). */
  level: LevelInfo | null = null;
  /** Se ganó el nivel o la misión del modo. */
  won = false;
  mode: Mode = 'endless';
  /** Escolta: barco de suministros y entregas. Travesía: distancia recorrida. */
  ship: Ship | null = null;
  deliveries = 0;
  voyage = 0;
  pickups: Pickup[] = [];
  /** Travesía: estado de la ruta de entrega y medio ancho/alto visible (lo pone main.ts; los bots usan uno típico). */
  tv: Voyage | null = null;
  tvHalf: () => [number, number] = () => [200, 420];
  /** Modo Costa: huecos de la muralla y bombas de mortero en el aire. */
  slots: Slot[] = COSTA.slotX.map(x => ({ x, open: false, w: null, lv: 0, cd: 0.4, aim: -Math.PI / 2, fire: 0, on: false, tx: 0, ty: 0, br: 0, pulse: 2, say: 0 }));
  /** Modo Costa: la próxima oleada ya planeada (para el aviso) y por dónde entra cada criatura de la actual. */
  plan: { w: number; q: EType[]; xs: number[]; rng: () => number; theme: CostaKind | null } | null = null;
  costaXs: number[] = [];
  /** Andanada: recarga en segundos. */
  volleyCd = 6;
  /** Buque de guerra aliado: recorrido en U (s = metros recorridos) y cuándo llega el próximo. */
  fleet: { s: number; x: number; y: number; hd: number; cd: number; fire: number; side: number } | null = null;
  fleetAt = -1;
  /** Recarga del botón del buque (no hay buque en la Costa ni en la Travesía, que no tienen faro en el centro). */
  fleetCd: number = FLEET.first;
  /** Equipo del Arsenal que trae esta partida. */
  gear: Loadout = emptyLoadout();
  private gb = gearBonus(emptyLoadout());
  /** Herramientas puestas y su recarga (s). */
  toolCds: Record<string, number> = {};
  /** Provisión "Llama de repuesto": revive una vez. */
  spareLife = false;
  get fleetOk() { return this.mode !== 'costa' && this.mode !== 'travesia' && !!this.gear.tools.buque; }
  /** Herramientas que se pueden usar en esta partida (no en la Costa, que tiene su propia Andanada). */
  get toolList(): ToolId[] { return this.mode === 'costa' ? [] : (Object.keys(this.gear.tools) as ToolId[]).filter(id => id !== 'buque' || this.mode !== 'travesia'); }
  toolMax(id: ToolId) { return toolCd(id, this.gear.tools[id] || 1); }
  /** ¿La herramienta necesita que toques un punto del mar? */
  static toolAims(id: ToolId) { return id !== 'buque'; }
  /** Botón del barquito: llama al buque de guerra. */
  callFleet() {
    if (!this.fleetOk || this.over || this.fleet || this.fleetCd > 0) return false;
    this.fleetAt = this.t; this.fleetCd = this.toolMax('buque'); this.toolCds.buque = this.fleetCd;
    return true;
  }
  /** Usa una herramienta del Arsenal (x, y = punto tocado para las que apuntan). */
  useTool(id: ToolId, x = 0, y = -120) {
    if (this.preparing || this.over || !this.toolList.includes(id)) return false;
    if (id === 'buque') return this.callFleet();
    if ((this.toolCds[id] || 0) > 0) return false;
    const P = toolPow(this.gear.tools[id] || 1);
    if (id === 'andanada') {
      const A = TOOLS.andanada;
      for (let i = 0; i < A.n; i++) {
        const jx = (Math.random() - 0.5) * 46, jy = (Math.random() - 0.5) * 30, fly = 0.6 + Math.hypot(x, y) / 700;
        this.shells.push({ sx: (i - 2.5) * 6, sy: -12, tx: x + jx, ty: y + jy, t: -i * 0.1, max: fly, R: A.R, d: this.st.dmg * A.dmg * P, kind: 'volley' });
      }
      this.fx.push({ kind: 'cannon', x: 0, y: -12, vx: 0, vy: 0, t: 0.4, max: 0.4, c: 'big', r: 6, h: Math.atan2(y + 12, x) });
      this.shake = Math.max(this.shake, 0.12);
      this.emit('volley');
    } else if (id === 'barril') {
      const B = TOOLS.barril;
      this.shells.push({ sx: x, sy: y, tx: x, ty: y, t: 0, max: B.fuse, R: B.R, d: this.st.dmg * B.dmg * P, kind: 'barrel' });
      this.fx.push({ kind: 'splash', x, y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#bfe8ff', r: 12 });
      this.emit('net');
    } else if (id === 'red') {
      const fly = 0.35, R = TOOLS.red.R;
      this.nets.push({ x, y, R, t: fly, hold: TOOLS.red.hold * P });
      this.fx.push({ kind: 'netfly', x: 0, y: -10, tx: x, ty: y, vx: 0, vy: 0, t: fly, max: fly, c: '#e8d9b0', r: R });
      this.emit('net');
    }
    this.toolCds[id] = this.toolMax(id);
    return true;
  }
  shells: Shell[] = [];
  /** Colección: bono del faro, la bombilla y los logros; bajas por tipo y elementos encontrados. */
  cb: Record<CBKey, number> = emptyCB();
  /** Astillero (solo Travesía): bonos del barco y madera juntada en este viaje. */
  yb: YardBonus = yardBonus(undefined); wood = 0;
  killsBy: Record<string, number> = {};
  drops: ElemId[] = [];
  /** Prueba del faro en curso: meta y progreso. */
  trial: null | { id: string; tier: number; type: EType; n: number; hpMin: number; boss: 'mini' | 'boss'; kills: number; failed?: boolean } = null;
  private miniPending = 0;
  pickT = 3;
  /** Mejoras conseguidas en la Travesía (para la pantalla final) y cofres recogidos (dan reliquias). */
  found = 0;
  chests = 0;
  /** Travesía (Fase 2): espuma dorada juntada, nivel del viaje, cartas tomadas, cartas en oferta (pausa el juego),
   *  subidas pendientes, cambios de cartas que quedan, espuma y minas en el agua, escudo, carga. */
  tvXp = 0; tvLv = 1; tvCards: Record<string, number> = {}; tvOffer: TvCard[] | null = null; tvPending = 0; tvRerolls = 1;
  orbs: TvOrb[] = []; tvMines: TvMine[] = []; tvShieldT = 0; tvMineT = 3; tvf: TvFx = tvFx({});
  private cb0: Record<CBKey, number> | null = null; private lv0: Record<string, number> | null = null;
  /** Cajas en la cubierta (la carga de ida y la de vuelta) y cuántas se entregaron en cada tramo. */
  cargo = 6; cargoMax = 6; cargoOut = -1; cargoBack = -1; private crateCd = 0;
  /** Travesía §4.2b: tras entregar en el faro se elige la vuelta. `tvAsk` pausa la partida hasta `chooseRoute`; `tvStorm` = ruta de tormenta. */
  tvAsk = false; tvStorm = false;
  /** Bifurcación en curso (carteles a la vista) y tramo elegido hasta `end` (distancia del viaje); `tvForkN` = cuántas van. */
  tvFork: { kinds: [TvForkKind, TvForkKind]; signs: [TvObst, TvObst]; t: number } | null = null; tvLeg: { kind: TvForkKind; end: number } | null = null; tvForkN = 0; tvForks: TvForkKind[] = [];
  private nid = 1;
  private wr: () => number = Math.random; // azar de la oleada (sembrado)

  constructor(
    public save: Save,
    public zone: Zone,
    public emit: (e: GEvent, d?: number) => void = () => {},
    public spawnR: () => number = () => 260,
    opts: GameOpts = {},
  ) {
    this.daily = !!opts.daily;
    this.seed = opts.seed ?? Math.floor(Math.random() * 1e9);
    // El desafío diario y la Cacería semanal se juegan en igualdad: sin tu investigación, equipo ni colección
    const fair = this.daily || !!opts.hunt;
    this.perm = this.daily ? {} : opts.hunt ? huntPerm(opts.level?.zi ?? 0) : save.perm;
    this.gear = fair ? emptyLoadout() : opts.gear || loadoutOf(save.gear, levelOf(save.xp || 0).lv);
    this.gb = gearBonus(this.gear);
    if (!fair) this.cb = collBonus(save.coll, save.skin, save.beam, save.ach.filter(id => !(save.achClaim || []).includes(id)));
    // Equipo + colección + logros suman en un solo bolsillo por estadística con tope (EQUIP_CAP): así no se apilan sin límite.
    // La Travesía queda fuera (su barco tiene el Astillero y las cartas del viaje).
    if (!fair && opts.mode !== 'travesia') {
      const C = this.cb as unknown as Record<string, number>, G = this.gb as unknown as Record<string, number>;
      for (const k of Object.keys(G)) { C[k] = (C[k] || 0) + G[k]; G[k] = 0; }
      for (const [k, cap] of Object.entries(EQUIP_CAP)) if (C[k] > cap) C[k] = cap;
    }
    for (const id of Object.keys(this.gear.tools)) this.toolCds[id] = TOOLS[id as ToolId]?.first ?? 10;
    if (this.gear.tools.buque) this.fleetCd = TOOLS.buque.first;
    this.spareLife = this.gear.prov === 'llama';
    DEFS.forEach(d => (this.lv[d.id] = 0));
    BLESSINGS.forEach(b => (this.bl[b.id] = 0));
    // Mazo del Aguante: empiezas con esas bendiciones ya activas (sin pasar del máximo de cada una)
    for (const [id, n] of Object.entries(this.gear.cards || {})) { const b = BLESSINGS.find(x => x.id === id); if (b) this.bl[id] = Math.min(b.max, n); }
    if (this.perm.turret) this.lv.tA = 1;
    this.rerolls = this.perm.reroll || 0;
    this.st = this.stats();
    this.hp = this.st.hp;
    this.pearls = 20 + startingBonus(this.perm.start || 0);
    this.mode = opts.trial ? 'prueba' : opts.level ? 'campaign' : opts.mode || 'endless';
    const R0 = MODE_RULES[this.mode as keyof typeof MODE_RULES];
    if (this.mode === 'aguante') {
      // Juegas con lo que ya tienes: mejoras según tu nivel de farero, sin comprar
      const L = levelOf(save.xp || 0).lv, base = Math.min(12, 2 + Math.floor(L * 0.7));
      for (const k of ['dmg', 'spd', 'hp', 'rep', 'cc', 'rng', 'arm', 'bar']) this.lv[k] = base;
      for (const k of ['cf', 'chain', 'vamp', 'thorn', 'fcd']) this.lv[k] = Math.floor(base / 2);
      for (const d of DEFS) this.lv[d.id] = Math.min(this.lv[d.id], d.max);
      if (L >= 3) this.lv.tA = 1 + Math.floor(L / 5);
      if (L >= 6) this.lv.tN = 1 + Math.floor(L / 8);
      this.st = this.stats(); this.hp = this.st.hp;
    }
    if (this.mode === 'travesia') {
      // Astillero: las piezas mejoradas del barco suman a sus estadísticas
      this.yb = yardBonus(this.daily ? undefined : opts.yard ?? save.yard);
      const Y = this.yb; this.cb.dmg += Y.dmg; this.cb.spd += Y.spd; this.cb.hp += Y.hp; this.cb.rng += Y.rng; this.cb.splash += Y.splash; this.cb.burn += Y.burn;
      this.lv.dmg = this.lv.spd = this.lv.hp = 2; this.st = this.stats(); this.hp = this.st.hp;
      this.cb0 = { ...this.cb }; this.lv0 = { ...this.lv };
      this.tv = { phase: 'dock', t: 0, init: false, sx: 0, sy: 0, vx: 0, vy: 0, jx: 0, jy: 0, dock: null, lh: null, turnP: 0, rot: 0, sq: 1, off: { x: 0, y: 0, hd: -Math.PI / 2 },
        gal: null, galDone: 0, marks: [], obst: [], obstT: 6, bcd: 3, heading: -Math.PI / 2, aim: -Math.PI / 2, aimIdle: 0 };
    }
    if (this.mode === 'costa') { const s0 = this.slots[0]; s0.open = true; s0.w = 'canon'; s0.lv = 1; this.pearls += 15; this.pauseT = 5; this.plan = this.costaPlan(1); }
    if (this.mode === 'escolta') this.ship = { x: 0, y: 0, hp: 0, max: 0, phase: 'gap', t: 4, ang: 0, n: 0, hitT: 0 };
    void R0;
    if (opts.level) {
      const { zi, n } = opts.level;
      this.level = { zi, n, start: LEVEL_START[n - 1], waves: LEVEL_WAVES[n - 1], boss: n === LEVEL_WAVES.length, g: zi * 10 + n };
      this.wave = this.level.start - 1;
      this.pearls += levelPearls(n);
      this.pauseT = this.pearls > 60 ? 6 : 1.2; // tiempo para comprar antes de la primera oleada
    }
    if (opts.hunt && this.level && this.level.boss) {
      // Cacería: directo a la oleada del jefe, con las perlas que tendrías a esa altura y tiempo para comprar
      const L = this.level;
      // perlas: las del nivel + lo que se juntaría en sus oleadas previas (HUNT_PEARLS, afinado con tests/hunt.ts)
      this.pearls += Math.round(levelPearls(L.n) * (HUNT_PEARLS - 1));
      L.start = L.start + L.waves - 1; L.waves = 1;
      this.wave = L.start - 1;
      this.pauseT = 12;
      this.hunt = { t: 0, body: 0, bodyMax: 0, parts: 0, partMax: 0, timeout: false };
    }
    if (opts.trial && faroDef(opts.trial.id)?.trial) {
      const sp = trialSpec(faroDef(opts.trial.id)!, opts.trial.tier);
      this.trial = { id: opts.trial.id, tier: opts.trial.tier, type: sp.type, n: sp.n, hpMin: sp.hpMin, boss: sp.boss, kills: 0 };
      this.level = { zi: sp.zi, n: 4 + opts.trial.tier, start: sp.start, waves: sp.waves, boss: true, g: 50 };
      this.wave = sp.start - 1;
      this.pearls += Math.round(0.8 * pearlsAt(sp.start));
      this.pauseT = 6;
    }
    if (this.gear.prov === 'cofre') this.pearls = opts.level ? Math.round(this.pearls * 1.3) : this.pearls + 60;
    this.pearlsStart = this.pearls;
  }

  stats(lv: Record<string, number> = this.lv): Stats {
    const Q = (k: string) => (this.perm[k] || 0) * RESEARCH_W, B = this.bl, G = this.gb || gearBonus(emptyLoadout()), C = this.cb || emptyCB();
    const a = lv.arm * 0.04;
    const dmg = (12 + 3.5 * lv.dmg) * (1 + 0.1 * Q('dmg')) * (1 + G.dmg) * (1 + C.dmg);
    const tm = (1 + 0.4 * B.torretas) * (1 + G.tur) * (1 + C.tur);
    const turret = (l: number, k: number) => (l > 0 ? dmg * k * (1 + 0.35 * (l - 1)) * tm : 0);
    return {
      dmg,
      spd: (1.2 + 0.1 * lv.spd) * (1 + 0.05 * Q('spd')) * (1 + 0.2 * B.furia) * (1 + G.spd) * (1 + C.spd),
      cc: Math.min(0.75, 0.02 + 0.02 * lv.cc + 0.02 * Q('pcrit') + G.cc + C.cc),
      cf: 1.5 + 0.12 * lv.cf + C.cf,
      rng: Math.min(340, 200 + 12 * lv.rng) * (1 + 0.2 * B.gigante) * (1 + G.rng) * (1 + C.rng),
      chain: Math.min(0.8, 0.07 * lv.chain + 0.2 * B.prisma + C.chain),
      twin: Math.min(0.7, 0.05 * Q('twin') + 0.2 * B.doble),
      hp: (120 + 16 * lv.hp) * (1 + 0.1 * Q('hull')) * Math.max(0.5, 1 - 0.15 * B.avaricia) * (1 + G.hp) * (1 + C.hp),
      rep: 0.3 * lv.rep + 0.3 * Q('prep') + G.rep + C.rep,
      arm: Math.min(0.75, a / (1 + a) + 0.12 * B.coral + G.arm + C.arm),
      bar: 10 * lv.bar + 15 * Q('pbar') + 30 * B.escudo + (this.gear?.prov === 'sacos' ? 40 : 0),
      thorn: 0.4 * lv.thorn,
      vamp: 0.5 * lv.vamp + 1.5 * B.vampiro,
      pk: (1 + 0.12 * lv.pk) * (1 + 0.1 * Q('pearl')) * (1 + 0.35 * B.avaricia) * (1 + G.pk) * (1 + C.pk),
      pw: 3 * lv.pw * (1 + 0.1 * Q('pearl')),
      int: Math.min(0.25, 0.02 * lv.int + 0.01 * Q('interest')),
      ck: (1 + 0.15 * lv.ck) * (1 + 0.1 * Q('coral')) * (1 + C.ck),
      cw: 0.2 * lv.cw * (1 + 0.1 * Q('coral')),
      fcd: 25 * flashFactor(this.perm.flash || 0) * Math.max(0.5, 1 - 0.06 * lv.fcd) * Math.max(0.5, 1 - G.fcd) * Math.max(0.5, 1 - C.fcd),
      tA: turret(lv.tA, 1.1), tR: turret(lv.tR, 0.35), tN: turret(lv.tN, 0.7),
      tap: dmg * (0.8 + 0.25 * (lv.tap || 0)) * (1 + G.tap) * (1 + C.tap),
      tapCd: Math.max(0.35, 0.75 - 0.04 * (lv.tap || 0)),
    };
  }

  private refresh() {
    const old = this.st.hp;
    this.st = this.stats();
    if (this.st.hp > old) this.hp += this.st.hp - old;
    this.hp = Math.min(this.hp, this.st.hp);
  }

  get flashMax() { return this.st.fcd; }
  get range() {
    return this.st.rng * (this.mod?.id === 'niebla' ? 0.65 : 1) * (this.zone.mech === 'dark' ? 0.85 : 1);
  }

  /** Nivel máximo de una mejora. En la Costa, Daño y Cadencia mueven las 7 armas a la vez: tope más bajo (la fuerza está en el nivel de cada arma). */
  maxLv(id: string) {
    const d = DEFS.find(x => x.id === id)!;
    if (this.mode === 'costa' && (id === 'dmg' || id === 'spd')) return COSTA_GLOBAL_MAX;
    return d.max;
  }
  atMax(id: string) { return this.lv[id] >= this.maxLv(id); }
  cost(id: string) {
    return this.atMax(id) ? Infinity : this.costAt(id, this.lv[id]);
  }

  preview(id: string) { return this.stats({ ...this.lv, [id]: this.lv[id] + 1 }); }

  /** La mejora ya apareció en el panel (por oleada, o porque ya tiene nivel). */
  isOpen(id: string) {
    const d = DEFS.find(x => x.id === id);
    if (!d) return false;
    // En la campaña aparecen más mejoras a medida que se pasan niveles; en Aguante y Travesía no se compra
    if (this.mode === 'aguante' || this.mode === 'travesia') return false;
    if (this.mode === 'costa') return !['tA', 'tR', 'tN', 'chain'].includes(id);
    if (this.mode === 'escolta' || this.mode === 'asedio') return true;
    return !this.level || d.at <= this.level.g || this.lv[id] > 0;
  }
  /** Oleada dentro del nivel (1..waves) o la oleada normal en el modo infinito. */
  get shownWave() { return this.level ? Math.max(1, this.wave - this.level.start + 1) : this.wave; }
  get lastWave() { return this.level ? this.level.start + this.level.waves - 1 : this.mode === 'asedio' ? MODE_RULES.asedio.waves : this.mode === 'costa' ? MODE_RULES.costa.waves : Infinity; }
  /** Total de oleadas mostrado en la barra (0 = sin final). */
  get totalWaves() { return this.level ? this.level.waves : this.mode === 'asedio' ? MODE_RULES.asedio.waves : this.mode === 'costa' ? MODE_RULES.costa.waves : 0; }
  /** Empieza ya la primera oleada (botón LISTO en la preparación). */
  skipPrep() {
    this.preparing = false;
    this.prepHistory = [];
    if (this.state === 'pause' && this.pauseT > 0.3) this.pauseT = 0.3;
  }

  // Solo la interfaz de campaña solicita preparación. Las simulaciones y retos
  // mantienen su reloj habitual salvo que se active explícitamente.
  preparing = false;
  autoFlash = false;
  private kelpWait = 0;
  private prepHistory: { id: string; cost: number; hp: number; cooldown: number }[] = [];

  configureCampaign(wait: boolean, flash: boolean) {
    if (this.mode !== 'campaign' || !this.level || this.hunt || this.daily || this.trial ||
        this.t !== 0 || this.over || this.buys || this.wave >= this.level.start) return;
    this.preparing = wait && this.pearls > 60 && this.level.g > 1;
    this.autoFlash = flash && this.level.g > 1;
  }

  get prepPlan() { return this.prepHistory.map(step => step.id); }
  get canUndoPrep() { return this.preparing && this.prepHistory.length > 0; }

  undoPrep() {
    if (!this.canUndoPrep || this.over) return false;
    const step = this.prepHistory.pop()!;
    this.lv[step.id]--;
    this.pearls += step.cost;
    this.pearlsSpent -= step.cost;
    this.buys--;
    this.st = this.stats();
    this.hp = step.hp;
    this.flashCd = step.cooldown;
    return true;
  }

  // Valida el reparto con los precios y topes actuales. Nunca importa saldos.
  previewPrep(ids: string[]): number | null {
    if (!this.preparing || this.over || this.canUndoPrep || !ids.length ||
        ids.length > DEFS.reduce((sum, d) => sum + d.max, 0)) return null;
    const lv = { ...this.lv };
    let total = 0;
    for (const id of ids) {
      if (typeof id !== 'string' || !this.isOpen(id) || lv[id] >= this.maxLv(id)) return null;
      total += this.costAt(id, lv[id]++);
      if (total > this.pearls) return null;
    }
    return total;
  }

  repeatPrep(ids: string[]) {
    if (this.previewPrep(ids) === null) return false;
    for (const id of ids) {
      if (!this.buy(id, true)) {
        while (this.undoPrep()) { /* restaurar la preparación vacía */ }
        return false;
      }
    }
    this.emit('buy');
    return true;
  }

  private costAt(id: string, lv: number) {
    const d = DEFS.find(x => x.id === id)!;
    return Math.ceil(d.base * Math.pow(d.tab === 3 ? 1.6 : 1.3, lv));
  }

  buy(id: string, silent = false) {
    if (this.over || this.state === 'cards' || !this.isOpen(id) || this.atMax(id)) return false;
    const c = this.cost(id);
    if (!this.pay(c)) return false;
    if (this.preparing) this.prepHistory.push({ id, cost: c, hp: this.hp, cooldown: this.flashCd });
    this.lv[id]++;
    this.refresh();
    this.flashCd = Math.min(this.flashCd, this.st.fcd);
    this.buys++;
    if (!silent) this.emit('buy');
    return true;
  }

  /** Las perlas solo salen por aquí (mejoras y huecos). */
  private pay(c: number) {
    if (this.pearls < c) return false;
    this.pearls -= c;
    this.pearlsSpent += c;
    return true;
  }

  /* ---------- Modo Costa: huecos y armas ---------- */
  /** El hueco ya se puede abrir (por oleada) y sigue vacío. */
  slotAvail(i: number) { return this.mode === 'costa' && !this.slots[i].open && this.wave >= COSTA.slotWave[i]; }
  openCost(i: number, w: WeaponId) { return COSTA.slotCost[i] + WEAPONS.find(x => x.id === w)!.cost; }
  upCost(i: number) {
    const s = this.slots[i], w = WEAPONS.find(x => x.id === s.w);
    return w && s.lv < COSTA.maxLv ? Math.ceil(w.up * Math.pow(1.5, s.lv - 1)) : Infinity;
  }
  openSlot(i: number, w: WeaponId) {
    if (this.over || !this.slotAvail(i) || !this.pay(this.openCost(i, w))) return false;
    const s = this.slots[i];
    s.open = true; s.w = w; s.lv = 1; s.cd = 0.4;
    this.buys++;
    this.fx.push({ kind: 'ring', x: s.x, y: COSTA.gunY, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#ffe9a8' });
    this.emit('buy');
    return true;
  }
  /** El siguiente nivel pide elegir rama (del 3 al 4). */
  needsBranch(i: number) { const s = this.slots[i]; return s.open && s.lv === 3 && !s.br; }
  upSlot(i: number, br?: 1 | 2) {
    const s = this.slots[i];
    if (this.over || !s.open || s.lv >= COSTA.maxLv) return false;
    if (this.needsBranch(i) && !br) return false;
    if (!this.pay(this.upCost(i))) return false;
    if (this.needsBranch(i)) s.br = br!;
    s.lv++;
    this.buys++;
    this.fx.push({ kind: 'ring', x: s.x, y: COSTA.gunY, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#ffe9a8' });
    this.emit('buy');
    return true;
  }
  /** Números de un arma según su nivel y las mejoras globales (Daño, Cadencia y Alcance). */
  weaponStat(w: WeaponId, lv: number, br = 0) {
    const st = this.st, L1 = lv - 1, sm = st.spd / 1.2, rm = st.rng / 200;
    let o: { dmg: number; rate: number; range: number; R: number; n: number };
    switch (w) {
      case 'canon': o = { dmg: st.dmg * 2.1 * (1 + 0.5 * L1), rate: 0.5 * sm * (1 + 0.04 * L1), range: 270 * rm, R: 0, n: 1 }; break;
      case 'ballesta': o = { dmg: st.dmg * 0.55 * (1 + 0.4 * L1), rate: 1.6 * sm * (1 + 0.04 * L1), range: 300 * rm, R: 0, n: lv >= 3 ? 2 : 1 }; break;
      case 'mortero': o = { dmg: st.dmg * 2.6 * (1 + 0.5 * L1), rate: 0.28 * sm * (1 + 0.04 * L1), range: 290 * rm, R: 40 + 4 * lv, n: 1 }; break;
      default: o = { dmg: st.dmg * 1.3 * (1 + 0.4 * L1), rate: 1, range: 230 * rm, R: 30 + 3 * lv, n: 1 + Math.floor(lv / 2) };
    }
    // Especializaciones del nivel 4
    if (w === 'canon' && br === 1) { o.dmg *= 1.9; o.rate *= 0.7; o.R = 26; }
    if (w === 'canon' && br === 2) { o.dmg *= 0.55; o.n = 3; }
    if (w === 'ballesta' && br === 1) { o.dmg *= 2.3; o.rate *= 0.55; }
    if (w === 'ballesta' && br === 2) { o.dmg *= 0.7; o.rate *= 1.6; o.n += 1; }
    if (w === 'luz' && br === 2) { o.dmg *= 2; o.R *= 0.8; }
    // Forma final (nivel 6, máximo): cada rama gana un efecto extra
    if (br && lv >= COSTA.maxLv) {
      if (w === 'canon' && br === 1) o.R = 36;
      if (w === 'canon' && br === 2) o.n = 5;
      if (w === 'ballesta' && br === 2) o.n += 1;
      if (w === 'mortero' && br === 1) o.R *= 1.2;
      if (w === 'luz' && br === 2) o.n += 1;
    }
    return o;
  }
  /** Multiplicador de un arma contra una criatura (la Escorpión no sufre contra blindados). */
  weakMul(w: WeaponId, br: number, e: Enemy) {
    const k = e.type === 'megagun' ? MEGA_KIND[MEGA.guns[e.gun!.i].k] : e.bp ? EPIC[PART_KIND[e.bp.kind]].part : e.kr && e.kr.kind !== 'kraken' ? EPIC[e.kr.kind].body : costaKind(e.type);
    if (w === 'ballesta' && br === 1 && k === 'armor') return 1.1;
    return WEAK[w][k];
  }
  /** Daño de un arma de la Costa, con aviso de "eficaz" o "resiste" y números de daño. */
  private hitW(e: Enemy, d: number, w: WeaponId, br: number, crit: boolean, show = true) {
    const m = this.weakMul(w, br, e), dealt = this.damage(e, d * m, w === 'ballesta' && br === 1, w === 'luz' ? 'area' : 'turret');
    if (show && dealt > 0.5) {
      const big = crit || m > 1.2;
      this.text(e.x + (Math.random() - 0.5) * 10, e.y - 12, Math.round(dealt) + (crit ? '!' : ''), m > 1.2 ? '#ffe27a' : m < 0.8 ? '#9aa3b2' : '#e6fbff', big, big ? 0.7 : 0.45);
    }
    const sl = this.slots.find(s => s.w === w);
    if (sl && this.t - sl.say > 3 && (m > 1.2 || m < 0.6) && !e.dead) {
      sl.say = this.t;
      this.text(e.x, e.y - 26, m > 1.2 ? t('¡EFICAZ!') : t('RESISTE'), m > 1.2 ? '#ffe27a' : '#9aa3b2', true, 0.9);
    }
    return dealt;
  }

  /* ---------- Modo Costa: oleadas planeadas, adelantar y Andanada ---------- */
  /** Planea la oleada w de la Costa (lo que viene y por dónde entra) con su propia semilla. */
  private costaPlan(w: number) {
    const kw = this.wave, kr = this.wr;
    this.wave = w; this.wr = mulberry(this.seed + w * 7919 + 13);
    const n = Math.floor(5 + w * 1.5), q: EType[] = [];
    // Desde la oleada 3, cada oleada trae mayoría de una clase: obliga a tener armas variadas
    const kinds: CostaKind[] = ['armor', 'fast', 'swarm'];
    const theme: CostaKind | null = w >= 3 && w !== this.lastWave && !MEGA.waves.includes(w) ? kinds[(w + Math.floor(this.wr() * 3)) % 3] : null;
    const one = (): EType => {
      if (theme && this.wr() < 0.7) { const pool = KIND_POOL[theme].filter(ty => ty !== 'pirate' || w >= 2); return pool[Math.floor(this.wr() * pool.length)] as EType; }
      return this.pick();
    };
    if (w === this.lastWave) { q.push('boss'); for (let i = 0; i < Math.floor(n / 10); i++) q.push(one()); }
    else for (let i = 0; i < n; i++) q.push(one());
    // La oleada del mega barco es solo para él (los barquitos llegan muy de vez en cuando, ver megaUpdate)
    if (MEGA.waves.includes(w)) { q.length = 0; q.push('mega'); }
    const xs = q.map(() => (this.wr() * 2 - 1) * (COSTA.half + 25));
    const rng = this.wr;
    this.wave = kw; this.wr = kr;
    return { w, q, xs, rng, theme };
  }
  /** Lo que trae la próxima oleada, por clase (para el aviso entre oleadas). */
  get costaPreview() {
    if (this.mode !== 'costa' || !this.plan || this.state !== 'pause') return null;
    const c = { armor: 0, fast: 0, swarm: 0 } as Record<'armor' | 'fast' | 'swarm', number>;
    const types = { armor: {}, fast: {}, swarm: {} } as Record<'armor' | 'fast' | 'swarm', Record<string, number>>;
    for (const ty of this.plan.q) { const k = costaKind(ty); c[k] += ty === 'sardine' ? 4 : 1; types[k][ty] = (types[k][ty] || 0) + 1; }
    return { w: this.plan.w, c, types, theme: this.plan.theme, boss: this.plan.q.includes('boss') || this.plan.q.includes('captain') || this.plan.q.includes('mega') };
  }
  /** Por dónde van a salir las próximas criaturas (flechas arriba de la pantalla). */
  get costaArrows(): { x: number; k: 'armor' | 'fast' | 'swarm' }[] {
    if (this.mode !== 'costa') return [];
    if (this.state === 'pause' && this.plan) return this.plan.xs.slice(0, 4).map((x, i) => ({ x, k: costaKind(this.plan!.q[i]) }));
    if (this.state === 'spawn') return this.costaXs.slice(0, 3).map((x, i) => ({ x, k: costaKind(this.queue[i]) }));
    return [];
  }
  /** Perlas que da adelantar la oleada ahora. */
  get earlyBonus() { return this.mode === 'costa' && this.state === 'pause' && this.wave >= 1 ? Math.ceil(Math.max(0, this.pauseT - 0.3) * COSTA.early * (1 + this.wave * 0.15)) : 0; }
  /** ¡Que vengan!: empieza la oleada ya y paga por el tiempo que no se usó. */
  callEarly() {
    if (this.mode !== 'costa' || this.state !== 'pause' || this.over || this.pauseT <= 0.3) return 0;
    const b = this.earlyBonus;
    if (b > 0) { this.gain(b); this.text(0, -95, '+' + b + L(' perlas por valentía', ' pearls for bravery'), '#ffe27a', true, 1.2); }
    this.pauseT = 0;
    this.emit('early');
    return b;
  }
  /** Andanada: todas las armas (menos las luces) disparan a la vez al punto tocado. */
  volley(x: number, y: number) {
    if (this.mode !== 'costa' || this.over || this.volleyCd > 0) return false;
    const guns = this.slots.filter(s => s.open && s.w && s.w !== 'luz');
    if (!guns.length) return false;
    guns.forEach((s, i) => {
      const W = this.weaponStat(s.w!, s.lv, s.br), d = W.dmg * W.n * COSTA.volleyDmg * (s.w === 'ballesta' ? 1.3 : 1);
      const jx = (Math.random() - 0.5) * 36, jy = (Math.random() - 0.5) * 22;
      const fly = 0.55 + Math.hypot(x - s.x, y) / 900;
      this.shells.push({ sx: s.x, sy: COSTA.gunY, tx: x + jx, ty: y + jy, t: -i * 0.09, max: fly, R: 34, d, kind: 'volley' });
      s.fire = 0.22; s.aim = Math.atan2(y - COSTA.gunY, x - s.x);
      this.fx.push({ kind: 'cannon', x: s.x, y: COSTA.gunY, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '', r: 14, h: s.aim });
    });
    this.volleyCd = COSTA.volleyCd;
    this.shake = Math.max(this.shake, 0.12);
    this.emit('volley');
    return true;
  }

  get allTurrets() { return this.lv.tA > 0 && this.lv.tR > 0 && this.lv.tN > 0; }

  cycleAim() {
    const i = AIMS.findIndex(a => a.id === this.aim);
    this.aim = AIMS[(i + 1) % AIMS.length].id;
  }

  /* ---------- Cartas ---------- */
  private dealCards() {
    const r = mulberry(this.seed * 7 + this.wave * 13 + (this.perm.reroll || 0) * 0 + this.rerollCount * 101);
    const n = this.perm.cards ? 4 : 3;
    const pool = BLESSINGS.filter(b => this.bl[b.id] < b.max);
    const out: Blessing[] = [];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    this.cardOpts = out;
  }
  private rerollCount = 0;

  reroll() {
    if (this.state !== 'cards' || this.rerolls <= 0) return false;
    this.rerolls--;
    this.rerollCount++;
    this.dealCards();
    return true;
  }

  pickCard(id: string) {
    if (this.state !== 'cards') return;
    const b = BLESSINGS.find(x => x.id === id);
    if (!b) return;
    this.bl[id]++;
    this.cards++;
    if (id === 'cofre') {
      const p = 40 + this.wave * 14;
      this.gain(p);
      this.text(0, -95, '+' + p + L(' perlas', ' pearls'), '#8fe9ff', true, 1.4);
    }
    this.refresh();
    if (id === 'escudo') this.shield = this.st.bar;
    this.cardOpts = [];
    this.state = 'pause';
    this.pauseT = 0.8;
  }

  /** Lección del Destello (nivel 1-2): una manada de cangrejos flojos rodea el faro. */
  lessonSwarm(n = 14) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.2, R = 175 + (i % 2) * 22;
      const e = this.make('crab', Math.cos(a) * R, Math.sin(a) * R);
      e.hp = e.max = Math.min(e.max, this.st.dmg * 3.5); e.dmg *= 0.5; // un Destello se los lleva
      this.waveTotal++;
    }
    this.text(0, -130, t('¡UNA MANADA!'), '#ffb35c', true, 1.8);
    this.emit('enrage');
  }

  useFlash() {
    if (this.preparing || this.over || this.flashCd > 0 || this.state === 'cards') return false;
    this.flashCd = this.st.fcd;
    this.flashes++;
    this.frozen = 0;
    for (const sl of this.slots) sl.ice = 0; // el Destello derrite el hielo
    // ...quema el kelp cercano y deja a la vista a los dragones de algas
    for (const k of this.kelp) if (!k.burn && Math.hypot(k.x, k.y) < 260) this.burnKelp(k, true);
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x, e.y);
      if (d > 240) continue;
      this.damage(e, this.st.dmg * 4 * (e.type === 'boss' ? 0.4 : 1), true, 'area');
      if (e.type === 'seal') e.under = false;
      if (e.camo) this.reveal(e);
      e.stun = e.type === 'boss' ? 0.6 : 1.6;
      if (d > 1 && e.type !== 'boss') { if (this.mode === 'costa') e.y -= 28; else { e.x += (e.x / d) * 28; e.y += (e.y / d) * 28; } }
    }
    this.fx.push({ kind: 'nova', x: 0, y: 0, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#fff3b0' });
    this.shake = Math.max(this.shake, 0.18);
    this.emit('flash');
    return true;
  }

  /** Posición de una bola de fuego (en el aire describe un arco). */
  fireballPos(f: Fireball) {
    const k = f.t / f.max;
    return { x: f.sx + (f.tx - f.sx) * k, y: f.sy + (f.ty - f.sy) * k, h: Math.sin(k * Math.PI) * 55 };
  }

  /** El jugador toca el mar en (x, y): apaga bolas de fuego o golpea a la criatura más cercana. */
  tapAt(x: number, y: number): 'hit' | 'ball' | 'miss' | 'empty' | 'pickup' {
    if (this.preparing) return 'empty';
    if (this.over || this.state === 'cards') return 'miss';
    for (const p of this.pickups) {
      if ((p.x - x) ** 2 + (p.y - y) ** 2 < 26 * 26) { this.collect(p); return 'pickup'; }
    }
    // Ojo de la Tormenta: tocar un rayo marcado lo desvía (antes de que caiga)
    for (const m of this.marks) if (m.t > 0.15 && (m.x - x) ** 2 + (m.y - y) ** 2 < (m.r + 6) ** 2 && this.taps >= 1) {
      this.taps -= 1; this.tapsUsed++; m.t = -1;
      this.burst(m.x, m.y, '#cfd8ff', 12, 100);
      this.text(m.x, m.y - 12, t('¡RAYO DESVIADO!'), '#cfd8ff', false, 0.8);
      this.emit('tap');
      return 'ball';
    }
    // Bosque de los Naufragios: tocar un banco de kelp lo quema (si no hay una criatura justo ahí, la del toque sigue abajo)
    for (const k of this.kelp) if (!k.burn && (k.x - x) ** 2 + (k.y - y) ** 2 < k.r * k.r) this.burnKelp(k, false);
    // Travesía: tocar una mina la hace estallar (sirve para llevarse criaturas de paso)
    if (this.tv) for (const o of this.tv.obst) if (o.kind === 'mina' && !o.gone && (o.x - x) ** 2 + (o.y - y) ** 2 < 26 * 26) { this.mineBoom(o, false); return 'hit'; }
    for (const f of this.fireballs) {
      const p = this.fireballPos(f);
      if ((p.x - x) ** 2 + (p.y - p.h - y) ** 2 < 22 * 22) {
        f.gone = true;
        this.burst(p.x, p.y - p.h, '#ffb35c', 10, 90);
        this.text(p.x, p.y - p.h - 8, f.ball ? t('¡DESVIADO!') : t('¡APAGADA!'), '#ffd2a0', false, 0.7);
        this.emit('tap');
        return 'ball';
      }
    }
    let best: Enemy | null = null, bd = Infinity;
    for (const e of this.enemies) {
      if (e.dead || ((e.type === 'megagun' || e.type === 'mega' || e.type === 'tentacle' || e.type === 'bpart' || e.type === 'capgun' || !!e.cap || !!e.kr) && this.hidden(e))) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < e.r + (e.type === 'boss' ? 8 : 16) && d < bd) { bd = d; best = e; }
    }
    if (!best) {
      this.fx.push({ kind: 'tap', x, y, vx: 0, vy: 0, t: 0.3, max: 0.3, c: 'rgba(220,240,255,.5)', r: 6 });
      this.emit('tapmiss');
      return 'miss';
    }
    if (this.taps < 1) {
      this.fx.push({ kind: 'tap', x, y, vx: 0, vy: 0, t: 0.3, max: 0.3, c: 'rgba(255,120,120,.6)', r: 6 });
      this.emit('tapmiss');
      return 'empty';
    }
    this.taps -= 1;
    this.tapsUsed++;
    const e = best;
    if (e.type === 'narwhal' && e.mode === 1) {
      e.mode = 0; e.chargeT = 0; e.stun = 1.6;
      this.text(e.x, e.y - 16, t('¡ATURDIDO!'), '#fff3b0', true, 0.8);
    }
    if (e.type === 'seal' && e.under) { e.under = false; e.phase = 2.2; e.stun = Math.max(e.stun, 0.8); }
    if (e.camo) this.reveal(e);
    if (e.type === 'ray' && e.mode === 1) { e.mode = 3; e.stun = 1.4; this.text(e.x, e.y - 16, t('¡ATURDIDA!'), '#fff3b0', true, 0.8); }
    const dealt = this.damage(e, this.st.tap, true, 'tap');
    this.fx.push({ kind: 'tap', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '#ffffff', r: e.r });
    this.burst(e.x, e.y, '#e6fbff', 5, 70);
    if (dealt > 0 && !e.dead) this.text(e.x + 8, e.y - 12, String(Math.round(dealt)), '#e6fbff', false, 0.5);
    this.emit('tap');
    return 'hit';
  }

  private gain(n: number) {
    n = Math.max(0, Math.round(n));
    this.pearls += n;
    this.pearlsEarned += n;
  }

  /** Se rindió desde la pausa: sin animación de derrota. */
  quit = false;
  abandon() { if (!this.over) { this.revived = true; this.quit = true; this.gameOver(); } }
  /** Asedio: extra de vida de los barcos en las últimas oleadas. */
  private siegeLate() { return 1 + SIEGE.late * Math.max(0, this.wave - SIEGE.lateFrom); }

  /* ---------- Oleadas ---------- */
  private startWave() {
    const w = this.wave, boss = this.level ? this.level.boss && w === this.lastWave : this.mode === 'asedio' || this.mode === 'costa' ? w === this.lastWave : this.mode === 'endless' ? w % 10 === 0 : w % 10 === 0 && this.mode !== 'travesia';
    this.wr = mulberry(this.seed + w * 7919);
    const R = this.wr;
    this.mod = null;
    this.retune(w, !!boss);
    this.visit = 0;
    // Travesía: el viaje largo no hace las oleadas más grandes ni más raras que el corto de antes (ver scale())
    const ew = this.mode === 'travesia' ? 1 + (w - 1) * 2600 / MODE_RULES.travesia.total : w;
    const megaWave = this.mode === 'costa' && MEGA.waves.includes(w);
    if (!boss && !megaWave && ew >= 6 && (ew >= 15 || R() < 0.45)) {
      const pool = MODS.filter(m => (!m.good || R() < 0.35) && (ew >= 11 || m.id !== 'marea'));
      this.mod = pool[Math.floor(R() * pool.length)];
    }
    // Cada mundo trae oleadas un poco más grandes
    let n = Math.floor((5 + ew * 1.5) * (1 + 0.1 * this.zoneIndex));
    if (this.mod?.id === 'marea') n = Math.floor(n * 1.4);
    const q: EType[] = [];
    if (boss) { q.push(this.mode === 'asedio' ? 'captain' : 'boss'); for (let i = 0; i < Math.floor(n / (this.hunt ? 8 : this.mode === 'asedio' ? 3 : 10)); i++) q.push(this.pick()); }
    else for (let i = 0; i < n; i++) q.push(this.pick());
    if (this.mode === 'costa' && MEGA.waves.includes(w)) q.push('mega');
    if (this.trial) {
      // Prueba del faro: la criatura de la meta aparece mucho; la última oleada trae al mini jefe o al jefe
      const T = this.trial;
      for (let i = 0; i < q.length; i++) if (q[i] !== 'boss' && R() < 0.38) q[i] = T.type;
      if (boss && T.boss === 'mini') { const bi = q.indexOf('boss'); if (bi >= 0) q[bi] = T.type; this.miniPending = 1; }
    }
    this.current = R() * Math.PI * 2;
    if (this.mode === 'costa') {
      // La Costa usa la oleada ya planeada (la misma que mostró el aviso)
      const p = this.plan && this.plan.w === w ? this.plan : this.costaPlan(w);
      q.length = 0; q.push(...p.q);
      this.costaXs = [...p.xs];
      this.plan = w < this.lastWave ? this.costaPlan(w + 1) : null;
      this.wr = p.rng;
    }
    if (this.zone.mech === 'kelp' && this.mode !== 'travesia') this.growKelp(w);
    this.queue = q;
    // Visita a mitad de oleada: cada 3 oleadas (desde la 6) sale un tentáculo del abismo (2 desde la 18) y hay que hundirlo
    if (!boss && !megaWave && this.visitOn() && w >= 6 && w % 3 === 0) { this.visit = w >= 18 ? 2 : 1; this.visitAt = Math.floor(q.length * 0.5); }
    this.waveTotal = q.reduce((s, t) => s + (t === 'sardine' ? 4 : 1), 0);
    this.waveDone = 0;
    this.spawnT = 0.4;
    this.state = 'spawn';
    this.shield = this.st.bar;
    this.emit(boss ? 'boss' : 'wave', w);
  }

  get zoneIndex() { return Math.max(0, ZONES.findIndex(z => z.id === this.zone.id)); }

  private pick(): EType {
    // Asedio: mitad piratas, mitad monstruos
    if ((this.mode === 'asedio' || this.mode === 'costa') && this.wr() < 0.5) return this.wave >= 2 && this.wr() < 0.4 ? 'pirate' : 'raider';
    // Travesía: barcos enemigos que te persiguen y te cañonean
    if (this.mode === 'travesia' && this.wr() < 0.3) return this.wave >= 3 && this.wr() < 0.45 ? 'pirate' : 'raider';
    const zi = this.zoneIndex;
    const opts: [EType, number][] = [];
    for (const [type, minW, wt, home] of TABLE) {
      if (home > zi) continue;
      const from = home === zi || home === 0 ? minW : Math.max(2, minW - 3);
      if (this.wave >= from) opts.push([type, home === zi && home > 0 ? wt * 1.3 : wt]);
    }
    let r = this.wr() * opts.reduce((s, o) => s + o[1], 0);
    for (const o of opts) { r -= o[1]; if (r <= 0) return o[0]; }
    return 'crab';
  }

  private scale() {
    // Travesía: el viaje largo (5200) sube la fuerza al mismo ritmo por distancia que el corto de antes (2600)
    const w = this.mode === 'travesia' ? 1 + (this.wave - 1) * 2600 / MODE_RULES.travesia.total : this.wave;
    let hs = Math.pow(1.075, w - 1) * Math.pow(1.065, Math.max(0, w - 10)) * Math.pow(1.03, Math.max(0, w - 20)) * this.zone.hp;
    if (this.mod?.id === 'caparazon') hs *= 1.35;
    if (this.tvStorm) hs *= TV_STORM.hp;
    // Campaña: tramos cortos sin la pausa de los jefes cada 10 oleadas, un poco más suaves
    if (this.level) {
      hs *= 0.8;
      // Rampa dentro de cada mundo: los niveles intermedios también exigen (el 1 de la Bahía queda igual)
      const n = this.level.n, R = +(globalThis.process?.env?.RAMP ?? 0.04);
      hs *= 1 + R * Math.min(7, n - 1);
      // Los primeros 3 niveles de la Bahía son la entrada al juego: sin la dificultad extra global
      if (this.level.zi === 0 && n <= 3) hs /= DIFFICULTY.hp;
    }
    if (this.gear?.prov === 'brea') hs *= 0.88;
    // Asedio y Travesía: la vida sube hasta ×(1+hp) al final, con curva cuadrática (balance: npm run sim:modes)
    if (this.mode === 'asedio') hs *= 1.1 * (1 + MODE_RULES.asedio.hp * Math.pow(Math.min(1, (w - 1) / (MODE_RULES.asedio.waves - 1)), 2));
    if (this.mode === 'travesia') hs *= 1.2 * (1 + MODE_RULES.travesia.hp * Math.pow(Math.min(1, this.voyage / MODE_RULES.travesia.total), 2));
    // Costa: cada mundo pesa menos que en la campaña (la muralla no se mueve; balance con ZI=… npm run sim:costa)
    const cw = this.mode === 'costa' ? COSTA_WORLD : 1;
    if (this.mode === 'costa') hs *= (1 + (this.zone.hp - 1) * cw) / this.zone.hp * (1 + COSTA.hp * Math.pow(Math.min(1, (w - 1) / 14), 2));
    const zd = this.mode === 'costa' ? 1 + (this.zone.dmg - 1) * cw : this.zone.dmg;
    // Travesía: se pega más fuerte (el barco esquiva, el faro no)
    const tvd = this.mode === 'travesia' ? +(globalThis.process?.env?.TVDMG ?? 1.23) : 1;
    return { hs: hs * DIFFICULTY.hp * this.adapt, ds: Math.pow(1.05, w - 1) * zd * DIFFICULTY.dmg * tvd * (1 + (this.adapt - 1) * 0.6) };
  }

  /** Hacia dónde va una criatura: al faro, o al barco de suministros si lo eligió y sigue cerca. */
  goal(e: Enemy) {
    const s = this.ship;
    if (e.toShip && s && this.mode === 'escolta' && (s.phase === 'in' || s.phase === 'dock')) return { x: s.x, y: s.y, ship: true };
    if (this.mode === 'costa') return { x: Math.max(-COSTA.half, Math.min(COSTA.half, e.x)), y: 0, ship: false };
    return { x: 0, y: 0, ship: false };
  }

  private make(type: EType, x: number, y: number, elite = false): Enemy {
    const p = P[type], { hs, ds } = this.scale(), w = this.wave;
    const hpMul = type === 'boss' ? Math.pow(1.15, w) * this.zone.hp * DIFFICULTY.hp : hs;
    const em = elite ? 3 : 1;
    const e: Enemy = {
      id: this.nid++, x, y, type, hp: p.hp * hpMul * em, max: p.hp * hpMul * em,
      spd: p.spd * (this.mod?.id === 'frenesi' ? 1.3 : 1) * (0.92 + Math.random() * 0.16),
      r: p.r * (elite ? 1.3 : 1), dmg: p.dmg * ds * (elite ? 1.5 : 1), rew: p.rew * (elite ? 3 : 1),
      stop: p.stop, atkRate: p.atk, atk: Math.random() * 0.5, armor: p.armor * (1 + w * 0.12),
      dead: false, wob: Math.random() * 6, stun: 0, hitT: 0, elite, age: 0, summonT: 5, enraged: false, wakeT: 0,
      slowT: 0, burn: 0, burnT: 0, chargeT: 0, lungeT: 0,
      shell: 0, shellMax: 0, phase: Math.random() * 3, under: false, mode: 0,
      hd: this.mode === 'costa' ? Math.PI / 2 : Math.atan2(-y, -x), toShip: this.mode === 'escolta' && type !== 'boss' && Math.random() < MODE_RULES.escolta.aggro,
    };
    if (type === 'lobster') e.shell = e.shellMax = e.max * 0.7;
    if (type === 'kelpdragon') e.camo = true;
    if (type === 'captain') { e.hp = e.max = p.hp * Math.pow(1.15, w) * this.zone.hp * (this.mode === 'asedio' ? SIEGE.capHp : 1); }
    if (this.mode === 'asedio' && type === 'pirate') {
      e.hp = e.max = e.max * SIEGE.shipHp * this.siegeLate(); e.dmg *= SIEGE.shipDmg; e.spd *= SIEGE.shipSpd; e.atkRate *= SIEGE.shipRate;
      e.route = this.lRoute(); [e.x, e.y] = e.route.pts[0];
      const [nx, ny] = e.route.pts[1]; e.hd = Math.atan2(ny - e.y, nx - e.x);
    }
    if (this.mode === 'asedio' && type === 'raider') e.hp = e.max = e.max * this.siegeLate();
    if (this.mode === 'asedio' && type === 'captain') {
      e.dmg *= SIEGE.capBall; e.atkRate *= SIEGE.capRate;
      e.cap = { side: 0, gap: 0, passes: 0, guns: SIEGE.guns };
      this.capPass(e);
      for (let i = 0; i < SIEGE.guns; i++) {
        const gn = this.make('capgun', e.x, e.y);
        gn.hp = gn.max = e.max * SIEGE.gunHp; gn.cg = { hull: e, i };
      }
      this.waveTotal += SIEGE.guns;
    }
    if (type === 'boss' && this.epicHere) {
      // Jefe épico: emerge frente a la muralla (Costa) o frente al faro (campaña), al norte
      const kind = this.epicKind(), costa = this.mode === 'costa';
      const cfg = kind === 'kraken' ? { r: KRAKEN.r, y: KRAKEN.stopY, hp: KRAKEN.hp, camp: KRAKEN.camp } : EPIC[kind];
      // En la campaña, un poco más chico y más cerca del faro para que se vea entero bajo la barra del jefe
      const cy = costa ? cfg.y : -Math.min(this.spawnR() * 0.56, 152) + (kind === 'serpiente' ? 34 : kind === 'hidra' || kind === 'tormenta' ? 24 : 0);
      e.hp = e.max = costa ? p.hp * hs * cfg.hp : e.max * cfg.camp * (this.mode === 'endless' ? EPIC_END : this.mode === 'aguante' ? EPIC_END * 0.35 : this.mode === 'prueba' ? EPIC_TRIAL : 1);
      e.r = costa ? cfg.r : cfg.r * (kind === 'serpiente' ? 0.62 : kind === 'hidra' ? 0.72 : kind === 'tormenta' ? 0.7 : 0.8); e.x = 0; e.y = cy; e.hd = Math.PI / 2; e.summonT = 9;
      e.kr = { kind, st: 'enter', t: 0, tent: 0.3, ram: kind === 'kraken' ? KRAKEN.ramEvery : EPIC[kind].ramEvery, hp0: 0, cut: 0, out: 0, cy, act: 4, at: 0, shell: 0, shellCd: EPX.shell.every, sub: 0, nx: EPX.dive.every, cov: 0, rg: [0, 0, 0], calm: 0, bar: EPX.storm.every * 0.5 };
    }
    if (this.miniPending > 0 && this.trial && type === this.trial.type) {
      // Mini jefe de la prueba: la misma criatura, enorme y mucho más dura
      this.miniPending--;
      e.mini = true; e.elite = true; e.hp = e.max = e.max * 9; e.r *= 1.6; e.dmg *= 2; e.rew *= 4; e.spd *= 0.8;
      if (type === 'lobster') e.shell = e.shellMax = e.max * 0.7;
    }
    this.enemies.push(e);
    this.fx.push({ kind: 'splash', x, y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#bfe8ff', r: e.r * 0.8 });
    return e;
  }

  /** Ruta en L alrededor del faro: entra por un borde, pasa por un costado, dobla en la esquina y sale por otro borde. */
  private lRoute(): Route {
    const [hw, hh] = this.viewHalf(), Rx = hw + 45, Ry = hh + 45, D = SIEGE.lane[0] + this.wr() * (SIEGE.lane[1] - SIEGE.lane[0]);
    const sx = this.wr() < 0.5 ? -1 : 1, sy = this.wr() < 0.5 ? -1 : 1;
    const a: [number, number] = [sx * D, -sy * Ry], c: [number, number] = [sx * D, sy * D], b: [number, number] = [-sx * Rx, sy * D];
    // la mitad entra por arriba/abajo y la otra mitad por los lados (la misma L al revés)
    return { pts: this.wr() < 0.5 ? [a, c, b] : [b, c, a], i: 1 };
  }
  /** Siguiente pasada del capitán: izquierda (abajo → arriba), arriba (izq. → der.), derecha (arriba → abajo), abajo (der. → izq.)… */
  private capPass(e: Enemy) {
    const [hw, hh] = this.viewHalf(), X = hw + 55, Y = hh + 55, D = SIEGE.capLane, k = e.cap!.side % 4;
    const P2: [number, number][][] = [[[-D, Y], [-D, -Y]], [[-X, -D], [X, -D]], [[D, -Y], [D, Y]], [[X, D], [-X, D]]];
    e.route = { pts: P2[k], i: 1 };
    [e.x, e.y] = P2[k][0];
    e.hd = Math.atan2(P2[k][1][1] - e.y, P2[k][1][0] - e.x);
  }
  /** Avanza por su ruta; devuelve true cuando la terminó. */
  private followRoute(e: Enemy, dt: number) {
    const r = e.route!, [tx, ty] = r.pts[r.i];
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
    const s = e.spd * dt * (e.slowT > 0 ? 0.5 : 1);
    if (d <= s) { e.x = tx; e.y = ty; r.i++; return r.i >= r.pts.length; }
    e.x += dx / d * s; e.y += dy / d * s;
    // gira de a poco hacia su rumbo
    const want = Math.atan2(dy, dx); let dh = want - e.hd;
    while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    e.hd += dh * Math.min(1, dt * 3);
    e.wakeT -= dt;
    if (e.wakeT <= 0) { e.wakeT = 0.35; this.fx.push({ kind: 'wake', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '', r: e.r }); }
    return false;
  }
  /** Cañonazo hacia el faro desde un barco que pasa (solo si está al alcance del faro: así siempre se le puede responder). */
  private broadside(e: Enemy, shots: number) {
    const tg = this.goal(e);
    if (Math.hypot(e.x - tg.x, e.y - tg.y) > Math.max(200, this.range) + 10) return false;
    for (let i = 0; i < shots; i++) {
      const sp = (i - (shots - 1) / 2) * 16;
      this.fireballs.push({ sx: e.x, sy: e.y, tx: tg.x + sp, ty: tg.y - 10 + Math.abs(sp) * 0.3, t: -i * 0.12, max: 1.6, d: e.dmg, ball: true, toShip: false });
    }
    this.fx.push({ kind: 'cannon', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '', r: e.r, h: Math.atan2(tg.y - e.y, tg.x - e.x) });
    this.emit('cannon');
    e.lungeT = 0.24;
    return true;
  }
  /** Barco pirata del Asedio: recorre su L disparando; si sale de la pantalla, escapa y vuelve con otro. */
  private siegeShip(e: Enemy, dt: number) {
    e.atk -= dt * (e.slowT > 0 ? 0.6 : 1); e.lungeT = Math.max(0, e.lungeT - dt);
    if (e.atk <= 0 && this.broadside(e, 1)) e.atk = e.atkRate;
    if (!this.followRoute(e, dt)) return;
    e.dead = true; this.escaped++;
    this.siegeBack.push({ t: SIEGE.back, n: 2 });
    this.waveTotal++;
    this.text(0, -120, t('¡UN BARCO ESCAPÓ!'), '#ffb35c', true, 1.4);
    this.text(0, -98, t('Volverá con refuerzos'), '#ffd9a0', false, 1.4);
    this.emit('escape');
  }
  /** Barcos que escaparon: vuelven (con uno más) por otra ruta. */
  private siegeReturns(dt: number) {
    for (const b of this.siegeBack) b.t -= dt;
    const ready = this.siegeBack.filter(b => b.t <= 0);
    if (!ready.length) return;
    let alive = this.enemies.filter(e => !e.dead && e.type === 'pirate').length;
    for (const b of ready) {
      while (b.n > 0 && alive < SIEGE.maxShips) { this.make('pirate', 0, 0); b.n--; alive++; b.t = 1.2; }
      if (b.n > 0) b.t = 2;
    }
    this.siegeBack = this.siegeBack.filter(b => b.n > 0);
  }
  /** Capitán del Asedio: pasa por un lado cerca del faro disparando, desaparece y vuelve por el siguiente lado. */
  private captainUpdate(e: Enemy, dt: number) {
    const c = e.cap!;
    if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) { this.capPass(e); this.text(0, -140, t('¡VUELVE EL CAPITÁN!'), '#ff8a5c', true, 1.2); this.emit('caphorn'); } return; }
    e.atk -= dt * (e.slowT > 0 ? 0.6 : 1); e.lungeT = Math.max(0, e.lungeT - dt);
    // el cañón de proa no se puede destruir; los del costado suman una bala cada uno
    if (e.atk <= 0 && this.broadside(e, 1 + c.guns)) {
      e.atk = e.atkRate;
      if (this.wr() < 0.3) { this.make('raider', e.x, e.y); this.waveTotal++; }
    }
    if (this.followRoute(e, dt)) {
      c.passes++; c.side++; c.gap = SIEGE.capGap;
      e.x = e.y = 99999;
    }
  }
  private capGunUpdate(e: Enemy) {
    const h = e.cg!.hull;
    if (h.dead) { e.dead = true; this.waveDone++; return; }
    const [f, sd] = SIEGE.gunAt[e.cg!.i], c = Math.cos(h.hd), sn = Math.sin(h.hd);
    e.x = h.x + (c * f - sn * sd) * h.r; e.y = h.y + (sn * f + c * sd) * h.r;
    e.hd = h.hd + (sd > 0 ? Math.PI / 2 : -Math.PI / 2);
  }
  private killCapGun(e: Enemy) {
    const h = e.cg!.hull;
    if (h.cap) h.cap.guns = Math.max(0, h.cap.guns - 1);
    this.waveDone++;
    const pr = Math.max(1, Math.round(e.rew * this.st.pk * (1 + 0.06 * (this.wave - 1))));
    this.gain(pr); this.kills++;
    this.text(e.x, e.y - 10, '+' + pr, '#8fe9ff');
    this.fx.push({ kind: 'boom', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#ffb35c', r: 30 });
    this.burst(e.x, e.y, '#ff9a3d', 14, 120); this.burst(e.x, e.y, '#3a3a40', 8, 70);
    this.shake = Math.max(this.shake, 0.2);
    this.emit('megabreak');
    this.text(h.x, h.y - h.r - 26, h.cap?.guns ? t('¡CAÑÓN DESTRUIDO!') : t('¡Solo le queda el cañón de proa!'), '#ffe27a', true, 1.3);
  }

  private spawn(type: EType) {
    const R = this.spawnR();
    const a = this.mode === 'travesia' ? -Math.PI / 2 + (this.wr() - 0.5) * 2.4
      : this.mod?.id === 'corriente' ? this.current + (this.wr() - 0.5) * 1.4 : this.wr() * Math.PI * 2;
    let x = Math.cos(a) * R, y = Math.sin(a) * R;
    if (this.tv) {
      // Travesía: entran por arriba de la pantalla y a veces por los lados
      const [hw, hh] = this.tvHalf(), tv = this.tv;
      if (this.wr() < 0.22) { x = (this.wr() < 0.5 ? -1 : 1) * (hw + 40) - tv.sx; y = this.tvDir * (this.wr() * 0.6 - 0.75) * hh - tv.sy; }
      else { x = (this.wr() - 0.5) * 1.8 * hw - tv.sx; y = this.tvDir * (-hh - 45) - tv.sy; }
      // Llegan en grupitos: más presión mientras esquivas
      // Fuerte pirata: la mitad de lo que sale son barcos piratas
      if (this.tvLeg?.kind === 'fuerte' && type !== 'boss' && this.wr() < 0.5) type = this.wr() < 0.65 ? 'pirate' : 'raider';
      if (type !== 'boss' && this.tvLeg?.kind !== 'calma' && this.wr() < ROUTE.pack + (this.tvStorm ? TV_STORM.pack : 0)) { const t2 = this.pick(); this.make(t2, x + (this.wr() - 0.5) * 60, y - 30); this.waveTotal++; }
    }
    if (this.mode === 'costa') { x = this.costaXs.length ? this.costaXs.shift()! : (this.wr() * 2 - 1) * (COSTA.half + 25); y = -R * 1.1; }
    if (type === 'mega') { this.spawnMega(); return; }
    // Con un jefe épico en el mar, las criaturas emergen delante de él, como si las llamara, y van hacia lo que defiendes
    const bo = type === 'boss' || type === 'captain' ? null : this.enemies.find(o => !o.dead && o.kr && o.kr.st !== 'enter');
    if (bo) { x = bo.x + (this.wr() - 0.5) * bo.r * 1.5; y = bo.y + bo.r * 0.6; }
    if (type === 'sardine') {
      for (let i = 0; i < 4; i++) this.make('sardine', x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 30);
      return;
    }
    if (!this.seenRun.has(type) && CREATURES.some(c => c.id === type)) {
      this.seenRun.add(type);
      this.emit('newtype', CREATURES.findIndex(c => c.id === type));
    }
    const elite = type !== 'boss' && this.wave >= 12 && this.wr() < 0.06 + (this.wave - 12) * 0.004;
    if (elite) this.emit('elite');
    this.make(type, x, y, elite);
  }

  private burst(x: number, y: number, c: string, n: number, sp = 90) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random());
      this.fx.push({ kind: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.55, max: 0.55, c });
    }
  }

  /** Golpe a un barco: astillas de madera, humo y, si el golpe fue fuerte, una chispa de fuego. */
  private shipHit(e: Enemy, d: number) {
    const n = e.type === 'raider' ? 2 : 4;
    for (let i = 0; i < n; i++) this.fx.push({ kind: 'chip', x: e.x + (Math.random() - 0.5) * e.r, y: e.y - e.r * 0.3, vx: (Math.random() - 0.5) * 110, vy: -50 - Math.random() * 80, t: 0.55, max: 0.55, c: Math.random() < 0.5 ? '#8a5a34' : '#c49a64' });
    this.fx.push({ kind: 'smoke', x: e.x + (Math.random() - 0.5) * e.r * 0.8, y: e.y - e.r * 0.4, vx: (Math.random() - 0.5) * 12, vy: -16, t: 0.9, max: 0.9, c: '', r: 3 + e.r * 0.15 });
    if (d > e.max * 0.06) this.fx.push({ kind: 'boom', x: e.x + (Math.random() - 0.5) * e.r * 0.6, y: e.y - e.r * 0.2, vx: 0, vy: 0, t: 0.3, max: 0.3, c: '', r: 8 + e.r * 0.4 });
    this.emit('shiphit');
  }
  /** Barco hundido: estalla, se inclina y se va al fondo. */
  private wreck(e: Enemy) {
    const big = e.type === 'captain';
    const T = big ? 3.4 : e.type === 'raider' ? 1.3 : 2.1;
    this.fx.push({ kind: 'wreck', x: e.x, y: e.y, vx: 0, vy: 0, t: T, max: T, c: big ? 'big' : '', r: e.r, et: e.type, h: e.hd });
    this.fx.push({ kind: 'boom', x: e.x, y: e.y - e.r * 0.3, vx: 0, vy: 0, t: 0.55, max: 0.55, c: '', r: e.r * (big ? 2.4 : 1.8) });
    this.burst(e.x, e.y, '#8a5a34', big ? 26 : 12, big ? 150 : 110);
    for (let i = 0; i < (big ? 10 : 5); i++) this.fx.push({ kind: 'smoke', x: e.x + (Math.random() - 0.5) * e.r * 1.4, y: e.y - e.r * 0.3, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, t: 1.4, max: 1.4, c: '', r: 4 + e.r * 0.2 });
    if (big) { this.shake = Math.max(this.shake, 0.6); this.text(e.x, e.y - e.r - 24, t('¡CAPITÁN HUNDIDO!'), '#ffe27a', true, 2.2); }
    else if (e.type === 'pirate') this.shake = Math.max(this.shake, 0.18);
    if (e.type !== 'raider') this.emit('wreck', big ? 1 : 0);
  }

  /* ---------- Fin de partida: animación (solo visual; main.ts la usa después de gameOver) ---------- */
  /** Dónde ocurre la derrota: el barco de suministros, la muralla o el faro. */
  deathPoint() {
    if (this.mode === 'escolta' && this.ship && this.ship.hp <= 0) return { x: this.ship.x, y: this.ship.y };
    if (this.mode === 'costa') return { x: 0, y: 0 };
    return { x: 0, y: -20 };
  }
  /** Una explosión de la secuencia de derrota (i = número de explosión). */
  deathBlast(i: number) {
    const p = this.deathPoint(), costa = this.mode === 'costa';
    const x = p.x + (costa ? (Math.random() - 0.5) * 300 : (Math.random() - 0.5) * 26), y = p.y + (costa ? -4 - Math.random() * 10 : (Math.random() - 0.5) * 40);
    this.fx.push({ kind: 'boom', x, y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '', r: 34 + i * 6 });
    this.burst(x, y, i % 2 ? '#ffb35c' : '#ff7a3d', 16, 140);
    for (let k = 0; k < 8; k++) this.fx.push({ kind: 'chip', x, y, vx: (Math.random() - 0.5) * 160, vy: -80 - Math.random() * 120, t: 0.9, max: 0.9, c: costa ? (Math.random() < 0.5 ? '#8a909c' : '#5d6370') : (Math.random() < 0.5 ? '#e9e2d0' : '#b0362c') });
    for (let k = 0; k < 4; k++) this.fx.push({ kind: 'smoke', x: x + (Math.random() - 0.5) * 20, y, vx: (Math.random() - 0.5) * 24, vy: -24 - Math.random() * 16, t: 1.8, max: 1.8, c: '', r: 7 });
    this.shake = Math.max(this.shake, 0.45);
  }
  /** Las criaturas y los barcos no se atraviesan: si se tocan, se empujan (el más pesado se mueve menos)
   *  y siguen hacia su objetivo rodeándose. Las piezas pegadas a un jefe, las que van bajo el agua y la medusa
   *  fantasma no chocan; el mega barco, los jefes épicos y el capitán no se dejan mover. */
  private separate() {
    const list = this.enemies.filter(e => !e.dead && e.type !== 'megagun' && e.type !== 'capgun' && e.type !== 'tentacle' && e.type !== 'bpart'
      && !(e.type === 'seal' && e.under) && !this.phased(e) && !(e.cap && e.cap.gap > 0) && !(e.kr && e.kr.sub > 0));
    const n = list.length;
    if (n < 2) return;
    const fixed = (e: Enemy) => e.type === 'mega' || !!e.kr || e.type === 'captain';
    const size = (e: Enemy) => e.type === 'mega' ? MEGA.L * 0.3 : e.r * (SHIP_TYPES.has(e.type) ? 1 : 0.8);
    for (let i = 0; i < n; i++) {
      const a = list[i], ra = size(a), fa = fixed(a);
      for (let j = i + 1; j < n; j++) {
        const b = list[j], fb = fixed(b);
        if (fa && fb) continue;
        const min = ra + size(b), dx = b.x - a.x, dy = b.y - a.y;
        if (Math.abs(dx) >= min || Math.abs(dy) >= min) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        const d = Math.sqrt(d2) || 0.01, ov = (min - d) * 0.5;
        // si están justo encima, se separan de lado
        const ux = d > 0.02 ? dx / d : Math.cos(a.id + b.id), uy = d > 0.02 ? dy / d : Math.sin(a.id + b.id);
        const ma = fa ? 1e9 : a.r * a.r, mb = fb ? 1e9 : b.r * b.r, ka = mb / (ma + mb), kb = ma / (ma + mb);
        // y un empujoncito de lado, para que el de atrás rodee al de adelante en vez de quedarse trabado
        const sg = (a.id + b.id) % 2 ? 0.35 : -0.35, tx = -uy * sg * ov, ty = ux * sg * ov;
        a.x -= ux * ov * ka - tx * ka; a.y -= uy * ov * ka - ty * ka;
        b.x += ux * ov * kb + tx * kb; b.y += uy * ov * kb + ty * kb;
      }
    }
    // En la Costa nadie queda empujado detrás de la muralla
    if (this.mode === 'costa') for (const e of list) if (e.y > -10 && !e.kr && e.type !== 'mega') e.y = -10;
  }
  /** Avanza solo los efectos (después de terminar la partida, para las animaciones finales). */
  tickFx(dt: number) {
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 1.4);
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.stepFx(dt);
  }
  private stepFx(dt: number) {
    for (const f of this.fx) {
      f.t -= dt;
      if (f.kind === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94; }
      else if (f.kind === 'spray') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; f.vx *= 0.97; }
      else if (f.kind === 'chip') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; }
      else if (f.kind === 'smoke') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.96; f.vy = f.vy * 0.96 - 8 * dt; }
    }
    this.fx = this.fx.filter(f => f.t > 0);
    for (const t of this.texts) { t.t -= dt; t.y -= 20 * dt; }
    this.texts = this.texts.filter(t => t.t > 0);
  }

  private text(x: number, y: number, s: string, c: string, big = false, t = 0.8) {
    this.texts.push({ x, y, s, c, t, max: t, big });
  }

  /** La foca bajo el agua y la medusa fantasma intangible no se pueden apuntar. */
  /** ¿El jefe de esta oleada es épico? En la Costa y en el nivel del jefe de la campaña. */
  /** Jefe épico: Costa, nivel 10 de la campaña, Infinito (cada 10 oleadas) y la Prueba del faro con jefe del mundo. */
  get epicHere() { return this.mode === 'costa' || this.mode === 'endless' || this.mode === 'aguante' || (this.mode === 'campaign' && !!this.level?.boss) || (this.mode === 'prueba' && this.trial?.boss === 'boss'); }
  epicKind(): EpicKind { return EPIC_KINDS[this.zoneIndex] || 'kraken'; }
  private epicSnd(kind: EpicKind, m: number) { this.emit('epic', EPIC_KINDS.indexOf(kind) * 10 + m); }
  /** Piezas que tiene en total cada jefe épico. */
  epicTotal(e: Enemy) { return e.kr!.kind === 'kraken' ? KRAKEN.tentTotal : EPIC[e.kr!.kind].parts; }
  /** El cuerpo se puede dañar: sin piezas (el Titán, solo mientras tiene el núcleo al descubierto) y sin sumergirse. */
  krakenOpen(e: Enemy) {
    const k = e.kr;
    if (!k || k.st === 'enter' || k.sub > 0 || k.cut < this.epicTotal(e)) return false;
    return (k.kind !== 'titan' && k.kind !== 'hidra' && k.kind !== 'tormenta') || k.cov > 0;
  }
  hidden(e: Enemy) { return (e.type === 'kelpdragon' && !!e.camo) || !!e.inK || (e.type === 'boss' && !!e.kr && !this.krakenOpen(e)) || (e.type === 'bpart' && !!e.bp && (e.bp.dive > 0 || e.bp.wind > 0.5 || e.bp.hull.kr?.st === 'enter')) || (e.type === 'tentacle' && !!e.tn && (e.tn.dive > 0 || e.tn.wind > KRAKEN.tentWind * 0.5)) || (e.type === 'seal' && e.under) || this.phased(e) || (e.type === 'megagun' && !e.gun!.on) || (e.type === 'mega' && !this.megaOpen(e)) || (!!e.cap && e.cap.gap > 0) || (e.type === 'capgun' && !!e.cg && !!e.cg.hull.cap && e.cg.hull.cap.gap > 0); }
  /** El casco solo se puede dañar cuando ya no le quedan armas y huye. */
  megaOpen(e: Enemy) { return !!e.mega && MEGA.phases[e.mega.ph].t === 'flee'; }
  phased(e: Enemy) { return e.type === 'ghost' && e.phase % 3 > 1.8; }

  /** Aplica daño teniendo en cuenta la coraza del ermitaño, el caparazón de la langosta y la fase
   *  de la medusa fantasma. src: luz, torreta, toque o efecto de área. */
  private damage(e: Enemy, d: number, pierce = false, src: 'beam' | 'turret' | 'tap' | 'area' = 'beam') {
    if (e.dead) return 0;
    if (this.phased(e) && src !== 'tap' && src !== 'area') return 0;
    if ((e.type === 'megagun' || e.type === 'mega' || e.type === 'tentacle' || e.type === 'bpart' || e.type === 'capgun' || !!e.cap || !!e.kr) && this.hidden(e)) return 0;
    {
      const h = e.kr ? e : e.bp?.hull;
      if (h?.kr?.kind === 'cangrejo' && h.kr.shell > 0 && src !== 'tap') d *= EPX.shell.mul; // encerrado en el caparazón
      if (e.kr?.kind === 'titan') d *= EPX.core.mul; // núcleo de magma al descubierto
      if (e.kr?.kind === 'tormenta' && e.kr.calm > 0) d *= EPX.storm.calmMul; // calma del ojo
    }
    e.src = src;
    if (e.shell > 0) {
      const k = src === 'beam' ? 0.25 : src === 'tap' ? 2 : 1;
      const used = Math.min(e.shell, d * k);
      e.shell -= used; e.hitT = 0.12;
      d -= used / k;
      if (e.shell <= 0.01) {
        e.shell = 0;
        this.text(e.x, e.y - 16, t('¡CAPARAZÓN ROTO!'), '#ffb08a', true, 0.9);
        this.burst(e.x, e.y, '#e0442e', 14, 120);
        this.fx.push({ kind: 'crack', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#ffd2c2', r: e.r });
        this.emit('crack');
      }
      if (d <= 0.001) return used;
    }
    const dealt = pierce || !e.armor ? d : Math.max(d * 0.15, d - e.armor);
    e.hp -= dealt;
    if (this.hunt) {
      const H = this.hunt, ap = dealt + Math.min(0, e.hp);
      // piezas: cuenta en piezas rotas (fracción de cada una) sobre las que trae el jefe (las placas que le vuelven a salir suman hasta el tope)
      if (e.kr) { H.body += ap; H.bodyMax = Math.max(H.bodyMax, e.max); }
      else if (e.type === 'bpart' || e.type === 'tentacle') {
        H.parts += ap / Math.max(1, e.max);
        if (!H.partMax) { const boss = this.enemies.find(x => x.kr); if (boss) H.partMax = this.epicTotal(boss); }
      }
    }
    if (e.hitT <= 0 && SHIP_TYPES.has(e.type)) this.shipHit(e, dealt);
    e.hitT = 0.12;
    if (this.bl.verdugo && e.type !== 'boss' && e.hp > 0 && e.hp < e.max * 0.12) {
      e.hp = 0;
      this.text(e.x, e.y - 14, '💀', '#fff', false, 0.6);
    }
    if (e.hp <= 0) this.kill(e);
    return dealt;
  }

  private kill(e: Enemy, reward = true) {
    if (e.dead) return;
    // Marinero ahogado: vuelve una vez del fondo con un tercio de vida, salvo que lo rematen un toque o un golpe en área
    if (e.type === 'drowned' && reward && !e.back && e.src !== 'tap' && e.src !== 'area') {
      e.back = true; e.hp = e.max / 3; e.stun = 1.3; e.hitT = 0.3; e.burn = 0; e.burnT = 0;
      this.text(e.x, e.y - 18, t('¡VUELVE DEL FONDO!'), '#9fe8d0', true, 1);
      this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#9fe8d0', r: e.r * 1.4 });
      this.emit('heal');
      return;
    }
    e.dead = true;
    if (e.type === 'megagun') { this.killMegaGun(e); return; }
    if (e.type === 'capgun') { this.killCapGun(e); return; }
    this.waveDone++;
    if (!reward) return;
    this.kills++;
    if (this.tv && (e.type === 'pirate' || e.type === 'raider')) this.wood += WOOD_GAIN.pirate * (this.tvStorm ? TV_STORM.wood : 1) * (this.tvLeg?.kind === 'fuerte' ? 2 : 1);
    // Travesía: suelta espuma dorada (experiencia para las cartas del viaje)
    if (this.tv) this.orbs.push({ x: e.x, y: e.y, v: e.type === 'pirate' || e.type === 'raider' ? 4 : e.elite ? 3 : 1, id: this.nid++ });
    this.combo++; this.comboT = 1.3; this.bestCombo = Math.max(this.bestCombo, this.combo);
    if (this.combo % 10 === 0 && !this.tv) {
      // Cada 10 bajas seguidas: perlas extra que crecen con el combo y la oleada
      const bonus = Math.round((1.5 + this.wave * 0.4) * Math.min(5, this.combo / 10));
      this.gain(bonus);
      this.text(0, -110, L(`COMBO ×${this.combo}  +${bonus}`, `COMBO ×${this.combo}  +${bonus}`), '#7ff0e0', true, 1.1);
      this.emit('combo', this.combo);
    }
    if (e.elite) this.elites++;
    if (e.type === 'puffer') this.puffers++;
    this.killsBy[e.type] = (this.killsBy[e.type] || 0) + 1;
    if (this.trial && e.type === this.trial.type) this.trial.kills++;
    if (e.mini) { this.bosses++; this.shake = 0.5; this.emit('bossdown'); }
    if (!this.daily && (this.mode === 'campaign' || this.mode === 'endless' || this.mode === 'prueba')) {
      // Las primeras oleadas casi no sueltan nada: los elementos se ganan avanzando
      const early = Math.min(1, 0.35 + 0.065 * this.wave);
      const got = rollDrop(e.type, this.zoneIndex, e.elite, Math.random, (this.trial ? 0.4 : 1) * early);
      for (const id of got) { this.drops.push(id); this.emit('elem'); this.text(e.x, e.y - 18, '✦', '#ffe9a8', true, 1.1); }
    }
    let pr = Math.max(1, Math.round(e.rew * this.st.pk * (1 + 0.06 * (this.wave - 1))));
    if (this.mod?.id === 'tregua') pr = Math.round(pr * 1.6);
    this.gain(pr);
    this.coral += CORAL_KILL * e.rew * this.st.ck * this.zone.reward;
    if (this.st.vamp > 0) this.hp = Math.min(this.st.hp, this.hp + this.st.vamp);
    if (this.bl.voraz) this.flashCd = Math.max(0, this.flashCd - 0.25 * this.bl.voraz);
    if (!this.tv) this.text(e.x, e.y, '+' + pr, '#8fe9ff'); // en la Travesía no hay perlas: la espuma dorada es el premio
    this.burst(e.x, e.y, COLORS[e.type], e.type === 'boss' ? 46 : e.elite ? 20 : 9, e.type === 'boss' ? 170 : 90);
    this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#bfe8ff', r: e.r });
    if (e.type === 'mega') this.megaSunk(e);
    else if (e.type === 'pirate' || e.type === 'raider' || e.type === 'captain') this.wreck(e);
    else if (e.type !== 'boss') this.fx.push({ kind: 'sink', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.55, max: 0.55, c: '', r: e.r, et: e.type, h: e.hd });
    if (e.type === 'star') {
      for (let i = 0; i < 2; i++) { this.make('starlet', e.x + (i ? 9 : -9), e.y + (i ? 4 : -4)); this.waveTotal++; }
    }
    if (e.type === 'volturtle') {
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; this.make('lavacrab', e.x + Math.cos(a) * 12, e.y + Math.sin(a) * 12); this.waveTotal++; }
      this.fx.push({ kind: 'boom', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#ff8a3d', r: 34 });
    }
    if (e.type === 'jelly' && this.wave >= 6) {
      for (let i = 0; i < 2; i++) { this.make('mini', e.x + (i ? 8 : -8), e.y); this.waveTotal++; }
    }
    const hull = e.tn?.hull ?? e.bp?.hull;
    if (hull?.kr && !hull.dead) this.partCut(hull, e);
    if (e.type === 'boss' && e.kr) {
      // Cierra los ojos y se hunde; sus piezas se hunden con él
      this.fx.push({ kind: 'krdie', x: e.x, y: e.y, vx: 0, vy: 0, t: 4.5, max: 4.5, c: '', r: e.r, et: e.kr.kind });
      this.epicSnd(e.kr.kind, EPIC_SND.die);
      for (const o of this.enemies) if ((o.tn?.hull === e || o.bp?.hull === e) && !o.dead) {
        o.dead = true; this.waveDone++;
        if (o.tn || (o.bp && (o.bp.kind === 'coil' || o.bp.kind === 'lure'))) this.fx.push({ kind: 'sink', x: o.x, y: o.y, vx: 0, vy: 0, t: 0.55, max: 0.55, c: '', r: o.r, et: o.tn ? 'tentacle' : o.bp!.kind, h: o.hd });
      }
    }
    if (e.type === 'boss' || e.type === 'mega') {
      this.bosses++;
      this.shake = 0.6;
      this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#ffd27a' });
      this.emit('bossdown');
    } else this.emit('kill');
  }

  /* ---------- Mega barco pirata ---------- */
  private spawnMega() {
    const second = this.wave > MEGA.waves[0];
    const h = this.make('mega', 0, -this.spawnR() * 1.1);
    h.hd = Math.PI / 2; h.r = 40;
    // La vez que vuelve, trae el casco y las armas más duros
    const mul = second ? MEGA_POWER.second.hp : 1, dmul = second ? MEGA_POWER.second.dmg : 1;
    h.hp = h.max = h.max * mul * MEGA_POWER.hull;
    h.mega = { ph: 0, wait: 0, dead: MEGA.guns.map(() => false), lvl: second ? 2 : 1, exit: 0, said: 14 };
    const { hs } = this.scale();
    MEGA.guns.forEach((gd, i) => {
      const g = this.make('megagun', h.x, h.y);
      g.hp = g.max = P.megagun.hp * hs * gd.hp * mul * MEGA_POWER.gunHp; g.dmg = g.dmg * gd.dmg * MEGA_POWER.gunDmg * dmul; g.atkRate = gd.rate;
      g.gun = { hull: h, i, on: false, atk: 1 + i * 0.35 };
    });
    this.text(0, -140, t('¡MEGA BARCO PIRATA!'), '#ffb35c', true, 2);
    this.shake = Math.max(this.shake, 0.4);
    this.emit('megahorn');
  }

  /** Coreografía del casco: entra de frente, enseña un costado, el otro, da la espalda y huye. */
  private megaUpdate(e: Enemy, dt: number) {
    const m = e.mega!, ph = MEGA.phases[m.ph];
    e.hitT = 0;
    if (ph.t === 'enter') {
      e.y += MEGA.enterSpd * dt;
      if (e.y >= MEGA.stopY) { e.y = MEGA.stopY; m.ph++; m.wait = 0.6; this.text(e.x, e.y - 90, t('¡FUEGO A LA PROA!'), '#ffb35c', true, 1.2); }
    } else if (ph.t === 'turn') {
      const d = ph.h - e.hd, st = Math.sign(d) * Math.min(Math.abs(d), MEGA.turn * dt);
      e.hd += st;
      if (Math.abs(ph.h - e.hd) < 0.01) { e.hd = ph.h; m.ph++; m.wait = 0.7; }
    } else if (ph.t === 'fight') {
      e.hd = ph.h;
      m.wait -= dt;
      const left = this.enemies.some(o => !o.dead && o.gun && o.gun.hull === e && MEGA.guns[o.gun.i].g === ph.g);
      if (!left) {
        m.exit += dt;
        if (m.exit >= MEGA.rest) { m.exit = 0; m.ph++; if (MEGA.phases[m.ph].t === 'flee') this.megaFlee(e); else this.emit('megaturn'); }
      } else m.exit = 0;
      // de espaldas se va alejando despacio
      if (ph.g === 4) e.y -= MEGA.driftSpd * dt;
    } else if (ph.t === 'flee') {
      e.hd = ph.h;
      // Huye hacia arriba; mientras esté al alcance se puede hundir
      e.y -= (MEGA.fleeSpd + Math.max(0, -e.y - 300) * 0.05) * dt * (e.slowT > 0 ? 0.5 : 1);
      if (e.y < -this.spawnR() * 1.15) this.megaEscape(e);
    }
    // Muy de vez en cuando se acerca un barquito suelto (no es una oleada: el protagonista es el mega barco)
    if (ph.t === 'fight' || ph.t === 'flee') {
      m.said -= dt;
      if (m.said <= 0) {
        m.said = 20 + Math.random() * 10;
        if (this.enemies.filter(o => !o.dead && !o.gun && o.type !== 'mega').length < 1) {
          // sale por delante del mega barco, como si lo llamara
          const x = Math.max(-COSTA.half + 20, Math.min(COSTA.half - 20, e.x + (Math.random() - 0.5) * e.r * 1.4));
          this.make(Math.random() < 0.3 && this.wave >= 8 ? 'pirate' : 'raider', x, Math.min(e.y + e.r * 0.7, -40));
          this.waveTotal++;
        }
      }
    }
    e.wakeT -= dt;
    if (ph.t !== 'fight' && e.wakeT <= 0) { e.wakeT = 0.3; this.fx.push({ kind: 'wake', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '', r: 30 }); }
  }

  private megaFlee(e: Enemy) {
    this.text(e.x, e.y - 100, t('¡CASCO AL DESCUBIERTO!'), '#ffe27a', true, 1.6);
    this.emit('megaturn');
  }

  /** El barco escapa sin hundirse: da una parte del botín y volverá más fuerte. */
  private megaEscape(e: Enemy) {
    e.dead = true; this.waveDone++;
    const pr = Math.round(e.rew * this.st.pk * 0.35 * (1 + 0.06 * (this.wave - 1)));
    this.gain(pr);
    this.emit('megaflee');
    this.text(0, -150, t('¡EL MEGA BARCO HUYE!'), '#ffb35c', true, 1.8);
    this.text(0, -125, '+' + pr, '#8fe9ff');
    this.dropMegaGuns(e);
  }
  private megaSunk(e: Enemy) {
    this.fx.push({ kind: 'boom', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#ffb35c', r: 90 });
    this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#ffd27a' });
    this.burst(e.x, e.y, '#8a5530', 40, 170);
    this.emit('megasunk');
    this.text(e.x, e.y - 50, t('¡MEGA BARCO HUNDIDO!'), '#ffe27a', true, 2);
    this.dropMegaGuns(e);
    this.fx.push({ kind: 'wreck', x: e.x, y: e.y, vx: 0, vy: 0, t: 3.8, max: 3.8, c: 'big', r: e.r, et: 'mega', h: e.hd });
  }
  private dropMegaGuns(e: Enemy) { for (const o of this.enemies) if (o.gun && o.gun.hull === e && !o.dead) o.dead = true; }

  /* ---------- Jefes épicos (Kraken, Rey Cangrejo, Serpiente de Hielo, Titán de Magma, Leviatán) ---------- */
  /** En la campaña el faro tiene menos vida que la muralla de la Costa: los golpes de los jefes pesan menos. */
  get epicDmg() { return this.mode === 'costa' ? 1 : EPIC_CAMP_DMG; }
  private bossHit(d: number, e: Enemy) { this.strike({ ship: false }, d * this.epicDmg, e); }
  /** Punto que golpean: la muralla (Costa) o el borde de la isla (campaña), según la x. */
  private goalAt(x: number) {
    if (this.mode === 'costa') return { x: Math.max(-COSTA.half, Math.min(COSTA.half, x)), y: -6 };
    const a = Math.atan2(-60, x || 0.001);
    return { x: Math.cos(a) * 38, y: Math.sin(a) * 38 };
  }
  /** Un punto del mar entre el jefe y lo que defiendes, lejos de otras piezas (anillos, señuelos, tentáculos). */
  private partSpot(e: Enemy, near: Enemy[], y0: number, y1: number) {
    let x = 0, y = 0;
    for (let i = 0; i < 10; i++) {
      if (this.mode === 'costa') { x = (this.wr() * 2 - 1) * (COSTA.half - 24); y = y0 + (y1 - y0) * this.wr(); }
      else { const a = -Math.PI * (0.12 + 0.76 * this.wr()), d = -y1 * 0.9 + (y1 - y0) * 0.6 * this.wr(); x = Math.cos(a) * d; y = Math.sin(a) * d; }
      if (near.every(o => Math.hypot(o.x - x, o.y - y) > 52)) break;
    }
    return { x, y };
  }
  /** Saca una pieza del jefe. */
  private addPart(e: Enemy, kind: PartKind, i: number, x: number, y: number) {
    const cfg = EPIC[PART_KIND[kind]], { hs } = this.scale();
    const o = this.make('bpart', x, y);
    o.hp = o.max = P.bpart.hp * hs * cfg.partHp; o.dmg = o.dmg * cfg.partDmg; o.r = cfg.partR; o.hd = Math.PI / 2;
    o.bp = { hull: e, kind, i, wind: kind === 'coil' ? EPX.coil.wind : kind === 'lure' || kind === 'head' ? 1 : 0, dive: 0, act: kind === 'head' ? (i === 1 ? 2.5 : 1.5 + i * 1.8) : 0.8 + i * 1.4, hold: 0, ox: 0, oy: 0 };
    this.waveTotal++;
    return o;
  }
  /** Una pieza rota: cuenta, y con todas rotas el cuerpo queda expuesto. */
  private partCut(h: Enemy, part: Enemy) {
    const k = h.kr!, total = this.epicTotal(h);
    k.cut++; h.hitT = 0.3;
    const left = total - k.cut;
    const what = k.kind === 'kraken' ? L('¡TENTÁCULO CORTADO!', 'TENTACLE CUT!') : part.bp!.kind === 'claw' ? L('¡PINZA ROTA!', 'CLAW BROKEN!')
      : part.bp!.kind === 'coil' ? L('¡ANILLO ROTO!', 'COIL BROKEN!') : part.bp!.kind === 'plate' ? L('¡PLACA ROTA!', 'PLATE BROKEN!')
      : part.bp!.kind === 'head' ? L('¡CABEZA CORTADA!', 'HEAD CUT!') : part.bp!.kind === 'orb' ? L('¡ORBE ROTO!', 'ORB BROKEN!') : L('¡SEÑUELO ROTO!', 'LURE BROKEN!');
    if (left > 0) {
      this.text(h.x, h.y - h.r - 8, what + L(` Quedan ${left}`, ` ${left} left`), '#ff9ad5', true, 1.1); this.epicSnd(k.kind, EPIC_SND.part);
      // Hidra: la cabeza vuelve a crecer si no cortas las otras a tiempo
      if (k.kind === 'hidra') { k.rg = k.rg.map(v => v > 0 ? EPX.hydra.regrow : 0); k.rg[part.bp!.i] = EPX.hydra.regrow; // cortar otra le da más tiempo a las ya cortadas
        this.text(h.x, h.y - h.r + 12, L(`¡Córtalas juntas! Vuelve a crecer en ${EPX.hydra.regrow} s`, `Cut them together! It grows back in ${EPX.hydra.regrow} s`), '#c8f59a', false, 1.6); }
    }
    else {
      this.text(h.x, h.y - h.r - 12, k.kind === 'titan' ? t('¡NÚCLEO AL DESCUBIERTO!') : k.kind === 'tormenta' ? t('¡EL OJO QUEDA AL DESCUBIERTO!') : t('¡QUEDA EXPUESTO!'), '#7ef0c0', true, 2);
      this.shake = Math.max(this.shake, 0.6); k.ram = 4; this.epicSnd(k.kind, EPIC_SND.expose);
      this.fx.push({ kind: 'ring', x: h.x, y: h.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#7ef0c0' });
      if (k.kind === 'titan') k.cov = EPX.core.time;
      if (k.kind === 'hidra') { k.cov = EPX.hydra.open; k.rg = [0, 0, 0]; }
      if (k.kind === 'tormenta') { k.cov = EPX.storm.open; k.calm = 0; k.bar = EPX.storm.calmEvery * 0.4; }
    }
  }
  /** Se planta frente a la muralla o al faro: piezas que atacan; con todas rotas, el cuerpo expuesto embiste (se puede detener). */
  private epicUpdate(e: Enemy, dt: number) {
    const k = e.kr!, K = KRAKEN, kind = k.kind, costa = this.mode === 'costa';
    e.hd = Math.PI / 2;
    if (e.stun > 0) e.stun -= dt;
    if (k.st === 'enter') {
      // Emerge de las profundidades (no se le puede apuntar mientras sube)
      e.x = 0; e.y = k.cy;
      if (k.t === 0) { this.shake = Math.max(this.shake, 0.35); this.text(0, k.cy - 30, t('¡ALGO SUBE DE LAS PROFUNDIDADES!'), '#8fe9ff', true, K.emerge); this.epicSnd(kind, EPIC_SND.rise); }
      k.t += dt;
      if (Math.random() < dt * 8) this.burst(e.x + (Math.random() - 0.5) * e.r * 2, e.y + (Math.random() - 0.5) * e.r * 0.6, '#cfe9ff', 3, 50);
      if (k.t >= K.emerge) {
        k.st = 'fight'; k.t = 0;
        this.text(0, k.cy - e.r - 20, costa ? t('¡ATACA LA MURALLA!') : t('¡ATACA EL FARO!'), '#ff9ad5', true, 1.8);
        this.shake = Math.max(this.shake, 0.5); this.epicSnd(kind, EPIC_SND.roar);
        // Piezas pegadas al cuerpo: salen todas a la vez
        if (kind === 'cangrejo') for (let i = 0; i < 2; i++) this.addPart(e, 'claw', i, e.x, e.y);
        if (kind === 'titan') for (let i = 0; i < 6; i++) this.addPart(e, 'plate', i, e.x, e.y);
        if (kind === 'hidra') for (let i = 0; i < 3; i++) this.addPart(e, 'head', i, e.x, e.y);
        if (kind === 'tormenta') for (let i = 0; i < 4; i++) this.addPart(e, 'orb', i, e.x, e.y);
        if (kind === 'cangrejo' || kind === 'titan' || kind === 'hidra' || kind === 'tormenta') k.out = EPIC[kind].parts;
      }
      return;
    }
    // Furia: tras un rato ataca más seguido
    if (!e.enraged && e.age > BOSS_ENRAGE * 2) { e.enraged = true; this.text(e.x, e.y - e.r - 10, t('¡FURIA!'), '#ff5c7a', true, 1.4); this.emit('enrage'); }
    const fury = e.enraged ? 1.5 : 1;
    const open = this.krakenOpen(e);
    // Piezas que salen del mar de a una (tentáculos, anillos, señuelos)
    k.tent -= dt * fury;
    const total = this.epicTotal(e), maxOut = kind === 'kraken' ? K.tentMax : EPIC[kind].max;
    const mine = this.enemies.filter(o => (o.tn?.hull === e || o.bp?.hull === e) && !o.dead);
    if ((kind === 'kraken' || kind === 'serpiente' || kind === 'leviatan') && k.tent <= 0 && k.out < total && mine.length < maxOut) {
      k.tent = k.out < 2 ? 0.7 : kind === 'kraken' ? K.tentEvery : 2.4; k.out++;
      if (kind === 'kraken') {
        const sp = costa ? { x: 0, y: K.tentY } : this.partSpot(e, mine, -95, -70);
        if (costa) for (let i = 0; i < 8; i++) { sp.x = (this.wr() * 2 - 1) * (COSTA.half - 20); if (mine.every(o => Math.abs(o.x - sp.x) > 46)) break; }
        const tn = this.make('tentacle', sp.x, sp.y);
        const { hs } = this.scale();
        tn.hp = tn.max = P.tentacle.hp * hs * K.tentHp; tn.hd = -Math.PI / 2; tn.atk = 0;
        tn.tn = { hull: e, wind: K.tentWind, hits: 0, dive: 0, hit: true };
        this.waveTotal++;
      } else {
        const sp = kind === 'serpiente' ? this.partSpot(e, mine, k.cy + 45, -78) : this.partSpot(e, mine, k.cy + 60, -110);
        this.addPart(e, kind === 'serpiente' ? 'coil' : 'lure', k.out - 1, sp.x, sp.y);
      }
      this.emit('charge');
    }
    // Ataque especial de cada jefe
    if (kind === 'cangrejo') this.crabSpecial(e, dt);
    if (kind === 'serpiente') this.serpentSpecial(e, dt, fury);
    if (kind === 'titan') this.titanSpecial(e, dt, fury);
    if (kind === 'leviatan') this.leviathanDive(e, dt);
    if (kind === 'hidra') this.hydraRegrow(e, dt);
    if (kind === 'tormenta') this.stormLord(e, dt, fury);
    // Titán, Hidra y Tormenta: el cuerpo se vuelve a cubrir si no lo derribas a tiempo
    if ((kind === 'titan' || kind === 'hidra' || kind === 'tormenta') && k.cov > 0) {
      k.cov -= dt;
      if (k.cov <= 0) {
        const n = kind === 'titan' ? EPX.core.regrow : kind === 'hidra' ? 3 : EPX.storm.regrow;
        for (let i = 0; i < n; i++) { const o = this.addPart(e, kind === 'titan' ? 'plate' : kind === 'hidra' ? 'head' : 'orb', i, e.x, e.y); if (kind !== 'titan') o.hp = o.max * 0.6; }
        k.cut -= n; k.calm = 0;
        this.text(e.x, e.y - e.r - 12, kind === 'hidra' ? t('¡LE VUELVEN A CRECER LAS CABEZAS!') : kind === 'tormenta' ? t('¡LOS ORBES VUELVEN!') : t('¡SE VUELVE A CUBRIR!'), '#ffb08a', true, 1.6); this.emit('enrage');
      }
    }
    // Embestida (solo con el cuerpo expuesto)
    const ramEvery = kind === 'kraken' ? K.ramEvery : EPIC[kind].ramEvery, ramDmg = kind === 'kraken' ? K.ramDmg : EPIC[kind].ramDmg;
    const endY = costa ? -e.r * 0.55 - 30 : -e.r * 0.55 - 58;
    // (el Leviatán muerde desde el principio; con los señuelos vivos la mordida no se puede detener)
    if (k.st === 'fight' && (open || (kind === 'leviatan' && k.sub <= 0)) && k.shell <= 0 && k.at <= 0) {
      k.ram -= dt;
      if (k.ram <= 0 && isFinite(ramEvery)) { k.st = 'wind'; k.t = K.ramWind; k.hp0 = e.hp; this.text(e.x, e.y - e.r - 14, kind === 'leviatan' || kind === 'serpiente' ? t('¡VA A MORDER!') : t('¡VA A EMBESTIR!'), '#ff5c7a', true, K.ramWind); this.emit('charge'); }
    } else if (k.st === 'wind') {
      k.t -= dt;
      e.y = k.cy - (1 - k.t / K.ramWind) * 45; // se echa atrás para tomar impulso
      if (k.hp0 - e.hp >= e.max * (kind === 'kraken' ? K.ramBreak : EPIC[kind].brk)) {
        k.st = 'back'; k.ram = ramEvery;
        this.text(e.x, e.y - e.r - 14, t('¡EMBESTIDA DETENIDA!'), '#7ef0c0', true, 1.4);
        this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#7ef0c0' });
      } else if (k.t <= 0) k.st = 'ram';
    } else if (k.st === 'ram') {
      e.y += 380 * dt;
      if (e.y >= endY) {
        const gp = this.goalAt(e.x);
        this.bossHit(this.st.hp * ramDmg, e);
        this.shake = Math.max(this.shake, 0.9);
        this.fx.push({ kind: 'bash', x: gp.x, y: gp.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '', r: e.r * 1.6 });
        this.fx.push({ kind: 'splash', x: gp.x, y: gp.y - 4, vx: 0, vy: 0, t: 0.8, max: 0.8, c: '#bfe8ff', r: e.r });
        this.burst(gp.x, gp.y - 2, '#cfe9ff', 30, 160);
        this.text(gp.x, gp.y - 54, kind === 'leviatan' || kind === 'serpiente' ? t('¡MORDIDA!') : t('¡EMBESTIDA!'), '#ff5c7a', true, 1.2);
        this.emit('hurt'); this.epicSnd(kind, EPIC_SND.hit);
        k.st = 'back'; k.ram = ramEvery;
      }
    } else if (k.st === 'back') {
      e.y -= 110 * dt;
      if (e.y <= k.cy) { e.y = k.cy; k.st = 'fight'; }
    }
    // Crías
    e.summonT -= dt;
    if (e.summonT <= 0 && k.sub <= 0) {
      const every = kind === 'kraken' ? 10 : EPIC[kind].summon * (kind === 'leviatan' && !open ? 0.75 : 1);
      e.summonT = every / fury;
      if (kind === 'kraken') for (let i = 0; i < 3; i++) { this.make(i ? 'eel' : 'sardine', e.x + (i - 1) * 50, e.y + e.r * 0.4); this.waveTotal += i ? 1 : 4; }
      else for (let i = 0; i < 3; i++) { const ty = this.pick(); if (ty === 'sardine') { for (let j = 0; j < 4; j++) this.make('sardine', e.x + (i - 1) * 50 + j * 6, e.y + e.r * 0.4); this.waveTotal += 4; } else { this.make(ty, e.x + (i - 1) * 50, e.y + e.r * 0.4); this.waveTotal++; } }
    }
  }
  /** Hidra: cada cabeza cortada vuelve a crecer a los EPX.hydra.regrow s (salvo que caigan las tres antes). */
  private hydraRegrow(e: Enemy, dt: number) {
    const k = e.kr!;
    if (k.cov > 0) return;
    for (let i = 0; i < 3; i++) {
      if (k.rg[i] <= 0) continue;
      k.rg[i] -= dt;
      if (k.rg[i] > 0) continue;
      k.rg[i] = 0;
      if (this.enemies.some(o => !o.dead && o.bp?.hull === e && o.bp.i === i)) continue;
      const o = this.addPart(e, 'head', i, e.x, e.y); k.cut--;
      o.hp = o.max * EPX.hydra.regrowHp; // vuelve, pero más débil: cada intento acerca el final
      const [hx, hy] = HYDRA_HEADS[i], W = epicW(e);
      this.text(e.x + hx * W, e.y + hy * W - 20, t('¡LA CABEZA VUELVE A CRECER!'), '#c8f59a', true, 1.3);
      this.epicSnd('hidra', EPIC_SND.special);
    }
  }
  /** Señor de la Tormenta: con orbes, andanada de rayos marcados; expuesto, un rayo suelto y a ratos la calma del ojo (daño ×2). */
  private stormLord(e: Enemy, dt: number, fury: number) {
    const k = e.kr!, S = EPX.storm;
    if (k.st !== 'fight') return;
    if (k.calm > 0) { k.calm -= dt; if (k.calm <= 0) { k.bar = S.calmEvery; this.text(e.x, e.y - e.r - 12, t('¡LA TORMENTA VUELVE!'), '#cfd8ff', true, 1.2); } return; }
    k.bar -= dt * fury;
    if (k.bar > 0) return;
    const open = k.cov > 0;
    if (open && k.cut >= EPIC.tormenta.parts && Math.random() < 0.5) {
      // Calma del ojo: no ataca y recibe el doble de daño
      k.calm = S.calm;
      this.text(e.x, e.y - e.r - 14, t('¡CALMA DEL OJO! Daño ×2'), '#7ef0c0', true, 1.8);
      this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#7ef0c0' });
      this.epicSnd('tormenta', EPIC_SND.special);
      return;
    }
    k.bar = open ? S.bolt : S.every;
    const n = open ? 1 : S.n;
    for (let i = 0; i < n; i++) {
      let x: number, y: number;
      if (this.mode === 'costa') { const sl = this.slots.filter(o => o.open); x = sl.length ? sl[Math.floor(this.wr() * sl.length)].x : (this.wr() * 2 - 1) * COSTA.half; y = -16; }
      else { const a = this.wr() * Math.PI * 2, d = i === 0 ? 0 : 30 + this.wr() * 60; x = Math.cos(a) * d; y = Math.sin(a) * d; }
      this.marks.push({ x, y, r: STORM.r, t: S.wind + i * 0.25, max: S.wind + i * 0.25, boss: true });
    }
    e.lungeT = S.wind;
    if (!open) this.text(e.x, e.y - e.r - 14, t('¡ANDANADA DE RAYOS! Toca los círculos'), '#cfd8ff', true, 1.6);
    this.emit('charge'); this.epicSnd('tormenta', EPIC_SND.roar);
  }
  /** Rey Cangrejo: cada tanto se encierra en el caparazón (todo le hace mucho menos daño, salvo los toques) y llama cangrejos. */
  private crabSpecial(e: Enemy, dt: number) {
    const k = e.kr!;
    if (k.shell > 0) { k.shell -= dt; if (k.shell <= 0) k.shellCd = EPX.shell.every; return; }
    if (k.st !== 'fight') return;
    k.shellCd -= dt;
    if (k.shellCd <= 0) {
      k.shell = EPX.shell.time;
      this.text(e.x, e.y - e.r - 12, t('¡SE ENCIERRA EN SU CAPARAZÓN!'), '#ffb08a', true, 1.6);
      for (let i = 0; i < 3; i++) { this.make('crab', e.x + (i - 1) * 60, e.y + e.r * 0.5); this.waveTotal++; }
      this.emit('crack'); this.epicSnd('cangrejo', EPIC_SND.special);
    }
  }
  /** Serpiente de Hielo: aliento que congela armas de la muralla (Costa) o el faro (campaña). */
  private serpentSpecial(e: Enemy, dt: number, fury: number) {
    const k = e.kr!, B = EPX.breath;
    if (k.st !== 'fight') return;
    if (k.at > 0) {
      k.at -= dt;
      if (k.at <= 0) {
        // Sopla
        const costa = this.mode === 'costa';
        let tx = 0, ty = -30;
        if (costa) {
          const armed = this.slots.map((s, i) => i).filter(i => this.slots[i].open && this.slots[i].w);
          const i0 = armed.length ? armed[Math.floor(this.wr() * armed.length)] : 3;
          for (const i of [i0, i0 + (this.wr() < 0.5 ? -1 : 1)]) {
            const s = this.slots[i];
            if (!s || !s.open) continue;
            if (s.w === 'luz') { this.text(s.x, COSTA.gunY - 30, t('¡LA LUZ DERRITE EL HIELO!'), '#ffe27a', false, 1.2); continue; }
            s.ice = B.freeze;
          }
          tx = this.slots[i0]?.x ?? 0; ty = COSTA.gunY;
        } else this.frozen = Math.max(this.frozen, B.campFreeze);
        this.bossHit(this.st.hp * B.hit, e);
        this.fx.push({ kind: 'breath', x: e.x, y: e.y - e.r * 0.9, tx, ty, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#9ff4ff' });
        this.text(tx, ty - 40, t('¡ALIENTO HELADO!'), '#bfe8ff', true, 1.2);
        this.emit('frost'); this.epicSnd('serpiente', EPIC_SND.special);
      }
      return;
    }
    k.act -= dt * fury;
    if (k.act <= 0) { k.act = B.every; k.at = B.wind; this.emit('frostwarn'); }
  }
  /** Titán de Magma: lanza rocas de lava (se apagan tocándolas) y golpea el agua dejando charcos de lava. */
  private titanSpecial(e: Enemy, dt: number, fury: number) {
    const k = e.kr!, W = epicW(e);
    if (k.st !== 'fight') return;
    if (k.at > 0) {
      const slam = k.shellCd < 0; // (shellCd < 0 marca que el ataque en curso es el golpe)
      k.at -= dt;
      if (k.at > 0) return;
      if (!slam) {
        // Dos rocas de lava desde la mano derecha
        for (let i = 0; i < 2; i++) {
          const gp = this.goalAt((this.wr() * 2 - 1) * (this.mode === 'costa' ? COSTA.half : 60));
          this.fireballs.push({ sx: e.x + W * 0.3, sy: e.y - W * 0.3, tx: gp.x, ty: gp.y - 6, t: -i * 0.2, max: 1.5, d: this.st.hp * EPX.throw.hit * this.epicDmg, toShip: false });
        }
        this.emit('megashot', 1);
      } else {
        k.shellCd = 0;
        const gp = this.goalAt(0);
        this.bossHit(this.st.hp * EPX.slam.hit, e);
        this.shake = Math.max(this.shake, 0.8);
        this.fx.push({ kind: 'boom', x: e.x, y: e.y + e.r * 0.4, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#ff8a3d', r: e.r * 1.4 });
        for (let i = 0; i < EPX.slam.pools; i++) {
          const p2 = this.mode === 'costa' ? { x: (this.wr() * 2 - 1) * (COSTA.half - 30), y: -26 - this.wr() * 40 } : this.goalAt((this.wr() * 2 - 1) * 90);
          this.hazards.push({ x: p2.x, y: p2.y - (this.mode === 'costa' ? 0 : 20), t: 1.3, r: 36, pw: EPX.slam.pw * this.epicDmg });
        }
        this.text(gp.x, gp.y - 50, t('¡CHARCOS DE LAVA!'), '#ff8a3d', true, 1.2);
        this.emit('erupt'); this.epicSnd('titan', EPIC_SND.special);
      }
      return;
    }
    k.act -= dt * fury;
    k.nx -= dt * fury;
    if (k.nx <= 0) { k.nx = EPX.slam.every; k.at = EPX.slam.wind; k.shellCd = -1; this.text(e.x, e.y - e.r - 12, t('¡VA A GOLPEAR!'), '#ff8a3d', true, EPX.slam.wind); this.emit('charge'); }
    else if (k.act <= 0) { k.act = EPX.throw.every; k.at = EPX.throw.wind; }
  }
  /** Leviatán: se sumerge cada tanto (no se le puede apuntar) y reaparece en otro lugar. */
  private leviathanDive(e: Enemy, dt: number) {
    const k = e.kr!, D = EPX.dive;
    if (k.sub > 0) {
      k.sub -= dt;
      if (k.sub <= 0) {
        e.x = this.mode === 'costa' ? (this.wr() * 2 - 1) * (COSTA.half - 90) : (this.wr() * 2 - 1) * 70;
        this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.8, max: 0.8, c: '#cfc8f0', r: e.r });
        this.emit('charge');
      }
      return;
    }
    if (k.st !== 'fight') return;
    k.nx -= dt;
    if (k.nx <= 0) {
      k.nx = D.every; k.sub = D.time;
      this.text(e.x, e.y - e.r - 12, t('¡SE HUNDE EN LA OSCURIDAD!'), '#b57bff', true, 1.4);
      this.epicSnd('leviatan', EPIC_SND.special);
      this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.8, max: 0.8, c: '#cfc8f0', r: e.r });
    }
  }
  /** Piezas: pinzas (atrapan y aprietan), anillos (salen, golpean con la cola y se hunden), placas (fijas) y señuelos (atraen disparos). */
  private partUpdate(e: Enemy, dt: number) {
    const b = e.bp!, h = b.hull, k = h.kr!, W = epicW(h);
    if (h.dead) { e.dead = true; return; }
    if (e.stun > 0) e.stun -= dt;
    if (b.kind === 'claw') {
      const sg = b.i === 0 ? -1 : 1;
      e.x = h.x + sg * EPX.claw.ox * W; e.y = h.y + EPX.claw.oy * W + (b.hold > 0 ? 14 : 0);
      if (k.shell > 0) { b.hold = 0; b.act = Math.max(b.act, 1); return; }
      if (b.hold > 0) {
        // Aprieta: daño continuo mientras sujeta
        b.hold -= dt; e.atk -= dt;
        if (e.atk <= 0) {
          e.atk = EPX.claw.tick;
          this.bossHit(this.st.hp * EPX.claw.dps * EPX.claw.tick, e);
          const gp = this.goalAt(e.x);
          this.fx.push({ kind: 'crack', x: gp.x, y: gp.y, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '#ffd2c2', r: 16 });
        }
        if (b.hold <= 0) b.act = EPX.claw.every;
        return;
      }
      if (e.lungeT > 0) { e.lungeT -= dt; if (e.lungeT <= 0) { b.hold = EPX.claw.hold; e.atk = 0; this.text(e.x, e.y - 20, t('¡TE ATRAPA!'), '#ff5c7a', false, 1); this.emit('bite'); } return; }
      b.act -= dt * (e.stun > 0 ? 0 : 1);
      if (b.act <= 0) e.lungeT = EPX.claw.reach;
      return;
    }
    if (b.kind === 'plate') {
      const [px, py] = TITAN_PLATES[b.i];
      e.x = h.x + px * W; e.y = h.y + py * W;
      return;
    }
    if (b.kind === 'lure') { if (b.wind > 0) b.wind -= dt; e.y += Math.sin(e.age * 1.7 + e.wob) * dt * 3; return; }
    if (b.kind === 'head') {
      // Cabeza de la Hidra: fija en su cuello; la del centro escupe esporas (el haz pierde fuerza), las de los lados muerden
      const [hx, hy] = HYDRA_HEADS[b.i], H = EPX.hydra;
      e.x = h.x + hx * W; e.y = h.y + hy * W;
      if (b.wind > 0) { b.wind -= dt; return; }
      if (k.st === 'enter') return;
      if (e.lungeT > 0) {
        e.lungeT -= dt;
        if (e.lungeT > 0) return;
        const gp = this.goalAt(e.x);
        if (b.i === 1) {
          this.spore = Math.max(this.spore, H.spore);
          this.fx.push({ kind: 'breath', x: e.x, y: e.y + 10, tx: gp.x, ty: gp.y - 30, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#b6e87a' });
          this.text(gp.x, gp.y - 60, t('¡ESPORAS! Tu luz pierde fuerza'), '#c8f59a', true, 1.3);
          this.bossHit(this.st.hp * H.bite * 0.5, e);
          this.emit('poison');
        } else {
          this.bossHit(this.st.hp * H.bite, e);
          this.fx.push({ kind: 'bite', x: gp.x, y: gp.y, vx: 0, vy: 0, t: 0.4, max: 0.4, c: '', r: 22 });
          this.emit('bite');
        }
        b.act = (b.i === 1 ? H.spit : H.biteEvery) * (0.85 + Math.random() * 0.3);
        return;
      }
      b.act -= dt * (e.stun > 0 ? 0 : 1) * (e.slowT > 0 ? 0.6 : 1);
      if (b.act <= 0) e.lungeT = H.wind;
      return;
    }
    if (b.kind === 'orb') {
      // Orbe del Señor de la Tormenta: gira alrededor del cuerpo (ox = profundidad, para dibujarlo delante o detrás)
      const O = EPX.orb, a = h.age * O.spd + b.i * Math.PI / 2;
      e.x = h.x + Math.cos(a) * O.R * W; e.y = h.y + O.y * W + Math.sin(a) * O.R * W * 0.4; b.ox = Math.sin(a);
      return;
    }
    // Anillo de la Serpiente: sube, golpea con la cola cada tanto, se hunde y sale en otro punto
    const C = EPX.coil;
    if (b.dive > 0) {
      b.dive -= dt;
      if (b.dive <= 0) {
        const others = this.enemies.filter(o => o !== e && o.bp?.hull === h && !o.dead);
        const sp = this.partSpot(h, others, k.cy + 45, -78);
        e.x = sp.x; e.y = sp.y; b.wind = C.wind; b.hold = 0; this.emit('charge');
      }
      return;
    }
    if (b.wind > 0) { b.wind -= dt; return; }
    b.hold += dt;
    if (b.hold >= C.stay) { b.dive = C.dive; this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#bfe8ff', r: 22 }); return; }
    b.act -= dt * (e.stun > 0 ? 0 : 1) * (e.slowT > 0 ? 0.6 : 1);
    if (b.act <= 0) {
      b.act = C.rate * (0.85 + Math.random() * 0.3);
      e.lungeT = 0.35;
      const gp = this.goalAt(e.x);
      this.bossHit(this.st.hp * C.hit, e);
      this.fx.push({ kind: 'splash', x: gp.x, y: gp.y - 4, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#bfe8ff', r: 22 });
      this.fx.push({ kind: 'bash', x: gp.x, y: gp.y, vx: 0, vy: 0, t: 0.4, max: 0.4, c: '', r: 22 });
      this.shake = Math.max(this.shake, 0.2);
      this.emit('bite');
    }
  }
  /** Leviatán: sus señuelos atraen los disparos (devuelve el señuelo al que apunta, o null). */
  lureFor(px: number, py: number, R: number): Enemy | null {
    let best: Enemy | null = null, bd = Infinity;
    for (const o of this.enemies) {
      if (o.dead || o.bp?.kind !== 'lure' || this.hidden(o)) continue;
      const d = Math.hypot(o.x - px, o.y - py);
      if (d < R + o.r && d < bd) { bd = d; best = o; }
    }
    return best && Math.random() < EPX.lure.pull ? best : null;
  }
  /** Tentáculo: sale del agua (`wind` s, se le ve venir) y golpea la muralla cada `tentRate` s. */
  /** ¿Hay visitas y marea en esta partida? Solo en el infinito, el aguante y la campaña; nunca en el desafío diario, la Cacería ni las Pruebas (todos juegan igual). */
  private visitOn() { return !this.daily && !this.hunt && !this.trial && (this.mode === 'endless' || this.mode === 'aguante' || !!this.level); }
  /** Un tentáculo del abismo sale a mitad de la oleada: mientras viva la oleada no termina. */
  private spawnVisitor() {
    const n = this.visit; this.visit = 0;
    const hull = { dead: false, x: 0, y: -185 } as unknown as Enemy;
    const K = KRAKEN, { hs } = this.scale(), mine: Enemy[] = [];
    for (let i = 0; i < n; i++) {
      const sp = this.partSpot(hull, mine, -95, -70);
      const tn = this.make('tentacle', sp.x, sp.y);
      tn.hp = tn.max = P.tentacle.hp * hs * K.tentHp * 0.9; tn.hd = -Math.PI / 2; tn.atk = 0;
      tn.tn = { hull, wind: K.tentWind, hits: 0, dive: 0, hit: true, guest: true };
      this.waveTotal++; mine.push(tn);
    }
    this.emit('visit', n);
  }
  /** Marea: cada 2 oleadas mira cuánto daño recibiste y ajusta la fuerza de las criaturas (sube si vas sobrado, baja si sufres). */
  private retune(w: number, boss: boolean) {
    if (!this.visitOn() || boss || w < 4 || w % 2 !== 0) return;
    const total = Object.values(this.dmgBy).reduce((a, b) => a + b, 0), lost = (total - this.adaptHurt) / Math.max(1, this.st.hp);
    this.adaptHurt = total;
    const cap = this.level ? 1.12 : 1.4, was = this.adapt;
    const step = lost < 0.06 ? 0.05 : lost < 0.2 ? 0.02 : lost > 0.5 ? -0.05 : lost > 0.3 ? -0.02 : 0;
    this.adapt = Math.max(0.92, Math.min(cap, this.adapt + step));
    if (Math.abs(this.adapt - was) > 0.001) this.emit('tide', this.adapt > was ? 1 : -1);
  }
  private tentUpdate(e: Enemy, dt: number) {
    const tn = e.tn!, K = KRAKEN;
    if (tn.hull.dead) { e.dead = true; return; }
    // Se hunde tras `tentHits` golpes y vuelve a salir en otro punto de la muralla
    if (tn.dive > 0) {
      tn.dive -= dt;
      if (tn.dive <= 0) {
        const others = this.enemies.filter(o => o !== e && o.tn && o.tn.hull === tn.hull && !o.dead);
        if (this.mode === 'costa') { for (let i = 0; i < 8; i++) { e.x = (this.wr() * 2 - 1) * (COSTA.half - 20); if (others.every(o => Math.abs(o.x - e.x) > 46)) break; } }
        else { const sp = this.partSpot(tn.hull, others, -95, -70); e.x = sp.x; e.y = sp.y; }
        tn.wind = K.tentWind; tn.hits = 0; e.atk = 0.6; this.emit('charge');
      }
      return;
    }
    if (tn.wind > 0) { tn.wind -= dt; return; }
    if (e.stun > 0) e.stun -= dt;
    // Animación del golpe: se echa atrás, se alza y cae sobre la muralla; el daño llega cuando cae
    if (e.lungeT > 0) {
      e.lungeT -= dt;
      if (!tn.hit && e.lungeT <= K.tentAnim * 0.34) { tn.hit = true; this.tentSlam(e); }
      if (e.lungeT <= 0 && tn.hits >= K.tentHits) { tn.dive = K.tentDive; this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#bfe8ff', r: 18 }); }
      return;
    }
    e.atk -= dt * (e.slowT > 0 ? 0.6 : 1) * (e.stun > 0 ? 0 : 1);
    if (e.atk > 0) return;
    e.atk = K.tentRate * (0.9 + Math.random() * 0.2) - K.tentAnim;
    e.lungeT = K.tentAnim; tn.hit = false;
  }
  /** El tentáculo cae sobre la muralla. */
  private tentSlam(e: Enemy) {
    e.tn!.hits++;
    this.bossHit(e.dmg * KRAKEN.tentDmg * (e.tn!.guest ? 0.5 : 1), e);
    const gp = this.goalAt(e.x);
    this.fx.push({ kind: 'bash', x: gp.x, y: gp.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '', r: 26 });
    this.burst(gp.x, gp.y - 2, '#d7c8b0', 10, 90);
    this.fx.push({ kind: 'splash', x: gp.x, y: gp.y - 6, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#bfe8ff', r: 20 });
    this.shake = Math.max(this.shake, 0.25);
    this.emit('bite'); this.epicSnd('kraken', EPIC_SND.special);
  }

  /** Cada arma sigue al casco y, cuando le toca, dispara a la muralla. */
  private megaGunUpdate(e: Enemy, dt: number) {
    const gu = e.gun!, h = gu.hull, m = h.mega!;
    if (h.dead) { e.dead = true; return; }
    const gd = MEGA.guns[gu.i], ph = MEGA.phases[m.ph];
    const q = megaPt(megaHd(h.hd), gd.p);
    e.x = h.x + q.x; e.y = h.y + q.y; e.hd = Math.PI / 2;
    gu.on = ph.t === 'fight' && ph.g === gd.g && m.wait <= 0;
    if (e.stun > 0) { e.stun -= dt; return; }
    if (!gu.on) return;
    gu.atk -= dt * (e.slowT > 0 ? 0.6 : 1);
    if (gu.atk > 0) return;
    gu.atk = e.atkRate * (0.9 + Math.random() * 0.2);
    const shots = gd.k === 'ballista' ? 2 : 1;
    for (let i = 0; i < shots; i++) {
      const tx = Math.max(-COSTA.half, Math.min(COSTA.half, e.x * 0.8 + (Math.random() - 0.5) * 50)), ty = -12 + Math.random() * 8;
      this.fireballs.push({ sx: e.x, sy: e.y - 6, tx, ty, t: -i * 0.18, max: gd.k === 'mortar' ? 2.2 : gd.k === 'ballista' ? 1.1 : 1.7, d: e.dmg * m.lvl ** 0.5, ball: true, toShip: false });
    }
    this.fx.push({ kind: 'cannon', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '', r: gd.k === 'bow' ? 15 : 11, h: Math.atan2(-e.y, -e.x * 0.2) });
    this.emit('megashot', gd.k === 'bow' || gd.k === 'mortar' ? 1 : gd.k === 'ballista' ? 2 : 0);
  }

  /** Arma destruida: da perlas, no cuenta para terminar la oleada y deja el hueco humeando. */
  private killMegaGun(e: Enemy) {
    const gu = e.gun!, h = gu.hull;
    if (h.mega) h.mega.dead[gu.i] = true;
    const pr = Math.max(1, Math.round(e.rew * this.st.pk * (1 + 0.06 * (this.wave - 1))));
    this.gain(pr);
    this.coral += CORAL_KILL * e.rew * this.st.ck * this.zone.reward;
    this.kills++;
    this.text(e.x, e.y - 10, '+' + pr, '#8fe9ff');
    this.fx.push({ kind: 'boom', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#ffb35c', r: 34 });
    this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#fff1b8' });
    this.burst(e.x, e.y, '#ff9a3d', 16, 130);
    this.burst(e.x, e.y, '#3a3a40', 8, 70);
    this.shake = Math.max(this.shake, 0.22);
    this.emit('megabreak');
    this.emit('boom');
  }

  /** Golpe a lo que la criatura ataca: el faro o el barco. */
  private strike(tg: { ship: boolean }, d: number, attacker?: Enemy) {
    if (tg.ship) this.hurtShip(d); else this.hurt(d, attacker);
  }
  /** Daño al barco de suministros; si se hunde, se pierde la partida. */
  hurtShip(d: number) {
    const s = this.ship;
    if (!s || this.over) return;
    s.hp -= d; s.hitT = 0.15;
    if (s.hp <= 0) {
      s.hp = 0;
      this.fx.push({ kind: 'boom', x: s.x, y: s.y, vx: 0, vy: 0, t: 0.8, max: 0.8, c: '#ff8a3d', r: 50 });
      this.burst(s.x, s.y, '#8a5530', 30, 150);
      this.text(s.x, s.y - 30, t('¡BARCO HUNDIDO!'), '#ff6b6b', true, 1.6);
      this.emit('sunk');
      this.gameOver();
    }
  }

  private hurt(d: number, attacker?: Enemy, quiet = false) {
    d *= 1 - this.st.arm;
    if (attacker && d > 0) { const k = attacker.kr ? 'epic-' + attacker.kr.kind : attacker.type === 'tentacle' ? 'part-tentacle' : attacker.type; this.dmgBy[k] = (this.dmgBy[k] || 0) + d; }
    if (this.tv && d > 0) {
      // Escudo de olas (carta): bloquea el golpe entero cada cierto tiempo
      if (this.tvf.shield && this.tvShieldT <= 0) {
        this.tvShieldT = this.tvf.shield;
        this.fx.push({ kind: 'nova', x: 0, y: 0, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#7fe6ff' });
        this.text(0, -40, t('¡Bloqueado!'), '#7fe6ff', false, 0.8);
        this.emit('shieldblock');
        if (attacker && this.st.thorn > 0 && !attacker.dead) this.damage(attacker, this.st.dmg * this.st.thorn, true, 'area');
        return;
      }
      this.loseCrate(d);
    }
    if (this.mode === 'costa' && attacker && !quiet) {
      // Golpe a la muralla: saltan pedacitos de piedra
      const x = Math.max(-COSTA.half, Math.min(COSTA.half, attacker.x));
      for (let i = 0; i < 5; i++) this.fx.push({ kind: 'chip', x: x + (Math.random() - 0.5) * 14, y: -18, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 70, t: 0.7, max: 0.7, c: Math.random() < 0.5 ? '#8a909c' : '#5d6370' });
    }
    if (!quiet && this.shield > 0) { const a = Math.min(this.shield, d); this.shield -= a; d -= a; }
    if (quiet) { this.hp -= d; if (this.wave <= 10) this.hpLost10 += d; }
    else if (d > 0) {
      this.hp -= d;
      if (this.wave <= 10) this.hpLost10 += d;
      this.hurtT = Math.min(0.5, 0.25 + d * 0.01);
      this.shake = Math.min(0.5, this.shake + 0.08 + d * 0.006);
      this.emit('hurt');
    }
    if (attacker && this.st.thorn > 0 && !attacker.dead) {
      this.damage(attacker, this.st.dmg * this.st.thorn, true, 'area');
      this.burst(attacker.x, attacker.y, '#7dd3fc', 3, 50);
    }
    if (this.hp <= 0 && !this.over) {
      if ((this.perm.revive || this.spareLife) && !this.revived) {
        this.revived = true;
        this.relight();
      } else this.gameOver();
    }
  }

  /** Descarga eléctrica de la anguila: golpea al instante. */
  private zap(e: Enemy, tg = this.goal(e)) {
    const rx = e.x - tg.x, ry = e.y - tg.y, d = Math.hypot(rx, ry) || 1, R = tg.ship ? 12 : 28;
    const tx = tg.x + (rx / d) * R, ty = tg.y + (ry / d) * R - 14;
    this.fx.push({ kind: 'zap', x: e.x, y: e.y, tx, ty, vx: 0, vy: 0, t: 0.28, max: 0.28, c: '#b8ffe0' });
    this.burst(tx, ty, '#b8ffe0', 8, 80);
    this.emit('zap');
    this.strike(tg, e.dmg);
  }

  private landNets(dt: number) {
    for (const n of this.nets) {
      n.t -= dt;
      if (n.t > 0) continue;
      this.fx.push({ kind: 'net', x: n.x, y: n.y, vx: 0, vy: 0, t: 2.5, max: 2.5, c: '#e8d9b0', r: n.R });
      this.fx.push({ kind: 'splash', x: n.x, y: n.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#bfe8ff', r: n.R * 0.6 });
      for (const e of this.enemies) {
        if (e.dead || (e.x - n.x) ** 2 + (e.y - n.y) ** 2 > n.R * n.R) continue;
        if (n.hold) { if (e.type !== 'boss') e.stun = Math.max(e.stun, n.hold); e.slowT = Math.max(e.slowT, n.hold + 1.5); continue; }
        e.slowT = 2.5 + 0.3 * (this.lv.tR - 1);
        this.damage(e, this.st.tR, true, 'turret');
      }
    }
    this.nets = this.nets.filter(n => n.t > 0);
  }

  /** Vuelve a encender el faro con 40 % de vida y aleja a las criaturas. */
  private relight() {
    this.hp = this.st.hp * 0.4;
    for (const e of this.enemies) { e.stun = 2; const dd = Math.hypot(e.x, e.y) || 1; if (e.type !== 'boss') { if (this.mode === 'costa') e.y -= 40; else { e.x += (e.x / dd) * 40; e.y += (e.y / dd) * 40; } } }
    this.fx.push({ kind: 'nova', x: 0, y: 0, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#ffb35c' });
    this.text(0, -100, t('¡SEGUNDA LLAMA!'), '#ffb35c', true, 1.6);
    this.emit('revive');
  }

  /** Tienda: seguir la partida después de caer, una vez. No aplica al desafío diario ni a la Cacería. */
  continued = false;
  /** Lo logrado antes de continuar: es lo único que cuenta para récords, ranking, gremio y bandos. */
  clean: { wave: number; shown: number; kills: Record<string, number> } | null = null;
  get canContinue() { return this.over && !this.won && !this.continued && !this.daily && !this.hunt && !this.quit && this.hp <= 0; }
  secondChance() {
    if (!this.canContinue) return false;
    this.clean = { wave: this.wave, shown: this.shownWave, kills: { ...this.killsBy } };
    this.continued = true; this.over = false; this.earned = 0;
    this.relight();
    return true;
  }

  // Solo telemetría. No modifica el saldo ni la recompensa de derrota.
  get visibleWaveCoral() {
    return Math.floor(this.coral + this.shownWave * CORAL_WAVE * this.zone.reward);
  }

  private gameOver() {
    this.over = true;
    this.hp = Math.max(0, this.hp);
    // en la Cacería se empieza en la oleada del jefe: el coral por oleadas cuenta solo la que jugaste
    this.earned = Math.floor(this.coral + (this.hunt ? this.shownWave : this.wave) * CORAL_WAVE * this.zone.reward);
    this.emit('over');
  }

  /** La meta de la prueba: hundir las criaturas pedidas y, si hace falta, terminar con vida suficiente. */
  get trialMet() { const T = this.trial; return !T || (T.kills >= T.n && (!T.hpMin || this.hp / this.st.hp >= T.hpMin)); }

  /** Gana la misión (también lo usan Escolta y Travesía). */
  winLevel() {
    this.won = true;
    this.over = true;
    this.earned = Math.floor(this.coral + this.shownWave * CORAL_WAVE * this.zone.reward) + (this.mode !== 'campaign' ? CORAL_MODE : 0);
    this.emit('win');
  }

  /* ---------- Escolta: el barco de suministros llega, descarga y se va ---------- */
  private updateShip(dt: number) {
    const s = this.ship!, M = MODE_RULES.escolta;
    s.hitT = Math.max(0, s.hitT - dt);
    if (s.phase === 'gap') {
      s.t -= dt;
      if (s.t <= 0) {
        s.ang = this.wr() * Math.PI * 2;
        s.x = Math.cos(s.ang) * 340; s.y = Math.sin(s.ang) * 340;
        s.max = s.hp = M.shipHp * (1 + 0.3 * s.n) * Math.pow(1.04, this.wave);
        s.phase = 'in';
        this.emit('delivery', -1);
      }
      return;
    }
    const dx = Math.cos(s.ang) * M.dock, dy = Math.sin(s.ang) * M.dock * 0.8;
    if (s.phase === 'in') {
      const ex = dx - s.x, ey = dy - s.y, d = Math.hypot(ex, ey), v = M.speed * dt;
      if (d <= v) { s.x = dx; s.y = dy; s.phase = 'dock'; s.t = M.unload; }
      else { s.x += (ex / d) * v; s.y += (ey / d) * v; }
      if (Math.random() < dt * 3) this.fx.push({ kind: 'wake', x: s.x, y: s.y, vx: 0, vy: 0, t: 1, max: 1, c: '', r: 14 });
    } else if (s.phase === 'dock') {
      s.t -= dt;
      if (s.t <= 0) {
        // Entrega: perlas, comida (vida) y suministros
        const pr = Math.round(30 + 12 * s.n + this.wave * 3);
        this.gain(pr);
        this.hp = Math.min(this.st.hp, this.hp + this.st.hp * 0.25);
        this.deliveries++;
        this.text(s.x, s.y - 28, L(`¡Entrega! +${pr} perlas`, `Delivered! +${pr} pearls`), '#8fe9ff', true, 1.6);
        this.fx.push({ kind: 'heal', x: 0, y: 0, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#7ef0c0', r: 70 });
        this.emit('delivery', this.deliveries);
        if (this.deliveries >= M.total) { this.winLevel(); return; }
        s.phase = 'out';
      }
    } else if (s.phase === 'out') {
      const v = M.speed * 1.3 * dt;
      s.x += Math.cos(s.ang) * v; s.y += Math.sin(s.ang) * v;
      if (Math.hypot(s.x, s.y) > 340) { s.phase = 'gap'; s.t = M.gap; s.n++; }
    }
  }

  /* ---------- Travesía «Ruta de entrega»: muelle → faro (vuelta) → muelle ---------- */
  /** Joystick: dirección deseada (−1..1). */
  /** 1 = ida (el mar baja, el barco sube); −1 = vuelta (el mar sube, el barco baja hacia el muelle). */
  get tvDir() { const p = this.tv?.phase; return p === 'back' || p === 'arrive' ? -1 : 1; }
  /** Desplazamiento del dibujo del mar (sigue avanzando en el mismo sentido que el barco). */
  get tvScroll() { const t = MODE_RULES.travesia.total; return this.tvDir < 0 ? t - this.voyage : this.voyage; }
  steer(x: number, y: number) { if (this.tv) { const m = Math.hypot(x, y); const k = m > 1 ? 1 / m : 1; this.tv.jx = x * k; this.tv.jy = y * k; } }
  /** Mueve todo lo que hay en la pantalla: el barco siempre está en (0, 0) del mundo. */
  private shiftWorld(dx: number, dy: number) {
    const mv = (o: { x?: number; y?: number; tx?: number; ty?: number; sx?: number; sy?: number; px?: number; py?: number; gx?: number; gy?: number }) => {
      if (o.x !== undefined) o.x += dx; if (o.y !== undefined) o.y += dy;
      if (o.tx !== undefined) o.tx += dx; if (o.ty !== undefined) o.ty += dy;
      if (o.px !== undefined) o.px += dx; if (o.py !== undefined) o.py += dy;
      if (o.gx !== undefined) o.gx += dx; if (o.gy !== undefined) o.gy += dy;
    };
    const mvS = (o: { sx: number; sy: number }) => { o.sx += dx; o.sy += dy; };
    for (const e of this.enemies) mv(e as never);
    for (const o of this.bolts) mv(o as never);
    for (const o of this.fireballs) { mv(o as never); mvS(o as never); }
    for (const o of this.shells) { mv(o as never); mvS(o as never); }
    for (const o of this.fx) mv(o as never);
    for (const o of this.texts) mv(o as never);
    for (const o of this.nets) mv(o as never);
    for (const o of this.hazards) mv(o as never);
    for (const o of this.pickups) mv(o as never);
    for (const o of this.orbs) mv(o as never);
    for (const o of this.tvMines) mv(o as never);
    const tv = this.tv!;
    for (const o of tv.marks) mv(o as never);
    for (const o of tv.obst) mv(o as never);
    if (tv.dock) mv(tv.dock as never);
    if (tv.lh) mv(tv.lh as never);
    if (tv.gal) mv(tv.gal as never);
  }
  /** Lo que está en el agua se desplaza hacia atrás mientras el barco avanza. */
  private scrollSea(d: number) {
    const tv = this.tv!;
    // Lo que está en el agua fluye con el mar: también las marcas del galeón y adonde caen las balas
    for (const m of tv.marks) m.y += d;
    for (const f of this.fireballs) f.ty += d;
    for (const p of this.pickups) p.y += d;
    for (const o of this.orbs) if (!o.pull) o.y += d;
    for (const m of this.tvMines) m.y += d;
    for (const h of this.hazards) h.y += d;
    for (const o of tv.obst) o.y += d;
    if (tv.dock) tv.dock.y += d;
    if (tv.lh) tv.lh.y += d;
  }
  private moveShip(dx: number, dy: number) {
    const tv = this.tv!; tv.sx += dx; tv.sy += dy; this.shiftWorld(-dx, -dy);
  }
  /* ---------- Travesía: cartas del viaje (src/tvcards.ts) ---------- */
  /** Vuelve a calcular las estadísticas con el Astillero + las cartas tomadas. */
  private applyTvCards() {
    if (!this.cb0 || !this.lv0) return;
    const f = this.tvf = tvFx(this.tvCards), C = this.cb = { ...this.cb0 };
    C.dmg += f.dmg; C.spd += f.spd; C.splash += f.splash; C.burn += f.burn; C.chain += f.chain; C.arm += f.arm;
    this.lv.hp = this.lv0.hp + f.hp / 16; this.lv.thorn = this.lv0.thorn + f.thorn / 0.4;
    this.refresh();
  }
  /** Suma espuma dorada; al llenar la barra se abre la elección de cartas. */
  tvGain(v: number) {
    this.tvXp += v;
    while (this.tvXp >= tvNeed(this.tvLv)) { this.tvXp -= tvNeed(this.tvLv); this.tvLv++; this.tvPending++; }
    if (this.tvPending && !this.tvOffer && !this.over) this.tvDealNext();
  }
  private tvDealNext() {
    const deal = tvDeal(this.tvCards);
    if (!deal.length) { this.tvPending = 0; return; }
    this.tvPending--;
    this.tvOffer = deal;
    this.emit('tvcards');
  }
  /** Elige una de las cartas ofrecidas. */
  pickTv(id: string) {
    if (!this.tvOffer) return false;
    const c = this.tvOffer.find(x => x.id === id);
    if (!c) return false;
    this.tvCards[id] = (this.tvCards[id] || 0) + 1;
    this.tvOffer = null;
    this.applyTvCards();
    // El casco de roble repara lo que agrega; las evoluciones se celebran
    if (c.rarity === 'evo') { this.fx.push({ kind: 'nova', x: 0, y: 0, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '#ffcf5a' }); this.text(0, -70, '¡' + c.name.toUpperCase() + '!', '#ffcf5a', true, 1.8); }
    if (this.tvf.shield && this.tvShieldT > this.tvf.shield) this.tvShieldT = this.tvf.shield;
    if (this.tvPending) this.tvDealNext();
    return true;
  }
  /** Cambia las 3 cartas (una vez por viaje). */
  rerollTv() {
    if (!this.tvOffer || this.tvRerolls <= 0) return false;
    this.tvRerolls--;
    this.tvOffer = tvDeal(this.tvCards);
    return true;
  }
  /** Espuma dorada a la deriva: la atrae el barco si está cerca (más con el Anzuelo / el Imán del Astillero). */
  private orbsUpdate(dt: number, gone: (y: number) => boolean) {
    const R = 95 + Math.max(this.tvf.magnet, this.yb.magnet);
    for (const o of this.orbs) {
      const d = Math.hypot(o.x, o.y);
      if (d < R || o.pull) {
        o.pull = true;
        const v = Math.min(d, (180 + 260 * (1 - Math.min(1, d / R))) * dt);
        if (d > 1) { o.x -= (o.x / d) * v; o.y -= (o.y / d) * v; }
      }
      if (Math.hypot(o.x, o.y) < 16) { o.v = -o.v; this.tvGain(-o.v); this.emit('orb'); if (this.over) return; }
    }
    this.orbs = this.orbs.filter(o => o.v > 0 && !gone(o.y));
  }
  /** Minas de popa: el barco las suelta detrás y estallan cuando pasa una criatura. */
  private minesUpdate(dt: number) {
    const tv = this.tv!, f = this.tvf;
    if (f.mineEvery && (tv.phase === 'out' || tv.phase === 'back')) {
      this.tvMineT -= dt;
      if (this.tvMineT <= 0) {
        this.tvMineT = f.mineEvery;
        const p = boatPt(BOAT.stern, tv.heading);
        this.tvMines.push({ x: p.x * 1.3, y: p.y * 1.3, t: 0, id: this.nid++ });
      }
    }
    for (const m of this.tvMines) {
      m.t += dt;
      const hit = m.t > 0.4 && this.enemies.some(e => !e.dead && !this.hidden(e) && Math.hypot(e.x - m.x, e.y - m.y) < 22 + e.r);
      if (!hit && m.t < 14) continue;
      m.t = -1;
      if (!hit) continue;
      for (const e of this.enemies) if (!e.dead && !this.hidden(e) && Math.hypot(e.x - m.x, e.y - m.y) < f.mineR + e.r) {
        this.damage(e, this.st.dmg * f.mineDmg, false, 'area');
        if (f.fireTrail && !e.dead) { e.burn = Math.max(e.burn, this.st.dmg * 0.6); e.burnT = Math.max(e.burnT, 3); }
      }
      this.fx.push({ kind: 'boom', x: m.x, y: m.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: f.fireTrail ? '#ff6a2a' : '#ff9a52', r: f.mineR * 0.7 });
      this.fx.push({ kind: 'spout', x: m.x, y: m.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '', r: 9 });
      this.emit('boom');
    }
    this.tvMines = this.tvMines.filter(m => m.t >= 0);
  }
  /** Un golpe fuerte tira una caja de la cubierta al agua (se puede recoger si pasas por encima). */
  private loseCrate(d: number) {
    const tv = this.tv;
    if (!tv || this.cargo <= 0 || this.crateCd > 0 || d < this.st.hp * 0.07 || tv.phase === 'turn' || tv.phase === 'arrive') return;
    this.cargo--; this.crateCd = 1.2;
    const a = Math.random() * Math.PI * 2;
    this.pickups.push({ x: Math.cos(a) * 46, y: Math.sin(a) * 30 + this.tvDir * -24, kind: 'caja', id: this.nid++ });
    this.text(0, -46, t('¡Se cayó una caja!'), '#ffb35c', true, 1.1);
    this.emit('cratelost');
  }

  /** Andanada del barco: balas rectas hacia las criaturas más cercanas (o en abanico hacia adelante). */
  tvVolley() {
    const tv = this.tv;
    if (!tv || this.over || tv.bcd > 0 || (tv.phase !== 'out' && tv.phase !== 'back')) return false;
    const Y = this.yb, VN = ROUTE.volleyN + Y.volleyN + this.tvf.volleyN;
    tv.bcd = ROUTE.volleyCd * Y.volleyCd * this.tvf.volleyCd;
    const near = this.enemies.filter(e => !e.dead && !this.hidden(e) && Math.hypot(e.x, e.y) < 360).sort((p, q) => Math.hypot(p.x, p.y) - Math.hypot(q.x, q.y)).slice(0, 3);
    for (let i = 0; i < VN; i++) {
      const e = near.length ? near[i % near.length] : null;
      // Sale de un cañón de costado real: el del lado que mira a su criatura (o alternando si no hay)
      const mz = BOAT.side[Math.floor(i / 2) % 3], P = boatPt(mz, tv.heading), S = boatPt([-mz[0], mz[1], mz[2]], tv.heading);
      const useP = e ? Math.hypot(e.x - P.x, e.y - P.y) < Math.hypot(e.x - S.x, e.y - S.y) : i % 2 === 0;
      const ox = useP ? P.x : S.x, oy = useP ? P.y : S.y;
      this.fx.push({ kind: 'cannon', x: ox, y: oy, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '', r: 4, h: e ? Math.atan2(e.y - oy, e.x - ox) : -Math.PI / 2 });
      const b: Bolt = { x: ox, y: oy, px: ox, py: oy, t: e, d: this.st.dmg * ROUTE.volleyDmg * Y.volleyDmg, crit: false, bounce: false, kind: 'cball', speed: 360, straight: true };
      if (!e) { const a = -Math.PI / 2 + (i - (VN - 1) / 2) * 0.16; (b as Bolt & { vx?: number; vy?: number }).vx = Math.cos(a) * 360; (b as Bolt & { vx?: number; vy?: number }).vy = Math.sin(a) * 360; }
      this.bolts.push(b);
    }
    this.shake = Math.max(this.shake, 0.12);
    this.emit('volley');
    return true;
  }
  private updateVoyage(dt: number) {
    if (this.state === 'cards') return;
    const tv = this.tv!, R = ROUTE, M = MODE_RULES.travesia, [hw, hh] = this.tvHalf(), total = M.total, leg = total / 2;
    const dw = Math.min(2 * hw, 470), dh = dw * DOCK_ASPECT;
    if (!tv.init) {
      // Sale del muelle de su ciudad: el barco atracado, el muelle pegado al borde de abajo
      tv.init = true;
      const by = dockBerthY({ h: dh }, this.zone.id);
      tv.sy = hh - dh + by; tv.sx = 0;
      tv.dock = { x: 0, y: -by, w: dw, h: dh, arrive: false };
    }
    tv.t += dt; tv.bcd = Math.max(0, tv.bcd - dt);
    if (tv.phase === 'turn') { this.turnUpdate(dt); return; }
    const dir = this.tvDir;
    let sp = R.speed;
    if (tv.phase === 'dock') {
      sp = R.speed * Math.min(1, Math.max(0, tv.t - 0.6) / 2.4);
      if (tv.t > 0.6 && tv.t < 0.65) this.emit('zarpa');
      if (tv.t >= 3) { tv.phase = 'out'; tv.t = 0; }
    }
    if (tv.phase === 'arrive') sp = 0;
    if (tv.phase === 'out' && tv.lh) sp = 0;
    // Barco: joystick con inercia, por toda la pantalla (menos la franja del HUD arriba)
    const free = tv.phase === 'out' || tv.phase === 'back' || (tv.phase === 'dock' && tv.t > 1.2);
    let slow = 1;
    if (!this.yb.whirl) for (const o of tv.obst) if (o.kind === 'remolino' && Math.hypot(o.x, o.y) < o.r + 8) slow = 0.55;
    const SS = R.shipSpd * this.yb.ship * (1 + this.tvf.ship);
    const tx = free ? tv.jx * SS * slow : 0, ty = free ? tv.jy * SS * slow : 0;
    const k = Math.min(1, dt * R.accel * this.yb.accel);
    tv.vx += (tx - tv.vx) * k; tv.vy += (ty - tv.vy) * k;
    if (tv.phase === 'arrive' && tv.dock) {
      // Atraca solo: va al punto del muelle
      const bx = tv.dock.x, by = tv.dock.y + dockBerthY(tv.dock, this.zone.id), d = Math.hypot(bx, by);
      // Se acerca despacio y frena al llegar (sin saltos), siempre con la proa hacia el muelle
      const v = Math.min(d, Math.max(16, Math.min(85, d * 1.6)) * dt);
      if (d > 0.5) this.moveShip(bx / d * v, by / d * v);
      tv.heading += Math.atan2(Math.sin(Math.PI / 2 - tv.heading), Math.cos(Math.PI / 2 - tv.heading)) * Math.min(1, dt * 3);
      tv.vx = tv.vy = 0;
      if (tv.t > 2.2 && d < 1.5) {
        this.cargoBack = this.cargo;
        const w = Math.max(1, Math.round((WOOD_GAIN.arrive + this.yb.woodPer) * (0.4 + 0.6 * this.cargo / this.cargoMax) * (this.tvStorm ? TV_STORM.wood : 1))); this.wood += w;
        this.text(0, -40, L(`${this.cargo}/${this.cargoMax} cajas · +${w} madera`, `${this.cargo}/${this.cargoMax} crates · +${w} wood`), '#e8c48a', true, 1.6); this.deliveries = 1; this.winLevel();
      }
      return;
    }
    let dx = tv.vx * dt, dy = tv.vy * dt;
    const nx = Math.max(-hw + 26, Math.min(hw - 26, tv.sx + dx)), ny = Math.max(-hh + 70, Math.min(hh - 46, tv.sy + dy));
    dx = nx - tv.sx; dy = ny - tv.sy;
    if (dx || dy) this.moveShip(dx, dy);
    // Proa hacia donde va: hacia arriba en la ida y hacia abajo en la vuelta, inclinada al girar
    const tilt = Math.max(-0.45, Math.min(0.45, tv.vx / SS * 0.45));
    const want = dir > 0 ? -Math.PI / 2 + tilt : Math.PI / 2 - tilt;
    tv.heading += Math.atan2(Math.sin(want - tv.heading), Math.cos(want - tv.heading)) * Math.min(1, dt * 6);
    // Remolino: te arrastra hacia su centro
    for (const o of tv.obst) if (o.kind === 'remolino') {
      const d = Math.hypot(o.x, o.y);
      if (d < o.r + 30 && d > 2) this.moveShip(o.x / d * 26 * dt, o.y / d * 26 * dt);
    }
    // El cañón giratorio vuelve a mirar al frente si no tiene a quién apuntar
    tv.aimIdle += dt;
    if (tv.aimIdle > 1.2) { const d = Math.atan2(Math.sin(tv.heading - tv.aim), Math.cos(tv.heading - tv.aim)); tv.aim += d * Math.min(1, dt * 3); }
    // Astillero: el Carpintero repara el casco despacio y el Imán atrae los objetos a la deriva
    const regen = this.yb.regen + this.tvf.regen;
    if (regen && this.hp < this.st.hp) this.hp = Math.min(this.st.hp, this.hp + this.st.hp * regen * dt);
    this.tvShieldT = Math.max(0, this.tvShieldT - dt); this.crateCd = Math.max(0, this.crateCd - dt);
    this.minesUpdate(dt);
    if (this.yb.magnet) for (const p of this.pickups) { const d = Math.hypot(p.x, p.y); if (d < this.yb.magnet && d > 1) { p.x -= (p.x / d) * 70 * dt; p.y -= (p.y / d) * 70 * dt; } }
    // El faro es sólido
    if (tv.lh) { const [px, py] = tvfPush(-tv.lh.x, -tv.lh.y); if (px || py) this.moveShip(px, py); }
    // Avance
    this.voyage = Math.min(tv.phase === 'out' ? leg : total, this.voyage + sp * dt);
    this.scrollSea(dir * sp * dt);
    const ahead = (y: number) => dir * (-hh - 50) - tv.sy + y * 0; // borde por donde entra lo nuevo
    const gone = (y: number) => dir > 0 ? y > hh + 80 - tv.sy : y < -hh - 80 - tv.sy;
    if (tv.dock && !tv.dock.arrive && tv.dock.y > hh + 40 - tv.sy) tv.dock = null;
    if (tv.lh && tv.phase === 'back' && tv.lh.y + 130 < -hh - tv.sy) tv.lh = null;
    const open = (tv.phase === 'out' && !tv.lh) || (tv.phase === 'back' && !tv.dock);
    // Objetos a la deriva
    this.pickT -= dt;
    if (this.pickT <= 0 && open) {
      this.pickT = (tv.gal ? ROUTE.galBarrel : this.tvLeg?.kind === 'arrecife' || this.tvLeg?.kind === 'noche' ? 1.7 : 3.2) + this.wr() * 3;
      // Mientras cruza el galeón solo flotan barriles, pocos (para reparar entre andanadas); en el arrecife, más cofres; en la calma, más barriles
      const lk = this.tvLeg?.kind, r = tv.gal || (lk === 'calma' && this.wr() < 0.5) ? 0 : lk === 'arrecife' ? 0.5 + this.wr() * 0.5 : lk === 'noche' ? 0.4 + this.wr() * 0.6 : this.wr();
      this.pickups.push({ x: (this.wr() - 0.5) * 1.7 * hw - tv.sx, y: ahead(0), kind: r < 0.5 ? 'barril' : r < 0.82 ? 'restos' : 'cofre', id: this.nid++ });
    }
    for (const p of [...this.pickups]) if (Math.hypot(p.x, p.y) < 28) this.collect(p);
    this.pickups = this.pickups.filter(p => !gone(p.y));
    this.orbsUpdate(dt, gone);
    if (this.over || this.tvOffer) return;
    // Obstáculos: rocas, minas, remolinos y boyas
    tv.obstT -= dt;
    const legK = this.tvLeg?.kind;
    if (tv.obstT <= 0 && open && !tv.gal && !this.tvFork && legK !== 'calma') {
      tv.obstT = legK === 'arrecife' ? 1.3 + this.wr() * 1.1 : 3.4 + this.wr() * 3.2 - Math.min(1.2, this.zoneIndex * 0.3);
      const r = legK === 'arrecife' ? 0 : this.wr(), kind = r < 0.38 ? 'roca' : r < 0.68 ? 'mina' : r < 0.88 ? 'remolino' : 'boya';
      const rr = kind === 'roca' ? 26 : kind === 'mina' ? 15 : kind === 'remolino' ? 38 : 13;
      tv.obst.push({ kind, x: (this.wr() - 0.5) * 1.7 * hw - tv.sx, y: ahead(0), r: rr, hitT: 0, id: this.nid++ });
    }
    for (const o of tv.obst) {
      o.hitT = Math.max(0, o.hitT - dt);
      const d = Math.hypot(o.x, o.y);
      if (o.kind === 'remolino' || o.kind === 'cartel' || o.gone) continue;
      if (d < o.r + 14) {
        if (o.kind === 'mina') { this.mineBoom(o, true); continue; }
        // Choque: te empuja y, si es roca, daña el casco
        const push = o.r + 14 - d + 0.5;
        this.moveShip(-o.x / (d || 1) * push, -o.y / (d || 1) * push);
        tv.vx *= -0.3; tv.vy *= -0.3;
        if (o.kind === 'roca' && o.hitT <= 0) {
          o.hitT = 0.9; this.hurt(this.st.hp * R.rockDmg * this.yb.hitK, undefined, true);
          this.burst(o.x * 0.5, o.y * 0.5, '#9aa3ad', 8, 80); this.shake = Math.max(this.shake, 0.2); this.emit('rock');
        }
      }
      // Las minas también explotan si una criatura choca con ellas
      if (o.kind === 'mina') for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - o.x, e.y - o.y) < o.r + e.r * 0.6) { this.mineBoom(o, false); break; }
    }
    tv.obst = tv.obst.filter(o => !o.gone && !gone(o.y));
    this.forkUpdate(dt, open, this.voyage / total, hw, hh, ahead(0));
    // Galeón pirata: cruza por delante del barco (arriba en la ida, abajo en la vuelta), invencible, y marca dónde caen sus balas
    const frac = this.voyage / total;
    if (!tv.gal && open && tv.galDone < R.galAt.length && frac >= R.galAt[tv.galDone]) {
      tv.gal = { x: dir * (-hw - 150) - tv.sx, y: (dir > 0 ? -hh * 0.16 : hh * 0.52) - tv.sy, t: 0, shot: 2.2, pose: 0, strong: tv.galDone > 0, dir };
      tv.galDone++;
      // Mientras cruza, el mar queda despejado: solo tú contra sus balas
      this.calmSea(true);
      for (const o of tv.obst) if (!o.gone) { o.gone = true; this.fx.push({ kind: 'splash', x: o.x, y: o.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#bfe8ff', r: 20 }); }
      this.emit('galeon');
      this.text(-tv.sx, (dir > 0 ? hh * 0.12 : -hh * 0.05) - tv.sy, t('¡GALEÓN PIRATA! Esquiva sus balas'), '#ffcf7a', true, 2.2);
    }
    if (tv.gal) {
      const gl = tv.gal;
      gl.t += dt; gl.x += gl.dir * R.galSpd * dt; gl.shot -= dt;
      const every = gl.strong ? R.galEvery * 0.8 : R.galEvery;
      gl.pose = gl.shot < 0.9 ? 1 : gl.shot > every - 0.45 ? 2 : 0;
      const onScreen = gl.x + tv.sx > -hw - 40 && gl.x + tv.sx < hw + 40;
      if (gl.shot <= 0) {
        gl.shot = every;
        if (onScreen) {
          const n = gl.strong ? 6 : 5;
          // Andanada en cadena de proa a popa: cada bala sale de la boca de su cañón (galMuzzle)
          gl.rip = -1e-4; gl.guns = [];
          for (let i = 0; i < n; i++) {
            const gi = Math.round((i * 5) / (n - 1)), mz = galMuzzle(gi, gl.dir), d = i * GAL_RIP;
            gl.guns.push(gi);
            // 1.ª: donde estás · 2.ª: adonde vas · las demás: alrededor de ti
            const x = i === 0 ? 0 : i === 1 ? tv.vx * R.warn * 0.9 : (this.wr() - 0.5) * 220;
            const y = i === 0 ? 0 : i === 1 ? tv.vy * R.warn * 0.9 : (this.wr() - 0.5) * 220;
            tv.marks.push({ x, y, t: -d, max: R.warn + this.yb.warn, R: R.markR, gx: gl.x + mz.x, gy: gl.y + mz.y });
          }
        }
      }
      // Fogonazos de la andanada, uno tras otro, en la boca de cada cañón
      if (gl.rip !== undefined && gl.guns) {
        const prev = gl.rip; gl.rip += dt;
        gl.guns.forEach((gi, i) => {
          const d = i * GAL_RIP;
          if (prev < d && gl.rip! >= d) {
            const mz = galMuzzle(gi, gl.dir);
            this.fx.push({ kind: 'cannon', x: gl.x + mz.x, y: gl.y + mz.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: 'big', r: 4, h: gl.dir * Math.PI / 2 });
            if (i === 0) { this.emit('galfire'); this.shake = Math.max(this.shake, 0.1); }
          }
        });
        if (gl.rip > gl.guns.length * GAL_RIP) { gl.rip = undefined; gl.guns = undefined; }
      }
      if (gl.dir * (gl.x + tv.sx) > hw + 170) tv.gal = null;
    }
    for (const m of tv.marks) {
      m.t += dt;
      if (m.t >= m.max) {
        this.fx.push({ kind: 'boom', x: m.x, y: m.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#ffcf8a', r: 30 });
        this.fx.push({ kind: 'spout', x: m.x, y: m.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#dff4ff', r: 16 });
        if (Math.hypot(m.x, m.y) < m.R + 12) { this.hurt(this.st.hp * R.markDmg * this.yb.hitK, undefined, true); this.shake = Math.max(this.shake, 0.3); }
        for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - m.x, e.y - m.y) < m.R + e.r) this.damage(e, e.max * 0.5, false, 'area');
        this.emit('boom');
      }
    }
    tv.marks = tv.marks.filter(m => m.t < m.max);
    // Llegada al faro (al completar la ida y sin galeón): el mar se despeja y baja rápido hasta tu altura
    if (tv.phase === 'out' && !tv.lh && !tv.gal && this.voyage >= leg) {
      tv.lh = { x: -tv.sx, y: -hh - 120 - tv.sy };
      this.calmSea(); for (const o of tv.obst) o.gone = true; this.pickups = [];
      this.text(-tv.sx, -hh * 0.3 - tv.sy, t('¡EL FARO! Ve hacia él'), '#ffe9a8', true, 1.8);
    }
    if (tv.phase === 'out' && tv.lh) {
      // Baja hasta quedar entero en la pantalla (la torre arriba, la punta del muelle a media pantalla)
      tv.lh.y += Math.min(R.speed * 3 * dt, Math.max(0, -tv.sy + 10 - tv.lh.y));
      // Empieza la entrega al llegar al muelle (o a la orilla), o cuando el faro ya terminó de bajar
      const b = tvfPt(TVF.berth);
      if (Math.hypot(tv.lh.x + b.x, tv.lh.y + b.y + 18) < 34 || tvfPush(-tv.lh.x, -tv.lh.y, 22)[0] || tvfPush(-tv.lh.x, -tv.lh.y, 22)[1] || tv.lh.y >= -tv.sy + 8) this.startTurn();
    }
    // Llegada al muelle: aparece por abajo (sin galeón cruzando) y el barco atraca solo
    if (tv.phase === 'back' && !tv.dock && !tv.gal && this.voyage >= total - (dh + 20)) {
      tv.dock = { x: -tv.sx, y: hh + 20 - tv.sy, w: dw, h: dh, arrive: true };
      this.calmSea(); for (const o of tv.obst) o.gone = true;
    }
    if (tv.phase === 'back' && tv.dock && this.voyage >= total) { this.voyage = total; tv.phase = 'arrive'; tv.t = 0; this.calmSea(); tv.obst = []; this.pickups = []; this.emit('arrive'); }
    if (tv.phase === 'back' && !tv.dock && this.voyage >= total - (dh + 20)) this.voyage = total - (dh + 20); // espera a que pase el galeón
  }
  /** Al rodear el faro o atracar: las criaturas se van y no quedan balas en el aire. */
  private calmSea(keepGal = false) {
    const tv = this.tv!;
    for (const e of this.enemies) if (!e.dead) { e.dead = true; this.fx.push({ kind: 'sink', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.55, max: 0.55, c: '', r: e.r, et: e.type, h: e.hd }); }
    this.enemies = this.enemies.filter(e => !e.dead);
    this.fireballs = []; this.shells = [];
    if (!keepGal) { tv.marks = []; tv.gal = null; }
    this.queue = []; this.state = 'clear';
  }
  private mineBoom(o: TvObst, ship: boolean) {
    o.gone = true;
    this.fx.push({ kind: 'boom', x: o.x, y: o.y, vx: 0, vy: 0, t: 0.55, max: 0.55, c: '#ffb35c', r: 46 });
    this.burst(o.x, o.y, '#ff9a3d', 16, 150);
    this.shake = Math.max(this.shake, 0.35);
    if (ship || Math.hypot(o.x, o.y) < 60) this.hurt(this.st.hp * ROUTE.mineDmg * this.yb.hitK, undefined, true);
    for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - o.x, e.y - o.y) < 60 + e.r) this.damage(e, this.st.dmg * 8, false, 'area');
    this.emit('boom');
  }
  private startTurn() {
    const tv = this.tv!;
    this.calmSea();
    this.pickups = []; tv.obst = [];
    tv.phase = 'turn'; tv.t = 0; tv.turnP = 0;
    tv.turnFrom = { x: tv.sx, y: tv.sy };
    this.text(tv.lh!.x, tv.lh!.y + 40, t('¡El faro! Lleva las provisiones a su muelle'), '#ffe9a8', true, 2);
    this.emit('turn');
  }
  /** En el faro: el barco llega a su muelle (frente a la escalera), deja las provisiones, da media vuelta y regresa. */
  private turnUpdate(dt: number) {
    const tv = this.tv!, L = tv.lh!, T = ROUTE.turnT;
    const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    // Atracadero (marcador Berth del modelo): la proa toca la punta del muelle, el centro del barco queda 16 más abajo
    const B = tvfPt(TVF.berth), bx = L.x + tv.sx + B.x, by = L.y + tv.sy + B.y + 18, f = tv.turnFrom || { x: tv.sx, y: tv.sy };
    const q = sm(0, 0.32, tv.t / T);
    const px = f.x + (bx - f.x) * q, py = f.y + (by - f.y) * q;
    const dx = px - tv.sx, dy = py - tv.sy;
    if (Math.hypot(dx, dy) > 0.05) { tv.heading = Math.atan2(dy, dx); this.moveShip(dx, dy); }
    const p = tv.t / T;
    // Descarga: cajas que van del barco al muelle del faro
    // Descarga: cajas que suben del barco a la punta del muelle (Supply_Drop), donde se van apilando
    if (p > 0.34 && p < 0.7 && Math.random() < dt * 5) {
      const D = tvfPt(TVF.drop);
      this.fx.push({ kind: 'p', x: (Math.random() - 0.5) * 8, y: -6, vx: (L.x + D.x + 6) * 1.25 + (Math.random() - 0.5) * 10, vy: (L.y + D.y + 6) * 1.25 - 30, t: 0.8, max: 0.8, c: '#b08a52', r: 3 });
    }
    if (tv.turnP < 0.36 && p >= 0.36) { this.text(0, -40, t('Entregando provisiones…'), '#ffe9a8', false, 1.6); this.emit('pickup'); }
    if (tv.turnP < 0.68 && p >= 0.68) {
      this.text(L.x, L.y - 10, t('¡Provisiones entregadas!'), '#8fe9ff', true, 1.6); this.emit('supply');
      // Paga según las cajas que llegaron; el farero te carga el encargo de vuelta
      this.cargoOut = this.cargo;
      const w = Math.max(1, Math.round((WOOD_GAIN.supply + this.yb.woodPer) * (0.4 + 0.6 * this.cargo / this.cargoMax))); this.wood += w;
      this.text(L.x, L.y + 12, L_(`${this.cargo}/${this.cargoMax} cajas · +${w} madera`, `${this.cargo}/${this.cargoMax} crates · +${w} wood`), '#e8c48a', true, 1.6);
      this.cargo = this.cargoMax;
      // El farero repara el barco mientras descarga (el viaje es largo y la vida no se regenera sola)
      const fix = this.st.hp * ROUTE.lhRepair; this.hp = Math.min(this.st.hp, this.hp + fix); this.text(L.x, L.y + 30, L_(`+${Math.round(fix)} casco reparado`, `+${Math.round(fix)} hull repaired`), '#7ff0a0', true, 1.6);
    }
    // Media vuelta en el sitio, girando por la derecha (las 16 vistas del barco, sin deformar nada)
    if (p > 0.72) { const r = sm(0.72, 1, p); tv.heading = -Math.PI / 2 + Math.PI * r; }
    tv.turnP = p;
    if (p >= 1) {
      tv.heading = Math.PI / 2; tv.vx = tv.vy = 0;
      // ¿Volver tranquilo o por la ruta de tormenta? (se pausa hasta que el jugador elige)
      this.tvAsk = true; this.emit('tvroute');
    }
  }

  /**
   * Bifurcaciones (§4.3): en TV_FORK.at el mar se divide; salen dos carteles (izquierda y derecha) con una ruta cada uno
   * y una hilera de rocas al medio. Al pasar los carteles, gana el lado por donde va el barco y empieza ese tramo.
   */
  private forkUpdate(dt: number, open: boolean, frac: number, hw: number, hh: number, ay: number) {
    const tv = this.tv!, dir = this.tvDir;
    // Fin del tramo elegido
    if (this.tvLeg && this.voyage >= this.tvLeg.end) {
      if (this.tvLeg.kind === 'niebla' && this.mod?.id === 'niebla') this.mod = null;
      this.text(0, -60 * dir, t('Fin del tramo'), '#bfe8ff', false, 1.2);
      this.tvLeg = null;
    }
    if (this.tvLeg?.kind === 'niebla' && this.mod?.id !== 'niebla') this.mod = MODS.find(m => m.id === 'niebla') || null;
    if (this.tvFork) {
      const F = this.tvFork, [a, b] = F.signs;
      // El cartel del lado por donde va el barco queda marcado (el barco está en x = 0 del mundo)
      a.sel = Math.abs(a.x) <= Math.abs(b.x); b.sel = !a.sel;
      F.t += dt;
      if (F.t < TV_FORK.pick && !a.gone && !b.gone) return;
      const k = F.kinds[a.sel ? 0 : 1];
      // el elegido se queda atrás y el otro se hunde
      (a.sel ? b : a).gone = true; this.tvFork = null;
      this.burst((a.sel ? b : a).x, (a.sel ? b : a).y, '#bfe8ff', 10, 70);
      this.tvLeg = { kind: k, end: this.voyage + MODE_RULES.travesia.total * TV_FORK.len };
      this.tvForks.push(k);
      this.text(0, -70 * dir, TV_FORK.icon[k] + ' ' + forkName(k), TV_FORK.col[k], true, 1.8);
      this.emit('tvfork', TV_FORK.kinds.indexOf(k));
      if (k === 'niebla') {
        // Un pecio escondido en la niebla: restos y un cofre juntos más adelante
        const x = (this.wr() - 0.5) * hw;
        for (const [dx, dy, kind] of [[-22, 0, 'restos'], [22, 10, 'restos'], [0, -22, 'cofre']] as const)
          this.pickups.push({ x: x + dx, y: ay + dir * (-220 + dy), kind, id: this.nid++ });
      }
      return;
    }
    if (!open || tv.gal || this.tvLeg || this.tvForkN >= TV_FORK.at.length || frac < TV_FORK.at[this.tvForkN]) return;
    // Se divide el mar: dos rutas distintas al azar
    this.tvForkN++;
    const FK = globalThis.process?.env?.TVFORK as TvForkKind | undefined, pool = [...TV_FORK.kinds];
    let A = pool.splice(Math.floor(this.wr() * pool.length), 1)[0], B = pool[Math.floor(this.wr() * pool.length)];
    if (FK) { A = FK; B = FK; }
    // Los carteles salen del agua en la parte de adelante de la pantalla (no esperan a llegar desde el borde)
    const X = Math.min(hw * 0.5, 150), y = dir * (-hh * 0.38) - tv.sy + (dir > 0 ? 70 : -40);
    const sA: TvObst = { kind: 'cartel', x: -X - tv.sx, y, r: 18, hitT: 0, id: this.nid++, fk: A, sd: -1 };
    const sB: TvObst = { kind: 'cartel', x: X - tv.sx, y, r: 18, hitT: 0, id: this.nid++, fk: B, sd: 1 };
    tv.obst.push(sA, sB);
    for (const s of [sA, sB]) this.fx.push({ kind: 'splash', x: s.x, y: s.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#bfe8ff', r: 22 });
    this.tvFork = { kinds: [A, B], signs: [sA, sB], t: 0 };
    this.text(0, -80 * dir, t('¡El mar se divide! Vira hacia una ruta'), '#ffe9a8', true, 2.2);
    this.emit('tvsplit');
  }
  /** Vuelta elegida tras el faro: tranquila o de tormenta (más criaturas y más fuertes, ×2 madera, mejor reliquia). */
  chooseRoute(storm: boolean) {
    const tv = this.tv;
    if (!this.tvAsk || !tv) return false;
    this.tvAsk = false; this.tvStorm = storm;
    tv.phase = 'back'; tv.t = 0;
    if (storm) { this.text(0, 60, t('¡Ruta de tormenta!'), '#ffcf5a', true, 1.8); this.lightning = 0.4; this.nextLightning = 1.5; this.emit('tvstorm'); }
    else this.text(0, 60, t('¡De vuelta al muelle!'), '#8fe9ff', true, 1.6);
    return true;
  }
  /** Recoge un objeto a la deriva: el barril repara, los restos mejoran el barco y el cofre guarda fragmentos. */
  private collect(p: Pickup) {
    this.pickups = this.pickups.filter(x => x !== p);
    const got: string[] = [];
    if (p.kind === 'barril' && this.tv) {
      const h = this.st.hp * ROUTE.barrel * this.yb.barrelK; this.hp = Math.min(this.st.hp, this.hp + h);
      got.push(L(`+${Math.round(h)} casco`, `+${Math.round(h)} hull`));
    } else if (p.kind === 'caja') {
      this.cargo = Math.min(this.cargoMax, this.cargo + 1);
      got.push(L(`caja ${this.cargo}/${this.cargoMax}`, `crate ${this.cargo}/${this.cargoMax}`));
      this.emit('crate');
    } else if (p.kind === 'restos' && this.tv) {
      // Los restos ya no dan una mejora invisible: dan mucha espuma dorada (acercan la próxima carta)
      const v = Math.ceil(tvNeed(this.tvLv) * 0.55);
      got.push(L(`+${v} espuma`, `+${v} foam`));
      const w = Math.random() < WOOD_GAIN.restos ? 1 : 0; if (w) { this.wood += w; got.push(L(`${w} madera`, `${w} wood`)); }
      this.found += got.length;
      this.text(p.x, p.y - 16, '+ ' + got.join(' · ').replace(/^\+ \+/, '+'), '#ffe9a8', true, 1.3);
      this.burst(p.x, p.y, '#ffd27a', 12, 90);
      this.emit('pickup');
      this.tvGain(v);
      return;
    } else {
      const pool = ['dmg', 'spd', 'cc', 'rng', 'hp', 'arm', 'bar', 'chain', 'cf'];
      const n = p.kind === 'restos' ? 1 : 1;
      for (let i = 0; i < n; i++) { const open = pool.filter(k => !this.atMax(k)), id = open[Math.floor(Math.random() * open.length)] || pool[0]; if (!this.atMax(id)) this.lv[id]++; got.push(DEFS.find(d => d.id === id)!.name); }
      if (p.kind === 'cofre') { this.chests++; got.push(t('fragmento')); }
      // Madera para el Astillero (las mejoras de arriba son solo para este viaje)
      if (this.tv) { const w = p.kind === 'cofre' ? WOOD_GAIN.cofre : Math.random() < WOOD_GAIN.restos ? 1 : 0; if (w) { this.wood += w; got.push(L(`${w} madera`, `${w} wood`)); } }
      this.refresh();
    }
    this.found += got.length;
    this.text(p.x, p.y - 16, '+ ' + got.join(' · ').replace(/^\+ \+/, '+'), '#ffe9a8', true, 1.3);
    this.burst(p.x, p.y, '#ffd27a', 12, 90);
    this.fx.push({ kind: 'splash', x: p.x, y: p.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#bfe8ff', r: 14 });
    this.emit('pickup');
  }

  /** Progreso de la misión (0-1) en Escolta y Travesía. */
  get missionProgress() {
    if (this.mode === 'escolta') return this.deliveries / MODE_RULES.escolta.total;
    if (this.mode === 'travesia') return Math.min(1, this.voyage / MODE_RULES.travesia.total);
    return 0;
  }

  get score() { return this.wave * 1000 + this.kills; }

  private threat(e: Enemy) {
    const T: Partial<Record<EType, number>> = { puffer: 60, seahorse: 55, boss: 45, captain: 45, megagun: 50, pirate: 40, angler: 42, eel: 35, firefish: 35, narwhal: 30 };
    if (e.toShip && this.ship) return 50 + (T[e.type] || 0);
    return (T[e.type] || 0) + (e.elite ? 25 : 0);
  }

  private target(): Enemy | null {
    const R = this.range;
    const lure = this.lureFor(0, 0, R);
    if (lure) return lure;
    let best: Enemy | null = null, bs = -Infinity;
    for (const e of this.enemies) {
      if (e.dead || this.hidden(e)) continue;
      const d = Math.hypot(e.x, e.y);
      if (d > R + e.r) continue;
      const s = this.aim === 'cerca' ? -d
        : this.aim === 'fuerte' ? e.hp
        : this.aim === 'debil' ? -e.hp
        : this.threat(e) + (400 - d) / 8;
      if (s > bs) { bs = s; best = e; }
    }
    return best;
  }

  private nearestTo(x: number, y: number, maxD: number, ...not: (Enemy | undefined)[]) {
    let b: Enemy | null = null, bd = maxD * maxD;
    for (const e of this.enemies) {
      if (e.dead || not.includes(e) || this.hidden(e)) continue;
      const d = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d < bd) { bd = d; b = e; }
    }
    return b;
  }

  private makeLightning(tx: number, ty: number) {
    const pts: { x: number; y: number }[] = [];
    const x = tx + (Math.random() - 0.5) * 200, y = -340;
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      pts.push({ x: x + (tx - x) * k + (Math.random() - 0.5) * 40 * (1 - k), y: y + (ty - y) * k });
    }
    this.bolt = pts;
  }

  /* ---------- Torretas ---------- */
  private turrets(dt: number) {
    const st = this.st;
    // Arponero: al de más vida a su alcance
    if (st.tA > 0) {
      this.tcd.tA -= dt;
      this.tFire.tA = Math.max(0, this.tFire.tA - dt);
      const p = TURRET_POS.tA;
      let best: Enemy | null = null;
      for (const e of this.enemies) if (!e.dead && !this.hidden(e) && Math.hypot(e.x - p.x, e.y - p.y) < 250 && (!best || e.hp + e.shell > best.hp + best.shell)) best = e;
      if (best) {
        this.tAim.tA = Math.atan2(best.y - p.y, best.x - p.x);
        if (this.tcd.tA <= 0) {
          this.tcd.tA = 1 / (0.6 * (1 + 0.08 * (this.lv.tA - 1)));
          this.tFire.tA = 0.3;
          this.bolts.push({ x: p.x, y: p.y, px: p.x, py: p.y, t: best, d: st.tA, crit: false, bounce: true, kind: 'harpoon', speed: 380 });
          this.emit('harpoon');
        }
      }
    }
    // Lanzarredes: al grupo más denso
    if (st.tR > 0) {
      this.tcd.tR -= dt;
      this.tFire.tR = Math.max(0, this.tFire.tR - dt);
      if (this.tcd.tR <= 0) {
        const R = 45 + 5 * (this.lv.tR - 1);
        let best: Enemy | null = null, bn = 0;
        for (const e of this.enemies) {
          if (e.dead || Math.hypot(e.x, e.y) > 230) continue;
          let n = 0;
          for (const o of this.enemies) if (!o.dead && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < R * R) n++;
          if (n > bn) { bn = n; best = e; }
        }
        if (best) {
          this.tcd.tR = Math.max(2.2, 4 - 0.2 * (this.lv.tR - 1));
          const p = TURRET_POS.tR;
          this.tAim.tR = Math.atan2(best.y - p.y, best.x - p.x);
          this.tFire.tR = 0.36;
          const fly = 0.38;
          this.fx.push({ kind: 'netfly', x: p.x, y: p.y - 6, tx: best.x, ty: best.y, vx: 0, vy: 0, t: fly, max: fly, c: '#e8d9b0', r: R });
          this.nets.push({ x: best.x, y: best.y, R, t: fly });
          this.emit('net');
        } else this.tcd.tR = 0.5;
      }
    }
    // Ancla: golpe en área alrededor de la isla
    if (st.tN > 0) {
      this.tcd.tN -= dt;
      this.slamT = Math.max(0, this.slamT - dt);
      const R = 80 + 6 * (this.lv.tN - 1);
      if (this.tcd.tN <= 0 && this.enemies.some(e => !e.dead && Math.hypot(e.x, e.y) < R)) {
        this.tcd.tN = Math.max(1.5, 3 - 0.15 * (this.lv.tN - 1));
        this.slamT = 0.5;
        this.fx.push({ kind: 'slam', x: 0, y: 10, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#c9a46a', r: R });
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * Math.PI * 2, v = 25 + Math.random() * 90, rr = R * (0.6 + Math.random() * 0.4), life = 0.4 + Math.random() * 0.35;
          this.fx.push({ kind: 'spray', x: Math.cos(a) * rr, y: 10 + Math.sin(a) * rr * 0.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 40 - Math.random() * 70, t: life, max: life, c: '#d8f0ff' });
        }
        for (const e of this.enemies) if (!e.dead && Math.hypot(e.x, e.y) < R + e.r) this.damage(e, st.tN, true, 'turret');
        this.shake = Math.max(this.shake, 0.1);
        this.emit('slam');
      }
    }
  }

  /* ---------- Modo Costa: los huecos apuntan y disparan solos ---------- */
  /** Mejor objetivo para un arma en (px, py): según el modo de apuntar, o el centro del grupo más denso (mortero). */
  private pickFor(px: number, py: number, R: number, minR = 0, dense = 0): Enemy | null {
    const lure = this.lureFor(px, py, R);
    if (lure) return lure;
    let best: Enemy | null = null, bs = -Infinity;
    for (const e of this.enemies) {
      if (e.dead || this.hidden(e)) continue;
      const d = Math.hypot(e.x - px, e.y - py);
      if (d > R + e.r || d < minR) continue;
      let sc: number;
      if (dense) { sc = 0; for (const o of this.enemies) if (!o.dead && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < dense * dense) sc++; sc -= d / 1000; }
      else sc = this.aim === 'cerca' ? -d : this.aim === 'fuerte' ? e.hp : this.aim === 'debil' ? -e.hp : this.threat(e) + (400 - d) / 8;
      if (sc > bs) { bs = sc; best = e; }
    }
    return best;
  }

  /** Punto del recorrido en U del buque: sube por la derecha, rodea el faro por detrás y baja por la izquierda. */
  fleetPath(s: number) {
    const { leg, R, startY } = FLEET, up = startY, arc = Math.PI * R;
    if (s < up) return { x: leg, y: startY - s, hd: -Math.PI / 2 };
    if (s < up + arc) { const a = (s - up) / R; return { x: Math.cos(a) * R, y: -Math.sin(a) * R, hd: -Math.PI / 2 - a }; }
    const k = s - up - arc;
    return { x: -leg, y: k, hd: Math.PI / 2 };
  }
  get fleetLen() { return FLEET.startY * 2 + Math.PI * FLEET.R; }
  private fleetUpdate(dt: number) {
    if (!this.fleet) this.fleetCd = Math.max(0, this.fleetCd - dt);
    this.toolCds.buque = this.fleetCd;
    for (const k of Object.keys(this.toolCds)) if (k !== 'buque') this.toolCds[k] = Math.max(0, this.toolCds[k] - dt);
    if (!this.fleet && this.fleetAt >= 0 && this.t >= this.fleetAt) {
      this.fleetAt = -1;
      const p = this.fleetPath(0);
      this.fleet = { s: 0, x: p.x, y: p.y, hd: p.hd, cd: 1.2, fire: 0, side: 1 };
      this.emit('fleet');
    }
    const f = this.fleet;
    if (!f) return;
    f.s += FLEET.speed * dt;
    if (f.s >= this.fleetLen) { this.fleet = null; return; }
    const p = this.fleetPath(f.s);
    f.x = p.x; f.y = p.y; f.hd = p.hd;
    f.fire = Math.max(0, f.fire - dt);
    f.cd -= dt;
    if (f.cd > 0) return;
    // Andanada de costado: a las criaturas más cercanas dentro del alcance
    const tgs: Enemy[] = [];
    for (let i = 0; i < FLEET.shots; i++) { const e = this.nearestTo(f.x, f.y, FLEET.range, ...tgs); if (e) tgs.push(e); }
    if (!tgs.length) { f.cd = 0.25; return; }
    f.cd = FLEET.cd;
    f.fire = 0.25;
    for (const e of tgs) {
      const a = Math.atan2(e.y - f.y, e.x - f.x);
      f.side = Math.sin(a - f.hd) >= 0 ? 1 : -1;
      const ox = f.x + Math.cos(f.hd + f.side * Math.PI / 2) * 8, oy = f.y + Math.sin(f.hd + f.side * Math.PI / 2) * 8;
      this.bolts.push({ x: ox, y: oy, px: ox, py: oy, t: e, d: this.st.dmg * FLEET.dmg * toolPow(this.gear.tools.buque || 1), crit: false, bounce: false, kind: 'cball', speed: 380, straight: true });
      this.fx.push({ kind: 'cannon', x: ox, y: oy, vx: 0, vy: 0, t: 0.4, max: 0.4, c: 'big', r: 6, h: a });
      this.fx.push({ kind: 'smoke', x: ox + Math.cos(a) * 14, y: oy + Math.sin(a) * 14, vx: Math.cos(a) * 22, vy: Math.sin(a) * 22 - 6, t: 1.2, max: 1.2, c: '', r: 8 });
      this.fx.push({ kind: 'smoke', x: ox + Math.cos(a) * 8, y: oy + Math.sin(a) * 8, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12 - 4, t: 0.9, max: 0.9, c: '', r: 6 });
    }
    this.emit('cannon');
  }

  /** Bala o virote de la Costa: sale apuntando adelantado al objetivo y sigue recto; golpea a la primera criatura que cruza. */
  private costaBolt(b: Bolt, dt: number) {
    if (b.vx === undefined) {
      const e = b.t;
      let tx = e ? e.x : b.x, ty = e ? e.y : b.y - 100;
      if (e && !e.dead) {
        // Apunta adelantado: dónde estará la criatura cuando llegue la bala
        const tt = Math.hypot(tx - b.x, ty - b.y) / b.speed, v = e.stun > 0 ? 0 : e.spd * (e.slowT > 0 ? 0.6 : 1);
        tx += Math.cos(e.hd) * v * tt; ty += Math.sin(e.hd) * v * tt;
      }
      const d = Math.hypot(tx - b.x, ty - b.y) || 1;
      b.vx = (tx - b.x) / d; b.vy = (ty - b.y) / d; b.left = 480;
    }
    b.px = b.x; b.py = b.y;
    const step = b.speed * dt;
    b.x += b.vx! * step; b.y += b.vy! * step; b.left! -= step;
    // ¿Cruzó a alguna criatura en este tramo?
    let hit: Enemy | null = null, best = Infinity;
    for (const e of this.enemies) {
      if (e.dead || this.hidden(e)) continue;
      const ex = e.x - b.px, ey = e.y - b.py, k = Math.max(0, Math.min(step, ex * b.vx! + ey * b.vy!));
      const cx = b.px + b.vx! * k - e.x, cy = b.py + b.vy! * k - e.y, rr = e.r + 5;
      if (cx * cx + cy * cy <= rr * rr && k < best) { best = k; hit = e; }
    }
    if (hit) {
      const e = hit, br = b.br || 0;
      b.gone = true;
      if (b.w) this.hitW(e, b.d, b.w, br, b.crit, b.w === 'canon' || b.crit || Math.random() < 0.35);
      else { const d = this.damage(e, b.d, false, 'turret'); if (d > 0.5) this.text(e.x, e.y - 12, String(Math.round(d)), '#bfe8ff', false, 0.5); }
      if (b.crit) { this.crits++; this.emit('crit'); }
      if (b.kind === 'cball') {
        this.burst(e.x, e.y, '#9aa3b2', 7, 90);
        this.fx.push({ kind: 'boom', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.3, max: 0.3, c: '#ffcf8a', r: br === 1 ? 26 : 14 });
        this.fx.push({ kind: 'splash', x: e.x, y: e.y + 4, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#bfe8ff', r: 10 });
        this.fx.push({ kind: 'spout', x: e.x, y: e.y + 2, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '', r: 6 });
        if (br === 1) {
          const rr = b.fin ? 36 : 26;
          for (const o of this.enemies) if (o !== e && !o.dead && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < (rr + o.r) ** 2) {
            this.hitW(o, b.d * 0.5, 'canon', 1, false, false);
            if (b.fin && !o.dead) { o.burn = Math.max(o.burn, b.d * 0.12); o.burnT = Math.max(o.burnT, 3); }
          }
          if (b.fin && !e.dead) { e.burn = Math.max(e.burn, b.d * 0.12); e.burnT = Math.max(e.burnT, 3); }
        }
      } else {
        this.burst(e.x, e.y, '#e6c58f', 3, 60);
        // Gran Escorpión: el virote atraviesa y alcanza a otra criatura cercana
        if (b.fin && b.w === 'ballesta' && br === 1) {
          const o = this.nearestTo(e.x, e.y, 90, e);
          if (o) { this.hitW(o, b.d * 0.6, 'ballesta', 1, false, false); this.fx.push({ kind: 'ring', x: o.x, y: o.y, vx: 0, vy: 0, t: 0.25, max: 0.25, c: '#ffd27a' }); }
        }
      }
      return;
    }
    // Si no golpea nada, cae al mar al final de su recorrido
    if (b.left! <= 0) {
      b.gone = true;
      this.fx.push({ kind: 'splash', x: b.x, y: b.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#bfe8ff', r: b.kind === 'cball' ? 9 : 5 });
      if (b.kind === 'cball') this.fx.push({ kind: 'spout', x: b.x, y: b.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '', r: 7 });
    }
  }

  private costaUpdate(dt: number) {
    const st = this.st, gy = COSTA.gunY;
    this.lamp = 0;
    this.volleyCd = Math.max(0, this.volleyCd - dt);
    for (const s of this.slots) {
      if (!s.open || !s.w) continue;
      if (s.ice) { s.ice = Math.max(0, s.ice - dt); if (s.ice > 0) { s.on = false; continue; } }
      s.fire = Math.max(0, s.fire - dt);
      s.cd -= dt * (this.spore > 0 ? EPX.hydra.sporeMul : 1);
      s.on = false;
      const W = this.weaponStat(s.w, s.lv, s.br);
      const fin = s.br > 0 && s.lv >= COSTA.maxLv; // forma final
      const tg = this.pickFor(s.x, gy, W.range, s.w === 'mortero' ? 60 : 0, s.w === 'mortero' ? W.R : 0);
      if (!tg) continue;
      const want = Math.atan2(tg.y - gy, tg.x - s.x);
      s.aim += Math.atan2(Math.sin(want - s.aim), Math.cos(want - s.aim)) * Math.min(1, dt * 14);
      if (s.w === 'luz') {
        // Haz continuo sobre el objetivo y los que están pegados a él
        s.on = true; s.tx = tg.x; s.ty = tg.y;
        s.pulse -= dt;
        const flash = s.br === 1 && s.pulse <= 0;
        if (flash) { s.pulse = fin ? 1.4 : 2.2; this.fx.push({ kind: 'ring', x: tg.x, y: tg.y, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '#fff6c8' }); this.emit('blind'); }
        let n = 0;
        for (const e of this.enemies) {
          if (e.dead || n >= W.n || (e.x - tg.x) ** 2 + (e.y - tg.y) ** 2 > (W.R + e.r) ** 2) continue;
          n++;
          this.hitW(e, W.dmg * dt, 'luz', s.br, false, false);
          e.slowT = Math.max(e.slowT, s.br === 1 ? 0.6 : 0.3);
          if (flash && e.type !== 'boss') e.stun = Math.max(e.stun, fin ? 1.1 : 0.6);
        }
        continue;
      }
      if (s.cd > 0) continue;
      s.cd += 1 / W.rate;
      s.fire = 0.22;
      const crit = Math.random() < st.cc;
      const fcrit = crit ? st.cf : 1;
      const mx = s.x + Math.cos(s.aim) * 14, my = gy + Math.sin(s.aim) * 14;
      if (s.w === 'canon') {
        const tgs = [tg];
        for (let i = 1; i < W.n; i++) { const o = this.nearestTo(tg.x, tg.y, 140, ...tgs); if (o) tgs.push(o); }
        for (const t2 of tgs) this.bolts.push({ x: s.x, y: gy, px: s.x, py: gy, t: t2, d: W.dmg * fcrit, crit, bounce: true, kind: 'cball', speed: s.br === 1 ? 300 : 340, w: 'canon', br: s.br, fin });
        this.fx.push({ kind: 'cannon', x: s.x, y: gy, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '', r: 14, h: s.aim });
        this.fx.push({ kind: 'smoke', x: mx, y: my, vx: Math.cos(s.aim) * 14, vy: Math.sin(s.aim) * 14 - 6, t: 0.9, max: 0.9, c: '', r: s.br === 1 ? 9 : 6 });
        this.shake = Math.max(this.shake, s.br === 1 ? 0.06 : 0.03);
        this.emit('cannon');
      } else if (s.w === 'ballesta') {
        for (let i = 0; i < W.n; i++) {
          const t2 = i === 0 ? tg : this.nearestTo(tg.x, tg.y, 120, tg) || tg;
          this.bolts.push({ x: s.x + (i ? 5 * i : -(W.n - 1) * 2.5), y: gy, px: s.x, py: gy, t: t2, d: W.dmg * fcrit, crit, bounce: true, kind: 'quarrel', speed: s.br === 1 ? 640 : 560, w: 'ballesta', br: s.br, fin });
        }
        this.emit('harpoon');
      } else {
        const fly = Math.max(0.6, Math.min(1.2, Math.hypot(tg.x - s.x, tg.y - gy) / 260));
        this.shells.push({ sx: s.x, sy: gy, tx: tg.x, ty: tg.y, t: 0, max: fly, R: W.R, d: W.dmg * fcrit, kind: 'mortar', burn: s.br === 1, cluster: s.br === 2, fin });
        this.fx.push({ kind: 'smoke', x: s.x, y: gy - 10, vx: 0, vy: -18, t: 1.0, max: 1.0, c: '', r: 7 });
        this.emit('slam');
      }
      this.burst(mx, my, '#ffd9a0', 3, 50);
    }
  }

  /** Posición de una bomba de mortero (en el aire describe un arco). */
  shellPos(sh: Shell) {
    const k = Math.max(0, Math.min(1, sh.t / sh.max));
    return { x: sh.sx + (sh.tx - sh.sx) * k, y: sh.sy + (sh.ty - sh.sy) * k, h: sh.kind === 'barrel' ? 0 : Math.sin(k * Math.PI) * 70 };
  }

  /* ---------- Mares 6 y 7 ---------- */
  /** Bancos de kelp nuevos al empezar cada oleada (los quemados no vuelven hasta la siguiente). */
  private growKelp(w: number) {
    const R = this.wr, n = KELP.n + Math.min(2, Math.floor(w / 10));
    this.kelp = [];
    for (let i = 0; i < n * 3 && this.kelp.length < n; i++) {
      const r = KELP.r[0] + R() * (KELP.r[1] - KELP.r[0]);
      let x: number, y: number;
      if (this.mode === 'costa') { x = (R() * 2 - 1) * (COSTA.half - 50); y = -80 - R() * 140; }
      else { const a = R() * Math.PI * 2, d = KELP.d[0] + R() * (KELP.d[1] - KELP.d[0]); x = Math.cos(a) * d; y = Math.sin(a) * d * 0.9; }
      if (this.kelp.every(k => Math.hypot(k.x - x, k.y - y) > k.r + r + 14)) this.kelp.push({ x, y, r, burn: 0 });
    }
  }
  inKelp(x: number, y: number) { for (const k of this.kelp) if (!k.burn && (k.x - x) ** 2 + (k.y - y) ** 2 < k.r * k.r) return true; return false; }
  private burnKelp(k: { x: number; y: number; r: number; burn: number }, quiet: boolean) {
    k.burn = 1.1;
    this.burst(k.x, k.y, '#ffb35c', 14, 90);
    this.fx.push({ kind: 'boom', x: k.x, y: k.y, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#ff9a3d', r: k.r });
    if (!quiet) this.text(k.x, k.y - k.r * 0.6, t('¡KELP QUEMADO!'), '#ffcf8a', false, 0.9);
    for (const e of this.enemies) if (!e.dead && (e.x - k.x) ** 2 + (e.y - k.y) ** 2 < k.r * k.r) { if (e.camo) this.reveal(e); this.damage(e, this.st.dmg, true, 'area'); }
    this.emit('fire');
  }
  /** El dragón de algas queda a la vista (ya se le puede apuntar). */
  private reveal(e: Enemy) {
    e.camo = false; e.hitT = 0.2;
    this.text(e.x, e.y - 18, t('¡AL DESCUBIERTO!'), '#c8f59a', false, 0.9);
    this.emit('reveal');
  }
  /** Rayos marcados: aparece el círculo y cae a los STORM.wind s. La mayoría cae sobre criaturas (las carga); alguno, sobre el faro. */
  private stormMarks(n: number) {
    const live = this.enemies.filter(e => !e.dead && !e.kr && e.type !== 'bpart' && e.type !== 'tentacle' && !SHIP_TYPES.has(e.type));
    for (let i = 0; i < n; i++) {
      let x: number, y: number;
      const o = live.length && Math.random() < 0.8 ? live[Math.floor(Math.random() * live.length)] : null;
      if (o) { x = o.x + (Math.random() - 0.5) * 30; y = o.y + (Math.random() - 0.5) * 30; }
      else if (this.mode === 'costa') { x = (Math.random() * 2 - 1) * (COSTA.half - 30); y = -20; }
      else { const a = Math.random() * Math.PI * 2; x = Math.cos(a) * 20; y = Math.sin(a) * 20; }
      this.marks.push({ x, y, r: STORM.r, t: STORM.wind + i * 0.18, max: STORM.wind + i * 0.18 });
    }
    this.emit('charge');
  }
  private marksUpdate(dt: number) {
    for (const m of this.marks) {
      if (m.t < 0) continue;
      m.t -= dt;
      if (m.t > 0) continue;
      m.t = -1;
      this.fx.push({ kind: 'zap', x: m.x + (Math.random() - 0.5) * 40, y: m.y - 320, tx: m.x, ty: m.y, vx: 0, vy: 0, t: 0.3, max: 0.3, c: '#dfe6ff' });
      this.fx.push({ kind: 'ring', x: m.x, y: m.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#cfd8ff' });
      this.burst(m.x, m.y, '#e6ecff', 16, 130);
      this.shake = Math.max(this.shake, 0.25);
      this.emit('thunder');
      for (const e of this.enemies) {
        if (e.dead || e.kr || e.type === 'bpart' || e.type === 'tentacle' || (e.x - m.x) ** 2 + (e.y - m.y) ** 2 > (m.r + e.r) ** 2) continue;
        this.damage(e, this.st.dmg * 2 + e.max * STORM.hit, true, 'area');
        if (!e.dead && !e.charged && !SHIP_TYPES.has(e.type)) {
          // Cargada: más rápida y fuerte, y suelta más perlas
          e.charged = true; e.spd *= STORM.charge.spd; e.dmg *= STORM.charge.dmg; e.rew *= STORM.charge.rew;
          this.text(e.x, e.y - 16, t('¡CARGADA!'), '#c9d2ff', false, 0.8);
        }
      }
      // ¿Cayó sobre el faro (o la muralla)?
      const near = this.mode === 'costa' ? m.y > -m.r - 10 : Math.hypot(m.x, m.y) < m.r + 32;
      if (near) {
        const tormenta = this.enemies.find(e => !e.dead && e.kr?.kind === 'tormenta');
        if (m.boss && tormenta) this.bossHit(this.st.hp * EPX.storm.hit, tormenta);
        else this.hurt(this.st.hp * STORM.lh);
      }
    }
    this.marks = this.marks.filter(m => m.t >= 0);
  }

  /* ---------- Mecánicas de zona ---------- */
  private mechanics(dt: number) {
    const m = this.zone.mech;
    if (m === 'ice' && this.wave > 0) {
      this.frozen = Math.max(0, this.frozen - dt);
      this.frostT -= dt;
      if (this.frostT <= 3 && !this.frostWarned) { this.frostWarned = true; this.emit('frostwarn'); }
      if (this.frostT <= 0) {
        this.frostT = 16 + Math.random() * 6;
        this.frostWarned = false;
        this.frozen = 4.5;
        this.text(0, -100, t('¡ESCARCHA!'), '#bfe8ff', true, 1.2);
        this.emit('frost');
      }
    }
    if (m === 'lava' && this.wave > 0) {
      this.eruptT -= dt;
      if (this.eruptT <= 0) {
        this.eruptT = 9 + Math.random() * 5;
        const n = 2 + Math.floor(this.wave / 12);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 150;
          this.hazards.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, t: 1.3, r: 42 });
        }
      }
    }
    if (m === 'storm' && this.wave > 0 && this.mode !== 'travesia' && this.state === 'spawn') {
      this.stormT -= dt;
      if (this.stormT <= 0) {
        this.stormT = STORM.every[0] + Math.random() * (STORM.every[1] - STORM.every[0]);
        this.stormMarks(2 + Math.min(2, Math.floor(this.wave / 10)));
      }
    }
    if (this.kelp.length) {
      for (const k of this.kelp) if (k.burn > 0) { k.burn -= dt; if (k.burn <= 0) k.r = 0; }
      this.kelp = this.kelp.filter(k => k.r > 0);
    }
    if (this.marks.length) this.marksUpdate(dt);
    if (this.spore > 0) this.spore = Math.max(0, this.spore - dt);
    if (this.hazards.length) {
      for (const h of this.hazards) {
        h.t -= dt;
        if (h.t <= 0) {
          this.fx.push({ kind: 'boom', x: h.x, y: h.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#ff8a3d', r: h.r * 1.6 });
          this.burst(h.x, h.y, '#ff8a3d', 16, 150);
          for (const e of this.enemies) {
            if (e.dead || (e.x - h.x) ** 2 + (e.y - h.y) ** 2 > (h.r + e.r) ** 2) continue;
            this.damage(e, this.st.dmg * 3 + (e.type === 'boss' ? 0 : e.max * 0.25), true, 'area');
          }
          this.hurt(this.st.hp * (h.pw ?? 0.02)); // ceniza (o charco del Titán)
          this.emit('erupt');
        }
      }
      this.hazards = this.hazards.filter(h => h.t > 0);
    }
  }

  /* ---------- Bucle ---------- */
  // Al final de una oleada del Bosque los caballitos pueden quedarse
  // inmóviles, ocultos y sin daño. Retirar solo sus algas, sin quemarlas.
  private clearStrandedKelp(dt: number) {
    if (this.state !== 'clear' || !this.kelp.length) { this.kelpWait = 0; return; }
    let stranded = false;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.type !== 'seahorse' || !e.inK) { this.kelpWait = 0; return; }
      stranded = true;
    }
    if (!stranded) { this.kelpWait = 0; return; }
    this.kelpWait += dt;
    if (this.kelpWait < 8 - 1e-8) return;
    this.kelpWait = 0;
    this.kelp = this.kelp.filter(k => !this.enemies.some(e =>
      !e.dead && Math.hypot(k.x - e.x, k.y - e.y) < k.r));
  }

  update(dt: number) {
    if (this.preparing || this.over || this.state === 'cards' || this.tvOffer || this.tvAsk) return;
    const st = this.st;
    if (this.mode === 'campaign' && !this.hunt && this.zone.id === 'naufragios') this.clearStrandedKelp(dt);
    if (this.autoFlash && this.flashCd <= 0 && this.enemies.some(e => !e.dead && e.x * e.x + e.y * e.y <= 240 * 240)) this.useFlash();
    this.t += dt;
    // Cacería: el reloj corre desde la oleada del jefe; al acabarse, termina con lo que lograste
    if (this.hunt && this.level && this.wave >= this.level.start && !this.won) {
      this.hunt.t += dt;
      if (this.hunt.t >= HUNT_TIME) { this.hunt.timeout = true; this.gameOver(); return; }
    }
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.shake = Math.max(0, this.shake - dt * 1.4);
    this.flashCd = Math.max(0, this.flashCd - dt);
    this.lightning = Math.max(0, this.lightning - dt);
    this.nextLightning -= dt;
    if (this.nextLightning <= 0) {
      this.lightning = 0.4;
      this.nextLightning = this.bl.tormenta || this.tvStorm ? 3 + Math.random() * 4 : 7 + Math.random() * 11;
      const alive = this.enemies.filter(e => !e.dead && Math.hypot(e.x, e.y) < 260);
      if (this.bl.tormenta && alive.length) {
        const hits = alive.sort(() => Math.random() - 0.5).slice(0, 2 + 2 * this.bl.tormenta);
        this.makeLightning(hits[0].x, hits[0].y);
        for (const e of hits) {
          this.fx.push({ kind: 'strike', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.4, max: 0.4, c: '#dfe8ff', r: 30 });
          this.damage(e, st.dmg * 6, true, 'area');
        }
      } else this.makeLightning((Math.random() - 0.5) * 260, (Math.random() - 0.5) * 200);
      this.emit('thunder');
    }
    this.hp = Math.min(st.hp, this.hp + st.rep * dt);
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    if (this.taps < TAP_MAX) { this.tapT += dt; if (this.tapT >= st.tapCd) { this.tapT = 0; this.taps++; } } else this.tapT = 0;
    if (this.poisonT > 0) {
      this.poisonT -= dt;
      this.hurt(this.poisonDps * dt, undefined, true);
      if (this.poisonT <= 0) this.poisonDps = 0;
      if (this.hp <= 0 && !this.over) { this.hurt(0); if (this.over) return; }
    }
    this.dim = this.enemies.filter(e => !e.dead && e.type === 'angler' && Math.hypot(e.x, e.y) < 160).length;
    if (this.bl.escudo && this.state !== 'pause') this.shield = Math.min(st.bar, this.shield + 3 * this.bl.escudo * dt);

    // Oleadas
    if (this.siegeBack.length) this.siegeReturns(dt);
    if (this.state === 'spawn') {
      this.spawnT -= dt;
      // Con un jefe épico emergiendo, el resto espera a que termine de salir
      if (this.spawnT <= 0 && this.queue.length && this.queue[0] !== 'boss' && this.enemies.some(o => !o.dead && o.kr?.st === 'enter')) this.spawnT = 0.3;
      if (this.spawnT <= 0 && this.queue.length && (!this.tv || ((this.tv.phase === 'out' || this.tv.phase === 'back') && !this.tv.gal && !(this.tv.phase === 'out' && this.tv.lh) && !(this.tv.phase === 'back' && this.tv.dock)))) {
        this.spawn(this.queue.shift()!);
        this.spawnT = Math.max(0.18, 0.95 - this.wave * 0.025);
        if (this.visit > 0 && this.queue.length <= this.visitAt) this.spawnVisitor();
      }
      if (!this.queue.length) this.state = 'clear';
    } else if (this.state === 'clear') {
      // (el Kraken de la Costa termina de hundirse antes de dar la oleada por ganada)
      if (!this.enemies.some(e => !e.dead) && !this.siegeBack.length && !this.fx.some(f => (f.kind === 'krdie' || f.kind === 'wreck') && f.t > 0.3)) {
        this.state = 'pause';
        this.pauseT = 1.6;
        let pw = Math.round(st.pw) + 3 + this.wave;
        const it = Math.min(Math.floor(this.pearls * st.int), (6 + this.wave) * Math.max(1, this.lv.int + (this.perm.interest || 0)));
        if (it > 0) pw += it;
        this.gain(pw);
        this.text(0, -95, '+' + pw + L(' perlas', ' pearls') + (it > 0 ? ' (+' + it + L(' interés)', ' interest)') : ''), '#8fe9ff', true, 1.4);
        this.coral += st.cw * this.zone.reward;
        if (this.bl.marea) this.hp = Math.min(st.hp, this.hp + st.hp * 0.2 * this.bl.marea);
        if ((this.level || this.mode === 'asedio' || this.mode === 'costa') && this.wave >= this.lastWave) { if (this.trial && !this.trialMet) { this.trial.failed = true; this.gameOver(); return; } this.winLevel(); return; }
        if (this.mode === 'aguante' || this.mode === 'travesia') this.pauseT = 0.5;
        if (this.mode === 'costa') this.pauseT = COSTA.pause;
        if ((this.level ? this.shownWave : this.wave) % 5 === 0 && this.mode !== 'travesia') {
          this.dealCards();
          if (this.cardOpts.length) { this.state = 'cards'; this.emit('cards'); return; }
        }
      }
    } else {
      this.pauseT -= dt;
      if (this.pauseT <= 0) { this.wave++; this.startWave(); }
    }

    this.mechanics(dt);
    if (this.over) return;
    if (this.mode === 'costa') this.costaUpdate(dt);
    else { this.turrets(dt); this.landNets(dt); this.fleetUpdate(dt); }

    // Apuntar y disparar desde la linterna (en la costa disparan los huecos de la muralla)
    const tg = this.mode === 'costa' || (this.tv && this.tv.phase !== 'out' && this.tv.phase !== 'back') ? null : this.target();
    if (tg) {
      const want = Math.atan2(tg.y - LAMP_Y, tg.x);
      const diff = Math.atan2(Math.sin(want - this.lamp), Math.cos(want - this.lamp));
      this.lamp += diff * Math.min(1, dt * 18);
    } else this.lamp += dt * 0.7;
    this.cd -= dt * (this.frozen > 0 ? 0.45 : 1) * (this.spore > 0 ? EPX.hydra.sporeMul : 1) * Math.max(0.5, Math.pow(0.72, this.dim));
    if (tg && this.cd <= 0) {
      this.cd = Math.max(0, this.cd + 1 / st.spd);
      const fire = (t: Enemy) => {
        const crit = Math.random() < st.cc;
        if (this.tv) {
          // Travesía: el barco no es un faro; dispara balas de cañón desde la cubierta
          // Desde la boca del cañón giratorio, que gira hacia la criatura (barco-jugador.glb: Swivel_Gun)
          const tv = this.tv, pv = boatPt(BOAT.pivot, tv.heading), a = Math.atan2(t.y - pv.y, t.x - pv.x);
          tv.aim = a; tv.aimIdle = 0;
          const m = boatMuzzle(tv.heading, a), ox = m.x, oy = m.y;
          this.bolts.push({ x: ox, y: oy, px: ox, py: oy, t, d: st.dmg * (crit ? st.cf : 1), crit, bounce: false, kind: 'cball', speed: 480 });
          this.fx.push({ kind: 'cannon', x: ox, y: oy, vx: 0, vy: 0, t: 0.25, max: 0.25, c: '', r: 4, h: a });
          return;
        }
        this.bolts.push({ x: 0, y: LAMP_Y, px: 0, py: LAMP_Y, t, d: st.dmg * (crit ? st.cf : 1), crit, bounce: false, kind: 'light', speed: 480 });
      };
      fire(tg);
      if (st.twin > 0 && Math.random() < st.twin) fire(this.nearestTo(tg.x, tg.y, 160, tg) || tg);
      // Travesía: Cañón doble / volcánico (balas extra a otras criaturas cercanas)
      if (this.tv && this.tvf.twin > 0) {
        const n = Math.floor(this.tvf.twin) + (Math.random() < this.tvf.twin % 1 ? 1 : 0);
        for (let i = 0; i < n; i++) fire(this.nearestTo(tg.x, tg.y, 200, tg) || tg);
      }
      this.emit(this.tv ? 'cannon' : 'shot');
    }

    // Proyectiles del faro y arpones
    for (const b of this.bolts) {
      if (b.w || b.straight) { this.costaBolt(b, dt); continue; }
      // Si su objetivo muere en el camino, la bala sigue derecha: si no toca a nadie, se pierde (no se redirige)
      if (!b.free && (!b.t || b.t.dead)) {
        if (!b.t) { b.gone = true; continue; }
        const vx = b.x - b.px, vy = b.y - b.py, vl = Math.hypot(vx, vy);
        if (vl < 0.001) { b.gone = true; continue; }
        b.free = true; b.vx = vx / vl; b.vy = vy / vl; b.left = 260;
      }
      let e: Enemy | null = null;
      if (b.free) {
        const step = b.speed * dt;
        b.px = b.x; b.py = b.y; b.x += b.vx! * step; b.y += b.vy! * step; b.left! -= step;
        let best = Infinity;
        for (const o of this.enemies) {
          if (o.dead || this.hidden(o)) continue;
          const ex = o.x - b.px, ey = o.y - b.py, k = Math.max(0, Math.min(step, ex * b.vx! + ey * b.vy!));
          const cx = b.px + b.vx! * k - o.x, cy = b.py + b.vy! * k - o.y, rr = o.r + 5;
          if (cx * cx + cy * cy <= rr * rr && k < best) { best = k; e = o; }
        }
        if (!e) {
          if (b.left! <= 0) { b.gone = true; this.fx.push({ kind: 'splash', x: b.x, y: b.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#bfe8ff', r: b.kind === 'cball' ? 9 : 5 }); }
          continue;
        }
        b.x = e.x; b.y = e.y;
      } else e = b.t!;
      const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) || 1, s = b.speed * dt;
      if (!b.free) { b.px = b.x; b.py = b.y; }
      if (b.free || d <= s + e.r * 0.6) {
        b.gone = true;
        const dealt = this.damage(e, b.d * (b.kind === 'harpoon' && e.type === 'shark' ? 1.8 : 1), false, b.kind === 'light' || (this.tv && b.kind === 'cball') ? 'beam' : 'turret');
        if (b.kind === 'harpoon') { this.burst(e.x, e.y, '#c9a46a', 5, 70); continue; }
        this.burst(e.x, e.y, b.crit ? '#ffe27a' : '#fff6c8', b.crit ? 6 : 2, 60);
        if (e.armor && dealt < b.d * 0.5) this.text(e.x, e.y - 12, t('coraza'), '#e8c39e', false, 0.5);
        if (this.bl.fuego && !e.dead) { e.burn = Math.max(e.burn, (dealt * 0.4 * this.bl.fuego) / 2); e.burnT = 2; }
        // Bombillas: quemadura, frenado y daño en área
        const C = this.cb;
        if (C.burn > 0 && !e.dead) { e.burn = Math.max(e.burn, (dealt * C.burn) / 2); e.burnT = Math.max(e.burnT, 2); }
        if (C.slow > 0 && !e.dead && Math.random() < C.slow) e.slowT = Math.max(e.slowT, 0.8);
        if (C.splash > 0 && !b.bounce) {
          for (const o of this.enemies) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 38 + o.r) this.damage(o, b.d * C.splash, false, 'area');
          this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.35, max: 0.35, c: '#fff1c8', r: 30 });
        }
        if (b.crit) {
          this.crits++;
          if (this.bl.hielo) e.slowT = Math.max(e.slowT, 1.5);
          this.text(e.x, e.y - 10, Math.round(dealt) + '!', '#ffe27a', true, 0.7);
          this.emit('crit');
        }
        if (!b.bounce && Math.random() < st.chain) {
          const n = this.nearestTo(e.x, e.y, 110, e);
          if (n) this.bolts.push({ x: e.x, y: e.y, px: e.x, py: e.y, t: n, d: b.d * 0.6, crit: false, bounce: true, kind: this.tv ? 'cball' : 'light', speed: 480 });
        }
      } else { b.x += (dx / d) * s; b.y += (dy / d) * s; }
    }
    this.bolts = this.bolts.filter(b => !b.gone);

    // Disparos enemigos (anguilas)
    for (const s of this.eshots) {
      const d = Math.hypot(s.x, s.y), v = 170 * dt;
      if (d <= v + 30) { s.gone = true; this.hurt(s.d); this.burst(s.x, s.y, s.c, 5, 50); if (this.over) return; }
      else { s.x -= (s.x / d) * v; s.y -= (s.y / d) * v; }
    }
    this.eshots = this.eshots.filter(s => !s.gone);

    if (this.mode === 'escolta') { this.updateShip(dt); if (this.over) return; }
    if (this.mode === 'travesia') { this.updateVoyage(dt); if (this.over) return; }

    // Bombas de mortero
    for (const sh of this.shells) {
      sh.t += dt;
      if (sh.t < sh.max) continue;
      if (sh.gone) continue;
      sh.gone = true;
      this.fx.push({ kind: 'boom', x: sh.tx, y: sh.ty, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#ff8a3d', r: sh.R });
      this.fx.push({ kind: 'splash', x: sh.tx, y: sh.ty, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#bfe8ff', r: sh.R * 0.6 });
      this.burst(sh.tx, sh.ty, sh.kind === 'volley' ? '#ffd27a' : '#ff9a52', sh.kind === 'bomblet' ? 5 : 10, 110);
      this.shake = Math.max(this.shake, sh.kind === 'bomblet' ? 0.04 : 0.08);
      for (const e of this.enemies) {
        if (e.dead || (e.x - sh.tx) ** 2 + (e.y - sh.ty) ** 2 >= (sh.R + e.r) ** 2) continue;
        if (sh.kind === 'volley' || sh.kind === 'barrel') {
          const d = this.damage(e, sh.d, true, 'area'); if (d > 0.5) this.text(e.x, e.y - 12, String(Math.round(d)), '#ffd27a', true, 0.6);
          if (sh.kind === 'barrel' && !e.dead && e.type !== 'boss') e.stun = Math.max(e.stun, TOOLS.barril.stun);
        }
        else {
          this.hitW(e, sh.d, 'mortero', sh.burn ? 1 : sh.cluster ? 2 : 0, false, sh.kind !== 'bomblet');
          if (sh.burn && !e.dead) { e.burn = Math.max(e.burn, sh.d * (sh.fin ? 0.45 : 0.3)); e.burnT = sh.fin ? 6 : 3; }
        }
      }
      if (sh.cluster) for (let i = 0, nb = sh.fin ? 6 : 4; i < nb; i++) {
        const a = i * Math.PI * 2 / nb + 0.4, r = sh.R * 0.9;
        this.shells.push({ sx: sh.tx, sy: sh.ty, tx: sh.tx + Math.cos(a) * r, ty: sh.ty + Math.sin(a) * r * 0.7, t: 0, max: 0.3, R: sh.R * 0.5, d: sh.d * 0.4, kind: 'bomblet' });
      }
      this.emit('boom');
    }
    this.shells = this.shells.filter(sh => !sh.gone);

    // Bolas de fuego del pez ígneo
    for (const f of this.fireballs) {
      if (f.gone) continue;
      f.t += dt;
      if (f.t >= f.max) {
        f.gone = true;
        this.fx.push({ kind: 'boom', x: f.tx, y: f.ty, vx: 0, vy: 0, t: 0.45, max: 0.45, c: f.ball ? '#ffcf8a' : '#ff8a3d', r: f.ball ? 26 : 30 });
        this.burst(f.tx, f.ty, f.ball ? '#555b66' : '#ff8a3d', 10, 110);
        if (f.ball) this.shake = Math.max(this.shake, 0.15);
        const s = this.ship;
        if (f.toShip) { if (s && Math.hypot(s.x - f.tx, s.y - f.ty) < 34) this.hurtShip(f.d); }
        else if (this.tv) { if (Math.hypot(f.tx, f.ty) < 30) this.hurt(f.d); else this.fx.push({ kind: 'spout', x: f.tx, y: f.ty, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#dff4ff', r: 12 }); }
        else this.hurt(f.d);
        if (this.over) return;
      }
    }
    this.fireballs = this.fireballs.filter(f => !f.gone);

    // Criaturas
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.age += dt;
      e.hitT = Math.max(0, e.hitT - dt);
      e.slowT = Math.max(0, e.slowT - dt);
      // Tiburón de tormenta: nada lo frena; bajo la mitad de su vida entra en frenesí
      if (e.type === 'shark') {
        e.slowT = 0;
        if (!e.rage && e.hp < e.max * 0.5) {
          e.rage = true; e.spd *= 1.5; e.atkRate *= 0.6; e.dmg *= 1.2;
          this.text(e.x, e.y - 18, t('¡FRENESÍ!'), '#ff5c7a', true, 0.9); this.emit('enrage');
        }
      }
      // Bosque de los Naufragios: dentro del kelp no se las ve (y van más lentas); el dragón de algas se muestra al acercarse
      e.inK = this.kelp.length > 0 && !e.kr && e.type !== 'bpart' && e.type !== 'tentacle' && !SHIP_TYPES.has(e.type) && this.inKelp(e.x, e.y);
      if (e.camo && (this.mode === 'costa' ? e.y > -115 : Math.hypot(e.x, e.y) < 115)) this.reveal(e);
      if (e.burnT > 0) {
        e.burnT -= dt;
        this.damage(e, e.burn * dt, true, 'area');
        if (Math.random() < dt * 8) this.fx.push({ kind: 'p', x: e.x + (Math.random() - 0.5) * e.r, y: e.y, vx: 0, vy: -30, t: 0.4, max: 0.4, c: '#ff9a3d' });
        if (e.dead) continue;
      }
      e.phase += dt;
      if (e.type === 'mega') { this.megaUpdate(e, dt); continue; }
      if (e.type === 'megagun') { this.megaGunUpdate(e, dt); if (this.over) return; continue; }
      if (e.type === 'capgun') { this.capGunUpdate(e); continue; }
      if (e.stun <= 0 && e.cap) { this.captainUpdate(e, dt); if (this.over) return; continue; }
      if (e.stun <= 0 && e.route) { this.siegeShip(e, dt); if (this.over) return; continue; }
      if (e.type === 'tentacle') { this.tentUpdate(e, dt); if (this.over) return; continue; }
      if (e.type === 'bpart') { this.partUpdate(e, dt); if (this.over) return; continue; }
      if (e.type === 'boss' && e.kr) { this.epicUpdate(e, dt); if (this.over) return; continue; }
      if (e.stun > 0) { e.stun -= dt; continue; }
      // Caballito: cura a las criaturas cercanas cada cierto tiempo, esté donde esté
      if (e.type === 'seahorse') {
        e.atk -= dt;
        if (e.atk <= 0) {
          e.atk = e.atkRate;
          let n = 0;
          for (const o of this.enemies) {
            if (o.dead || o === e || o.hp >= o.max || (o.x - e.x) ** 2 + (o.y - e.y) ** 2 > 85 * 85) continue;
            o.hp = Math.min(o.max, o.hp + o.max * (o.type === 'boss' ? 0.03 : 0.14)); n++;
          }
          if (n) { this.fx.push({ kind: 'heal', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#7ef0c0', r: 85 }); this.emit('heal'); }
        }
      }
      if (e.type === 'boss') {
        e.summonT -= dt;
        if (e.summonT <= 0) {
          e.summonT = e.enraged ? 3.5 : 6;
          for (let i = 0; i < 3; i++) {
            const a = Math.random() * Math.PI * 2;
            this.make(this.zone.minion as EType, e.x + Math.cos(a) * 30, e.y + Math.sin(a) * 30);
            this.waveTotal++;
          }
          this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: this.zone.tint });
        }
        if (!e.enraged && e.age > BOSS_ENRAGE) {
          e.enraged = true; e.dmg *= 1.6; e.atkRate *= 0.6; e.spd *= 1.5;
          this.text(e.x, e.y - 40, t('¡FURIA!'), '#ff5c7a', true, 1.4);
          this.emit('enrage');
        }
      }
      const tg = this.goal(e);
      const rx = e.x - tg.x, ry = e.y - tg.y, d = Math.hypot(rx, ry) || 1;
      // Contra el barco, las cuerpo a cuerpo se pegan al casco y las de distancia se quedan algo más cerca
      const stop = tg.ship ? (e.stop > 100 ? e.stop * 0.7 : e.r + 16) : e.stop;
      const R = tg.ship ? 14 : 30;
      const hitX = tg.x + (rx / d) * R, hitY = tg.y + (ry / d) * R - 6;
      e.hd = Math.atan2(-ry, -rx);
      // Travesía: el mar (y lo que nada en él) se desplaza hacia atrás mientras el barco avanza
      if (this.tv && d > stop + 20 && (this.tv.phase === 'out' || this.tv.phase === 'back')) e.y += this.tvDir * ROUTE.speed * dt;
      e.wakeT -= dt;
      // Foca: bucea 2.2 s y sale 1.6 s mientras se acerca; ya en la orilla, se queda arriba
      if (e.type === 'seal') e.under = d > stop + 4 && e.phase % 3.8 < 2.2;
      // Narval: a 140 se detiene a apuntar 1 s y luego embiste a toda velocidad
      // Raya relámpago: se carga y embiste a toda velocidad; si una red la atrapa mientras se carga o embiste, se queda enredada
      if (e.type === 'ray' && (e.mode === 1 || e.mode === 2) && e.slowT > 0) {
        e.mode = 3; e.stun = 1.2; e.dmg *= 0.3; this.text(e.x, e.y - 16, t('¡ENREDADA!'), '#e8d9b0', true, 0.8); continue;
      }
      if (e.type === 'narwhal' || e.type === 'ray') {
        if (e.mode === 0 && d < (e.type === 'ray' ? 175 : 140) && d > stop + 10) { e.mode = 1; e.chargeT = e.type === 'ray' ? (e.charged ? 0.4 : 0.7) : 1.0; this.emit('charge'); }
        if (e.mode === 1) { e.chargeT -= dt; if (e.chargeT <= 0) e.mode = 2; continue; }
        if (e.mode === 2 && d <= stop) {
          e.mode = 3;
          this.fx.push({ kind: 'bash', x: hitX, y: hitY, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '', r: e.r * 2 });
          this.fx.push({ kind: 'splash', x: hitX, y: hitY, vx: 0, vy: 0, t: 0.6, max: 0.6, c: '#bfe8ff', r: 24 });
          this.shake = Math.max(this.shake, 0.25);
          this.emit('bite');
          this.strike(tg, e.dmg, e);
          e.dmg *= 0.3; e.atk = e.atkRate;
          if (this.over) return;
        }
      }
      if (d > stop) {
        const s = e.spd * dt * (e.slowT > 0 ? 0.5 : 1) * (e.type === 'sardine' ? 1 + 0.25 * Math.sin(e.age * 6 + e.wob) : 1)
          * ((e.type === 'narwhal' || e.type === 'ray') && e.mode === 2 ? 8 : 1) * (e.inK && this.mode !== 'costa' ? KELP.slow : 1);
        e.x -= (rx / d) * s;
        e.y -= (ry / d) * s;
        if (e.wakeT <= 0) {
          e.wakeT = e.type === 'sardine' || e.type === 'mini' ? 0.6 : 0.35;
          this.fx.push({ kind: 'wake', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.9, max: 0.9, c: '', r: e.r });
        }
      } else if (e.type === 'puffer') {
        this.fx.push({ kind: 'boom', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#ffd166', r: 50 });
        this.fx.push({ kind: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.45, max: 0.45, c: '#fff1b8' });
        this.fx.push({ kind: 'splash', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#bfe8ff', r: 26 });
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2, v = 150 + Math.random() * 60;
          this.fx.push({ kind: 'spray', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.35, max: 0.35, c: '#c4851a' });
        }
        this.burst(e.x, e.y, '#ffd166', 18, 140);
        this.kill(e, false);
        this.emit('boom');
        this.strike(tg, e.dmg);
        if (this.over) return;
      } else if (e.type === 'seahorse') {
        // se queda a distancia curando
      } else {
        e.atk -= dt * (e.slowT > 0 ? 0.6 : 1);
        e.lungeT = Math.max(0, e.lungeT - dt);
        if (e.type === 'firefish' || e.type === 'pirate' || e.type === 'captain') {
          if (e.atk <= 0) {
            e.atk = e.atkRate; e.lungeT = 0.24;
            const ball = e.type !== 'firefish';
            const shots = e.type === 'captain' ? 3 : 1;
            for (let i = 0; i < shots; i++) {
              const sp = (i - (shots - 1) / 2) * 16;
              // Travesía: apuntan adonde vas a estar (hay que cambiar de rumbo para esquivar)
              const lead = this.tv && this.wr() < 0.7 ? (ball ? 1.6 : 1.4) * 0.85 : 0, lx = lead * (this.tv?.vx || 0), ly = lead * (this.tv?.vy || 0);
              this.fireballs.push({ sx: e.x, sy: e.y, tx: tg.x + sp + lx, ty: (tg.ship ? tg.y : tg.y - 10) + Math.abs(sp) * 0.3 + ly, t: -i * 0.12, max: ball ? 1.6 : 1.4, d: e.dmg, ball, toShip: tg.ship });
            }
            if (ball) this.fx.push({ kind: 'cannon', x: e.x, y: e.y, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '', r: e.r, h: e.hd });
            this.emit(ball ? 'cannon' : 'fire');
            if (e.type === 'captain' && Math.random() < 0.5) for (let i = 0; i < 2; i++) { this.make('raider', e.x + (i ? 18 : -18), e.y); this.waveTotal++; }
          }
        } else if (e.type === 'eel') {
          // Se carga brillando y luego lanza una descarga instantánea
          if (e.chargeT > 0) {
            e.chargeT -= dt;
            if (e.chargeT <= 0) { this.zap(e, tg); if (this.over) return; }
          } else if (e.atk <= 0) {
            e.atk = e.atkRate;
            e.chargeT = 0.5;
            this.emit('charge');
          }
        } else if (e.atk <= 0) {
          e.atk = e.atkRate;
          e.lungeT = 0.24;
          const hx = hitX, hy = hitY;
          if (e.type === 'boss') {
            this.fx.push({ kind: 'ring', x: 0, y: 0, vx: 0, vy: 0, t: 0.5, max: 0.5, c: '#ff5ca8' });
            this.fx.push({ kind: 'splash', x: hx, y: hy, vx: 0, vy: 0, t: 0.7, max: 0.7, c: '#bfe8ff', r: 30 });
          } else {
            const kind = e.type === 'jelly' || e.type === 'mini' ? 'sting' : e.type === 'turtle' ? 'bash' : 'bite';
            this.fx.push({ kind, x: hx, y: hy, vx: 0, vy: 0, t: 0.3, max: 0.3, c: '', r: e.r, h: e.hd });
            this.emit('bite');
          }
          this.strike(tg, e.dmg, e);
          if (e.type === 'lionfish' && !tg.ship) {
            this.poisonT = 4;
            this.poisonDps = Math.min(this.st.hp * 0.03, this.poisonDps + e.dmg * 0.45);
            this.text(hitX, hitY - 12, t('VENENO'), '#b6f27a', false, 0.6);
            this.emit('poison');
          }
          if (this.over) return;
        }
      }
    }
    this.enemies = this.enemies.filter(e => !e.dead);
    this.separate();

    this.stepFx(dt);
  }

  get boss() { return this.enemies.find(e => e.type === 'boss' || e.type === 'captain' || e.type === 'mega') || null; }
  /** Barra del jefe: en el mega barco, lo que queda de sus armas (y al final, de su casco). */
  bossFrac(b: Enemy) {
    if (b.kr && b.kr.cut < this.epicTotal(b)) {
      // Jefe épico: lo que queda de sus piezas (las vivas cuentan por su vida)
      const total = this.epicTotal(b);
      let left = total - b.kr.cut;
      for (const o of this.enemies) if ((o.tn?.hull === b || o.bp?.hull === b) && !o.dead) left -= 1 - Math.max(0, o.hp / o.max);
      return Math.max(0, left / total);
    }
    if (b.type !== 'mega') return Math.max(0, b.hp / b.max);
    if (this.megaOpen(b)) return Math.max(0, b.hp / b.max);
    let hp = 0, mx = 0;
    for (const o of this.enemies) if (o.gun && o.gun.hull === b) { mx += o.max; if (!o.dead) hp += Math.max(0, o.hp); }
    return mx > 0 ? hp / mx : 1;
  }
  /** Nombre de la barra del Kraken de la Costa. */
  krakenLabel(b: Enemy) {
    const k = b.kr!, total = this.epicTotal(b), left = total - k.cut;
    if (k.sub > 0) return L('SUMERGIDO', 'SUBMERGED');
    if (k.kind === 'titan' && left <= 0) return L(`¡NÚCLEO AL DESCUBIERTO! ${Math.ceil(k.cov)} s`, `CORE EXPOSED! ${Math.ceil(k.cov)} s`);
    if (k.kind === 'tormenta' && k.calm > 0) return L(`¡CALMA DEL OJO! ×2 · ${Math.ceil(k.calm)} s`, `EYE OF CALM! ×2 · ${Math.ceil(k.calm)} s`);
    if ((k.kind === 'hidra' || k.kind === 'tormenta') && left <= 0) return L(`¡AL DESCUBIERTO! ${Math.ceil(k.cov)} s`, `EXPOSED! ${Math.ceil(k.cov)} s`);
    if (left <= 0) return L('¡CUERPO AL DESCUBIERTO!', 'BODY EXPOSED');
    const [es, en] = ({ kraken: ['TENTÁCULOS', 'TENTACLES'], cangrejo: ['PINZAS', 'CLAWS'], serpiente: ['ANILLOS', 'COILS'], titan: ['PLACAS', 'PLATES'], leviatan: ['SEÑUELOS', 'LURES'], hidra: ['CABEZAS', 'HEADS'], tormenta: ['ORBES', 'ORBS'] } as const)[k.kind];
    return L(`${es} ${left}/${total}`, `${en} ${left}/${total}`);
  }
  /** Nombre de la barra del capitán del Asedio: cañones que le quedan, o si está fuera de vista. */
  capLabel(b: Enemy) {
    const c = b.cap!;
    if (c.gap > 0) return L('FUERA DE VISTA', 'OUT OF SIGHT');
    return c.guns ? L(`CAÑONES ${c.guns} + PROA`, `CANNONS ${c.guns} + BOW`) : L('SOLO PROA', 'BOW ONLY');
  }
  /** Qué parte del mega barco se ataca ahora (para el nombre de la barra). */
  megaLabel(b: Enemy) {
    const ph = MEGA.phases[b.mega!.ph];
    return ph.t === 'flee' ? L('¡CASCO AL DESCUBIERTO!', 'HULL EXPOSED') : ph.g === 1 ? L('PROA', 'BOW') : ph.g === 2 ? L('BABOR', 'PORT') : ph.g === 3 ? L('ESTRIBOR', 'STARBOARD') : ph.g === 4 ? L('POPA', 'STERN') : L('LLEGANDO', 'ARRIVING');
  }
  get waveProgress() { return this.state === 'pause' || this.state === 'cards' ? 1 : Math.min(1, this.waveDone / Math.max(1, this.waveTotal)); }
}
