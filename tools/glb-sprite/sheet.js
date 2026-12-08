// Genera hojas de sprites de enemigos desde modelos .glb:
// 16 direcciones (filas) × 4 cuadros de animación (columnas), cámara del juego a 32°.
// Convención de los modelos: +Y arriba, frente hacia +Z, origen en el suelo, largo 1.0.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const TAU = Math.PI * 2;
/** Animaciones por criatura: reciben la escena del modelo y la fase (0..1) del ciclo. */
const ANIM = {
  cangrejo(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Legs_L', 'z', 0.18 * s); rot(o, 'Legs_R', 'z', -0.18 * s);
    rot(o, 'Claw_L', 'y', 0.22 * Math.sin(p * TAU + 1)); rot(o, 'Claw_R', 'y', -0.22 * Math.sin(p * TAU + 1));
    bob(o, 'Body', 0.015 * s);
  },
  medusa(o, p) {
    const s = Math.sin(p * TAU);
    scl(o, 'Bell', 1 + 0.08 * s, 1 - 0.1 * s, 1 + 0.08 * s);
    rot(o, 'Tentacles_Front', 'x', 0.25 * s); rot(o, 'Tentacles_Back', 'x', -0.3 * s);
  },
  anguila(o, p) {
    ['Head', 'Seg_1', 'Seg_2', 'Seg_3', 'Seg_4', 'Seg_5'].forEach((n, i) => rot(o, n, 'y', 0.28 * Math.sin(p * TAU - i * 0.9) * (i ? 1 : 0.4)));
  },
  'pez-globo'(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Fin_L', 'y', 0.5 * s); rot(o, 'Fin_R', 'y', -0.5 * s); rot(o, 'Tail', 'y', 0.4 * s);
    scl(o, 'Spikes', 1 + 0.05 * s, 1 + 0.05 * s, 1 + 0.05 * s);
    bob(o, 'Body', 0.02 * s);
  },
  tortuga(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Flipper_FL', 'y', 0.45 * s); rot(o, 'Flipper_FR', 'y', -0.45 * s);
    rot(o, 'Flipper_BL', 'y', -0.3 * s); rot(o, 'Flipper_BR', 'y', 0.3 * s);
  },
  ermitano(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Claw_L', 'y', 0.25 * s); rot(o, 'Claw_R', 'y', -0.25 * s); rot(o, 'Legs', 'x', 0.1 * s);
    bob(o, 'Shell', 0.012 * Math.abs(s));
  },
  sardina(o, p) { rot(o, 'Tail', 'y', 0.6 * Math.sin(p * TAU)); rot(o, 'Body', 'y', 0.08 * Math.sin(p * TAU + 1)); },
  // ---- Criaturas de los mundos (V2) ----
  caballito(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Tail', 'z', 0.35 * s); rot(o, 'Fin', 'y', 0.45 * Math.sin(p * TAU * 2)); rot(o, 'Head', 'x', 0.06 * s);
    bob(o, 'Body', 0.015 * s); bob(o, 'Crest', 0.015 * s);
  },
  estrella(o, p) {
    const s = Math.sin(p * TAU);
    ['Arm_1', 'Arm_2', 'Arm_3', 'Arm_4', 'Arm_5'].forEach((n, i) => rot(o, n, 'y', 0.12 * Math.sin(p * TAU + i * 1.26)));
    scl(o, 'Body', 1 + 0.03 * s, 1, 1 + 0.03 * s);
  },
  langosta(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Legs_L', 'z', 0.16 * s); rot(o, 'Legs_R', 'z', -0.16 * s);
    rot(o, 'Claw_L', 'y', 0.2 * Math.sin(p * TAU + 1)); rot(o, 'Claw_R', 'y', -0.2 * Math.sin(p * TAU + 1));
    rot(o, 'Antennae', 'y', 0.12 * s); rot(o, 'Tail', 'x', 0.08 * s);
  },
  'pez-leon'(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Fin_L', 'y', 0.4 * s); rot(o, 'Fin_R', 'y', -0.4 * s); rot(o, 'Tail', 'y', 0.4 * s);
    scl(o, 'Spines', 1, 1 + 0.04 * s, 1);
  },
  narval(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Flipper_L', 'y', 0.35 * s); rot(o, 'Flipper_R', 'y', -0.35 * s); rot(o, 'Tail', 'y', 0.35 * s);
    rot(o, 'Body', 'y', 0.05 * Math.sin(p * TAU + 1));
  },
  foca(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Flipper_L', 'y', 0.4 * s); rot(o, 'Flipper_R', 'y', -0.4 * s); rot(o, 'Tail', 'y', 0.4 * s); rot(o, 'Head', 'y', 0.06 * s);
  },
  'pez-igneo'(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Tail', 'y', 0.45 * s); rot(o, 'Mouth', 'x', 0.08 * (1 + s)); scl(o, 'Dorsal', 1, 1 + 0.06 * s, 1);
  },
  'tortuga-volcanica'(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Flipper_FL', 'y', 0.4 * s); rot(o, 'Flipper_FR', 'y', -0.4 * s);
    rot(o, 'Flipper_BL', 'y', -0.28 * s); rot(o, 'Flipper_BR', 'y', 0.28 * s); rot(o, 'Head', 'y', 0.05 * s);
  },
  rape(o, p) {
    const s = Math.sin(p * TAU);
    rot(o, 'Fin_L', 'y', 0.35 * s); rot(o, 'Fin_R', 'y', -0.35 * s); rot(o, 'Tail', 'y', 0.35 * s);
    rot(o, 'Lure', 'x', 0.18 * Math.sin(p * TAU + 1)); rot(o, 'Jaw', 'x', 0.05 * (1 + s));
  },
  'medusa-fantasma'(o, p) {
    const s = Math.sin(p * TAU);
    scl(o, 'Bell', 1 + 0.08 * s, 1 - 0.1 * s, 1 + 0.08 * s);
    rot(o, 'Tentacles_Front', 'x', 0.25 * s); rot(o, 'Tentacles_Back', 'x', -0.3 * s);
  },
  // ---- Barcos y objetos de los modos nuevos ----
  // Barco del jugador (V2, dic 2026) en 3 capas: casco y cubierta sin el cañón giratorio ni el aparejo; aparejo solo
  // (mástil, velas, jarcias, banderín; lo demás tapa por profundidad) y el cañón giratorio solo (se apunta en el juego)
  'barco-jugador'(o, p) { layer(o, { hide: ['Swivel_Gun', 'Markers', ...BJ_UP] }); },
  'barco-jugador-velas'(o, p) {
    layer(o, { only: BJ_UP, occlude: true }); hideN(o, ['Swivel_Gun', 'Markers']);
    const s = Math.sin(p * TAU); rot(o, 'Sail', 'y', 0.04 * s); rot(o, 'Jib', 'y', -0.05 * s); rot(o, 'Pennant', 'y', 0.35 * Math.sin(p * TAU + 1));
  },
  'barco-jugador-canon'(o) { layer(o, { only: ['Swivel_Gun'] }); },
  'barco-guerra'(o, p) { const s = Math.sin(p * TAU); rot(o, 'Sails', 'y', 0.05 * s); rot(o, 'Flag', 'y', 0.4 * Math.sin(p * TAU + 1)); bob(o, 'Hull', 0.006 * s); },
  'barco-suministros'(o, p) { const s = Math.sin(p * TAU); rot(o, 'Sail', 'y', 0.05 * s); rot(o, 'Flag', 'y', 0.35 * Math.sin(p * TAU + 1)); bob(o, 'Hull', 0.006 * s); },
  'barco-pirata'(o, p) { const s = Math.sin(p * TAU); rot(o, 'Sail_Fore', 'y', 0.05 * s); rot(o, 'Sail_Main', 'y', -0.05 * s); rot(o, 'Flag', 'y', 0.4 * Math.sin(p * TAU + 1)); },
  // Faro de la Travesía (estático, siempre de frente): el giro del pivote (h = 0 → π/2) se deshace aquí para que el
  // muelle (+Z) mire a la cámara; los marcadores no se dibujan; gira la lente, se mecen bandera y gancho, late la espuma
  'faro-travesia'(o, p) {
    o.rotation.y = -Math.PI / 2;
    const mk = o.getObjectByName('Markers'); if (mk) mk.visible = false;
    const s = Math.sin(p * TAU);
    rot(o, 'Lens', 'y', p * TAU);
    rot(o, 'Flag', 'y', 0.35 * s); rot(o, 'Crane_Hook', 'z', 0.08 * Math.sin(p * TAU + 1));
    scl(o, 'Foam', 1 + 0.012 * s, 1, 1 + 0.012 * s);
    for (const n of ['Lens', 'Pier_Lantern', 'Path_Lanterns']) { const e = o.getObjectByName(n); if (e) e.traverse(m => { if (m.material) m.material.emissiveIntensity = 1 + 0.18 * Math.sin(p * TAU * 2 + n.length); }); }
  },
  // Galeón de la Travesía: velas y banderas se mecen; los marcadores de las bocas (Muzzle_*) no se dibujan
  'barco-galeon'(o, p) {
    const s = Math.sin(p * TAU);
    o.traverse(n => { if (/^Muzzle_/.test(n.name)) n.visible = false; });
    rot(o, 'Sail_Fore', 'y', 0.035 * s); rot(o, 'Sail_Main', 'y', -0.03 * s); rot(o, 'Sail_Mizzen', 'y', 0.035 * Math.sin(p * TAU + 0.8));
    rot(o, 'Flag_Main', 'y', 0.35 * Math.sin(p * TAU + 1)); rot(o, 'Flag_Stern', 'y', 0.3 * Math.sin(p * TAU + 2));
  },
  'barco-capitan'(o, p) { const s = Math.sin(p * TAU); rot(o, 'Sail_1', 'y', 0.04 * s); rot(o, 'Sail_2', 'y', -0.04 * s); rot(o, 'Sail_3', 'y', 0.04 * s); rot(o, 'Pennant', 'y', 0.4 * Math.sin(p * TAU + 1)); },
  'barco-abordador'(o, p) { const s = Math.sin(p * TAU); rot(o, 'Oar_L1', 'y', 0.35 * s); rot(o, 'Oar_L2', 'y', 0.35 * s); rot(o, 'Oar_R1', 'y', -0.35 * s); rot(o, 'Oar_R2', 'y', -0.35 * s); bob(o, 'Crew', 0.008 * Math.abs(s)); },
  'objeto-cofre'(o, p) { const s = Math.sin(p * TAU); scl(o, 'Glow', 1, 1 + 0.25 * s, 1); bob(o, 'Coins', 0.01 * s); rot(o, 'Lid', 'x', -0.04 * s); },
  'objeto-restos'(o, p) { bob(o, 'Cloth', 0.006 * Math.sin(p * TAU)); },
  // ---- Decoración de la Bahía (fija; se mece o parpadea suavemente) ----
  'deco-boya'(o, p) {
    const s = Math.sin(p * TAU);
    for (const n of ['Buoy', 'Lamp', 'Chain']) bob(o, n, 0.008 * s);
    const lamp = o.getObjectByName('Lamp');
    if (lamp) lamp.traverse(m => { if (m.material) m.material.emissiveIntensity = 1.1 + 0.5 * s; });
  },
  'deco-red'(o, p) { o.rotation.x = 0.025 * Math.sin(p * TAU); o.rotation.z = 0.02 * Math.cos(p * TAU); },
  'deco-bote-hundido'(o, p) { o.rotation.z = 0.03 * Math.sin(p * TAU); bob(o, 'Rope', 0.006 * Math.sin(p * TAU)); },
};
const base = new Map();
function rest(n) { if (!base.has(n)) base.set(n, { r: n.rotation.clone(), p: n.position.clone(), s: n.scale.clone() }); return base.get(n); }
function node(o, name) { const n = o.getObjectByName(name); if (n) rest(n); return n; }
function rot(o, name, ax, v) { const n = node(o, name); if (n) n.rotation[ax] = base.get(n).r[ax] + v; }
function bob(o, name, v) { const n = node(o, name); if (n) n.position.y = base.get(n).p.y + v; }
function scl(o, name, x, y, z) { const n = node(o, name); if (n) { const b = base.get(n).s; n.scale.set(b.x * x, b.y * y, b.z * z); } }

/** layers (opcional): un cuadro por capa, cada una con { only } o { hide } (ver `layer`); p. ej. el mega barco
 *  sin armas (casco) y cada arma sola en su columna, con el mismo encuadre que la hoja completa. */
window.makeSheet = async (url, kind, px, dirs = 16, frames = 4, elevDeg = 32, half = 0.72, layers = null) => {
  if (layers) frames = layers.length;
  base.clear();
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(px, px); r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const model = (await new GLTFLoader().loadAsync(url)).scene;
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);
  // Luz neutra: el juego oscurece y colorea encima con su iluminación nocturna
  scene.add(new THREE.HemisphereLight(0xe6eeff, 0x40485a, 1.5));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.7); key.position.set(-3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8c4ff, 0.7); rim.position.set(3, 2.5, -4); scene.add(rim);
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 50);
  const e = elevDeg * Math.PI / 180;
  cam.position.set(0, Math.sin(e) * 10 + 0.18, Math.cos(e) * 10);
  cam.lookAt(0, 0.18, 0); cam.updateMatrixWorld();
  const sheet = document.createElement('canvas'); sheet.width = px * frames; sheet.height = px * dirs;
  const g = sheet.getContext('2d');
  const anim = ANIM[kind] || (() => {});
  for (let d = 0; d < dirs; d++) {
    // Rumbo en coordenadas del juego (x a la derecha, y hacia abajo): h = d·360/dirs
    const h = (d / dirs) * TAU;
    pivot.rotation.y = Math.PI / 2 - h; // +Z del modelo apunta al rumbo
    for (let f = 0; f < frames; f++) {
      if (layers) layer(model, layers[f]); else anim(model, f / frames);
      r.render(scene, cam);
      g.drawImage(r.domElement, f * px, d * px);
    }
  }
  const o = new THREE.Vector3(0, 0, 0).project(cam);
  return {
    png: sheet.toDataURL('image/png'),
    meta: { px, dirs, frames, half, ox: (o.x + 1) / 2 * px, oy: (1 - o.y) / 2 * px, ppu: px / (2 * half) },
  };
};

/* ---------- Poses (una sola dirección, cuadros con pose propia) — Mega Kraken de la Costa ---------- */
/** Cada función recibe el modelo y un objeto de pose `q` (lo arma bake-kraken.py, un cuadro por pose). */
const POSE = {
  // Cuerpo: q.t = fase del ciclo de reposo (0..1), q.roar = 0..1 (abre la mandíbula, alza los brazos, ojos más fuertes)
  'kraken-mega'(o, q) {
    const s = Math.sin(q.t * TAU), r = q.roar || 0;
    ['Arm_L1', 'Arm_L2', 'Arm_L3'].forEach((n, i) => { rot(o, n, 'y', 0.13 * Math.sin(q.t * TAU + i * 1.3)); rot(o, n, 'z', -0.05 * Math.sin(q.t * TAU + i) - 0.32 * r); });
    ['Arm_R1', 'Arm_R2', 'Arm_R3'].forEach((n, i) => { rot(o, n, 'y', -0.13 * Math.sin(q.t * TAU + i * 1.3 + 0.7)); rot(o, n, 'z', 0.05 * Math.sin(q.t * TAU + i + 0.7) + 0.32 * r); });
    const d = q.dead || 0;
    rot(o, 'Jaw', 'x', (0.05 * (1 + s) + 0.5 * r) * (1 - d) - 0.04 * d);
    // Muerto: cierra los ojos (se aplastan y se apaga el brillo) y los brazos caen
    for (const n of ['Eye_L', 'Eye_R']) scl(o, n, 1, 1 - 0.88 * d, 1);
    for (const n of ['Eye_Glow_L', 'Eye_Glow_R']) scl(o, n, 1 - d, 1 - d, 1 - d);
    if (d) for (const n of ['Arm_L1', 'Arm_L2', 'Arm_L3', 'Arm_R1', 'Arm_R2', 'Arm_R3']) { const nn = node(o, n); if (nn) nn.rotation.x = base.get(nn).r.x + 0.25 * d; }
    for (const n of ['Mantle', 'Spikes', 'Barnacles', 'Harpoons']) scl(o, n, 1 + 0.018 * s + 0.04 * r, 1 + 0.025 * s + 0.06 * r, 1 + 0.018 * s + 0.04 * r);
    for (const n of ['Eye_L', 'Eye_R', 'Eye_Glow_L', 'Eye_Glow_R']) { const e = o.getObjectByName(n); if (e) e.traverse(m => { if (m.material) m.material.emissiveIntensity = (1 + 0.35 * s + 1.2 * r) * (1 - (q.dead || 0)); }); }
    scl(o, 'Foam_Ring', 1 + 0.04 * Math.sin(q.t * TAU * 2), 1, 1 + 0.04 * Math.sin(q.t * TAU * 2));
  },
  // Tentáculo: q.t = fase del vaivén; q.curl = curva por segmento (rad, + hacia la muralla = +Z); q.sway = amplitud del vaivén
  'kraken-tentaculo'(o, q) {
    for (let i = 1; i <= 10; i++) {
      const n = 'Seg_' + String(i).padStart(2, '0'), f = i / 10;
      // q.base dobla los 3 primeros segmentos (el "hombro": cae sobre la muralla como un brazo); q.curl el resto
      rot(o, n, 'x', (i <= 3 ? (q.base || 0) : 0) + q.curl * (0.6 + 0.8 * f) + q.sway * 0.4 * Math.sin(q.t * TAU - i * 0.55));
      rot(o, n, 'z', q.sway * Math.sin(q.t * TAU - i * 0.45));
    }
    rot(o, 'Club', 'x', q.curl * 1.4);
    scl(o, 'Splash', 1 + 0.08 * Math.sin(q.t * TAU * 2), 1, 1 + 0.08 * Math.sin(q.t * TAU * 2));
  },
};
/** Aparejo del barco del jugador y ocultar nodos con sus hijos (para capas que tapan por profundidad). */
const BJ_UP = ['Mast', 'Sail', 'Jib', 'Pennant', 'Rigging'];
function hideN(o, names) { for (const n of names) { const x = o.getObjectByName(n); if (x) x.traverse(m => { if (m.isMesh) m.visible = false; }); } }
/* ---------- Jefes épicos: capas (cuerpo sin piezas + cada pieza sola, mismo encuadre) ---------- */
/** q.only = nodos que se ven (con sus hijos); q.hide = nodos ocultos (con sus hijos). */
const ORIG_MAT = new WeakMap();
let OCCLUDER = null;
function layer(o, q) {
  o.traverse(m => {
    if (!m.isMesh) return;
    let n = m, keep = false, hid = false;
    while (n) { if (q.only && q.only.includes(n.name)) keep = true; if (q.hide && q.hide.includes(n.name)) hid = true; n = n.parent; }
    const show = (!q.only || keep) && !hid;
    if (!ORIG_MAT.has(m)) ORIG_MAT.set(m, m.material);
    // q.occlude: lo que no se ve igual tapa (solo profundidad), para que una pieza sola no salga por encima de las velas
    if (q.occlude && !show) {
      OCCLUDER = OCCLUDER || new THREE.MeshBasicMaterial({ colorWrite: false });
      m.material = OCCLUDER; m.visible = true; m.renderOrder = -1; // primero, para que su profundidad tape lo de atrás
    } else { m.material = ORIG_MAT.get(m); m.visible = show; m.renderOrder = 0; }
  });
}
/** Brillo de los materiales emisivos bajo esos nodos (k = 0 apaga). */
function glow(o, names, k) { for (const nm of names) { const x = o.getObjectByName(nm); if (x) x.traverse(m => { if (m.material) m.material.emissiveIntensity = k; }); } }
const LEGS = ['Leg_L1', 'Leg_L2', 'Leg_L3', 'Leg_R1', 'Leg_R2', 'Leg_R3'];
Object.assign(POSE, {
  // Rey Cangrejo: q.t reposo, q.grip 0..1 (las pinzas bajan y cierran), q.shell 0..1 (se encierra), q.dead 0..1
  'jefe-cangrejo-mega'(o, q) {
    layer(o, q);
    const s = Math.sin(q.t * TAU), g = q.grip || 0, sh = q.shell || 0, d = q.dead || 0;
    LEGS.forEach((n, i) => rot(o, n, 'z', (i < 3 ? 1 : -1) * (0.09 * Math.sin(q.t * TAU + i * 1.4) * (1 - sh) - 0.18 * d - 0.12 * sh)));
    for (const n of ['Eye_L', 'Eye_R']) { rot(o, n, 'x', 0.12 * Math.sin(q.t * TAU + 1) - 0.5 * sh); scl(o, n, 1, 1 - 0.75 * Math.max(sh, d), 1); }
    rot(o, 'Mandibles', 'x', 0.12 * s * (1 - d));
    for (const [c, p, sg] of [['Claw_L', 'Pincer_L', 1], ['Claw_R', 'Pincer_R', -1]]) {
      rot(o, c, 'y', sg * (0.07 * s * (1 - g) + 0.18 * g + 0.35 * sh));
      rot(o, c, 'x', 0.62 * g + 0.15 * sh + 0.2 * d);
      scl(o, c, 1 + 0.12 * g, 1, 1 + 0.22 * g);
      rot(o, p, 'y', sg * (-0.45 * (1 - g) * (0.7 + 0.3 * s) + 0.12 * g));
    }
    scl(o, 'Shell', 1 + 0.015 * s, 1 - 0.12 * sh, 1 + 0.015 * s);
    glow(o, ['Eye_L', 'Eye_R'], (1 + 0.3 * s) * (1 - d));
  },
  // Serpiente: q.t reposo, q.breath 0..1 (se echa atrás y abre las fauces), q.dead 0..1
  'jefe-serpiente-cabeza'(o, q) {
    layer(o, q);
    const b = q.breath || 0, d = q.dead || 0;
    ['Neck_1', 'Neck_2', 'Neck_3', 'Neck_4'].forEach((n, i) => {
      rot(o, n, 'z', 0.06 * Math.sin(q.t * TAU - i * 0.8) * (1 - d));
      rot(o, n, 'x', -0.1 * b * (i < 2 ? 1 : -0.4) + 0.06 * Math.sin(q.t * TAU - i * 0.6) + 0.07 * d);
    });
    rot(o, 'Jaw', 'x', 0.05 * (1 + Math.sin(q.t * TAU)) + 0.6 * b);
    scl(o, 'Breath_Glow', 1 + b, 1 + b, 1 + b * 1.5);
    glow(o, ['Breath_Glow'], 0.6 + 2.5 * b);
    for (const n of ['Eye_L', 'Eye_R']) scl(o, n, 1, 1 - 0.85 * d, 1);
    glow(o, ['Eye_L', 'Eye_R', 'Ice_Crown'], (1 + 0.6 * b) * (1 - 0.9 * d));
  },
  'jefe-serpiente-anillo'(o, q) {
    layer(o, q);
    o.rotation.z = 0.04 * Math.sin(q.t * TAU); o.rotation.x = 0.05 * Math.sin(q.t * TAU + 1);
    scl(o, 'Splash', 1 + 0.15 * Math.sin(q.t * TAU * 2), 1, 1 + 0.15 * Math.sin(q.t * TAU * 2));
  },
  // Titán: q.t reposo, q.thr 0..1 (lanza con el brazo derecho), q.slam 0..1 (alza los puños y golpea), q.dead 0..1, q.core (brillo del núcleo)
  'jefe-titan-mega'(o, q) {
    layer(o, q);
    const s = Math.sin(q.t * TAU), th = q.thr || 0, sl = q.slam || 0, d = q.dead || 0;
    rot(o, 'Arm_L', 'x', 0.05 * s - 1.1 * sl + 0.3 * d); rot(o, 'Arm_R', 'x', -0.05 * s - 1.2 * th - 1.1 * sl + 0.3 * d);
    rot(o, 'Forearm_L', 'x', -0.5 * sl); rot(o, 'Forearm_R', 'x', -0.7 * th - 0.5 * sl);
    rot(o, 'Arm_L', 'z', -0.05 * s); rot(o, 'Arm_R', 'z', 0.05 * s);
    rot(o, 'Head', 'x', 0.05 * s + 0.25 * d); rot(o, 'Jaw', 'x', 0.1 * (1 + s) * (1 - d) + 0.3 * sl);
    // El material «Rock» trae brillo sin máscara útil (teñía toda la roca de naranja): se apaga; solo brilla «Hot» (núcleo, ojos, lava)
    const hot = q.core ?? (1 + 0.3 * s) * (1 - 0.85 * d);
    o.traverse(m => { if (m.material) m.material.emissiveIntensity = m.material.name === 'Rock' ? 0.04 : m.material.name === 'Hot' ? hot : m.material.emissiveIntensity; });
  },
  // Leviatán: q.t reposo, q.bite 0..1 (abre las fauces), q.dead 0..1
  'jefe-leviatan-mega'(o, q) {
    layer(o, q);
    const s = Math.sin(q.t * TAU), bt = q.bite || 0, d = q.dead || 0;
    rot(o, 'Jaw', 'x', 0.06 * (1 + s) * (1 - d) + 0.7 * bt);
    rot(o, 'Lure_Stalk', 'x', 0.12 * Math.sin(q.t * TAU + 1) - 0.3 * bt + 0.3 * d);
    rot(o, 'Fin_L', 'z', 0.15 * s); rot(o, 'Fin_R', 'z', -0.15 * s);
    rot(o, 'Dorsal_Fin', 'z', 0.05 * Math.sin(q.t * TAU + 2));
    for (const n of ['Eye_L', 'Eye_R']) scl(o, n, 1, 1 - 0.85 * d, 1);
    glow(o, ['Eye_L', 'Eye_R', 'Small_Eyes', 'Lure_Bulb', 'Bio_Spots'], (1 + 0.4 * s + 0.8 * bt) * (1 - 0.92 * d));
  },
  'jefe-leviatan-senuelo'(o, q) {
    layer(o, q);
    const s = Math.sin(q.t * TAU);
    rot(o, 'Stalk', 'z', 0.08 * s); rot(o, 'Stalk', 'x', 0.06 * Math.sin(q.t * TAU + 1));
    scl(o, 'Bulb', 1 + 0.06 * s, 1 + 0.06 * s, 1 + 0.06 * s);
    glow(o, ['Bulb', 'Filaments'], 1 + 0.6 * s);
  },
});

/** Hoja de una fila: el modelo mira hacia la cámara (+Z = la muralla, abajo en el juego) y cada cuadro es una pose. */
window.makePoses = async (url, kind, px, poses, elevDeg = 32, half = 0.6, lookY = 0.15) => {
  base.clear();
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(px, px); r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const model = (await new GLTFLoader().loadAsync(url)).scene;
  scene.add(model);
  scene.add(new THREE.HemisphereLight(0xe6eeff, 0x40485a, 1.5));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.7); key.position.set(-3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8c4ff, 0.7); rim.position.set(3, 2.5, -4); scene.add(rim);
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 50);
  const e = elevDeg * Math.PI / 180;
  cam.position.set(0, Math.sin(e) * 10 + lookY, Math.cos(e) * 10);
  cam.lookAt(0, lookY, 0); cam.updateMatrixWorld();
  const sheet = document.createElement('canvas'); sheet.width = px * poses.length; sheet.height = px;
  const g = sheet.getContext('2d');
  poses.forEach((q, f) => { POSE[kind](model, q); r.render(scene, cam); g.drawImage(r.domElement, f * px, 0); });
  const o = new THREE.Vector3(0, 0, 0).project(cam);
  return { png: sheet.toDataURL('image/png'), meta: { px, frames: poses.length, half, ox: (o.x + 1) / 2 * px, oy: (1 - o.y) / 2 * px, ppu: px / (2 * half) } };
};

/* ---------- Modelos con esqueleto y clips (bestiario v3, dic 2026) ----------
   Los modelos traen huesos y animaciones propias («Idle», «Attack»…): cada cuadro de la hoja es un instante del clip.
   Se normalizan como los de antes: largo horizontal mayor = 1.0, base en y = 0, centrados en X/Z.
   opts: clip (nombre, por defecto Idle), t0/t1 (tramo del clip, 0..1), long (largo al que se escala, 1.0). */
window.makeSheetClip = async (url, kind, px, dirs = 16, frames = 4, elevDeg = 32, half = 0.72, opts = {}) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(px, px); r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  const norm = new THREE.Group(); norm.add(model);
  const pivot = new THREE.Group(); pivot.add(norm); scene.add(pivot);
  scene.add(new THREE.HemisphereLight(0xe6eeff, 0x40485a, 1.5));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.7); key.position.set(-3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8c4ff, 0.7); rim.position.set(3, 2.5, -4); scene.add(rim);
  // marcadores y ayudas no se dibujan
  model.traverse(m => { if (/Socket|Marker|Waterline|Attach_Root|Strike_Tip|RayTip|Tusk_Tip|Chest_Core/.test(m.name) && m.isMesh) m.visible = false; });
  const mixer = new THREE.AnimationMixer(model);
  const clip = gltf.animations.find(a => a.name === (opts.clip || 'Idle')) || gltf.animations[0];
  if (clip) { const ac = mixer.clipAction(clip); ac.play(); mixer.setTime(0); }
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true);
  const sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const s = (opts.long || 1) / Math.max(sz.x, sz.z);
  norm.scale.setScalar(s); norm.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s);
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 50);
  const e = elevDeg * Math.PI / 180;
  const ly = opts.lookY ?? 0.18;
  cam.position.set(0, Math.sin(e) * 10 + ly, Math.cos(e) * 10);
  cam.lookAt(0, ly, 0); cam.updateMatrixWorld();
  const sheet = document.createElement('canvas'); sheet.width = px * frames; sheet.height = px * dirs;
  const g = sheet.getContext('2d');
  const t0 = opts.t0 ?? 0, t1 = opts.t1 ?? 1;
  for (let d = 0; d < dirs; d++) {
    const h = (d / dirs) * TAU;
    pivot.rotation.y = opts.fixed ? 0 : Math.PI / 2 - h;
    for (let f = 0; f < frames; f++) {
      if (clip) mixer.setTime(clip.duration * (t0 + (t1 - t0) * (f / frames)));
      r.render(scene, cam);
      g.drawImage(r.domElement, f * px, d * px);
    }
  }
  const o = new THREE.Vector3(0, 0, 0).project(cam);
  return {
    png: sheet.toDataURL('image/png'),
    meta: { px, dirs, frames, half, ox: (o.x + 1) / 2 * px, oy: (1 - o.y) / 2 * px, ppu: px / (2 * half), scale: s, size: [sz.x * s, sz.y * s, sz.z * s], clips: gltf.animations.map(a => a.name + ':' + a.duration.toFixed(2)) },
  };
};

/* ---------- Jefes del bestiario v3: cuerpo + piezas aparte, con clips ----------
   spec = { px, half, lookY, elev,
     body: { url, width?|height?, rotY? },                 // se escala a ese ancho (X) o alto (Y) en unidades del juego
     parts: { nombre: { url, socket? | at:[x,y,z], rot?:[x,y,z], scale?, mirror? } },
     rows: [{ name, frames: [{ show:[...], clip:{ body:['Idle',0.25], claw:['Attack',0.5] }, dead?, squash?, glow? }] }] }
   El modelo mira a la cámara (+Z hacia abajo en el juego). Origen: centro en X/Z y la línea de flotación
   (marcador Waterline si existe; si no, la base). */
window.makeBoss = async (spec) => {
  const px = spec.px, half = spec.half, elev = spec.elev ?? 32, ly = spec.lookY ?? 0.15;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(px, px); r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe6eeff, 0x40485a, 1.5));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.7); key.position.set(-3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8c4ff, 0.7); rim.position.set(3, 2.5, -4); scene.add(rim);
  const root = new THREE.Group(); scene.add(root);
  const load = async (url) => { const g = await new GLTFLoader().loadAsync(url); g.scene.traverse(m => { if (m.isMesh && /Socket|Marker|Waterline|Attach_Root|Strike_Tip|Chest_Core|Bite/.test(m.name)) m.visible = false; }); return g; };
  const objs = {};
  const add = (name, g) => {
    const mixer = new THREE.AnimationMixer(g.scene), acts = {};
    for (const c of g.animations) acts[c.name] = mixer.clipAction(c);
    const mats = []; g.scene.traverse(m => { if (m.material) for (const mm of [].concat(m.material)) mats.push([mm, mm.emissiveIntensity ?? 1]); });
    objs[name] = { g, o: g.scene, mixer, acts, clips: g.animations, mats };
  };
  // cuerpo
  const bg = await load(spec.body.url); add('body', bg);
  const norm = new THREE.Group(); norm.add(bg.scene); root.add(norm);
  if (spec.body.rotY) bg.scene.rotation.y = spec.body.rotY;
  const setClip = (ob, c) => {
    if (!ob.clips.length) return;
    const nm = c ? c[0] : 'Idle', ac = ob.acts[nm] || ob.acts.Idle || Object.values(ob.acts)[0];
    for (const a of Object.values(ob.acts)) { a.stop(); }
    ac.play(); ob.mixer.setTime(ac.getClip().duration * (c ? c[1] : 0));
  };
  setClip(objs.body, null);
  bg.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(bg.scene, true), sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const wl = bg.scene.getObjectByName('Waterline');
  const y0 = wl ? wl.getWorldPosition(new THREE.Vector3()).y : box.min.y;
  const s = spec.body.height ? spec.body.height / sz.y : (spec.body.width || 1) / sz.x;
  norm.scale.setScalar(s); norm.position.set(-ctr.x * s, -y0 * s, -ctr.z * s);
  root.updateMatrixWorld(true);
  // piezas
  for (const [name, p] of Object.entries(spec.parts || {})) {
    const g = await load(p.url); add(name, g);
    const holder = new THREE.Group(); holder.userData.part = true; holder.add(g.scene);
    if (p.socket) {
      // el marcador del socket puede ser una malla oculta (y ocultaría sus hijos): la pieza va en su padre, en su lugar
      const sk = bg.scene.getObjectByName(p.socket), sock = new THREE.Group();
      sock.position.copy(sk.position); sock.quaternion.copy(sk.quaternion); sock.scale.copy(sk.scale);
      sk.parent.add(sock); sock.add(holder);
      if (p.mirror) holder.scale.x = -1;
      if (p.rot) holder.rotation.set(...p.rot);
      if (p.scale) holder.scale.multiplyScalar(p.scale);
    } else {
      holder.position.set(...p.at); if (p.rot) holder.rotation.set(...p.rot);
      holder.scale.setScalar(p.scale || 1); if (p.mirror) holder.scale.x *= -1;
      root.add(holder);
    }
    objs[name].holder = holder;
  }
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 50);
  const e = elev * Math.PI / 180;
  cam.position.set(0, Math.sin(e) * 10 + ly, Math.cos(e) * 10); cam.lookAt(0, ly, 0); cam.updateMatrixWorld();
  const nf = Math.max(...spec.rows.map(rw => rw.frames.length));
  const sheet = document.createElement('canvas'); sheet.width = px * nf; sheet.height = px * spec.rows.length;
  const gx = sheet.getContext('2d');
  spec.rows.forEach((rw, ri) => rw.frames.forEach((q, fi) => {
    for (const [name, ob] of Object.entries(objs)) {
      const vis = !q.show || q.show.includes(name);
      if (name === 'body') { // ocultar solo las mallas del cuerpo: las piezas cuelgan de él y deben seguir viéndose
        bg.scene.traverse(m => { if (!m.isMesh) return; let n = m, inPart = false; while (n) { if (n.userData.part) inPart = true; n = n.parent; } if (!inPart && !/Socket|Marker|Waterline|Attach_Root|Strike_Tip|Chest_Core|Bite/.test(m.name)) m.visible = vis; });
      } else ob.holder.visible = vis;
      setClip(ob, q.clip && q.clip[name]);
      const k = q.glow ?? 1;
      for (const [m, e0] of ob.mats) if ('emissiveIntensity' in m) m.emissiveIntensity = e0 * k;
    }
    // q.bones: [[pieza, hueso, rx, ry, rz], ...] giro extra sobre el clip, en los ejes locales del hueso
    for (const [on, bn, rx, ry, rz] of q.bones || []) {
      let bo = null; objs[on].o.traverse(n => { if (!bo && n.isBone && n.name === bn) bo = n; });
      if (bo) { bo.rotateX(rx); bo.rotateY(ry); bo.rotateZ(rz); }
    }
    const d = q.dead || 0, sq = q.squash || 0;
    root.position.y = -0.07 * d - 0.03 * sq; root.rotation.x = 0.22 * d; root.scale.set(1 + 0.02 * sq, 1 - 0.16 * sq, 1 + 0.02 * sq);
    // cuerpo oculto: igual tapa por profundidad las piezas que quedan detrás (q.occludeBody)
    r.render(scene, cam);
    gx.drawImage(r.domElement, fi * px, ri * px);
  }));
  const o = new THREE.Vector3(0, 0, 0).project(cam);
  return { png: sheet.toDataURL('image/png'), meta: { px, half, ox: (o.x + 1) / 2 * px, oy: (1 - o.y) / 2 * px, ppu: px / (2 * half), rows: Object.fromEntries(spec.rows.map((rw, i) => [rw.name, [i, rw.frames.length]])), scale: s, clips: Object.fromEntries(Object.entries(objs).map(([n, ob]) => [n, ob.clips.map(c => c.name + ':' + c.duration.toFixed(2))])) } };
};
