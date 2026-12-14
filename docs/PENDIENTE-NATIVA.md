# Pendiente de portar a la app nativa (`native/`)

La web (`src/`, `index.html`) y la app nativa (Kotlin + libGDX) son dos código distintos. La web va primero; la nativa
se pone al día **en tandas**, leyendo este archivo. Así no se pierde ningún cambio.

## Punto de partida (la nativa está al día hasta aquí)
- **Commit base de la web que la nativa ya tiene: `ed0c924`** (28 nov 2026, «Nativo: menú, niveles, misiones, ajustes y mercado con la distribución de la web»).
- Todo lo que se haga en la web **después** de ese commit se anota abajo, en «Cambios pendientes».
- **Ya subido (1 dic):** todas las pantallas de menú de la nativa con el diseño de la web: menú, niveles, investigación (árbol), arsenal, colección (3 columnas + ficha), logros, bestiario, misiones, ajustes, mercado, premio diario, estrellas, pruebas del faro, modos, infinito, ranking, pausa, fin de partida y globo del tutorial. Lo que sigue en la nativa: el **HUD en partida** (barra de mejoras 2×2 + fila, chips de arriba) y los cambios web de esta lista.

## Cómo usar este archivo
1. **Al cambiar algo en la web, añadir una línea abajo** (en la misma tanda, junto con el commit): qué cambió, en qué archivos y qué parte de la nativa lo toca.
2. Marcar el tipo: **[lógica]** (game.ts/data.ts/gear.ts/market.ts… → hay que repetirlo en `Game.kt`/`Data.kt`/…, y comparar con `./gradlew :core:sim`), **[datos/texto]** (se arrastra solo: volver a correr `native/tools/export_data.ts`), **[arte]** (correr `native/tools/prepare_assets.py`), **[pantalla]** (rehacer en `Hud.kt`/`Screens.kt` con la distribución de la web) o **[solo web]** (no aplica a la app).
3. Cuando la nativa se ponga al día: pasar las líneas a «Ya portado», anotar el commit web nuevo como punto de partida y vaciar «Cambios pendientes».
4. Si cambia el balance, repetirlo en `Game.kt` y comprobar con los bots (`npm run sim` vs `:core:sim`).

## Cambios pendientes (web después de `ed0c924`)
> Ordenado el 5 dic: todo lo de abajo es la **Travesía nueva** (2-4 dic), que sigue solo en la web hasta que Victor la apruebe. Portarla junta, en una tanda.

- **Travesía «Ruta de entrega» (2 dic, solo web por ahora, esperando que Victor la apruebe):** lógica (`ROUTE`, `Voyage`, `updateVoyage`, galeón, obstáculos, vuelta al faro, reliquias por entregas en gear.ts), pantalla (joystick, selector de puertos, andanada) y arte (`assets/art/travesia/`). La Travesía vieja de la nativa sigue igual hasta portarla.
- **Galeón 3D nuevo de la Travesía (2 dic, arte + lógica, va con la Travesía nueva):** hoja `assets/art/barcos/barco-galeon.webp` (2 vistas × 4 cuadros), `GALEON`/`galMuzzle` y andanada en cadena desde las bocas (`gl.rip`), posición nueva del galeón en la ida.
- **Faro 3D de la Travesía (3 dic, arte + lógica, va con la Travesía nueva):** hoja `assets/art/barcos/faro-travesia.webp`, `TVF`/`tvfPt`/`tvfPush` (atraque en la punta del muelle, cajas en el muelle, islote sólido con su orilla real), sin `ROUTE.lhDock`/`lhR`.
- **Estela del barco de la Travesía (4 dic, solo dibujo, va con la Travesía nueva):** `drawShipWake` (halo, anillos punteados, espuma en V y gotitas fijos en el agua + espuma alrededor del casco); se quitaron las dos líneas que giraban con el barco.
- **Astillero de la Travesía (4 dic, lógica + datos + pantalla):** `src/shipyard.ts` (6 piezas, madera, caminos con coral), `g.yb`/`g.wood` en game.ts, madera al terminar en main.ts, `delivK` en gear.ts, pantalla `#yard` y tema de ayuda `astillero`.
- **Barco del jugador V2 (4 dic, arte + lógica, va con la Travesía nueva):** hojas `barco-jugador`, `barco-jugador-velas`, `barco-jugador-canon` (320 px × 16), `BOAT`/`boatPt`/`boatMuzzle` y `tv.aim` en game.ts (disparo desde el cañón giratorio, Andanada desde los cañones de costado), dibujo en capas.
- **Barco del jugador más grande y nítido (4 dic, arte + datos):** hojas a 448 px, `BOAT.L` 72 (antes 60), atraque +18, estela ajustada.
- **Espuma sin puntitos (4 dic, solo dibujo):** `foamRing`/`foamLine` (bandas de grosor variable) en la estela, el Astillero y la espuma de la Costa; cintas continuas en V; el círculo de alcance ya no es punteado.
- **Astillero: botón VOLVER (4 dic, pantalla):** la pantalla se registra en `OVS` y vuelve a Modos.
- **Travesía más larga (4 dic, datos + lógica):** `total` 5200, `hp` 0.6, oleada equivalente en `scale()`/`startWave()` para la Travesía, reparación del farero `ROUTE.lhRepair` 0.5 al entregar; `galAt`/`barrel` leen variables de entorno (solo bots).
- **Astillero más caro (4 dic, datos):** `WOOD` ×2 (12…96) y `BRANCH_CORAL` 60.

- **Fase 0 (5 dic):**
  - **[lógica] Fechas del día en UTC:** `today()` y `msToNewDay()` en `src/save.ts` (misiones, desafío diario, mercado, premio diario y cuentas regresivas). Repetirlo en la nativa para que el desafío y el ranking de hoy coincidan con la web.
  - **[lógica] Ranking ordenado:** `src/leaderboard.ts` pide los 100 mejores por `best` (orden descendente) y los del desafío de hoy (`dailyDate` = hoy), más la fila propia; descarta puntajes imposibles (`MAX_WAVE` 2000, `MAX_DAILY` 50 000 000). En `Rank.kt`, usar `:runQuery` igual. Reglas de Firestore sugeridas en `docs/firestore-reglas.md` (las pone Victor).
  - **[lógica + pantalla] Modo beta solo para testers:** en la web `UNLOCK_ALL` ahora es `false` y se enciende con `save.beta` (#beta en la dirección o 7 toques en el título de Ajustes; aviso «MODO BETA»). En la nativa puede quedar `true` mientras el APK sea solo para testers; **ponerlo en `false` antes de Play**.
  - **[solo web] Guardado con respaldo y exportar/importar** (`readRaw`, `loadStatus`, `exportSave`, `importSave`; fila PROGRESO en Ajustes). La nativa ya tiene respaldo en la nube (`Cloud.kt`); opcional.

- **[solo web] Fase 1 (5 dic):** el build web ya no es un HTML único; el arte va en archivos aparte y se baja en fila (`startArtLoading` en art.ts). La nativa ya lee el arte del paquete: nada que portar.

- **Fase 2 (5 dic) — Travesía:**
  - **[lógica] Cartas del viaje:** `src/tvcards.ts` entero (cartas, `tvDeal`, `tvNeed`, `tvFx`) + en game.ts `orbs`, `tvGain`, `pickTv`, `rerollTv`, `applyTvCards`, `orbsUpdate`, `minesUpdate`, escudo en `hurt()`, balas extra en el disparo, restos = espuma, `tvOffer` pausa `update()`.
  - **[lógica] Carga:** `cargo`/`loseCrate`/pickup `caja`; madera del faro y del muelle × (0.4 + 0.6 · cajas/6).
  - **[datos] `MODE_RULES.travesia.hp` 0.6 → 2.2.**
  - **[pantalla] `#tvcards` (1 de 3 + cambiar), HUD `#tvxp`, «¡CASI LO LOGRAS!» con la ruta; sin perlas ni tutorial de la campaña en la Travesía.**
  - **[arte] espuma, minas, cajas en cubierta y caja flotando (dibujo por código en render.ts); íconos `carta-*.webp` cuando lleguen.**

- **[nativa, ya escrito sin compilar] Z Fold abierto (5 dic):** pestañas tapadas por tarjetas deslizadas (`Hud.rowBtn`) y escala del mundo limitada por el alto (`worldScale` en Scene.kt). Ver `native/CAMBIOS-APK.md` punto 5. La web no tenía estos fallos (la columna se limita a 520 px y la fila de mejoras es un elemento con scroll propio).

- **Fase 3 (5 dic):**
  - **[pantalla] Primera vez:** tarjeta `#intro` (3 ideas, ¡ENCENDER EL FARO! → 1-1) si `runs` = 0 y no es beta.
  - **[pantalla] Menú progresivo:** reglas de `MENU_OPEN` en main.ts (qué ficha aparece cuándo), etiqueta NUEVO dorada hasta tocarla (`save.menuSeen`), JUGAR con pulso y mano la primera vez. En el APK beta puede quedar todo abierto (UNLOCK_ALL); hacerlo antes de Play.
  - **[lógica] Eventos:** la nativa ya manda `app_open`, `run_start`, `run_end`, `boss_down`. Igualar con la web: `day` (días desde la primera vez) en todos, `level_clear`, `screen`, `menu_new`, `tv_card`, `intro*`, `dur` en `run_end`.

- **Perfil (5 dic):** [lógica] `src/profile.ts` (fotos, marcos, condiciones), `save.prof` y contadores `mis`/`days`; [pantalla] `#profile` desde el nivel de farero; [datos] `av`/`fr` en `scores` del ranking (Rank.kt debe mandarlos o las reglas nuevas lo aceptan sin ellos); [arte] `assets/art/perfil/` (26 WebP entregados) y `assets/art/comunidad/` (emblemas y stickers, para gremios/chat).
- **[solo web] APK con Capacitor (5 dic):** `src/platform.ts`, `android/` (Capacitor) — la app nativa de Kotlin no lo necesita.

### Solo web (no hace falta portar)
- **[solo web]** `#dev` expone `window.__faro` para capturas.
- **[solo web]** Faros con modelo propio por glob (`faro-<id>.webp`) y `bake-faros.py` hornea todos los `faro-*.glb` (`ONLY=`).

## Ya portado
- **1 dic: Tarjeta animada del jefe** (portada en `fc8cf92`): `src/bosscard.ts` + `#bossart` en index.html sustituyen al retrato redondo de la intro de jefe de la campaña: tarjeta 4:5 que entra deslizando, fondo con parallax, personaje que respira, partículas por mundo (burbujas/nieve/brasas) y frase en [es, en] (`LINES`). Momentos `entrada` (ya enganchado), `apuro` y `derrota` (listos, sin enganchar). Imágenes futuras en `assets/art/jefes-escenas/` (`art.ts` `sceneArt`/`sceneBg`); prompts en `docs/jefes-cinematicas-arte.md`. **Apuro (≤25 % de la barra del jefe, `apuroWave`) y derrota (`bossdown`, `lastCardZone`) enganchados en main.ts; Kraken completo (entrada/apuro/derrota + `fondo-bahia`).** **Integrado también el Capitán** (entrada en el Asedio: `capitan-entrada.webp` + `fondo-asedio.webp`, estilo pintado aprobado por Victor). En la nativa: dibujar la tarjeta en `Scene`/`Hud` con el mismo retrato y las mismas frases.
- Tarjeta de jefe del Mega barco (pantalla + datos): `mega` en KIND/THEME/LINES de bosscard.ts; respaldo = retrato del bestiario. Arte pintado pendiente (`megabarco-entrada/apuro/derrota`).
- Música/ánimo y seguimiento de testers ya hechos en nativa (lógica + pantalla de Ajustes); solo nativa, no aplica a la web.
- Fase 1 de dificultad (economía, Arsenal sin autoequipo y con NUEVO, logros por reclamar): **ya portada** a nativa en la misma tanda.
- **1 dic: todo desbloqueado para la beta** (web y nativa a la vez): `UNLOCK_ALL = true` en `src/save.ts` y `Data.kt` abre niveles, mundos, modos, Costa por mundo, Pruebas, Infinito/desafío y las ranuras del Arsenal (farero 99 solo para las ranuras, `runGear`/`fareroFor`). Los logros siguen contando el progreso real. La partida y los bots no cambian. Para volver a lo normal: `false` en los dos.
- **1 dic: ¡QUE VENGAN!** de la Costa (nativa) pegado debajo del aviso de arriba, como en la web.
- **1 dic (arte de la beta):** íconos pintados en la nativa (`prepare_assets.py`): pausa con 4 casillas e íconos (ola, espadas, perla, coral), medallas oro/plata/bronce en el ranking, ícono de lo que fabrica cada modo (brújula, timón, provisiones, plano), diana en la meta de la Prueba, ícono de Pruebas/estrella en el subtítulo, aviso de la próxima oleada de la Costa como `#cnext` (clases con `kind-*`, retratos redondos `Assets.roundImg`, arma que las vence), reliquias `gear-linterna`/`gear-corona`; mega barco por capas (`megaCasco` + `megaArmas`, las armas rotas desaparecen). Los 8 íconos de la segunda tanda (calavera, corona, caja, rayo, corazón roto, timón, provisiones, plano) ya están integrados en la nativa; solo falta el retrato pintado del capitán (`catalogo/enemigo-capitan`), que en la nativa entra con `prepare_assets.py` cuando Victor lo mande.
- **1 dic (nativa 0.12): jefes épicos** — Kraken de 2 fases con tentáculos, Rey Cangrejo, Serpiente de Hielo, Titán de Magma y Leviatán (`EpicState`, `epicUpdate`, `partUpdate`, `tentUpdate`, `KRAKEN`, `EPIC`, `EPX`, `TITAN_PLATES`, `lureFor`, `slot.ice`, charcos con `pw`) en la campaña (nivel 10), la Costa, el Infinito (cada 10) y la Prueba de nivel 3; mega barco reforzado (`MEGA_POWER`, `MEGA_KIND`); Costa con un mundo por jefe (`COSTA_WORLD`, selector en Modos, récords `costa-N`); sonido de cada jefe (`epicSound`/`epicVoice` en Audio.kt); dibujo con las hojas (`prepare_assets.py` las reparte por capa en `art/jefes/<jefe>-<capa>.png` + `epic.json`, cargadas al usarlas con `Assets.pose`; Scene `drawKraken`/`drawEpic`/`drawPart`/`drawTentacle`, `krdie`, aliento, luces); Bestiario con la sección «Jefes épicos»; 6 faros de nivel en 3D y los íconos nuevos de provisiones. Bot nativo nivel 10 (N=6): Bahía inv 2/4 = 0/2-3 (web 0/2), Arrecife inv 6 = 0 (web 0); Costa ZI=1 inv 5 y ZI=3 inv 8 ganan 4/4 (web 3/4).
- **1 dic (nativa 0.11):** Asedio pirata rediseñado (`SIEGE`, rutas en L, regresos, capitán por los 4 lados con `capgun`, `capLabel`), animaciones de final (`shipHit`, `wreck`, `deathBlast`, `tickFx`; Scene `shipWake`/`shipDamage`/`drawWreck`/`drawEnd`, FaroGame `tickEnding`; sonidos `shiphit`, `wreck0/1`, `lightout`) y `separate()`. Bot nativo (N=10): Asedio taller Nv0/Nv3 ≈ 0/60 % (web 0/62 %), Escolta ≈ 30/80 %. (Los jefes épicos se portaron después, en la 0.12.)
- Hasta `ed0c924`: ver `native/HANDOFF.md`.
- **lógica + pantalla** (5 dic): ranking mejorado — pestañas Semana/Récord/Estrellas/Hoy, campos `wk`/`wkBest`/`stars`/`lv` en `scores` (Rank.kt debe mandarlos o las reglas nuevas lo dejan igual: son opcionales), tarjeta con tu puesto y tu fila fuera del top (conteo `:runAggregationQuery`).
- **pantalla** (5 dic): ficha del farero del menú rehecha — foto de 66 px que sobresale a la izquierda, insignia dorada de nivel centrada abajo, nombre del jugador, título (o NIVEL n) y barra de experiencia con «rest / need XP».
- **lógica + pantalla** (5 dic): nombre de farero — `randomName()`/`cleanName()` en profile.ts (sustantivo + adjetivo + número, ≤ 16); todo jugador sin nombre recibe uno al arrancar; en el Perfil ✎ abre un campo en el sitio con 🎲 (al azar) y ✓ (antes usaba `window.prompt`, que no funciona en el artifact ni en la app).
- **lógica + pantalla + datos** (5 dic): gremios completos (`src/guild.ts`, pantalla `#guild`, botón flotante del menú, beneficios en `endRun`, cofre semanal, regalos, chat con frases y stickers, colecciones `guilds`/`members`). En la nativa: nuevo `Guild.kt` + pantalla; mismas colecciones de Firestore.
- **lógica + pantalla** (5 dic): gremio — el líder edita emblema/lema y expulsa (subcolección `kicked`).
- **lógica + pantalla + datos** (5 dic): Código del Farero (juramento `save.oath`, overlay), códigos de gremio `CODES` con beneficio (`guildPerks(lv, code)`), campo `code` en `guilds` y `oath` en `members`, logro `codigo`.
- **lógica + pantalla + datos** (5 dic): bandos (`src/faction.ts`, pantalla `#war`, botón flotante, puntos en `endRun`, cierre semanal, insignias `sd` en ranking/gremio/perfil, fotos/marcos por rango, colección `war/{semana}/players`).
- **arte** (5 dic): bandos — `assets/art/bandos/*.webp` (emblemas, rangos, cartas) y perfil `av-almirante`, `av-azote`, `fr-liga`, `fr-hermandad`.
- **pantalla** (5 dic): juramento del Código rehecho — pergamino pintado (piezas `pergamino-*`), numerales romanos, firma con el nombre del jugador y sello de cera que cae al jurar (`ostamp`), botones alineados.
- **pantalla** (5 dic): códigos de gremio en pergamino (`showCodeScroll`), con el emblema del gremio como sello y el beneficio destacado.
- **lógica + pantalla + datos** (5 dic): Cacería semanal (`src/hunt.ts`; `GameOpts.hunt` en game.ts empieza en la oleada del jefe del nivel 10 con perlas ×`HUNT_PEARLS` 3.5, reloj de 240 s, puntaje por piezas y cuerpo; botón `#huntbtn` junto al desafío diario, pantalla `#hunt` con premios 250/650/1000 y ranking de cazadores y gremios; Firestore `hunt/{semana}/players`).
- **lógica + pantalla** (5 dic): Travesía — vuelta tranquila o de tormenta (`tvAsk`/`chooseRoute`, `TV_STORM`, overlay `#tvroute`, `RunResult.storm`), bifurcaciones con 5 tramos (`TV_FORK`, `forkUpdate`, carteles `cartel`, `tvLeg`) y oscuridad del mar de noche en render.
- **solo web** (5 dic): pantallas anchas (columna más ancha, fondo difuminado, `--uiz`, aviso de girar) y teclado en PC. En la nativa: revisar tablets y el teclado no aplica.
- **pantalla + lógica** (5 dic): Privacidad en Ajustes (leer la política, borrar mis datos en línea: `privacy.ts`); la nativa también debe mandar `uid` en events/feedback (ya lo hace) y ofrecer el borrado si se publica la nativa.
- **pantalla** (5 dic): borde seguro de la cámara/muesca en toda la interfaz + ajuste manual CÁMARA en Ajustes (la nativa debe respetar `displayCutout`).
- **solo web** (6 dic): página web del juego en `site/` (no es parte de la app; nada que portar).
- **solo web** (7 dic): página web `web/` (usa game.ts/render.ts/menufx.ts para la portada; no toca el juego).
- Web (7 dic): la portada no muestra los carteles grandes del juego y dibuja sus textos en el idioma de la página — solo web
- Web (7 dic): videos de la página regrabados a velocidad real (reloj de Playwright quieto entre cuadros) — solo web
- Barrera (7 dic): el círculo punteado alrededor del faro pasa a ser una cúpula de luz del color del haz (se apaga al gastarse, onda en cada golpe, chispas al romperse, se forma desde la base) — arte/render (drawDome en render.ts)
- Bestiario v3 (7 dic): hojas nuevas de los 17 enemigos (192 px, 6 cuadros, desde assets/models/v3 con clips) y fps escalado por cuadros en art.ts — arte
- Bestiario v3 (7 dic): jefes nuevos (cuerpo + piezas, poses por huesos) en las mismas hojas; TITAN_PLATES, EPX.claw.ox/oy, brillo del núcleo y halo del señuelo ajustados — arte + datos
- Mares 6 y 7 (7 dic): zonas `naufragios` (mech `kelp`) y `tormenta` (mech `storm`), 20 niveles más; criaturas `kelpdragon`, `drowned`, `ray`, `shark`; jefes `hidra` (3 cabezas que vuelven a crecer) y `tormenta` (4 orbes, andanada de rayos, calma del ojo); kelp, rayos marcados, esporas — lógica + datos + arte + pantalla (mapa de 7 mundos, bestiario, reliquias `raiz-hidra`/`ojo-tormenta`, elementos `kelp`/`nube`/`farol`/`diente`)
- Música 8 bits (11 dic): ánimo `retro` por defecto con 19 pistas en `public/music/retro-*.mp4` y pistas de respaldo para jefes/mares sin música propia — arte (audio) + pantalla (botón 8 BITS en Ajustes)
- Audio (11 dic): la lluvia de fondo es más grave y baja casi del todo con la música encendida (`rainUnderMusic`); truenos más suaves y espaciados; música grabada un poco más alta (REAL_VOL 0.5) — audio
- 11 dic · lógica/datos: el ánimo «8 BITS» (retro) pasa a ser CLÁSICA (archivos clasica-*); se quita el botón 8 BITS; save.mood retro/codigo → clasica. Falta que lleguen calma/puerto/tormenta 8 bits.
- 11 dic · pantalla: se quita el selector de ESTILO de música en Ajustes (solo suena la banda 8 bits 'clasica') hasta tener calma/puerto/tormenta.
- 13 dic · pantalla: la tarjeta de bienvenida (#intro) se cierra al pulsar ¡ENCENDER EL FARO! (antes se quedaba encima de la partida).
- 13 dic · pantalla: el aviso de criatura nueva (#tip sin objetivo) sale arriba bajo el HUD (antes sobre el faro) y ya no dibuja la flechita suelta.
- 13 dic · lógica + pantalla: tutorial guiado del nivel 1-1 para jugadores nuevos (save.tut 0): 4 pasos que esperan la acción (comprar Daño, tocar el mar, usar el Destello, comprar Integridad), con aviso #coach, resalte del botón y bloqueo del resto; SALTAR lo omite; al terminar save.tut = 4. El aviso de mejora nueva explica qué hace (HINTS) y la criatura nueva sale como aviso pequeño durante la guía.
- 13 dic · lógica + pantalla: al abrirse una opción nueva del menú sale una tarjeta «NUEVO EN EL MENÚ» con ¡IR AHORA! (abre esa pantalla) o DESPUÉS; se ofrece una sola vez por opción (save.menuTold; los jugadores que ya tenían cosas abiertas no la ven de golpe).
- 13 dic · pantalla: ficha de detalle del Perfil (.pdet) con el estilo de los avisos del tutorial (turquesa, borde claro) y más aire abajo; flex:none para que no se recorte.
- 13 dic · lógica + datos + pantalla: **historia por sellos** (`src/story.ts`, `SEALS`): tras ganar 1-2/1-4/1-6/1-8/1-9/1-10 el nivel siguiente queda retenido (`sealBlocking` en `levelUnlocked`) hasta cumplir una tarea en otro sitio (1.ª investigación, 8 oleadas de Aguante, 3 oleadas de Costa, 2 entregas de Escolta, una Prueba de la Bahía, ganar una Travesía). Página de la «Bitácora del Capitán» al volver al menú (nuevo / cumplido, `showSeal`, `storyCheck`, `save.story`), JUGAR y el mapa muestran la tarea. Modos se abren más tarde (`MODE_RULES.unlock`: Aguante 0-4, Costa 0-6, Escolta 0-8, Travesía 0-10, Asedio 1-5) y el menú también (Misiones 1-3, Logros 1-5, Arsenal con el sello de Aguante, Pruebas y Colección 1-9, Gremios en el mar 2). Lo bloqueado no se ve (modos y fotos/marcos del Perfil, con «+N por descubrir»).
- 13 dic · pantalla + datos: reportar a un compañero del gremio (⚑ en Miembros y tocando su foto en el chat; motivos nombre/spam/trampas → Firestore `reports`, `sendReport` en analytics.ts; lo reportado se oculta en tu chat, `save.hidden`; `reports` entra en BORRAR MIS DATOS y en `firestore.rules`). El Código del Farero queda solo como acuerdo de convivencia (sin bonos de juego).
- 13 dic · lógica + datos: **Cacería justa**: `GameOpts.hunt` ya no usa tu investigación, equipo ni colección: todos cazan con la misma investigación por mundo (`HUNT_PERM_LV` 2/6/6/8/10 en game.ts, claves `HUNT_PERM_KEYS`) y `HUNT_PEARLS` sube de 3.5 a 7 para conservar el balance (bot `tests/hunt.ts`: Bahía/Arrecife/Volcán ~1100-1380 como antes). Ayuda `caceria` lo dice.
- 13 dic · lógica + pantalla: «¿Qué pasó?» al perder (`g.dmgBy` suma el daño recibido por criatura en `hurt()`; `loseWhy()` en main.ts muestra al que más daño hizo —con su debilidad del Bestiario— y las perlas sin gastar; no sale en Cacería).
- 13 dic · pantalla: avisos de uno en uno (las fichas de «Nueva criatura» esperan en cola, `tipQueue`/`tipNext`, a que cierres la que está abierta) y **las mejoras nuevas abren su pestaña** y centran su botón en la fila (`showFreshUp`); el botón NUEVO late con un brillo.
- 13 dic · pantalla/solo web: estilo premium (HUD con aro de latón, barra de vida con relieve, avisos, pestañas, panel de mejoras y botones secundarios en acero; solo CSS al final de index.html)
- 13 dic · arte/solo web: criaturas a ras del agua (parte de abajo sumergida, espuma en la flotación, estela de nado en vez de circulitos; render.ts drawFromSheet/swimWake)
- 13 dic · solo Android: «atrás» con puente nativo (MainActivity → window.__faroBack) además del plugin; manejador único con antirrebote en platform.ts
- 13 dic · arte/solo web: lienzo a resolución hasta 3x (antes 2x), mega barco rehorneado más nítido (half 0.72, armas 256 px), aviso del jefe sigue la altura del HUD (--hudh)
