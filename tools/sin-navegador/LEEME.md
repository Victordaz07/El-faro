# Herramientas sin navegador

Para sesiones donde no se puede instalar Chrome. Usan **node-canvas** (Canvas 2D) y **headless-gl** (WebGL 1) bajo un
servidor gráfico virtual (`xvfb-run`). Las dependencias van aparte del juego (este `package.json`), no se suben al build.

## Preparar (una vez)
```bash
apt-get install -y xvfb libgl1-mesa-dri libosmesa6   # si faltan
cd tools/sin-navegador && npm install && cd ../..
```

## Capturas del juego real
```bash
npx vite build -c tools/sin-navegador/vite.config.ts          # motor de dibujo + arte → tools/sin-navegador/.build
xvfb-run -a node tools/sin-navegador/capturar.mjs escenas.mjs /tmp/capturas
```
`escenas.mjs` exporta una lista de escenas: `{ name, zone, mode, seed, at | frames: [s...], quality, tick(g), setup(g),
drawEvery, crop: [x, y, w, h] }`. Cada escena juega una partida real con `g.update(1/60)` y dibuja con `draw()` de
render.ts a 390×844 (`DPR=2` por omisión). Imprime una línea JSON por escena con criaturas, efectos y milisegundos del
último dibujo (`lastMs`) y el promedio (`avgMs`, si `drawEvery` > 0). Ejemplo en `escenas-ejemplo.mjs`.

Los tiempos son de la CPU de esta máquina con Cairo, **no** de un celular: sirven para comparar niveles de calidad y
cambios entre sí, no como FPS reales. `NOGL=1` fuerza el mar 2D (equipos sin WebGL).

## Hornear hojas de sprites
```bash
xvfb-run -a node tools/sin-navegador/hornear.mjs assets/models/v3/enemigo-cangrejo.glb /tmp/cangrejo.png 192 16 6 Idle 0.72 0.18
```
Argumentos: `glb salida.png px direcciones cuadros clip half lookY [t0] [t1] [superresolución]`. Mismo encuadre que
`makeSheetClip` de `tools/glb-sprite/sheet.js` (las hojas nuevas calzan con las del juego) y escribe en la consola el
`meta` (`ox`, `oy`, `ppu`). Luego se pasa a WebP como siempre (`assets/art/enemigos/`).
