# App nativa Android — dónde estamos (entrega, 28 nov 2026)

Documento para retomar el trabajo desde otra cuenta o sesión. Léelo junto con `CLAUDE.md` y `docs/ESTADO.md`.

## Veredicto de Victor (lo más importante)
> «Todo lo gráfico está mal. El juego funciona bien, las mecánicas están bien, pero lo gráfico está mal.»

- **La lógica está terminada y es fiel a la web.** No hay que reescribirla.
- **El trabajo que sigue es casi todo visual:** que la app nativa se vea como la web, pantalla por pantalla.

## Qué es
- **Proyecto:** `native/`. Gradle con tres módulos: `core` (lógica y dibujo, Kotlin puro + libGDX 1.14.2), `android` (lanzador e inicio de sesión) y `desktop` (solo para sacar capturas en el servidor).
- **Versión publicada:** 0.8 (versionCode 8), id de app `com.victordiaz.farotormenta.nativo`.
- Victor la instaló en su teléfono. Funcionan:
  - todos los modos;
  - el ranking en línea;
  - el inicio de sesión con Google y el respaldo en la nube (lo probó él).

## Lo que está bien (no tocar salvo para arreglar algo)
- **`Game.kt`:** puerto 1:1 de `src/game.ts`, con todos los modos (campaña, infinito, Aguante, Escolta, Travesía, Asedio, Costa con mega barco, Pruebas, buque, herramientas). La dificultad está verificada contra la web con bots: `./gradlew :core:sim` y `:core:simModes` deben dar lo mismo que `npm run sim` y `npm run sim:modes`.
- **Datos y sistemas:**
  - `Data.kt`, `Gear.kt`, `Collection.kt`, `Market.kt` (mercado y logros), `Progress.kt` (farero, misiones, premio diario, desafío diario, tutorial `TUT`).
  - `SaveIO.kt`: guardado en Preferences.
  - `Audio.kt`: sonido sintetizado a WAV.
  - `Rank.kt`: ranking en Firestore por REST.
  - `Cloud.kt`: respaldo de la nube con la interfaz `Platform`.
  - `android/.../AndroidPlatform.kt`: Google con Credential Manager y Play Juegos v2.
- **Textos, ayuda, bestiario y logros:** salen de `android/src/main/assets/data/*.json`, que genera `native/tools/export_data.ts` desde la web.

## Lo que está mal: la parte gráfica
**Diagnóstico.** La interfaz nativa (`Hud.kt`, ~1100 líneas, y `Screens.kt`) está dibujada a mano con piezas genéricas:
- paneles redondeados de un solo color (`Assets.rounded` / `panel()` teñido);
- rectángulos y textos con coordenadas fijas en `ui` = ancho/360.

La web, en cambio, tiene un estilo propio en el CSS de `index.html` (bloques «Estilo de interfaz» y «Barra de mejoras (v2)»):
- tarjetas de vidrio con remaches en las esquinas;
- botones con relieve y labio inferior (`.big`, `.big.sec`);
- títulos en cinta pintada (`.ov h2.rib`, 3 piezas × 6 colores);
- pestañas pintadas;
- degradados, sombras y brillos;
- animaciones al tocar (`.press`, `.rip`, `.pop`), fichas que entran escalonadas, íconos que flotan;
- botones de habilidad que se llenan de color al recargar (`.abil` con `.gray`/`.col`).

Casi nada de eso está en la nativa. Por eso «se ve mal» aunque use el mismo arte.

**Arte de la web que la nativa no usa todavía:**
- `assets/art/ui/rib-*-{l,c,r}.webp`: las cintas de los títulos, 6 colores. No se usan en ninguna pantalla.
- `assets/art/ui/modo-*.webp`: emblemas de los modos. La pantalla Modos usa otros íconos.
- `assets/art/ui/menu-pruebas.webp`.
- `art/botones/*` (los 4 botones de habilidad) se usan, pero sin el efecto de llenado gris → color, sin brillo y sin partículas.
- `art/mejoras/up-*` y `tab-*` aparecen, pero las tarjetas de mejora no copian el diseño de la web (120×89, valor actual → siguiente, botón de precio turquesa cuando alcanza).

**Pantallas a rehacer**, comparando cada una con la web:

| Pantalla | Archivo / función | Nota |
|---|---|---|
| Menú principal | `Hud.drawMenu` | Barra superior, cuadrícula de 8 fichas en bandeja, fila de estrellas/coral/cofre, botón JUGAR con subtítulo y brillo |
| HUD en partida y barra de mejoras | `Hud.drawPlay`, `drawPanel`, `Screens.playExtras` | Pestañas 2×2 de 42 px, fila deslizable, tarjetas de mejora, botones `.abil`, puntos de toque, combo, barra del jefe |
| Mapa de campaña | `Hud.drawMap` | Se acercó a la web (camino en zigzag + medallones), pero falta la cabecera `.whead` y la ficha `#lvdet` con el estilo web |
| Investigación | `Hud.drawShop` | La web es un **árbol** con nodos redondos y líneas (`TREE_POS`); la nativa es una lista |
| Modos, Arsenal, Colección, Logros, Bestiario, Mercado, Misiones, Ajustes, Infinito, Ranking | `Screens.kt` / `Hud.kt` | Listas genéricas: hay que pasarlas al estilo de tarjetas de la web |
| Fin de partida, pausa, cartas, ficha de criatura nueva, elección de arma de la Costa, tutorial, ayuda (pergamino) | `Hud.drawOver`, `Screens.overlays`, `drawHelp` | Revisar contra la web |

Además:
- **El mundo de juego se ve pequeño** en pantallas de 1080×1920. Revisar `view.offY` y la escala de cámara de `render.ts` contra `Scene.kt`.
- **El color y la luz del mar** (`WaterRenderer.kt` con el shader de `water.ts`) conviene compararlos lado a lado.

## Avance gráfico (28 nov, noche): kit de interfaz de la web
- **Ya está hecho:** `native/tools/uikit.mjs` abre `dist/index.html` con Chrome sin ventana (puppeteer-core en `native/tools/node_modules`), arma los componentes CSS reales de la web y los guarda como PNG + `kit.json` en `android/src/main/assets/ui/kit/`. Componentes: tarjeta de vidrio con remaches (`card`, `card-sel`, `card-gold`), botones con labio (`big`, `big-sec`, `big-gold`, `big-red`, `big-purple`, `big-blue`, `big-amber`), pestañas (`seg`, `seg-on`), barra de progreso, chip de coral e interruptores. Para regenerarlos: `npm run build` y luego `cd native/tools && node uikit.mjs`.
- **En el código:**
  - `Assets.loadKit` / `drawKit` usan NinePatch; la imagen se voltea por la cámara con y hacia abajo.
  - `Hud.kit()`, y `Hud.panel()` elige la pieza según el color que pedía cada pantalla (`kitFor`), así todo el juego tomó el estilo de golpe.
  - Los botones (`bigButton`, `btn`) usan los `.big` de la web.
  - `tabs()` usa el `.seg` de la web.
  - `topBar()` pinta la **cinta de título** con su color de la web (`ribbon()`), el «?» queda arriba a la derecha y hay **VOLVER** fijo abajo (`backBar()`).
  - Fondo de las pantallas como `.ov` de la web (`BG`).
- **Referencias:**
  - `docs/capturas/web/*.jpg`: la web, sacadas con `native/tools/webshots.mjs`.
  - Para comparar: `xvfb-run -a ./gradlew :desktop:shots` y pegar lado a lado.
- **1 dic: todas las pantallas de menú ya tienen la distribución de la web** (comparadas lado a lado con `docs/capturas/web/` y las de `native/tools/webshots-rich.mjs`, que abre la web con un guardado avanzado). Nuevas en la nativa: `Screen.STARS` (`drawStars`), `Screen.TRIALS` (`drawTrials`), VOLVER que sigue al contenido (`backY`), `cardButton`/`coralPrice`, `arc()` (anillo lleno), `dashedBox`, `measureW`. Falta el **HUD en partida**.
- **(histórico) Lo que seguía: la distribución de cada pantalla**, que todavía no es la de la web aunque ya tenga su estilo:
  - Mercado: rejilla 2×2 con cabecera y chip de coral.
  - Investigación: árbol con nodos y ficha abajo.
  - Arsenal: ranuras arriba y texto de origen.
  - Colección: cabecera «tu faro / tu bombilla» + rejilla 3×N + ficha abajo.
  - Logros: cabecera con anillo + 8 estadísticas.
  - Bestiario: rejilla 3×N con barra de descubiertas.
  - Misiones: progreso abajo y botón gris hasta completar.
  - Ajustes: una sola tarjeta con selector de idioma e interruptores.
  - Menú: chips de moneda, desafío diario y bandeja de 8 fichas.
  - Mapa: medallones pequeños numerados y cabecera del mundo.
  - **HUD en partida:** el más distinto. Ver `docs/capturas/web/20-partida.jpg`.

## Método recomendado para la parte gráfica
1. **Capturas de la web** de cada pantalla a 540×1170: `npm run dev` + un navegador sin ventana (Playwright o Chrome headless). Guardarlas en `docs/capturas/web/`.
2. **Capturas de la nativa** con el mismo tamaño: `cd native && xvfb-run -a ./gradlew :desktop:shots`.
   - Salen en `/tmp/shots`.
   - `ACTION=1` juega los modos con el bot.
   - `SHOTW`/`SHOTH` cambian el tamaño.
   - En `desktop/.../Shots.kt`, la espera de `step(n)` va **después** de la acción.
3. **Hacer un «kit de interfaz»** (por ejemplo `UiKit.kt`) con las piezas de la web: tarjeta de vidrio con remaches, botón con labio, pestaña, cinta de título, chip de moneda. Usarlo en todas las pantallas en lugar de `panel()` + `text()` sueltos.
   - Lo más fiel: renderizar los componentes CSS de la web a PNG (nine-patch) con Chrome sin ventana, convertirlos con `tools/prepare_assets.py` y dibujarlos con `NinePatch`.
   - Ojo: la textura de un nine-patch tiene que ser opaca hasta el borde. El 28 nov se arregló un fallo así en `Assets.kt`.
4. **Animaciones de los botones**: hundirse, onda y rebote. En `Hud` hay `now` para animar.
5. **Ir pantalla por pantalla**, enseñarle a Victor capturas lado a lado antes de compilar otro APK. Él pidió no gastar en APK por cada cambio.

## Notas técnicas que muerden
- **Cámara con y hacia abajo** (`setToOrtho(true)`). Texturas con `flipY`; fuentes FreeType con `flip = true`.
- **Fuentes** (`assets/fonts/`, Lilita One y Nunito): se les copiaron con fontTools los símbolos ★ ☆ ✓ ✦ ● ⚡ → desde DejaVu. Si añades otro símbolo, revisa que exista. En `Assets.kt`, `p.characters` lista los caracteres que se generan.
- **Arte:** `python3 native/tools/prepare_assets.py` convierte el WebP de `assets/art/` a PNG/JPG en `native/android/src/main/assets/art/`. El retrato circular sale de `Assets.portraitRound`.
- **Textos nuevos:** usan `t()` / `L(es, en)`. El diccionario es `en.json`; si añades textos a la web, vuelve a exportar con `tools/export_data.ts`.
- **Si cambias el balance en la web, cámbialo también en `Game.kt`.**

## Compilar y probar
```
cd native
export ANDROID_HOME=$HOME/android-sdk
./gradlew :core:compileKotlin                  # comprobar que compila
./gradlew :core:sim / :core:simModes           # balance (comparar con npm run sim / sim:modes)
./gradlew :core:rankTest                       # ranking + respaldo en la nube contra Firebase (deja filas invisibles)
xvfb-run -a ./gradlew :desktop:shots           # capturas en /tmp/shots
./gradlew :android:assembleRelease             # APK firmado (android/build/outputs/apk/release/)
./gradlew :android:bundleRelease               # .aab para Google Play
```
- **Firma de publicación:** `native/keystore.properties` + `native/release/faro-upload.jks`. **No están en git.** Victor tiene una copia (se le enviaron el 28 nov).
  - Sin esos archivos el release sale sin firmar.
  - Un APK con otra firma no se instala encima del suyo: habría que desinstalar.
  - SHA-1 de subida: `2C:11:76:E6:FE:77:2D:CC:9F:1F:34:1B:19:B2:0D:D0:72:D1:78:66`.
  - SHA-1 de debug de la máquina anterior: `78:3A:FF:AF:5C:A3:11:E2:F8:FB:07:79:C6:D5:45:FD:54:A9:87:B6`. En otra máquina el debug cambia: agrega su SHA-1 en Firebase o el inicio de sesión con Google falla en debug.
- **Antes de cada entrega:** subir la versión en `android/build.gradle.kts`, hacer commit y push a `main`, y actualizar `docs/ESTADO.md`.

## Firebase (ranking, cuenta y nube)
- **Proyecto:** `faro-tormenta-4427b`, cuenta Google **seekergospel@gmail.com**, plan Spark (gratis), Firestore en us-west1.
- **Claves:**
  - `Rank.kt`: `FIREBASE_API_KEY`, `FIREBASE_PROJECT`.
  - `Cloud.kt`: `WEB_CLIENT_ID`.
  - Web: `src/firebase.config.ts`.
  - La API key está restringida a Identity Toolkit, Token Service y Firestore.
- **Inicio de sesión:** Anónimo (el ranking lo usa sin que el jugador lo note) y Google. La app Android `faro-android` está registrada con las 2 huellas SHA-1 de arriba.
- **Reglas de Firestore:**
  - `scores/{uid}`: todos leen; cada uno escribe solo su documento, con campos validados; nadie borra.
  - `saves/{uid}`: solo el dueño lee, escribe y borra.
- **Cómo va el respaldo:** todo el Preferences va como JSON con tipo en `saves/{uid}.data`. Se sube al terminar cada partida y al salir de la app. Al entrar, si la nube y el teléfono difieren, el jugador elige (`hud.syncChoice`). Las claves de ajustes y sesión quedan locales (`Cloud.LOCAL`).

## Pendiente que no es gráfico (depende de Victor)
1. **Página pública de política de privacidad y página principal.** El texto está en `native/store/GOOGLE-PLAY.md`. La piden la pantalla de consentimiento de OAuth (ahora el branding está «sin verificar»; el inicio de sesión funciona igual) y Google Play.
2. **Google Play Console:** crear la app, subir el `.aab` y llenar la ficha. Todo está en `native/store/`: textos ES/EN, capturas 1080×1920, gráfico destacado, ícono de 512 y respuestas de los formularios.
3. **Después de subir a Play**, dos tareas:
   - Agregar en Firebase (app `faro-android`) la huella SHA-1 de **Firma de apps de Google Play**. Sin ella, el inicio de sesión con Google falla en la versión que se descarga de Play.
   - Crear **Play Juegos**: poner su id en `android/src/main/res/values/games.xml` (`game_services_project_id`, crear el archivo) y la meta-data `com.google.android.gms.games.APP_ID` en el manifest. El botón aparece solo en Ajustes cuando `playGamesReady`.
4. **Decidir el id de la app** antes de publicar: ahora `com.victordiaz.farotormenta.nativo`; después no se puede cambiar. Si cambia, hay que volver a registrar la app Android en Firebase con las huellas.

## Historial corto
| Versión | Qué trajo |
|---|---|
| N1 | Partida jugable |
| N2 | Campaña, investigación, infinito, guardado, farero, premio diario, misiones, menú |
| N3 | Puerto completo de `game.ts` y todas las pantallas |
| N4 | Desafío diario, tutorial, títulos, símbolos en las fuentes |
| N5 | Paneles redondeados, mapa en camino |
| 0.6 | Ranking local, permisos (vibración), íconos, firma, ficha de Play |
| 0.7 | Ranking en línea |
| 0.8 | Google + respaldo en la nube (probado por Victor en su teléfono) |

## 1 dic (tarde) — HUD de la partida como la web
- Arriba: «OLEADA n/m» + zona y nivel, línea de avance de la oleada, fichas de perlas y coral, ×1 y pausa en cuadros, barra de vida a todo el ancho y «Faro x / y» (`Hud.drawPlay`). Referencia 405 css: `X(v) = ox + v*ui`.
- Abajo: caja `#bar` (392×104) con las 4 pestañas de ícono en 2×2 (la elegida con borde dorado, punto turquesa si hay algo que comprar) y tarjetas `.up` de 120×89 (ícono, nombre, actual → siguiente, botón de precio turquesa o gris) que se deslizan recortadas (`drawPanel`, `listX`, `barTop`).
- Encima: cargas de toque, cuadro OBJETIVO y Destello con su etiqueta en píldora (`abil`).
- Captura rápida: `ACTION=1 HUD=1 xvfb-run -a ./gradlew :desktop:shots` → `/tmp/shots/20-partida.png`.

## 1 dic (noche) — nativa 0.11
- Portados de la web: Asedio rediseñado, animaciones de final (barcos con estela, humo/fuego, hundimientos; derrota que apaga el faro y cierra la noche; destello al ganar) y criaturas que no se atraviesan. Detalle en `docs/PENDIENTE-NATIVA.md` → «Ya portado».
- Lo grande que falta de la web: **jefes épicos** (Kraken de 2 fases, Rey Cangrejo, Serpiente, Titán, Leviatán; campaña nivel 10, Costa por mundo, Infinito y Pruebas) y el **Kraken/Mega barco reforzado** de la Costa.
- Capturas: `ACTION=1 SIEGE=1 xvfb-run -a ./gradlew :desktop:shots` (Asedio, capitán y derrota).

## 1 dic (noche) — nativa 0.12: jefes épicos
- La nativa ya está al día con toda la lógica de la web (ver `docs/PENDIENTE-NATIVA.md` → «Ya portado»).
- Capturas: `ACTION=1 EPIC=0,1,2,3,4` (jefe del nivel 10 de cada mundo) y `ACTION=1 CEPIC=0,1,2,3,4` (Costa de cada mundo, selector de Modos y Bestiario) con `xvfb-run -a ./gradlew :desktop:shots`.
- Bots: `NIVELES=10 CASOS="0:2,1:6" ./gradlew :core:sim` (campaña) y `ZI=3 PERM=8 MODOS=costa ./gradlew :core:simModes`.

## 1 dic (tarde-noche) — ventanas de la partida pulidas como la web
- Bendiciones (`Hud.drawCards`: cinta morada, tarjetas `.bcard` con ícono pintado, color `BLESS_COL`, «YA TIENES n · SE ACUMULA», RE-TIRAR), globo del tutorial y «NUEVA CRIATURA» con el mismo globo (`tipBubble`, textos `CREATURE_TXT`), Costa: tarjetas de huecos `.up.slot` (`costaCards`, 178 px), elegir arma (`#wpick`) y árbol de especialización, Andanada y herramientas junto al Destello con los segundos que faltan, subtítulo de cada modo como `#best`.
- Capturas: `ACTION=1 CARDS=1` y `ACTION=1 COSTAUI=1`. Victor pidió **no compilar APK hasta que él lo diga**.

## Lista de cambios para el próximo APK
Todo lo que cambia en la app y aún no está en un APK entregado se anota en [`native/CAMBIOS-APK.md`](CAMBIOS-APK.md). Victor decide cuándo se compila.
