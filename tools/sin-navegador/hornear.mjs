// Horneado de hojas de sprites SIN navegador: three.js r152 (último con WebGL1 completo) + headless-gl bajo xvfb.
// Mismo encuadre que makeSheetClip de tools/glb-sprite/sheet.js (cámara ortográfica a 32°, largo 1.0, base en y = 0).
// Uso: xvfb-run -a node tools/sin-navegador/hornear.mjs <glb> <salida.png> <px> <dirs> <frames> <clip> <half> <lookY> [t0] [t1] [ss]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(path.join(here, 'node_modules', 'x.js'));
const createGL = req('gl'), sharp = req('sharp');
// el mismo módulo que importa GLTFLoader (si no, el parche de imágenes no le llega)
const THREE = await import(pathToFileURL(path.join(path.dirname(req.resolve('three')), 'three.module.js')).href);
const { GLTFLoader } = await import(pathToFileURL(path.join(path.dirname(req.resolve('three')), '..', 'examples/jsm/loaders/GLTFLoader.js')).href);

const [glbPath, outPath, PXs, DIRSs, FRs, CLIP, HALFs, LYs, T0s, T1s, SSs] = process.argv.slice(2);
// TIMES="0,.25,.45,.58,.8": cuadros en esos segundos exactos del clip (en vez de repartirlos de T0 a T1); manda sobre <frames>
const TIMES = process.env.TIMES ? process.env.TIMES.split(',').map(Number) : null;
const PX = +PXs, DIRS = +DIRSs, FR = TIMES ? TIMES.length : +FRs, HALF = +HALFs, LY = +LYs, T0 = +(T0s ?? 0), T1 = +(T1s ?? 1), SS = +(SSs ?? 2);
const TAU = Math.PI * 2;
const W = PX * SS;

// --- Imágenes incrustadas: Blob → URL → textura de datos potencia de dos ---
const blobs = new Map();
let nextId = 0;
URL.createObjectURL = (b) => { const u = 'blob:faro/' + (nextId++); blobs.set(u, b); return u; };
URL.revokeObjectURL = () => {};
globalThis.self = globalThis;
const pot = (n) => 2 ** Math.round(Math.log2(n));
THREE.ImageLoader.prototype.load = function (url, onLoad, _p, onError) {
  const b = blobs.get(url);
  (async () => {
    const buf = Buffer.from(await b.arrayBuffer());
    const meta = await sharp(buf).metadata();
    const w = Math.min(1024, pot(meta.width)), h = Math.min(1024, pot(meta.height)); // 1024: las texturas en flotante más grandes no caben en headless-gl
    const { data } = await sharp(buf).resize(w, h, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    onLoad({ width: w, height: h, data: new Uint8Array(data.buffer, data.byteOffset, data.length) });
  })().catch(e => { console.error("textura:", e.message); onError?.(e); });
  return {};
};

const gl = createGL(W, W, { preserveDrawingBuffer: true, premultipliedAlpha: false, alpha: true, antialias: false });
if (!gl) throw new Error('sin WebGL (¿falta xvfb-run?)');
const canvas = { width: W, height: W, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
const r = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, premultipliedAlpha: false });
r.setPixelRatio(1); r.setSize(W, W, false); r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);

const scene = new THREE.Scene();
const ab = fs.readFileSync(glbPath);
const gltf = await new Promise((res, rej) => new GLTFLoader().parse(ab.buffer.slice(ab.byteOffset, ab.byteOffset + ab.length), '', res, rej));
const model = gltf.scene;
r.useLegacyLights = false; // luces físicas, como three r170 del navegador
// WebGL1 sin EXT_sRGB: las texturas de color se pasan a lineal en flotante (OES_texture_float) para que el color salga igual
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const LUT = Float32Array.from({ length: 256 }, (_, i) => lin(i));
const done = new Map();
model.traverse(m => { if (!m.material) return; for (const mt of [].concat(m.material)) for (const k of ['map', 'emissiveMap']) {
  const tx = mt[k]; if (!tx || tx.colorSpace !== THREE.SRGBColorSpace || !tx.image?.data) continue;
  let nt = done.get(tx);
  if (!nt) {
    const { width: w, height: h, data } = tx.image, f = new Float32Array(w * h * 4);
    for (let i = 0; i < f.length; i++) f[i] = (i & 3) === 3 ? data[i] / 255 : LUT[data[i]];
    nt = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType);
    nt.wrapS = tx.wrapS; nt.wrapT = tx.wrapT; nt.flipY = false; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearFilter;
    nt.generateMipmaps = false; nt.colorSpace = THREE.LinearSRGBColorSpace; nt.channel = tx.channel; nt.needsUpdate = true;
    done.set(tx, nt);
  }
  mt[k] = nt; mt.needsUpdate = true;
} });
const norm = new THREE.Group(); norm.add(model);
const pivot = new THREE.Group(); pivot.add(norm); scene.add(pivot);
scene.add(new THREE.HemisphereLight(0xe6eeff, 0x40485a, 1.5));
const key = new THREE.DirectionalLight(0xfff4e6, 1.7); key.position.set(-3, 6, 4); scene.add(key);
const rim = new THREE.DirectionalLight(0xa8c4ff, 0.7); rim.position.set(3, 2.5, -4); scene.add(rim);
model.traverse(m => { if (/Socket|Marker|Waterline|Attach_Root|Strike_Tip|RayTip|Tusk_Tip|Chest_Core/.test(m.name) && m.isMesh) m.visible = false; });
const mixer = new THREE.AnimationMixer(model);
const idle = gltf.animations.find(a => a.name === 'Idle') || gltf.animations[0];
const clip = gltf.animations.find(a => a.name === CLIP) || idle;
// El encuadre se mide siempre en el Idle (t = 0), como en el navegador, para que la hoja nueva calce con la vieja.
if (idle) { const a = mixer.clipAction(idle); a.play(); mixer.setTime(0); }
model.updateMatrixWorld(true);
const box = new THREE.Box3().setFromObject(model, true);
const sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
const s = 1 / Math.max(sz.x, sz.z);
norm.scale.setScalar(s); norm.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s);
mixer.stopAllAction();
// SWIM="regex,ampCabeza,ampCola,desfase": nado por código en vez del clip. Gira en Y (de lado) los huesos de la
// columna con una onda que recorre el cuerpo de la cabeza a la cola, así se dobla a un lado y al otro como una S.
const SWIM = process.env.SWIM ? process.env.SWIM.split(',') : null;
const swimBones = [];
if (SWIM) {
  const re = new RegExp(SWIM[0]);
  model.traverse(o => { if (o.isBone && re.test(o.name)) swimBones.push({ o, q0: o.quaternion.clone() }); });
  swimBones.sort((a, b) => a.o.name.localeCompare(b.o.name, 'en', { numeric: true }));
}
const act = clip && !SWIM ? mixer.clipAction(clip) : null;
if (act) act.play();
const Y = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion();
function swimPose(u) {
  const a0 = +SWIM[1], a1 = +SWIM[2], ph = +SWIM[3], n = swimBones.length;
  swimBones.forEach((b, i) => {
    const k = n > 1 ? i / (n - 1) : 0;
    qa.setFromAxisAngle(Y, (a0 + (a1 - a0) * k) * Math.sin(u * Math.PI * 2 - i * ph));
    b.o.quaternion.copy(b.q0).multiply(qa);
  });
}
const cam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 0.01, 50);
const e = 32 * Math.PI / 180;
cam.position.set(0, Math.sin(e) * 10 + LY, Math.cos(e) * 10);
cam.lookAt(0, LY, 0); cam.updateMatrixWorld();

const sheet = Buffer.alloc(PX * FR * PX * DIRS * 4);
const px = new Uint8Array(W * W * 4);
let edge = 0; // píxeles con color en el borde de un cuadro: si hay muchos, la pose se sale del encuadre
for (let d = 0; d < DIRS; d++) {
  pivot.rotation.y = Math.PI / 2 - (d / DIRS) * TAU;
  for (let f = 0; f < FR; f++) {
    if (act) mixer.setTime(TIMES ? Math.min(TIMES[f], clip.duration - 1e-4) : clip.duration * (T0 + (T1 - T0) * (f / FR)));
    if (SWIM) swimPose(f / FR);
    r.render(scene, cam);
    gl.readPixels(0, 0, W, W, gl.RGBA, gl.UNSIGNED_BYTE, px);
    // reducción SSxSS con alfa ponderado; la fila 0 de readPixels es la de abajo
    for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
      let R = 0, G = 0, B = 0, A = 0;
      for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
        const o = ((W - 1 - (y * SS + j)) * W + x * SS + i) * 4, a = px[o + 3];
        R += px[o] * a; G += px[o + 1] * a; B += px[o + 2] * a; A += a;
      }
      const o = ((d * PX + y) * PX * FR + f * PX + x) * 4;
      if (A && (x === 0 || y === 0 || x === PX - 1 || y === PX - 1)) edge++;
      if (A) { sheet[o] = R / A; sheet[o + 1] = G / A; sheet[o + 2] = B / A; sheet[o + 3] = A / (SS * SS); }
    }
  }
}
await sharp(sheet, { raw: { width: PX * FR, height: PX * DIRS, channels: 4 } }).png().toFile(outPath);
const o = new THREE.Vector3(0, 0, 0).project(cam);
console.log(JSON.stringify({ px: PX, dirs: DIRS, frames: FR, ox: (o.x + 1) / 2 * PX, oy: (1 - o.y) / 2 * PX, ppu: PX / (2 * HALF), edge, clip: clip?.name, dur: +(clip?.duration ?? 0).toFixed(2), clips: gltf.animations.map(a => a.name + ':' + a.duration.toFixed(2)) }));
process.exit(0);
