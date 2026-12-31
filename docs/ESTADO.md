# Estado del proyecto: dónde quedamos

**Léelo al empezar cualquier sesión.** Resume de qué se trata, cómo trabajamos, qué se hizo y qué sigue.
El mapa técnico detallado está en [`CLAUDE.md`](../CLAUDE.md). Actualiza este archivo al terminar cada tanda de trabajo.

_Última actualización: 23 dic 2026 (en `main` y publicado: Bestiario completo, brillo bajo el haz, aviso del Kraken y memoria)._

**Bitácora ilustrada del proyecto** (resumen visual con capturas reales, 10 dic): https://claude.ai/artifact/Ca2QArfUeTfqAWGTGjwsyA (slug `5db0eea0-248d-4d51-9b45-c5ac85af8231`; fuente en `/home/claude/resumen/site`, capturas con `PW=… LANGS=es node tools/web/resumen.mjs`).

## De qué se trata
- **Faro en la Tormenta**: juego de defensa por oleadas para celular, de Victor (Victordaz07). Eres el farero de una isla en un mar nocturno; el faro dispara solo y tú eliges mejoras, usas el Destello y tocas criaturas.
- **Hoy** se juega como página web publicada en un artifact de Claude: https://claude.ai/artifact/QfPSLGwrCg9fgj24d4Vwwk (slug `bf9e4793-037b-48e7-a9bd-1d9d112f054f`). Página de presentación: https://claude.ai/artifact/Xq1ZDE2ymgi7diZoyFCBi1.
- **Después**: app Android con Capacitor (ya configurado en `android/` y `capacitor.config.ts`) y Play Store.
- Idiomas: español (principal) e inglés. Victor habla español; todo lo que se le responde va en español.

## Cómo trabajamos (cada cambio)
1. Cambiar el código.
2. `npm test` (perlas que cuadran, traducciones completas, todos los modos corren) y, si se tocó el balance, el bot que corresponda (`npm run sim`, `sim:camp`, etc.).
3. `npm run build` → `dist/` (`index.html` liviano + `assets/` con huella).
4. Revisar con capturas en tamaño celular (Playwright + Chrome contra `npx vite preview --port 4173`).
5. Commit en `main` y `git push origin main` (es la única rama).
6. Republicar el artifact: `python3 tools/publicar/lista.py` → `publish_files` en modo patch → `lista.py --hecho`.
7. Contarle a Victor en español qué cambió y qué no se pudo comprobar.

## Cómo hacemos el arte
- Victor genera las imágenes con **ChatGPT**. Nosotros escribimos los prompts en `docs/*-arte.md` (o `*-3d.md` para modelos) y se los mandamos como archivo para que los pegue de una vez.
- Él manda un zip; se procesa: fondo transparente, quitar el halo de alfa bajo (< 48), recortar, WebP del tamaño indicado en `assets/art/<carpeta>/`, original en `assets/art/originales/<carpeta>/`.
- El juego carga el arte con `import.meta.glob` y, si falta una imagen, usa un dibujo por código o emoji. Así nunca se rompe.
- Modelos 3D (.glb) → hojas de sprites con `tools/glb-sprite/`.
- Gustos de Victor: estilo pintado estilizado tipo juego móvil premium; nada de dorado brillante; agua plana estilizada sin reflejos; "no exagerar, sino mejorar"; que se vea original y no "hecho por Claude Code".

## Qué está hecho (resumen por áreas)
- **En cifras (10 dic):** 7 mares, 70 niveles, 7 jefes épicos, 33 tipos de criatura (39 fichas en el bestiario), 6 modos + Pruebas, desafío diario y Cacería semanal; 44 piezas de equipo, 34 logros, 36 temas de ayuda; ~16 400 líneas de TypeScript, ~8 700 de Kotlin (app nativa), 124 modelos 3D, 511 imágenes pintadas, 246 commits.
- **Juego base:** 7 mundos con criaturas propias y jefes épicos que se rompen por piezas, torretas, Destello, toques, bendiciones, combos, clima e iluminación, música Suno + sonidos generados.
- **Campaña** de 70 niveles con estrellas, y **modos**: Aguante, Escolta, Travesía, Modo Costa, Asedio pirata, Infinito, desafío diario, Cacería y ranking. Comunidad: perfil, gremios con código, bandos y Guerra de las Mareas.
- **Verificado el 10 dic:** `npm test` (perlas, traducciones, todos los modos y niveles) y build sin errores; capturas de los 7 mares, 3 jefes en pelea, 4 modos y 10 pantallas de progreso.
- **Arsenal** (equipo que fabrican los modos), **Investigación** en árbol, **Colección** (faros por Pruebas del faro, bombillas por elementos), **Logros** con premios y títulos.
- **Interfaz rediseñada** con estilo de juego: botones con relieve, cintas, tarjetas de vidrio, íconos pintados en todo el menú, bendiciones, investigación, logros (33 medallas), colección, arsenal y botones de habilidad.
- **Noviembre 2026, últimas tandas:**
  - Cofre del día de las misiones con su arte; medallas que faltaban.
  - Mapa de niveles nuevo (medallones con retrato del jefe, camino en S y ficha con JUGAR).
  - Menú principal con **fondo pintado animado** (`src/menufx.ts`): mar ondulando, faro en capa aparte, haz de dos lentes que gira, tentáculos que se mecen, espuma, gaviotas, lluvia, niebla y relámpagos. Respuesta al toque en los botones.
  - Pantalla de **Estrellas** (de dónde salen y cuáles faltan) y **Mercado del puerto** (`src/market.ts`: ofertas del día, vender, trueque), con íconos pintados de estrella, coral y mercado.
  - **Ayuda**: botón «?» en cada pantalla que abre un pergamino (`src/help.ts`) con qué es, para qué sirve y cómo se consigue cada cosa, más una ficha para cada elemento.
  - README con capturas (`docs/capturas/`) y este archivo.
  - Pergamino de ayuda pintado en 3 piezas (el centro se repite) y botón «?» pintado.
  - **Bestiario (28 nov):** pantalla nueva (botón de libro en el menú) con 19 criaturas: qué es, poder, qué le afecta y debilidad, con retratos pintados (`assets/art/catalogo/`). Las criaturas de los mundos quedan en silueta hasta verlas. Los 19 retratos ya están pintados (los 9 últimos llegaron de ChatGPT; se recortaron de una lámina y no son 1024 nativos).
  - **Barra de mejoras y cintas (28 nov):** barra rediseñada más grande y simple; cintas de títulos reutilizables en 6 colores. Los 27 íconos ya llegaron e integrados (sin los 27 pendientes) de `docs/iconos-mejoras-arte.md`.
  - **Logo del menú (28 nov):** ya es el logo pintado solo con letras que hizo Victor (`assets/art/ui/logo.webp`); el texto por código queda de respaldo. Arreglado también que los grupos angostos del Bestiario se encogían.
  - **Criaturas V2 (28 nov):** las 10 criaturas de los mundos con modelo 3D propio (`assets/models/enemigo-*.glb`, animaciones en `sheet.js`, `bake-enemies.py`); sin tinte de zona (`OWN_PALETTE`). El build subió a ~7 MB.

## Dónde quedamos / esperando de Victor
- **Arte pedido y pendiente de recibir:**
  - `cofre-faro.png` (cofre del menú; hoy usa el cofre del día) y `menu-coleccion.png` (ícono de Colección; hoy usa la bombilla de aceite). Prompts al final de `docs/interfaz-arte.md`.
  - (hecho) `boton-ajustes.webp` ya integrado.
- **Bestiario completo en `main` y en el juego publicado** (Victor lo aprobó el 23 dic).
- **Brillo bajo el haz, aviso del Kraken y memoria en `main` y en el juego** (Victor lo aprobó el 23 dic: «Pásalo a main»).
- **Combate visual y Bestiario 01 ya están en `main` y en el juego publicado** (Victor lo aprobó el 22 dic: «Pásalo a main»; entradas del 22 dic abajo). Las ramas `combate-visual` y `bestiario-piloto` quedan como historial. Vista previa de combate (para lo que venga): https://claude.ai/artifact/GosA1QZ3sBwAgXXC3KUXUK (slug `800433de-bcac-4981-9512-b4b6469430c0`; el artefacto estable del juego no se tocó).
- Arte opcional pedido: clips `Swim`/`Attack`/`Hit`/`Death` para los modelos del bestiario (`docs/combate-visual-arte.md`).
- Nada de código a medias en `main`: publicado y con pruebas pasando. (La tienda Casa de Mareas va en su propia rama, aparte.)

## Pendientes conocidos (29 nov, en orden aproximado)
- **(5 dic) Perfil y APK con Capacitor:** pantalla de Perfil (16 fotos y 10 marcos que se ganan jugando; se ven en el menú y el ranking) y ajustes del APK de Capacitor (atrás, compartir progreso, comentarios, versión, pantalla completa y encendida). **Arte del perfil recibido** (5 dic, 48 imágenes: fotos y marcos ya en el juego; emblemas de gremio y stickers guardados en `assets/art/comunidad/` para lo que viene). **Ranking mejorado hecho** (5 dic): pestañas Semana / Récord / Estrellas / Hoy, tu puesto arriba con cuánto te falta para subir, y tu fila al final aunque no estés en el top. **Reglas de Firestore:** volver a pegar las de `scores` (ahora con `av`, `fr`, `wk`, `wkBest`, `stars`, `lv`). **Gremios hechos** (5 dic): fundar (30 coral) o unirse con código, beneficios por nivel del gremio (coral, XP, cofre), cofre semanal en 3 partes, 1 regalo al día y chat con frases y stickers (ya incluye el chat que estaba planeado aparte). **Victor debe pegar las reglas nuevas de gremios** (`docs/firestore-reglas.md`, sección Gremios), si no, no funcionan. El líder ya puede cambiar emblema y lema y expulsar (las reglas incluyen `kicked`). **Códigos** (5 dic): Código del Farero (reglas de la comunidad, se jura antes de entrar a un gremio), código de cada gremio con su beneficio (Farero/Pirata/Corsario/Cazador) y el logro-título «Guardián del Código». Reglas de Firestore actualizadas (`code`, `oath`). **Bandos hechos** (5 dic, versión 1 de `docs/bandos-diseno.md`): Liga de Mercaderes y Hermandad Pirata, rangos, contrato semanal y la Guerra de las Mareas semanal. **Arte recibido e integrado** (18 imágenes). **Esperando de Victor:** pegar las reglas nuevas de `war` (+ `sd` en `scores` y `members`). Medir 4 semanas: si ≥ 40 % de los que eligieron sigue aportando en la 3.ª, seguir (mapa de zonas, tiendas, Abordaje/Convoy).
- **(5 dic) Muesca/cámara:** la interfaz ya no queda bajo la cámara (borde seguro del sistema + ajuste manual en Ajustes → CÁMARA para cuando el teléfono no avisa, p. ej. dentro de la app de Claude).
- **(5 dic) Listo para la beta (falta lo de Victor):** reglas completas en `firestore.rules`, política de privacidad (`public/privacidad.html`) con LEER y BORRAR MIS DATOS en Ajustes, versión del APK 0.15-beta (code 3), ícono, gráfico y capturas para Play en `assets/play/`, y la lista paso a paso en `docs/beta-lista.md`. Arreglado: en celulares bajos (16:9) los botones del gremio y bandos tapaban la fila del menú.
- **(5 dic) Pantallas anchas:** tablet y PC usan una columna más ancha (sin pasar de la proporción de un celular), fondo difuminado a los lados, menús y pantallas más grandes en tablet, aviso para girar el celular acostado y controles de teclado en PC.
- **(5 dic) Travesía completa (§4.2b, 4.3, 4.4):** tras entregar en el faro se elige volver tranquilo o por la ruta de tormenta (más difícil, ×2 madera, reliquia rara o mejor); 3 bifurcaciones por viaje con 5 tramos (corriente tranquila, arrecife del tesoro, fuerte pirata, banco de niebla, mar de noche). Sin arte nuevo (carteles y oscuridad por código). Siguiente sugerido: página de privacidad para la beta, pantallas anchas o poner al día la nativa.
- **(5 dic) Fase 5 — Cacería semanal hecha:** cada semana un jefe épico distinto; 3 intentos al día de 4 minutos; puntaje por romper piezas y herir el cuerpo (o hundirlo rápido); 3 premios de la semana y ranking de cazadores y de gremios. **Esperando de Victor:** pegar la regla nueva de `hunt` (`docs/firestore-reglas.md`). Siguiente sugerido: Travesía §4.2b/4.3/4.4 o la página de privacidad para la beta.
- **(5 dic) Fase 3 hecha — primera vez, menú progresivo y medición:** tarjeta de bienvenida que lleva directo al nivel 1-1, menú que empieza solo con JUGAR y abre cada ficha cuando sirve (con NUEVO), y eventos a Firestore `events` para medir la retención del día 1 (`src/analytics.ts`; falta que Victor ponga la regla de `events` si no está, ver `docs/firestore-reglas.md`). También: arreglos de la nativa para el Z Fold abierto (sin compilar, `native/CAMBIOS-APK.md` punto 5). Siguiente: Fase 4 (APK beta para testers).
- **(5 dic) Fase 2 hecha — Travesía con cartas:** espuma dorada al hundir criaturas → elegir 1 de 3 cartas (13 cartas con niveles + 4 evoluciones), la carga de 6 cajas que se puede caer al agua y paga la madera, y la pantalla «¡CASI LO LOGRAS!» con la ruta y el récord. Rampa de vida de la Travesía 0.6 → 2.2 para compensar (bot Bahía ≈ 65-70 %). **Arte pendiente de Victor:** 17 íconos de cartas (`docs/travesia-cartas-arte.md`). Siguiente: Fase 3 (primera sesión guiada, menú progresivo, analítica).
- **(5 dic) Fase 1 hecha — carga rápida:** la web ya no es un HTML de 19 MB con el arte en base64. Ahora `index.html` (~0.1 MB) + JS (~0.7 MB) y las 369 imágenes como archivos aparte (14 MB en total, sin el 33 % del base64) que se bajan en fila después de pintar el menú (art.ts `startArtLoading`). El menú sale en ~1 s en lugar de esperar los 19 MB. Publicar: `tools/publicar/lista.py` (ver CLAUDE.md). Mismo build que la versión Android. **Siguiente: Fase 2 (Travesía).**
- **(5 dic) Fase 0 hecha** (plan por fases en el Whiteboard https://claude.ai/artifact/BEo8KFMKdScMwdJ3LVxzFT): desbloqueo solo para testers (`save.beta`: #beta o 7 toques en el título de Ajustes), guardado con copia de respaldo y EXPORTAR/IMPORTAR en Ajustes, ranking ordenado y sin puntajes imposibles (reglas sugeridas en `docs/firestore-reglas.md`, falta que Victor las pegue), fechas del día en UTC. **Siguiente: Fase 1 (sacar el arte pesado del HTML).**
- **(5 dic) Artifact republicado con `main`** (Travesía nueva, Astillero, tarjetas de jefe): estaba en la versión del 1 dic. `docs/PENDIENTE-NATIVA.md` ordenado: pendiente = solo la Travesía nueva; la tarjeta de jefe, la música y el seguimiento de testers pasaron a «Ya portado».
- **(5 dic) PRÓXIMO: mejorar la Travesía.** Victor siente que «le falta algo» para enganchar y monetizar. Análisis e investigación completos en [`docs/travesia-plan.md`](travesia-plan.md): faltan decisiones (cartas 1-de-3 con evoluciones, carga que se pierde + «¿volver o ruta de tormenta?», bifurcaciones, noche, pantalla de «casi lo logras») y la monetización propuesta (anuncios con recompensa opcionales, pase solo de apariencia). **Nada programado todavía**: leerlo, analizarlo y confirmar el orden con Victor antes de empezar.
- **(5 dic) Informe general del juego** en [`docs/analisis-general.md`](analisis-general.md) (documento completo: https://claude.ai/artifact/3Kr3WqcNqeMYb99ksXwNxg): 14 fallas, verificadas las principales (`UNLOCK_ALL = true` en `save.ts:161`, build de 19,2 MB, ranking sin orden, fechas en hora local). Propone primero la «Fase 0» (desbloqueo solo para testers, guardado con respaldo, ranking ordenado, UTC) y no hacer modos nuevos. Trae el orden combinado con el plan de la Travesía.
0. **Dificultad (2 dic, Victor: «muy fácil»).** Fase 1 hecha (web + nativa, sin APK): economía más dura (`npm run sim:ritmo`: la Bahía pasa de ~13 a ~19-24 partidas), Arsenal sin autoequipo y con NUEVO, logros por reclamar. **Fase 2 hecha en la web (2 dic, falta que Victor la pruebe y la nativa):** Travesía nueva «Ruta de entrega» (muelle → faro con vuelta en 3D → muelle; joystick flotante + disparo automático en la mitad inferior; barcos enemigos; galeón pirata invencible que cruza a media ruta con disparos marcados; rutas por ciudad/mundo; premios por cantidad de entregas). Arte pedido en `docs/travesia-arte.md`. Después, revisar si la dificultad de combate también debe subir. **Galeón 3D nuevo (2 dic):** Victor pidió a ChatGPT `barco-galeon.glb` con `docs/galeon-3d.md` y quedó integrado (2 vistas en 640 px, andanada en cadena desde las 12 bocas reales). Le gustó tanto la calidad que quiere **rehacer todo el arte 3D con este nivel de detalle**: usar `docs/galeon-3d.md` como plantilla de prompt (reglas de verificación, vistas de prueba, marcadores para puntos de disparo). **Astillero (4 dic):** mejoras permanentes del barco por piezas (madera de la Travesía; caminos en el nivel 5 con coral). Victor eligió: madera + coral, las 6 piezas, y que los restos sigan dando mejoras del viaje además de madera. **Barco del jugador V2 integrado (4 dic):** llegó en `Faro-3D-Completo.zip`; 3 capas (casco, aparejo, cañón giratorio que apunta a las criaturas) y la Andanada sale de los cañones de costado. **Faro 3D de la Travesía (3 dic):** `faro-travesia.glb` (prompt `docs/faro-travesia-3d.md`) integrado: el barco atraca en la punta del muelle, las cajas se apilan ahí y el islote es sólido con su orilla real.
1. **App nativa al día** (la otra cuenta, desde el 1 dic): terminar Investigación en árbol, Arsenal y Colección (quedaron sin subir) y luego Logros, Bestiario y la pantalla de partida; después portar todo lo de `docs/PENDIENTE-NATIVA.md` (jefes épicos, Costa por mundos, menú nuevo, ajustes, ayuda…).
2. **Play Store** (depende de Victor): página con la política de privacidad, crear la app en Play Console, huella SHA-1 de Play en Firebase, id definitivo de la app, branding de la pantalla de OAuth.
3. **Peso del build web:** `dist/index.html` ya va en ~12 MB (arte incrustado en base64); revisar el arte más pesado o cargar parte aparte.
4. **Jefes épicos:** probarlos jugando en el teléfono (los golpes son % de la vida máxima: con poca armadura pegan fuerte). (Hecho 29 nov: fichas del Bestiario, sonido propio por jefe, salen en el Infinito cada 10 oleadas y en la Prueba de nivel 3; el Leviatán ya tiene luz propia.)
5. (Hecho 29 nov: llegaron e integrados el cofre del faro, el ícono de Colección y los 6 faros por nivel en 3D; originales en `assets/art/originales/faros-nivel/` y `originales/ui/`. Ya no queda ningún faro recoloreado salvo el clásico.)
- (Hecho, se quita de la lista: balance de Escolta/Travesía/Asedio con investigación 3 y Arsenal fase B con cartas y fragmentos, 28 nov.)

## Notas para la próxima sesión
- 13 dic (noche, 2.ª tanda): **Cacería justa** (todos con la misma investigación por mundo, sin equipo ni colección: `HUNT_PERM_LV`, `HUNT_PEARLS` 7; `tests/hunt.ts` reproduce ~1100-1380 en Bahía/Arrecife/Volcán); **«¿Qué pasó?»** al perder (`g.dmgBy`, `loseWhy`); avisos de uno en uno y mejoras nuevas que abren su pestaña; `native/store/GOOGLE-PLAY.md` reescrito para la app Capacitor (7 mares, 70 niveles). Falta: pantalla de la Bitácora y sellos de los mares 2-7 (esperan la prueba de Victor), capturas nuevas para Play.
- 13 dic (noche): **El Código del Farero queda solo como acuerdo de convivencia** (Victor: nada de bonos de juego ni de bandos ahí). Nuevo: **reportar** a un compañero del gremio (⚑ en Miembros y tocando su foto en el chat → motivo nombre/spam/trampas → Firestore `reports`, `sendReport` en analytics.ts; quien reportas deja de verse en tu chat, `save.hidden`; `reports` en BORRAR MIS DATOS y en `firestore.rules` / `docs/firestore-reglas.md`: **Victor debe volver a pegar las reglas**). El pergamino pintado (Código y códigos de gremio) recorta el papel sobrante arriba y abajo (CSS `#oath.art`).
- 7 dic: **página web rehecha** (`web/` → `site/`, `npm run build:web`): la portada es el juego de verdad jugando solo (con jefe épico), el teléfono de la beta corre el menú animado real, videos de partidas y ~40 capturas a 1290×2796 (ES y EN) hechas con `tools/web/` (reloj falso de Playwright). Falta: la panorámica ancha pintada (`docs/web-arte.md`) y alojarla en una dirección pública para Play.
- 6 dic: **reglas de Firestore publicadas por Victor y probadas en vivo** (36 pruebas: lo válido pasa, lo tramposo se bloquea). **Página web del juego** en `site/` (artifact https://claude.ai/artifact/Xq1ZDE2ymgi7diZoyFCBi1); falta alojarla en una dirección pública (GitHub Pages o Vercel) para usar `…/privacidad.html` en Play. Victor la quiere rehacer en **Claude Design**: lienzo https://claude.ai/artifact/PMfeJ4wFUfAJp8sse9S7qa (slug b50bbd92-8f13-4119-9a14-e84134668ee1) con la página (`Main.dc.html`) y el tablero de recursos (`Recursos.dc.html`: marca, paleta, letras y todo el arte subido); generadores en `tools/web-design/` (`map.py` = arte subido → `/_blob/…`).
- **Web primero, nativa después.** Lo que se cambie en la web va anotado en `docs/PENDIENTE-NATIVA.md` (punto de partida: commit `ed0c924`); la nativa se actualiza leyendo esa lista.
- El repo es `Victordaz07/El-faro` (GitHub). Si `git push` avisa "This repository moved", es solo el cambio de mayúsculas del nombre; los push llegan igual.
- El guardado del juego está en `localStorage` con la clave `faro_tormenta_v2`; para capturas se puede preparar un guardado con progreso desde Playwright.
- Al agregar algo nuevo al juego: textos con `t()`/`L()` y su inglés, su tema en `src/help.ts`, y una línea en `CLAUDE.md` y en este archivo.
- Cintas: Victor no está contento con el recoloreado; prompts nuevos (cinta turquesa + recolores, pensada para cortar en 3) en `docs/cintas-arte.md`. Esperamos `cinta-<color>.png` ×6.
- 28 nov: íconos pintados de la barra de mejoras integrados (`assets/art/mejoras/*.webp` 128 px + `ui/perla.webp`; originales 512 px en `originales/mejoras/`). Falta probarlos en un celular real.
- 28 nov: cintas nuevas pintadas por Victor integradas (6 colores, 3 piezas; el centro se estira). Falta verlas en un celular real.
- 28 nov: Victor dijo que el Modo Costa se ve horrible. Eligió arte pintado: prompts en `docs/costa-pintado.md` (muralla 2160×720 con 7 huecos vacíos, suelo/pueblo 1080×1280, rompeolas 2160×320). Esperamos `costa-muralla.png`, `costa-suelo.png`, `costa-rompeolas.png`; al llegar: medir los 7 huecos, alinear `COSTA.slotX`, reubicar el pueblo, quitar el banderín repetido y poner «Ola N» solo en huecos cerrados.

## Costa pintada (nov 2026)
- Integrados muralla, suelo y rompeolas pintados (`assets/art/costa/pintado-*.webp`). Muralla más alta en pantalla (−150 px), spawn sin cambios. Ver CLAUDE.md (entrada Costa).
- También: cintas pintadas (6 colores), 27 íconos de mejoras y botón del bestiario.

## Armas que se transforman (nov 2026)
- Menú de ramas del nivel 4 rehecho como árbol gráfico. Formas evolucionadas **ya integradas**: los 8 modelos `assets/models/arma-<arma>-<1|2>.glb` de Victor, horneados con bake-costa.py a `assets/art/costa/arma-<arma>-<rama>*.webp` (prompts en `docs/armas-evolucion-3d.md`). Aura de color por rama en la muralla; el emblema provisional solo sale si falta un modelo. Ideas: una forma más al nivel 6 (máximo).
- Íconos pintados de las armas de la Costa (14) ya integrados en `assets/art/armas/` (tarjetas de huecos y árbol de ramas).

## Mega barco pirata (28 nov 2026)
- Integrado `barco-mega.glb` V2 (Victor): mini jefe de la Costa en las oleadas 8 y 12. Llega de frente, 4 fases de armas (proa → costado → otro costado → popa) y huye con el casco al descubierto. Detalles en CLAUDE.md.
- 28 nov, Fase 1 (barcos protagonistas): sonidos propios del mega barco, fichas en Bestiario (mega y capitán) y Ayuda, y prompts de pirata y galeón grandes en `docs/barcos-grandes-3d.md` (**ya integrados**: modelos de Victor horneados, `len` 5.6 en `art.ts` → pirata ~100 px y capitán ~165 px en pantalla, originales/vistas en `assets/art/originales/barcos-grandes/`). `sim:costa` N=20: ~35/90/100 % con investigación 1/2/3, sin cambios que ajustar.
- Formas finales de las armas (nivel 6, máximo): prompts 3D + íconos en `docs/armas-nivel6-3d.md` (8 `.glb` `arma-<arma>-<rama>-max` + 8 íconos `wi-…-max`), **ya integradas** (28 nov): 8 modelos + 8 íconos de Victor, efectos extra y toast al llegar al nivel 6. `sim:costa` N=30: ~43 % con investigación 1 y ~93 % con 2.
- Pendiente: versión del mega barco sin armas horneadas (para verlas desaparecer de verdad) y revisar en celular si el pirata/capitán grandes estorban en el Asedio (su hitbox `r` no cambió).


### 28 nov — Fase 4: balance de modos
Asedio y Travesía suben la vida enemiga con una rampa cuadrática (`MODE_RULES.*.hp`); Escolta: barco de 24 de vida y `aggro` 0.9. Antes con investigación 2-3 se ganaban siempre; ahora la investigación decide (ver CLAUDE.md). Para reajustar: `ASHP=… TVHP=… SHP=… AGG=… npm run sim:modes`.

### 28 nov — Fase 6 (Android) en curso
Build separado para Android (`vite --mode android` → `dist-android`, 8,9 MB, `capacitor.config.ts` apunta ahí) y guía `docs/android.md`. Falta: probar en un celular real y firmar el AAB (necesita Android Studio en la computadora de Victor; aquí no hay SDK).

### 28 nov — Faros únicos integrados
Llegaron los 5 `.glb` de las Pruebas (granito, mercante, arsenal, tormenta, abisal; originales y reporte en `assets/art/originales/faros/`). Se hornean con `bake-faros.py` y se dibujan en partida y en la Colección en vez del recoloreado. Los 7 faros por nivel siguen recoloreados. Arsenal fase B hecha (ver abajo).

### 28 nov — Arsenal fase B: cartas y fragmentos
Aguante fabrica **cartas** (15 bendiciones como equipo; mazo de 1-3 ranuras; empiezas la partida con ellas activas) e Infinito da **fragmentos** que mejoran cualquier pieza según su rareza. Las cartas usan los íconos de las bendiciones, así que no hizo falta arte nuevo (el fragmento se muestra con ✦; si Victor quiere un ícono pintado, hay que añadirlo en `GEAR_ART`/`gearIcon`). Textos en `help.ts` (`cartas`, `fragmentos`).

## App nativa Android (Kotlin + libGDX, 28 nov 2026)
**Entrega para otra sesión: [`native/HANDOFF.md`](../native/HANDOFF.md).** Victor (28 nov): mecánicas bien, todo lo gráfico mal; lo siguiente es igualar la interfaz a la web pantalla por pantalla.
Victor quiere una app nativa de verdad (no Capacitor). Proyecto en `native/` (Gradle: `core` = lógica + dibujo, `android` = lanzador).
- Hecho: N1 (partida jugable en las 5 zonas: mar con shader, isla/faro/torretas/criaturas con sus hojas, luces, efectos, HUD, panel de mejoras, Destello, objetivo, cartas, toques) y N2 (campaña 5×10 con estrellas y coral, investigación, infinito con récords, guardado en el teléfono, nivel de farero con XP y coral por nivel, premio diario de 7 días, cofre del faro, misiones del día iguales a las de la web, menú con fondo animado, logo y ajustes de idioma/música/sonido).
- Victor lo instaló y funciona (N1). N3 (28 nov): `Game.kt` reescrito como puerto completo de game.ts (todos los modos: Aguante, Escolta, Travesía, Asedio, Costa con mega barco, Pruebas; herramientas y buque; equipo y colección), `Gear.kt`, `Collection.kt`, `Market.kt` (mercado y logros), `Screens.kt` (Modos, Arsenal, Colección, Logros, Bestiario, Mercado, ayuda en pergamino, HUD de cada modo, armas de la Costa con ramas, pausa, ficha de criatura nueva), `Audio.kt` (efectos y música sintetizados a WAV). Textos y ayuda salen de `native/android/src/main/assets/data/*.json` (generados con `native/tools/export_data.ts`).
- Pruebas sin teléfono: `cd native && xvfb-run -a -s "-screen 0 600x1200x24" ./gradlew :desktop:shots` abre la app en escritorio, recorre las pantallas y guarda capturas en /tmp/shots (`QUICK=1` solo las primeras, `ACTION=1` juega cada modo con el bot). Ojo: en `Shots.kt` la espera de `step(n)` va *después* de la acción. Paridad de balance: `./gradlew :core:sim` ≈ `GEAR=0 npm run sim`.
- N4 (28 nov, APK `faro-nativo-N4`, versión 0.4): desafío diario (en la pantalla Infinito; zona y semilla del día con `challengeZone`/`challengeSeed` de Progress.kt, una vez al día, sin equipo; `save.chDate/chScore/chWave`), tutorial de 6 consejos que pausan la partida (`TUT` en Progress.kt, `hud.tip`, `save.tut`; los jugadores con partidas ya lo tienen hecho), títulos de logros (USAR TÍTULO en Logros, se ve bajo el nivel en el menú), Investigación con los íconos pintados, anillo de nivel y efecto de cada nodo. Las fuentes llevan ahora los símbolos ★ ☆ ✓ ✦ ● ⚡ → (copiados de DejaVu con fontTools dentro de los .ttf de `assets/fonts/`). Paridad de balance de todos los modos comprobada con `./gradlew :core:simModes`.
- N5 (28 nov, versión 0.5): paneles redondeados arreglados (la textura del nine-patch dejaba las orillas transparentes), mapa de campaña en camino en S con medallones circulares (`portraitRound`), ficha del nivel con JUGAR (tocar elige, tocar otra vez juega; `hud.mapSel`), títulos largos se achican.
- 0.6 (28 nov): ranking (`Rank.kt`, pantalla RANKING desde Infinito con pestañas Récord / Desafío de hoy y nombre editable; Firestore por REST con cuenta anónima cuando `FIREBASE_API_KEY`/`FIREBASE_PROJECT` tienen valor, si no, local), permisos INTERNET y VIBRATE (la vibración no tenía permiso), íconos en todas las densidades + redondo, firma de publicación (`native/keystore.properties` + `native/release/faro-upload.jks`, fuera de git; `./gradlew :android:bundleRelease` da el .aab), ficha de Google Play con textos, capturas 1080×1920, gráfico destacado y política de privacidad en `native/store/` (`GOOGLE-PLAY.md`). Shots acepta `SHOTW`/`SHOTH`.
- 0.7: ranking en línea activo. Firebase `faro-tormenta-4427b` (cuenta seekergospel@gmail.com, plan Spark, Firestore us-west1, solo inicio anónimo, reglas que dejan escribir a cada uno su propio `scores/{uid}` con campos y rangos validados, API key restringida a Identity Toolkit, Token Service y Firestore). Claves en `Rank.kt` y `src/firebase.config.ts`. Prueba de ida y vuelta: `./gradlew :core:rankTest` (sube, lee, refresca el token y deja la fila de prueba invisible).
- 0.8: cuenta opcional con Google y respaldo en la nube (`Cloud.kt`: todo el guardado de Preferences como JSON con tipo en Firestore `saves/{uid}`; se sube al terminar cada partida y al salir de la app; al entrar, si la nube y el teléfono difieren, el jugador elige con `hud.syncChoice`). Inicio de sesión del teléfono en `android/.../AndroidPlatform.kt` (Credential Manager → ID token de Google → `accounts:signInWithIdp`, que une la cuenta anónima del ranking). Play Juegos (play-services-games-v2) listo en código; se activa al poner el id de Play Console en `res/values/games.xml` (`game_services_project_id`) y la meta-data `com.google.android.gms.games.APP_ID` en el manifest. Firebase: proveedor Google activo, app Android `faro-android` con las 2 huellas, reglas con `saves/{uid}` (solo su dueño lee y escribe; probado: otra cuenta recibe 403). Pendiente: home page y política de privacidad en la pantalla de consentimiento de OAuth (branding sin verificar). SHA-1: subida `2C:11:76:E6:FE:77:2D:CC:9F:1F:34:1B:19:B2:0D:D0:72:D1:78:66`, debug `78:3A:FF:AF:5C:A3:11:E2:F8:FB:07:79:C6:D5:45:FD:54:A9:87:B6`.
- Falta:, pulido visual fino comparando pantalla por pantalla con la web, vibración/sonido afinados en un teléfono real.
- Comandos: `python3 native/tools/prepare_assets.py` (WebP → PNG/JPG en `native/android/src/main/assets/art/`), `cd native && ./gradlew :android:assembleDebug` (APK en `native/android/build/outputs/apk/debug/`), `./gradlew :core:sim` (bot, debe dar lo mismo que `npm run sim`).
- La lógica de `Game.kt` es un puerto 1:1 de game.ts: si cambias balance en la web, cámbialo también ahí.

### 29 nov — Kraken y mega barco de la Costa en serio
- Kraken enorme que emerge frente a la muralla: tentáculos que la golpean, embestida que se puede detener, crías. Mega barco con armas mucho más duras. Hace falta estrategia de armas (cañón para el cuerpo y el casco, mortero/luz para tentáculos, ballesta para lo rápido).
- Modelos del Mega Kraken integrados (cuerpo animado que asoma del agua y tentáculos articulados que suben, golpean la muralla, se hunden y reaparecen).

### 29 nov — Jefes épicos (hechos)
- Victor eligió que los 4 jefes que faltan (Rey Cangrejo, Serpiente de Hielo, Titán de Magma, Leviatán) peleen **en los dos lugares**: campaña nivel 10 (alrededor del faro) y Costa (un mundo de Costa por jefe). Misma regla que el Kraken: piezas que se rompen → cuerpo expuesto, cada pieza pide un arma distinta.
- Modelos integrados y peleas hechas en los dos lugares, con selector de mundo en la Costa. Ideas para seguir: retratos/fichas del bestiario de las piezas, sonido propio por jefe, que los jefes épicos también salgan en el Infinito (cada 10 oleadas) y en las Pruebas.

### 1 dic — Animaciones de final y barcos (pedido de Victor: «falta de animaciones»)
- **Asedio**: desde la oleada 9 los barcos y abordadores ganan +14 % de vida por oleada (`SIEGE.late`, `lateFrom`; `SPLATE` en el sim). Bot: taller Nv2 ≈ 8 %, Nv3 ≈ 50 %.
- **Barcos** (todos los modos): estela en V y espuma en la proa al navegar, salpicadura al aparecer (`shipWake`), astillas + humo + chispa al golpearlos (`shipHit`, sonido `shiphit`), humo y luego fuego cuando están dañados (`shipDamage`), y **hundimiento** (fx `wreck`, `drawWreck`: explosiones encadenadas, se ennegrece, se inclina y se hunde recortado en el agua, tablas que flotan, columna de humo, burbujas; sonido `wreck`). Capitán y mega barco tienen el hundimiento largo (3.4-3.8 s) y la oleada —y la victoria— **espera a que termine**.
- **Derrota** (todos los modos, `startEnding`/`tickEnding` en main.ts, `view.dim`/`view.death` en render.ts): 5 explosiones en el faro / la muralla / el barco de Escolta (`deathBlast`), la luz y el haz se apagan, la interfaz se desvanece (`#app.ending`), la noche se cierra en círculo hacia el faro con una brasa que se apaga, sonido `lightout`; 2.6 s y luego la pantalla final entra con fundido. Rendirse desde la pausa o *reducir movimiento* la salta.
- **Victoria**: destello cálido de 1.1 s antes de la pantalla (`view.win`).
- Ideas para seguir: lo mismo para los jefes épicos de la campaña (ya se hunden), fuegos artificiales al ganar, animación de la muralla derrumbándose con arte propio.
- **Criaturas y barcos ya no se atraviesan** (`separate()` en game.ts): se empujan según su tamaño y se rodean. Bot del infinito y de la Costa sin cambios; Asedio Nv3 baja a ≈ 40 %.

### 1 dic — Música de Suno, fase 1 (primeras 7 pistas)
- Integradas: `menu` (Calma ×2 versiones, Puerto, Tormenta) y `bahia` (los 3 ánimos) en `public/music/` (AAC 80 kbps, ~1.7 MB c/u; 12 MB en total, se bajan solo al sonar). Selector ESTILO en Ajustes: Calma / Puerto / Tormenta / Clásica (la procedural). Por defecto, Calma.
- Ya preparado para las que faltan (caen a la procedural mientras tanto): `victoria`/`derrota` (jingle de 18 s al terminar), `pausa` (suena bajito; sin ella baja el volumen de la partida), jefes (`kraken`…`leviatan`, `megabarco`, `capitan`; sin pista propia sigue la del mundo), `taller` (pantallas del menú; sin ella, la del menú), mundos 2-5 y modos.
- Para agregar: guardar los MP3 con el nombre `<ánimo>-<pista>.mp3` y correr `python3 tools/musica/procesar.py <carpeta>`. Los MP3 originales no van al repo.

### 1 dic — Inventario para la beta
- Inventario completo en un doc: https://claude.ai/artifact/DDBxXdCsfRNNswScgA2qfF (arte, música, app nativa, seguimiento de la beta, reparto del APK, tareas de Victor).
- **Arte que esperamos de Victor:** las 29 imágenes de `docs/arte-pendiente-beta.md` (2 chats de ChatGPT). El juego ya las carga solas en cuanto existan (`ui/ic-*`, `ui/kind-*`, `arsenal/gear-linterna|corona`, `catalogo/enemigo-capitan`).
- Mega barco por capas hecho (las armas rotas desaparecen de verdad).
- La nativa no se puede compilar en este entorno (Gradle bloqueado): lo de la beta en la nativa quedó anotado en `docs/PENDIENTE-NATIVA.md`.
- **Entrega de arte para la beta (1 dic, tarde):** integradas 20 de 29 (reliquias Linterna y Corona, las 3 clases de la Costa y 15 íconos: candado, regalo, trofeo, medalla, espadas, mapa, objetivo, ancla, dedo, ola, libro, oro/plata/bronce, brújula). **Faltan en versión final** (Victor los mandó como provisionales y no se copiaron): `ic-calavera`, `ic-corona`, `ic-caja`, `ic-rayo`, `ic-corazon-roto`, `ic-timon`, `ic-provisiones`, `ic-plano` y el retrato pintado `enemigo-capitan`. Mientras tanto siguen con emoji.

- **Segunda tanda (1 dic, noche):** integrados los 8 íconos que faltaban (calavera, corona, caja, rayo, corazón roto, timón, provisiones, plano; originales en `originales/ui/`). Del arte de la beta solo falta el retrato pintado `catalogo/enemigo-capitan` (prompt en `docs/arte-pendiente-beta-2.md`).

- **1 dic — Beta: todo desbloqueado** (`UNLOCK_ALL` en `src/save.ts` y `native/.../Data.kt`) para probar todas las funciones; los logros siguen el progreso real. Cuando se verifique el equilibrio, poner `false`.

### 7 dic — Mares 6 y 7
Bosque de los Naufragios y Ojo de la Tormenta: 20 niveles, 4 criaturas, Hidra del Kelp y Señor de la Tormenta (jefe final), con sus modelos, retratos, fichas del bestiario, reliquias y elementos. Detalle y balance en `docs/siete-mares.md`. Falta de Victor: música de estos mares (opcional).

### 11 dic — Banda sonora 8 bits
19 pistas de Victor (4 lotes) integradas como estilo «8 BITS», el de siempre por defecto. Faltan `titan` y `megabarco` (se descargan de Suno el 11 ene 2027) y pistas para los mares 6-7; mientras tanto suenan kraken/capitán/serpiente/leviatán y abismo/volcán.

### 12 dic — Música: solo la banda 8 bits
Las 19 pistas 8 bits son el estilo `clasica` (archivos `clasica-*`); el selector de ESTILO de Ajustes está quitado hasta tener calma/puerto/tormenta en 8 bits (prompts para Grok en `docs/musica-8bits-prompts.md`; Suno sin descargas por ahora). Al llegar: procesar con `tools/musica/procesar.py` y volver a poner el selector (`#moodseg`). Publicado en el artifact (versión 1797137721-d244).

### 13 dic — Tutorial guiado del 1-1
Los jugadores nuevos (`save.tut === 0`) reciben en el nivel 1-1 una guía de 4 pasos que espera la acción (`GUIDE`, `guideGo/guideNext/guideEnd` en main.ts, aviso `#coach`): comprar Daño → tocar el mar → Destello → comprar Integridad (el Destello tarda unos segundos en cargar). Los demás botones quedan atenuados (`.glock`). SALTAR la omite. Al terminar `save.tut = 4` (quedan los avisos de Bendiciones y Torretas). Jugadores existentes (`tut` 99) no la ven. Pendiente de la misma idea: presentaciones por pasos de Costa, Travesía y Escolta; cola de avisos.

### 13 dic — Historia por sellos (primer mar)
`src/story.ts`: 6 sellos en la Bahía que detienen la campaña y te mandan a otro modo (Investigar → Aguante → Costa → Escolta → Prueba → Travesía para llegar al Arrecife). Bitácora del Capitán como página al volver al menú; JUGAR y el mapa enseñan la tarea. Los modos y fichas del menú se abren con la historia; lo bloqueado se esconde. Bots: Aguante llega a ~12 oleadas, Escolta ≥ 2 entregas, Costa sin investigación cae en la ola 1-2 (por eso el sello pide 3 oleadas; con taller 1 llega a 6-8). Falta: pantalla de Bitácora con todos los capítulos y sellos de los mares 2-7.
- 13 dic: acabado premium de la interfaz (bloque «Acabado premium» al final del CSS de index.html: variables `--plate`, `--well`, `--brassr`, `--steelr`). Victor pidió que no se vea «hecho con Claude Code»; si algo sigue plano, aplicarle esas variables.
- 13 dic: Marea adaptativa + tentáculo visitante a mitad de oleada (ver PENDIENTE-NATIVA). Bot infinito: ~1-3 oleadas menos en talleres altos.
- 14 dic: topes de mejoras (ver PENDIENTE-NATIVA). Costa: antes gastar solo en Daño+Cadencia ganaba 8/8 con la muralla casi intacta; ahora equilibrado ≈ solo daño ≈ 50-60 % con investigación 3.
- 14 dic: Aceite del faro + topes de poder (equipo/colección/logros con tope conjunto, investigación más cara arriba, mejoras con MÁX). Bot del viaje completo: tests/viaje.ts.

### 21 dic — Bahía Tranquila y Siete mares (Victor con Codex)
- `ee30ebf`: agua nueva de la Bahía (`src/bay.ts`): repisas turquesas y oleaje en el shader, criaturas a distinta profundidad según la especie, estelas que siguen la velocidad real, sombras sin óvalo negro y el Kraken que sube bajo el agua. Solo en la campaña.
- `938b090`: colección **Siete mares** en el Perfil (pestaña MARES): 16 piezas gratuitas (foto al ganar el nivel 5 de cada mundo, marco al vencer a su jefe, y el 8.º conjunto con los siete jefes).

### 22 dic — Bahía en todos los modos y metas en Siete mares
Pedido de Victor: «Dame 4 y 5 y deja todo bien documentado» (puntos 4 y 5 de la revisión de la Bahía).
- **Misma Bahía en todos los modos:** `inBay()` ya no exige campaña. Infinito, Aguante, Escolta, Asedio, Pruebas del faro, Cacería y desafío diario jugados en la Bahía se ven igual que la campaña (agua, profundidad, estelas, luz y entrada del Kraken). **Fuera, a propósito:** Costa y Travesía (`OWN_SEA` en bay.ts), porque tienen otro mar y otra cámara: la Costa mira una muralla desde abajo y la Travesía es mar abierto que avanza, sin isla; el agua de la Bahía está pensada alrededor de la isla. Las pruebas de `tests/equilibrio.ts` que decían «solo campaña» ahora dicen lo contrario.
- **Metas en Siete mares:** el conjunto elegido muestra «QUÉ TE FALTA» con una fila para la foto y otra para el marco: qué hacer (ganar el nivel N–5, vencer al jefe en N–10, o los siete jefes en el 8.º), cuánto llevas (niveles ganados de ese mundo / jefes) y una barra. Cada casilla de la cuadrícula lleva una barrita con el avance del conjunto. Español e inglés.
- No se revisó con capturas: en esta sesión no se pudo instalar el navegador de Playwright. Conviene mirar en el teléfono la pestaña MARES (que la barrita de cada casilla no tape el marco) y una partida del Infinito en la Bahía.
- Anotado en `docs/PENDIENTE-NATIVA.md` (es mucho shader y dibujo nuevo para la nativa).

### 22 dic — Evolución visual del combate (integrado en `main` el 22 dic)
Pedido de Victor: auditar criaturas y animaciones, animar cada especie, llevar el agua a los siete mares y optimizar los tres niveles de calidad, sin tocar balance, colisiones, guardados ni modos. Detalle completo en `docs/combate-visual.md`.
- **Fase 1, auditoría:** 21 modelos del bestiario v3 con solo `Idle` (9 con un `Attack` que no se nota a tamaño de juego). Se reutilizan todas las hojas; los clips que faltan se piden en `docs/combate-visual-arte.md`.
- **Fase 2, animación por especie** (`src/anim.ts`, `pose()`/`fallPose()`): cada una de las 24 especies tiene su forma de salir (salto, subida, deriva), de andar (patas, aleteo, ondulación, latido de medusa…), de avisar que va a atacar, de reaccionar al golpe según el arma (haz, torreta, toque, área) y de morir (se voltea y se hunde, se deshace hacia arriba, se apaga…). Todo es postura sobre la hoja existente, sin tocar `game.ts`. Las muertes las sigue render.ts por su cuenta (`trackDeaths`/`drawDeath`).
- **Anguila** (Victor: «es una C a la derecha pero no cambia a la izquierda»): hoja rehorneada con una onda en S por los huesos de la columna (`SWIM=` en `tools/sin-navegador/hornear.mjs`), 8 cuadros.
- **Fase 3, siete mares** (`SEAS`/`seaOf` en bay.ts, uniforms `uShelf`/`uBase`/`uWaveC`/`uGlint`/`uCurl`/`uSea` en water.ts): cada mar tiene su agua, su transparencia y su color de orilla, y las criaturas van a su profundidad en todos los mares. Costa y Travesía siguen con su mar propio. La Bahía quedó exactamente con los valores de antes (lo comprueba `tests/anim.ts`).
- **Fase 4, calidad** (render.ts): la calidad ya vuelve a subir, y el nivel bajo gasta bastante menos (números en `docs/combate-visual.md`).
- **Herramienta nueva sin navegador** (`tools/sin-navegador/`, ver su LEEME): captura escenas reales del juego y hornea hojas desde GLB con node-canvas + headless-gl, para cuando Playwright no se puede instalar.
- Pruebas: `npm test` en verde, con `tests/anim.ts` nuevo (cobertura de especies, posturas acotadas, mares, Bahía sin cambios, contactos de cada especie).
- Integrado en `main` y publicado en el artefacto del juego el 22 dic, junto con Bestiario 01.

### 22 dic — Bestiario 01: clips de verdad para 4 criaturas (integrado en `main` el 22 dic)
Victor mandó cangrejo, tiburón, medusa y dragón de algas con clips Swim, Attack, Hit y Death (mismas mallas y huesos; fuentes en `assets/art/originales/bestiario-01/`). Hojas nuevas de nado (8 cuadros) y de acciones (10 cuadros, se bajan solo cuando esa criatura sale); el ataque, el golpe y la muerte usan el cuadro del clip sincronizado con el juego, y el código deja de sumar el mismo movimiento. Detalle, memoria y medidas en `docs/combate-visual.md`. `npm test` en verde (`tests/anim.ts` comprueba tiempos, cuadros y que nado y acciones tengan el mismo tamaño y pivote). Victor lo revisó en la vista previa («se ve muy bien»). Para que el artifact del juego no pase de 512 archivos, `assetsInlineLimit` subió a 4400 en vite.config.ts (las 4 imágenes más chicas van dentro del JS); privacidad.html y thumb.png siguen en el juego.

### 22 dic — Bestiario completo: las 21 criaturas con clips (integrado en `main` el 23 dic)
Paquete de Victor aplicado según su LEEME (parche + 34 hojas de 128 px; acciones en 8 direcciones), conservando la anguila en S y añadiendo los tiempos propios de caballito, anguila, narval, raya y pez globo. Pruebas, build web (506 archivos) y build Android en verde. Detalle y medidas en `docs/combate-visual.md`. Victor lo aprobó el 23 dic y está en `main` y en el juego. Sigue pendiente medir FPS y memoria en un teléfono de verdad.

### 23 dic — Pulido: brillo bajo el haz, aviso del Kraken y memoria (integrado en `main` el 23 dic)
Lo sumergido se enciende al cruzar el haz; mientras el Kraken sube, el agua marca el sitio con sombra y anillos que laten y el borde de la pantalla late en rojo; las acciones del piloto pasan a 8 direcciones (acciones de 187 a 136 MiB) y las copias teñidas quedan en dos por hoja. Sin cambiar tiempos ni balance. Detalle en `docs/combate-visual.md`. `npm test` en verde (`tests/anim.ts` prueba el cono del haz).

### 31 dic — Tienda para toda la app (rama `claude/tienda-general`, falta el visto bueno de Victor)
- Une la rama `jest` con la versión regular: un solo código, cada build cobra a su manera ([`docs/tienda.md`](tienda.md)). En web y Android dice «Pronto»; `npm run build:tienda` simula los pagos para probarla.
- Una partida continuada no compra puestos: récords y rankings cuentan hasta donde se continuó. Aceite apagado en la regular.
- Falta para cobrar en Android: productos en Play Console, ampliar el plugin y desplegar el servidor `billing/`.
- El artifact oficial del juego no es visible desde la cuenta que usó esta sesión: hay que publicar `main` desde la otra.

### 31 dic — Pantallas en 20 tamaños de celular (en `main`, falta publicar la web)
- Prueba automática en 20 tamaños (320×568 a 600×960), español e inglés: textos fuera de su caja, botones encimados o fuera, errores de JavaScript.
- Arreglado: Travesía (la herramienta del Arsenal tapaba la Andanada del barco y no se podía apuntar en la mitad de abajo), pestañas del Arsenal, textos cortados del menú y del HUD, Ajustes, Misiones, Modos, Astillero y el menú en celulares bajos.
- Todo el CSS va al final de `index.html` («Pantallas chicas y textos largos»). No se tocó el balance ni `game.ts`.
