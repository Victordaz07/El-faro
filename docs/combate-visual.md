# Evolución visual del combate (rama `combate-visual`, dic 2026)

Encargo de Victor (22 dic 2026): auditar criaturas, modelos, sprites y animaciones (fase 1), animar cada especie (fase 2),
llevar la profundidad y el agua de la Bahía a los siete mares (fase 3) y optimizar los tres niveles de calidad (fase 4).
**Restricciones:** sin tocar economía, balance, estadísticas, monetización ni cajas de colisión; partidas guardadas
compatibles; modos intactos; rama aparte; nada a `main` hasta que Victor lo revise.

Todo lo de este documento es **solo dibujo** (`src/render.ts`, `src/anim.ts`, `src/bay.ts`, `src/water.ts`): la lógica de
`src/game.ts` no cambia, así que `npm run sim` y los bots dan lo mismo que en `main`.

---

## Fase 1 — Auditoría (22 dic)

### Herramientas nuevas: `tools/sin-navegador/`
Aquí no hay Chrome (ni Playwright ni `apt` lo instalan), y por eso las sesiones anteriores no podían hornear modelos ni
sacar capturas. Ahora hay dos herramientas que no lo necesitan (ver `tools/sin-navegador/LEEME.md`):
- **`hornear.mjs`**: hojas de sprites desde los `.glb` con three.js r152 + headless-gl bajo `xvfb-run`. Mismo encuadre que
  `makeSheetClip` del navegador (comparado cuadro a cuadro con `cangrejo.webp`: calza al píxel; el color sale igual
  pasando las texturas a lineal en flotante porque headless-gl no tiene `EXT_sRGB`).
- **`capturar.mjs`**: corre el **dibujo real del juego** (`draw()` de render.ts sobre un `Game` de verdad) con
  node-canvas y el mar WebGL en headless-gl, y guarda PNG en tamaño de celular (390×844, dpr 2) + tiempos de dibujo.
  Sirve para revisar animaciones cuadro a cuadro y medir cuánto cuesta cada nivel de calidad.

### Inventario

**Criaturas comunes (21 tipos de `EType` con hoja propia).** Todas vienen del **bestiario v3** (`assets/models/v3/`, con
esqueleto) horneadas a 192 px × 16 direcciones × 6 cuadros del clip `Idle` (`assets/art/enemigos/*.webp`, 90-250 KB c/u).

| Mar | Criatura (`EType`) | Clips en el `.glb` | Andar hoy | Qué tiene / qué falta |
|---|---|---|---|---|
| Bahía | cangrejo (`crab`, también `lavacrab` con tinte) | Idle, Attack | Idle en bucle | Ataque: solo embestida; falta anticipación y volteo al morir |
| Bahía | medusa (`jelly`, `mini`) | Idle | Idle + halo (Bahía) | Falta latido con impulso (chorro), florecer al aparecer, disolverse |
| Bahía | sardina (`sardine`) | Idle | Idle | Falta coletazo y giro al morir |
| Bahía | anguila (`eel`) | Idle | Idle + carga eléctrica | Falta ondulación del cuerpo y enroscarse al morir |
| Bahía | pez globo (`puffer`) | Idle | Se infla cerca del faro | Falta temblor antes de reventar y desinflarse al morir |
| Bahía | tortuga (`turtle`) | Idle | Idle | Falta remada con impulso, hundirse de cabeza |
| Bahía | ermitaño (`hermit`) | Idle, Attack | Idle | Igual que el cangrejo |
| Bahía | caballito (`seahorse`) | Idle | Idle | Falta flotar erguido (cura a distancia) |
| Bahía | estrella (`star`, `starlet`) | Idle | Idle | Falta girar al avanzar y al hundirse |
| Arrecife | langosta (`lobster`) | Idle, Attack | Idle + barra de caparazón | Falta reacción distinta con caparazón |
| Arrecife | pez león (`lionfish`) | Idle | Idle | Falta coletazo |
| Helado | narval (`narwhal`) | Idle | Idle + línea de mira | Falta temblor al apuntar y estirarse al embestir |
| Helado | foca (`seal`) | Idle | Idle; bajo el agua = sombra | Falta salto al salir y al bucear |
| Volcán | pez ígneo (`firefish`) | Idle, Attack | Idle | Falta brillo en la boca antes de escupir y retroceso |
| Volcán | tortuga volcánica (`volturtle`) | Idle | Idle | Como la tortuga |
| Abismo | rape (`angler`) | Idle, Attack | Idle | Falta que el señuelo brille antes de morder |
| Abismo | medusa fantasma (`ghost`) | Idle | Idle; transparente en fase | Como la medusa |
| Naufragios | dragón de algas (`kelpdragon`) | Idle, Attack | Idle; camuflado | Falta ondulación |
| Naufragios | marinero ahogado (`drowned`) | Idle, Attack | Idle | Falta vaivén y deshacerse en bruma |
| Tormenta | raya (`ray`) | Idle, Attack | Idle | Falta aleteo |
| Tormenta | tiburón (`shark`) | Idle, Attack | Idle; frenesí | Falta coletazo y mordida anunciada |

**Lo que ya existe para todos** (y se reutiliza): aparición en 0.35 s (crece y aparece), destello blanco al recibir daño
(`hitT`, 0.12 s), embestida al atacar (`lungeT`, 0.24 s), hundimiento al morir (fx `sink`: gira, baja y se apaga en
0.55 s, igual para todas), tinte por mar (`TINT`), red al frenar, estrellas al aturdir, y en la Bahía la profundidad por
especie (`contacts` de `bay.ts`).

**Jefes épicos (7) y sus piezas:** ya tienen hojas de poses propias con cuadros de entrada, ataque y muerte
(`assets/art/jefes/meta.json`: 12-17 cuadros del cuerpo + filas de pinzas, cabezas y placas). Están bien resueltos; aquí
solo se les suma la reacción al daño según el arma.

**Barcos** (pirata, capitán, abordador, mega, galeón): modelos sin esqueleto ni clips; se mueven por código (estela,
daño en el casco, naufragio con `wreck`). No se tocan.

### Qué se puede reutilizar y qué falta
- **Se reutiliza todo lo horneado.** Las 21 hojas Idle quedan como están: las animaciones nuevas se arman encima por
  código (posición, escala, giro, recorte en la línea de flotación, brillo y partículas), así no suben los MB del juego.
- **Clips `Attack` de 9 modelos** (cangrejo, ermitaño, langosta, pez ígneo, rape, dragón de algas, marinero, raya,
  tiburón): los horneé a prueba (8 cuadros) y el movimiento es muy chico; a tamaño de juego (25-40 px) casi no se nota y
  costaría ~1 MB más. **No se usan**: la anticipación se hace por código, que se lee mejor en el celular.
- **Faltan clips en los modelos** para un acabado aún mejor (golpe recibido, muerte, ataque más marcado). Van como
  pedido para ChatGPT en [`combate-visual-arte.md`](combate-visual-arte.md). El juego funciona igual sin ellos.
- **Datos que ya tiene la partida y sirven para el dibujo** (sin tocar la lógica): `e.src` (última fuente de daño:
  haz, torreta, toque o área), `e.burn`, `e.slowT`, `e.stun`, `e.atk`/`e.atkRate` (cuánto falta para atacar),
  `e.lungeT`, `e.chargeT`, `e.mode` (narval), `e.under` (foca), `e.age`.

### Calidad adaptativa hoy (para la fase 4)
`adaptQuality` en render.ts baja de 2 → 1 → 0 si el celular pasa 3 s por debajo de ~25 FPS y **nunca vuelve a subir**.
Los niveles solo cambian la resolución del mar y de la luz y el detalle de la Bahía. Hallazgos para optimizar:
`tinted()` arma un texto con el `src` de la imagen en cada criatura y cada cuadro; la Bahía dibuja hasta 5 franjas por
criatura; la lista de capas crea funciones nuevas en cada cuadro.

---

## Fase 2 — Animaciones por especie
_(en curso)_

## Fase 3 — Profundidad y agua en los siete mares
_(pendiente)_

## Fase 4 — Calidad adaptativa
_(pendiente)_
