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
- **[lógica] Kraken de la Costa nuevo** (29 nov): `KRAKEN`, `krakenUpdate`, `tentUpdate`, criatura `tentacle`, emerge frente a la muralla, embestida que se puede detener, crías; vida en `make()`; `hidden()` mientras emerge; `kill()` (tentáculo lastima al Kraken, el Kraken hunde sus tentáculos). Repetir en `Game.kt` y comparar con `:core:sim` / `npm run sim:costa`.
- **[lógica] Mega barco reforzado** (29 nov): `MEGA_POWER` (vida/daño de armas y casco, 2.ª aparición), `MEGA_KIND` + `weakMul()` (las armas del barco ya tienen debilidad por arma).
- **[pantalla] Dibujo** (29 nov): `drawTentacle` (tentáculo por código), Kraken grande con remolino al emerger (`drawFromSheet`, `rising`), `BASE_R.tentacle`.
- **[datos/texto]** 5 textos nuevos (¡ALGO SUBE DE LAS PROFUNDIDADES!, ¡EL KRAKEN ATACA LA MURALLA!, ¡VA A EMBESTIR!, ¡EMBESTIDA DETENIDA!, ¡EMBESTIDA!) → volver a exportar con `export_data.ts`.
- **[arte + pantalla] Modelos del Mega Kraken** (29 nov): hojas `assets/art/kraken/kraken-mega.webp` y `kraken-tentaculo.webp` (+ meta.json, una fila de poses) → pasar con `prepare_assets.py`; dibujo como `drawKraken`/`drawTentacleArt` (recorte en la línea del agua, cuadros según estado).
- **[lógica] Tentáculos** (29 nov): golpe con animación (`tentAnim`, `tentSlam` al caer), se hunden tras `tentHits` golpes y reaparecen en otro punto (`tentDive`), `tentY` −62, `hidden()` mientras suben/se hunden; `KTD` 1.7.
- **[lógica] Kraken en dos fases** (29 nov): 8 tentáculos (`tentTotal`, hasta 4 a la vez, `kr.out`/`kr.cut`), cuerpo invulnerable hasta cortarlos (`krakenOpen`), embestida solo en la fase 2, barra = tentáculos que quedan (`bossFrac`, `krakenLabel`); muerte con fx `krdie` y la oleada no termina hasta que se hunde. Valores: `KHP` 19, `KTHP` 6.5, `KTD` 4.2, `tentEvery` 3.2.
- **[arte] Hoja del cuerpo con 16 cuadros** (14-15 = ojos cerrados al morir).
- **[lógica + pantalla + arte] Jefes épicos en campaña (nivel 10) y Costa** (29 nov): sistema `epicUpdate`/`partUpdate` (reemplaza `krakenUpdate`; el Kraken también sale ahora en la campaña), criatura `bpart`, `EPIC`, `EPX`, `TITAN_PLATES`, `epicDmg`, `lureFor`, `slot.ice`, hazards con `pw`, fx `breath`; hojas `assets/art/jefes/*.webp` (+ meta con filas por capa); dibujo `drawEpic`/`drawPart`. Ver la línea «Jefes épicos» en CLAUDE.md.
- **[pantalla + datos] Costa con un mundo por jefe** (29 nov): selector de mundo en la tarjeta de la Costa, récords `costa-N`, `COSTA_WORLD` en `scale()`; textos nuevos de los jefes y tema de ayuda `jefes`.
- **[solo web]** `#dev` expone `window.__faro` para capturas.
- **[lógica + datos] Jefes épicos en el Infinito y las Pruebas** (29 nov): `epicHere` incluye `endless` (cada 10 oleadas) y `prueba` con `trial.boss === 'boss'`; vida del cuerpo ×`EPIC_END`/`EPIC_TRIAL` (1).
- **[lógica + sonido] Sonido propio de cada jefe épico** (29 nov): evento `epic` con d = jefe × 10 + momento (`EPIC_KINDS`, `EPIC_SND`: sube, ruge, expuesto, golpe, pieza rota, muere, ataque especial); `sfx.epic` en audio.ts con una voz por jefe (`epicVoice`); main.ts vibra y marca `epic-<jefe>` en `save.seen`.
- **[pantalla + datos] Bestiario: sección «Jefes épicos»** (29 nov): 5 jefes (retrato pintado) y 5 piezas (cuadro de su hoja) en bestiary.ts (`zone: -2`, `epic`, `part`, `bars`, `seenKey`); se descubren al verlos o si ya ganaste el nivel 10 de ese mundo.
- **[arte] Leviatán con luz propia** (29 nov): luz del jefe épico y de los señuelos en el lightmap (render.ts), más fuerte en mundos oscuros.
- **[solo web]** Faros con modelo propio por glob (`faro-<id>.webp`) y `bake-faros.py` hornea todos los `faro-*.glb` (`ONLY=`).
- **[arte] 6 faros por nivel en 3D** (29 nov): `faro-marino/esmeralda/nocturno/coral/aurora/solar.glb` horneados a `assets/art/fase2/faro-<id>.webp` (+ meta.json); íconos `ui/cofre-faro.webp` y `ui/menu-coleccion.webp`.
- **[arte] Íconos nuevos de las 4 provisiones** (29 nov): `assets/art/arsenal/gear-{cofre,sacos,llama,brea}.webp` (originales en `originales/arsenal/`, prompts en `docs/provisiones-arte-v2.md`).
- **[lógica + datos + pantalla] Asedio pirata rediseñado** (30 nov): `SIEGE` en game.ts. Barcos en ruta en L (`lRoute`/`followRoute`/`broadside`, ×2.7 vida, ×1.1 daño, mitad de cadencia), los que escapan vuelven con otro (`siegeBack`/`siegeReturns`, evento `escape`), capitán que pasa por los 4 lados (`captainUpdate`/`capPass`, ×25 vida, evento `caphorn`) con 4 cañones `capgun` destruibles (`capGunUpdate`/`killCapGun`, `drawCapGun`) y el de proa indestructible; `g.viewHalf` desde main.ts; barra `capLabel`; textos del Bestiario, ficha y descripción del modo.

- **[lógica + pantalla + sonido] Animaciones de final y barcos** (1 dic): `SIEGE.late`/`lateFrom` (vida extra de barcos desde la oleada 9 del Asedio); `shipHit` (astillas/humo al golpear barcos, evento `shiphit`), `wreck` (fx `wreck` y evento `wreck`; la oleada espera a que se hunda) en game.ts; `deathPoint`/`deathBlast`/`tickFx` para la secuencia de derrota; render.ts `shipWake`, `shipDamage`, `drawWreck`, `endOverlay` (`view.dim/death/win`); main.ts `startEnding`/`tickEnding` (2.6 s derrota, 1.1 s victoria, `#app.ending` desvanece la interfaz); audio.ts `shiphit`, `wreck`, `lightout`; CSS de entrada de `#over`.

- **[lógica] Las criaturas no se atraviesan** (1 dic): `separate()` en game.ts al final del bucle de criaturas (empuje por masa r², empujoncito de lado para rodear; no chocan piezas de jefes, foca bajo el agua ni medusa fantasma; mega barco, jefes épicos y capitán fijos; en la Costa nadie pasa de y = −10).

## Ya portado
- Hasta `ed0c924`: ver `native/HANDOFF.md`.
