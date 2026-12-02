# Cambios para el próximo APK

Victor pidió (1 dic) **no compilar APK hasta que él lo diga**. Aquí se anota todo lo que cambió desde el último APK entregado, para saber qué trae el siguiente. Al compilar: subir `versionCode`/`versionName` en `native/android/build.gradle.kts`, `./gradlew :android:assembleRelease`, entregar, y mover esta lista a «APK entregados».

## Pendiente de compilar (desde la 0.12, entregada el 1 dic ~14:40)

### Ya en el código de la app (entran en el próximo APK)
1. **Bendiciones** como en la web: cinta morada, tarjetas con ícono pintado y su color, «YA TIENES n · SE ACUMULA», RE-TIRAR y «?».
2. **Globo del tutorial** blanco del tamaño de la web y encima de todo (antes quedaba oscurecido detrás de las cartas).
3. **Criatura nueva**: el mismo globo con «NUEVA CRIATURA: nombre» y su descripción (antes, una ficha grande).
4. **Costa**: tarjetas grandes de los huecos (ícono del arma, nivel con puntitos, precio), ventana «Elige un arma» y árbol de especialización como en la web.
5. **Botones de habilidad**: Andanada y herramientas al lado del Destello, con los segundos que faltan encima.
6. **Subtítulo del HUD** según el modo («Modo Costa · Defiende la muralla», «Escolta · Entregas 2/6», récord en Infinito, nombre del faro en las Pruebas).
7. **Íconos pintados de la beta**: pausa con 4 casillas e íconos, medallas oro/plata/bronce en el ranking, ícono de lo que fabrica cada modo, diana en la meta de la Prueba, reliquias Linterna y Corona, y los 8 de la segunda tanda (calavera, corona, caja, rayo, corazón roto, timón, provisiones, plano).
8. **Aviso de la próxima oleada de la Costa** como en la web: una ficha por clase con su ícono, las caras de las criaturas, cuántas y el arma que las vence; aviso especial del mega barco.
9. **¡QUE VENGAN!** debajo de ese aviso, arriba (ya no tapa el mar).
10. **Mega barco por capas**: las armas que rompes desaparecen de verdad.
11. **Todo desbloqueado para probar** (`UNLOCK_ALL = true` en `Data.kt`): niveles, mundos, modos, Costa por mundo, Pruebas, Infinito y ranuras del Arsenal. Los logros siguen el progreso real.

### Hecho en la web y todavía NO en la app (portar antes de compilar)
- **Música de Suno** (menú y Bahía en 3 estilos Calma/Puerto/Tormenta, selector en Ajustes, bucles con fundido). En la app: usar los mismos `.mp4` de `public/music/` con `Music` de libGDX.
- **Seguimiento para testers** (pedido para la beta, solo app): Crashlytics/Analytics (necesita `google-services.json`), botón «Enviar comentario» en Ajustes y la versión visible («0.13 beta»).

- **Tarjeta animada del jefe** (web, prototipo del 1 dic): intro de jefe de la campaña con tarjeta que entra deslizando, parallax, partículas y frase es/en (`src/bosscard.ts`). Falta pasarla a la app (dibujo en `Scene`/`Hud`, mismas frases). Capitán (entrada, apuro y derrota), Kraken, Rey Cangrejo, Serpiente de Hielo, Titán de Magma y Leviatán (entrada, apuro, derrota) ya integrados en la web con arte pintado, con apuro/derrota enganchados; faltan sus 2 escenas más, los otros 5 jefes y 6 escenarios (los espera Victor).
- **Retrato pintado del Capitán** (galeón, `catalogo/enemigo-capitan`, ya llegó y está en la web): correr `prepare_assets.py` para que el Bestiario nativo lo use. Fondo de la Costa (`fondo-costa`) también nuevo.

### Revisado el 1 dic (17:55) contra el repo
Todo lo que la otra cuenta describe está en `main` y ya figuraba en esta lista; no hay commits más nuevos que `4cf36fc`. Se corrigieron dos líneas viejas de `docs/PENDIENTE-NATIVA.md` (decían que los 8 íconos y los jefes épicos seguían pendientes en la nativa).

## APK entregados
- 0.12 (1 dic): jefes épicos, Costa por mundo, Bestiario de jefes, faros de nivel en 3D.
- 0.11 (1 dic): Asedio rediseñado, animaciones de final, criaturas que no se atraviesan.
- 0.10 (1 dic): HUD de la partida como la web + todos los menús.

- [HECHO en código, sin compilar APK] Tarjeta de jefe (entrada/apuro/derrota) portada: `BossCard.kt`, enganche en `FaroGame` (BOSS, ≤25 % de barra, BOSSDOWN), escenas en `art/jefes-escenas` vía `prepare_assets.py`.
- [HECHO en código, sin compilar APK] Tarjeta del Mega barco (Costa): usa su retrato del bestiario y `fondo-costa` hasta que haya escenas pintadas `megabarco-<momento>`; frases es/en.
- [HECHO en código, sin compilar APK] Música Suno: 7 pistas en `assets/music/`, selector ÁNIMO (Calma/Puerto/Tormenta/Clásica) en Ajustes (`save.mood`); menú y Bahía tienen pista, el resto cae a la procedural (igual que la web); el jefe sigue con la pista que suena. Faltan jingles/pausa (no existen archivos).
- [HECHO en código, sin compilar APK] Testers: versión visible en Ajustes, botón COMENTAR (Firestore `feedback`), eventos `events` (app_open, run_start, run_end, boss_down) y fallos `crashes` (se mandan en el siguiente arranque). Sin SDK de Firebase, así que no hace falta `google-services.json`.
- AL COMPILAR: subir a versionCode 13 / "0.13" y revisar reglas de Firestore (abajo).
- Reglas de Firestore necesarias: en `feedback`, `events` y `crashes` -> `allow create: if request.auth != null; allow read: if false;`
