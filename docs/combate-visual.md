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

## Fase 2 — Animaciones por especie (22 dic)

Todo en **`src/anim.ts`** (lógica pura, probada en `tests/anim.ts`) y aplicado en `drawEnemy`/`drawFromSheet` de
render.ts. Cada especie tiene un perfil en `SPECIES` con su forma de andar, de aparecer y de morir, el ritmo, la amplitud,
cuánto anticipa el golpe y el color de su aviso.

| Parte | Cómo se ve | De dónde sale |
|---|---|---|
| **Aparición** | 5 estilos (`RISE_T`, 0.55-0.9 s): sube del fondo bajo la línea de flotación (`surface`), trepa salpicando (`crawl`: cangrejos, langosta, estrellas), florece con brillo (`bloom`: medusas), salta fuera del agua en arco (`leap`: sardina, foca, raya, tiburón, narval) o se forma de la bruma (`mist`: marinero). Aro de agua al asomar. | `e.age` |
| **Andar** | 10 modos (`Gait`): de lado a saltitos, remada a empujones, ondulación en S, latido con chorro, coletazo que acelera con la velocidad, aleteo, giro de estrella, vaivén, flotar erguido y saltos de foca. Al detenerse se calma sin congelarse. | rumbo + velocidad aparente (`flow` de bay.ts) |
| **Anticipación** | Antes de golpear retrocede un poco, se encoge y le brilla la boca, las pinzas o el señuelo (rape) con el color de su especie. Pez ígneo: la boca se enciende antes de escupir. Anguila: brilla más mientras se carga. Narval: tiembla y se agacha al apuntar, se estira al embestir. Pez globo: tiembla antes de reventar. | `e.atk` frente a `wind`, `chargeT`, `mode`, `lungeT` |
| **Daño según el arma** | Haz: chispazo y respingo. Torreta (arpón, red, cañón): empujón hacia afuera y se ladea. Toque: lo aplasta y rebota. Área (destello, explosión, rayo, mina, erupción): tiembla y queda tiznado. Quemándose: brasa y hollín; frenado: velo de escarcha. Jefes épicos: sacudón corto (sus poses de ataque y muerte ya estaban). | `hitT` sube → se anota `e.src` y la hora |
| **Muerte** | 8 estilos (`FALL_T`, 0.9-1.2 s, antes 0.55 s para todas): panza arriba (cangrejos), rueda de lado (peces, foca, raya), se desinfla (pez globo), se disuelve en luz (medusas), de cabeza (tortugas), gira como moneda (estrellas), se hace bruma (marinero) y se enrosca (anguila, dragón). Se hunde de verdad bajo la línea de flotación, con espuma, burbujas, chispas o bruma. | fx `sink` de la partida, con reloj propio en render.ts |

**Reglas que se cumplen** (las comprueba `tests/anim.ts` en 24 especies × 400 estados): todo desplazamiento queda dentro
de 0.6 radios de la caja de colisión (el salto al aparecer, 1 radio, dura 0.75 s), los estiramientos entre 0.6 y 1.45,
las apariciones terminan en la postura normal y las muertes terminan invisibles. El arte no cambió: no hay MB nuevos.
Los barcos no se tocan (ya tenían su propia estela, daño y naufragio).

## Fase 3 — Profundidad y agua en los siete mares (22 dic)

El sistema de la Bahía (repisas en el shader, oleaje, criaturas a su profundidad con su línea de flotación, estelas que
siguen la velocidad y sombra sin óvalo) ahora se ve en los siete mares, con la identidad de cada uno. Todo está en
`SEAS` de `src/bay.ts`; `seaOf(g)` dice qué mar toca. **La Bahía no cambió** (sus valores son los de antes, lo comprueba
`tests/anim.ts`) y `inBay()` sigue siendo solo la Bahía (la luz ambiente más clara es solo de ella).

| Mar | Cómo se ve el agua | Criaturas |
|---|---|---|
| Bahía Tranquila | Turquesa, igual que antes | Igual que antes |
| Arrecife Rojo | Repisas de coral rosado, agua tibia y algo más clara, destellos salmón | Langosta y pez león a media agua |
| Mar Helado | Agua quieta y transparente, oleaje lento (0.6×), destellos blancos; los témpanos siguen | Narval y foca asoman el lomo |
| Volcán Submarino | Agua turbia con brillo naranja desde el fondo; las grietas de lava siguen | Pez ígneo y tortuga volcánica |
| El Abismo | El fondo casi no se ve y los nadadores van más hondos; la oscuridad la sigue haciendo la luz del faro | El rape asoma el lomo y el señuelo para que se lea; la medusa fantasma va bajo el agua |
| Bosque de los Naufragios | Verde turbio | Dragón de algas y marinero ahogado (con el agua a la cintura) |
| Ojo de la Tormenta | Oleaje picado (1.6×) y rápido (1.8×), destellos violetas | Raya con las alas rozando la superficie, aleta de tiburón |

**Se respetan las mecánicas:** el camuflaje del dragón de algas, el kelp, la fase de la medusa fantasma y la foca bajo
el agua siguen igual (su transparencia se multiplica con la del agua); la Costa y la Travesía conservan su mar propio.
**En el shader** el bloque de la Bahía usa ahora uniformes (`uShelf`, `uBase`, `uWaveC`, `uGlint`, `uCurl`, `uSea`) en
lugar de números fijos: mismo costo en la GPU.

## Fase 4 — Calidad adaptativa (22 dic)

El juego ya tenía tres niveles (2 alto, 1 medio, 0 bajo) que solo bajaban: tras 3 s por debajo de ~25 FPS perdía un
nivel y no lo recuperaba nunca, aunque el bajón fuera un instante (una explosión grande, el teléfono recibiendo un
mensaje). Cambios, todos en `src/render.ts`:

| Qué | Antes | Ahora |
|---|---|---|
| Volver a subir (`adaptQuality`) | nunca | tras 10 s seguidos holgado (~48 FPS) sube un nivel; si al subir vuelve a ir lento, baja y se queda (máx. 2 subidas por partida, así no salta) |
| Gotas de lluvia en el mar | 26 en todos | 26 / 18 / 10 |
| Luz (lightmap) | 0.5 / 0.33 / 0.33 de la pantalla | 0.5 / 0.33 / 0.25 |
| Franjas de agua sobre cada criatura | 5 / 3 / 1 | 4 / 2 / 1 (casi no se nota) |
| Reflejo bajo el agua al morir | niveles 1 y 2 | solo nivel 2 |
| Aro de agua al emerger | todos | niveles 1 y 2 |
| Caché del tinte por mundo | clave de texto armada con el `src` de la imagen en cada dibujo; guardaba un lienzo vacío si la hoja aún no había llegado | `WeakMap` por imagen, sin textos, y no guarda nada hasta que la hoja cargó (arreglo: en mundos con tinte una criatura podía quedar invisible si su hoja llegaba tarde) |

`setQuality()` (la opción de Ajustes) reinicia los contadores, así que elegir a mano sigue mandando.

### Medición (sin navegador, `tools/sin-navegador/capturar.mjs`)
Partida pesada del Infinito con 17-19 criaturas a la vez, pantalla de teléfono a 2x. El tiempo por cuadro de esta
herramienta no sirve como FPS de teléfono (dibuja con la CPU y sus costos fijos tapan las diferencias), así que se
cuentan las órdenes de dibujo por cuadro, que es lo que más pesa en un teléfono:

| Escena | Nivel | `main` (a42a4f5) dibujos / rellenos | rama dibujos / rellenos / trazos |
|---|---|---|---|
| Bahía | alto | 86 / 62 | 84 / 56 / 117 |
| Bahía | medio | 78 / 63 | 77 / 54 / 109 |
| Bahía | bajo | 52 / 34 | 58 / 11 / 39 |
| Mar de las Tormentas | alto | 38 / 93 | 78 / 49 / 110 |
| Mar de las Tormentas | medio | 37 / 92 | 70 / 47 / 101 |
| Mar de las Tormentas | bajo | 37 / 91 | 53 / 10 / 36 |

Lectura: en la Bahía, con todas las animaciones nuevas, la rama dibuja lo mismo que `main` en alto y bastante menos en
bajo. En los otros seis mares la rama dibuja más imágenes que `main` (ahora tienen agua y profundidad, que antes solo
tenía la Bahía), pero muchos menos rellenos, y en el nivel bajo el total queda muy por debajo. **Falta confirmarlo en
un teléfono real** (en esta máquina no hay navegador): la prueba es jugar un Infinito largo en un mundo con tormenta o
lava y ver si se siente fluido y si el juego sube de nivel solo cuando el teléfono va holgado.

## Bestiario 01 — clips de verdad para 4 criaturas (rama `bestiario-piloto`, 22 dic)

Victor mandó (paquete `Faro-Bestiario-Piloto`, hecho con ChatGPT) cangrejo, tiburón, medusa y dragón de algas con cuatro
clips nuevos sobre los huesos de siempre: **Swim** (1 s, bucle), **Attack** (0.8 s), **Hit** (0.3 s) y **Death** (1 s).
Se comprobó que mallas, huesos, materiales y texturas son idénticos a los de antes: solo se agregaron animaciones (el
`Attack` viejo quedó como `Attack_Original`). Sus fuentes y su LEEME están en `assets/art/originales/bestiario-01/`.
Rama aparte, `bestiario-piloto`, que sale de `combate-visual`.

**Hojas** (`tools/sin-navegador/hornear.mjs`, nuevo `TIMES=` para tomar cuadros en segundos exactos del clip; avisa en
`edge` si una pose toca el borde del cuadro):
| Especie | Cuadro | Encuadre (`half`) | Nado `assets/art/enemigos/` | Acciones `assets/art/enemigos/acciones/` |
|---|---|---|---|---|
| Cangrejo | 208 px | 0.78 (el salto al morir se salía con 0.72) | 8 cuadros, 355 KB | 10 cuadros, 407 KB |
| Medusa | 224 px | 0.96 (la campana se estira al atacar) | 8 cuadros, 272 KB | 10 cuadros, 274 KB |
| Tiburón | 192 px | 0.72 | 8 cuadros, 137 KB | 10 cuadros, 168 KB |
| Dragón de algas | 192 px | 0.72 | 8 cuadros, 226 KB | 10 cuadros, 266 KB |

Un solo tamaño y pivote por especie (lo comprueba `tests/anim.ts`), 16 direcciones, ninguna pose recortada. El tamaño en
pantalla no cambia: `ppu` del meta compensa el encuadre más grande.

**Orden de la hoja de acciones:** 0 reposo · 1-3 Attack a 0.25 / 0.45 / 0.58 s · 4-5 Hit a 0.075 / 0.22 s · 6-9 Death a
0.22 / 0.48 / 0.72 / 1 s (los cuadros 0 s y 0.8 s de Attack, 0 s y 0.3 s de Hit y 0 s de Death son la misma pose de
reposo, así que se guarda una vez).

**En el juego** (`anim.ts`: `CL_SWIM`, `CL_ACT`, `attackClipT`, `attackFrame`, `hitFrame`, `deathFrame`; `art.ts`:
`actFor`, `CLIP_SWIM`; `render.ts`: `drawFromSheet`/`drawDeath` con la hoja de acciones):
- **Nado:** la hoja de siempre ahora es el clip Swim, a su ritmo (1 ciclo/s; el cangrejo 1.5). El balanceo por código de
  esas especies baja (giro al 25 %, estirón al 20 %, vaivén al 60 %) para no sumar dos veces el mismo movimiento.
- **Ataque:** la carga (`atk` bajando en los últimos `wind` s) recorre 0-0.5 s del clip y el golpe empieza en 0.5 justo
  cuando el juego aplica el daño (`lungeT` = 0.24), así el mordisco (0.58 s) cae en el impacto. Con el clip ya no se
  suman el retroceso, el estirón ni la embestida del dibujo. El brillo de aviso sigue.
- **Golpe recibido:** el clip Hit al ritmo de cada arma (`HIT_T`); del código quedan el empujón a la mitad, el destello,
  el tizne y la escarcha. El golpe del ataque manda sobre el golpe recibido.
- **Muerte:** el clip Death (el vuelco ya viene en el modelo) y se queda en la última pose; del código quedan hundirse
  bajo la línea del agua, apagarse, el destello y las burbujas.
- **Carga por especie:** la hoja de acciones no entra en la fila de carga del menú; se pide la primera vez que esa
  criatura sale en una partida. Mientras no llega se usa la postura por código de siempre (y si una hoja no carga, el
  dibujo por código). El cangrejito de lava usa las del cangrejo con su tinte.
- Nada de esto cambia la partida: velocidad, trayectoria, colisiones, daño y tiempos son los mismos (`game.ts` no se tocó).

**Memoria** (imagen ya decodificada, que es lo que pesa en el teléfono): las 4 hojas de nado pasan de 57 MB a 86 MB, y
cada hoja de acciones suma 24-32 MB solo si esa especie está en la partida (las cuatro juntas, 107 MB). En los mares con
tinte (helado, volcán, abismo…) el juego guarda además una copia teñida de cada hoja que usa, como ya hacía. Si en un
teléfono modesto se nota, la salida es hornear las acciones en 8 direcciones (la mitad de memoria).

**Medido** (Infinito en el Mar de las Tormentas con las cuatro especies forzadas, sin navegador): mismas órdenes de dibujo
por criatura que antes, porque una acción solo cambia la imagen de la que se copia. Bajo: 20 dibujos, 8 rellenos y 23
trazos por cuadro; alto: 36, 24 y 57.

**Vista previa:** el artefacto admite 512 archivos y con las 4 hojas de acciones del piloto quedaba en 514, así que esa versión de la vista previa fue sin `privacidad.html` ni `thumb.png` (desde el Bestiario completo vuelven a estar: 506 archivos) (no hacen falta para probar; `tools/publicar/vista-previa.json` los sigue anotando para no volver a subirlos). Al integrar en `main` (22 dic) se hizo sitio de otra forma: `assetsInlineLimit` 4400 mete en el JS las 4 imágenes más chicas, así el juego queda en 510 archivos con privacidad.html y thumb.png.

## Bestiario completo — las otras 17 criaturas (rama `bestiario-completo`, 22 dic)

Victor mandó el paquete `Faro-Bestiario-Completo` en tres partes (LEEME con el parche y las 34 hojas, y los 21 GLB
en dos zips). Los 71 archivos cuadran con su `SHA256SUMS`. Copia del LEEME, parche, catálogo y fuentes en
`assets/art/originales/bestiario-completo/`; los 17 GLB nuevos en `assets/models/v3/` (los 4 del piloto llegaron
idénticos). Mallas, huesos, materiales e Idle iguales que antes.

**Aplicado tal cual del paquete:** `bestiario.patch` (art.ts con las 17 hojas de acciones, render.ts con hojas de
acciones de 8 direcciones y la caché que se suelta al cambiar de partida, tests/anim.ts, `assetsInlineLimit` 5400, los
dos meta.json) y las 34 hojas (128 px; nado 16 direcciones × 8, acciones 8 direcciones × 10). Las 17 hojas de nado
nuevas ocupan menos que las de antes (8 MiB cada una frente a 13.5 MiB) y cada hoja de acciones 5 MiB.

**Cambiado respecto del paquete:**
- **Anguila:** se mantiene el nado en S de todo el cuerpo que pidió Victor (el clip Swim del paquete ondula menos).
  Su hoja de nado y la de acciones se hornearon aquí con el mismo tamaño y pivote que el paquete (128 px, `half` 0.72)
  y la misma luz entre sí: el nado con `SWIM=` y las acciones con los clips nuevos del GLB.
- **Tiempos propios** (`attackClipT` en anim.ts; el paquete no los traía y el juego no cambia): el caballito muestra
  la curación en el último medio segundo antes de curar; la anguila sigue su carga de 0.5 s y suelta al dar la
  descarga; el narval y la raya cargan mientras apuntan, sostienen el golpe al embestir y se recuperan al chocar; el pez
  globo se infla con el clip a medida que se acerca al faro (el inflado por código se apaga mientras tanto, como trae el
  parche). Los demás siguen el ataque cuerpo a cuerpo o a distancia de siempre (`atk` y `lungeT`).

**Nada descartado del parche.** No toca economía, balance, colisiones, guardados ni modos.

**Medido** (sin navegador; Infinito con las especies de cada mar forzadas): mismas órdenes de dibujo por criatura.
Volcán bajo 22 dibujos / 8 rellenos, alto 40 / 26; Tormenta 23 / 9 y 42 / 27; Abismo 23 / 7 y 41 / 24; Bahía 21 / 9 y
39 / 26. Build web: 506 archivos con privacidad.html y thumb.png. `npm run build:android` también pasa.

**A mirar en el teléfono:** las 17 criaturas usan otra luz de estudio que las 4 del piloto, y a 128 px el marinero y
la medusa fantasma se estiran más (su cuadro abarca más espacio). Si se ven borrosas, se pueden rehornear aquí a 192 px.

## Pulido (rama `combate-pulido`, 23 dic)

Pedido de Victor tras aprobar el Bestiario completo: brillo de los sumergidos bajo el haz, aviso del Kraken y memoria.

- **Brillo bajo el haz** (`beamLight` en bay.ts, `drawBayBody` en render.ts): lo que nada sumergido (medusas,
  caballitos, estrellas, sardinas…) se enciende cuando lo cruza el haz del faro: una copia luminosa de su cuerpo y un
  halo cálido bajo el agua (el halo solo en calidad media y alta). Usa el mismo cono que pinta la luz (330 de largo, de
  6 a 78 de medio ancho), más fuerte cerca del faro y en el centro. No en Costa ni Travesía. Solo dibujo.
- **Aviso del Kraken** (`drawKraken` y `krakenRising` en render.ts): mientras sube (los 3.2 s de siempre, sin cambiar
  tiempos), el agua marca dónde va a salir con una sombra que crece desde el fondo y tres anillos ámbar y rojos que
  laten hacia afuera, y el borde de la pantalla late en rojo oscuro. Se suma al texto «¡Algo sube de las
  profundidades!» que ya había. En todas las calidades.
- **Memoria:**
  - Las hojas de acciones de cangrejo, medusa, tiburón y dragón de algas pasan a 8 direcciones como las otras 17
    (son exactamente las filas pares de las de 16). Acciones de las 21 especies juntas: de 187 a 136 MiB.
  - Copias teñidas por mar (`tintedWith`): como mucho dos por hoja (el tinte del mar y el del cangrejito de lava). Antes
    se guardaba una copia del tamaño de la hoja por cada mar con tinte visitado y no se soltaba nunca.
  - La caché de acciones ya se suelta al cambiar de partida (parche del Bestiario completo).
  - Se pensó cargar las hojas de nado solo de las especies del mundo actual, pero el bestiario del menú usa esas hojas
    como retrato de respaldo y podía quedar en blanco: queda para más adelante.

