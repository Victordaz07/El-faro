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
- **[solo web]** `#dev` expone `window.__faro` para capturas.
- **[solo web]** Faros con modelo propio por glob (`faro-<id>.webp`) y `bake-faros.py` hornea todos los `faro-*.glb` (`ONLY=`).

- **[sonido + pantalla + datos] Música grabada por ánimo** (1 dic): `public/music/*.mp4` + `src/musicList.ts`; music.ts (`playMusic`, `playJingle`, `musicSilence`, `setMusicPaused`, `setMood`, fundido de bucles), main.ts (`gameMusic`, `TALLER`, selector `#moodseg` en Ajustes, `save.mood`). La nativa puede usar los mismos .mp4 con `Music` de libGDX.

- **[beta, solo nativa] Seguimiento para testers** (pedido 1 dic, ver el doc del inventario): Crashlytics + Analytics (necesitan `google-services.json` de la app `faro-android` en Firebase: Victor lo descarga y lo pone en `native/android/`; aplicar el plugin solo si el archivo existe), unos 10 eventos (nivel empezado/ganado/perdido, modo, tutorial terminado, compra en el mercado…), botón «Enviar comentario» en Ajustes (a Firestore `feedback/{id}` con versión, teléfono y pantalla; agregar la regla: crear sí, leer no), versión visible en Ajustes («0.13 beta»). No compilar APK hasta que Victor lo diga.

## Ya portado
- **1 dic: todo desbloqueado para la beta** (web y nativa a la vez): `UNLOCK_ALL = true` en `src/save.ts` y `Data.kt` abre niveles, mundos, modos, Costa por mundo, Pruebas, Infinito/desafío y las ranuras del Arsenal (farero 99 solo para las ranuras, `runGear`/`fareroFor`). Los logros siguen contando el progreso real. La partida y los bots no cambian. Para volver a lo normal: `false` en los dos.
- **1 dic: ¡QUE VENGAN!** de la Costa (nativa) pegado debajo del aviso de arriba, como en la web.
- **1 dic (arte de la beta):** íconos pintados en la nativa (`prepare_assets.py`): pausa con 4 casillas e íconos (ola, espadas, perla, coral), medallas oro/plata/bronce en el ranking, ícono de lo que fabrica cada modo (brújula, timón, provisiones, plano), diana en la meta de la Prueba, ícono de Pruebas/estrella en el subtítulo, aviso de la próxima oleada de la Costa como `#cnext` (clases con `kind-*`, retratos redondos `Assets.roundImg`, arma que las vence), reliquias `gear-linterna`/`gear-corona`; mega barco por capas (`megaCasco` + `megaArmas`, las armas rotas desaparecen). Los 8 íconos de la segunda tanda (calavera, corona, caja, rayo, corazón roto, timón, provisiones, plano) ya están integrados en la nativa; solo falta el retrato pintado del capitán (`catalogo/enemigo-capitan`), que en la nativa entra con `prepare_assets.py` cuando Victor lo mande.
- **1 dic (nativa 0.12): jefes épicos** — Kraken de 2 fases con tentáculos, Rey Cangrejo, Serpiente de Hielo, Titán de Magma y Leviatán (`EpicState`, `epicUpdate`, `partUpdate`, `tentUpdate`, `KRAKEN`, `EPIC`, `EPX`, `TITAN_PLATES`, `lureFor`, `slot.ice`, charcos con `pw`) en la campaña (nivel 10), la Costa, el Infinito (cada 10) y la Prueba de nivel 3; mega barco reforzado (`MEGA_POWER`, `MEGA_KIND`); Costa con un mundo por jefe (`COSTA_WORLD`, selector en Modos, récords `costa-N`); sonido de cada jefe (`epicSound`/`epicVoice` en Audio.kt); dibujo con las hojas (`prepare_assets.py` las reparte por capa en `art/jefes/<jefe>-<capa>.png` + `epic.json`, cargadas al usarlas con `Assets.pose`; Scene `drawKraken`/`drawEpic`/`drawPart`/`drawTentacle`, `krdie`, aliento, luces); Bestiario con la sección «Jefes épicos»; 6 faros de nivel en 3D y los íconos nuevos de provisiones. Bot nativo nivel 10 (N=6): Bahía inv 2/4 = 0/2-3 (web 0/2), Arrecife inv 6 = 0 (web 0); Costa ZI=1 inv 5 y ZI=3 inv 8 ganan 4/4 (web 3/4).
- **1 dic (nativa 0.11):** Asedio pirata rediseñado (`SIEGE`, rutas en L, regresos, capitán por los 4 lados con `capgun`, `capLabel`), animaciones de final (`shipHit`, `wreck`, `deathBlast`, `tickFx`; Scene `shipWake`/`shipDamage`/`drawWreck`/`drawEnd`, FaroGame `tickEnding`; sonidos `shiphit`, `wreck0/1`, `lightout`) y `separate()`. Bot nativo (N=10): Asedio taller Nv0/Nv3 ≈ 0/60 % (web 0/62 %), Escolta ≈ 30/80 %. (Los jefes épicos se portaron después, en la 0.12.)
- Hasta `ed0c924`: ver `native/HANDOFF.md`.
