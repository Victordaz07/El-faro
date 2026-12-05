# Cambios para el próximo APK

Victor pidió (1 dic) **no compilar APK hasta que él lo diga**. Aquí se anota todo lo que cambió desde el último APK entregado, para saber qué trae el siguiente. Al compilar: subir `versionCode`/`versionName` en `native/android/build.gradle.kts`, `./gradlew :android:assembleRelease`, entregar, y mover esta lista a «APK entregados».

## Pendiente de compilar (desde la 0.13, entregada el 1 dic ~22:50)
1. **Juego más difícil de subir:** menos coral por criatura, oleada y modo; investigación más cara (×1.4 y curva ×1.7); menos coral al subir de farero, al ganar un nivel por primera vez y en el cofre; menos elementos, sobre todo en las primeras oleadas.
2. **Arsenal:** nada se equipa solo; lo nuevo sale con etiqueta NUEVO, punto en su pestaña y bolita en el menú. Travesía da 1 reliquia solo al ganar (cofres = fragmentos); Escolta, Costa y Aguante dan menos.
3. **Logros por reclamar:** bolita en LOGROS, sección «¡Por reclamar!» con botón RECLAMAR; los bonos permanentes cuentan al reclamar.
4. Textos de ayuda actualizados (`help.json`, `en.json`).
5. **Galaxy Z Fold abierto y pantallas casi cuadradas (5 dic, reportado por Victor en su Z Fold 7):**
   - *Las pestañas no respondían con la fila de mejoras deslizada:* las tarjetas corridas a la izquierda quedaban recortadas pero su zona de toque seguía encima de las pestañas (`hit()` toma el último botón). Ahora `Hud.rowBtn` solo registra la parte visible de cada tarjeta (fila de mejoras y huecos de la Costa).
   - *Escena deformada / muralla de la Costa debajo de la barra:* la escala del mundo era `min(ancho, alto) / 400`, enorme en pantallas casi cuadradas. Ahora `worldScale(w, h) = min(w / 400, h / 640)` (Scene.kt) en la escena, la cámara de la Costa, el radio de aparición y `viewHalf`. En un celular normal no cambia nada.
   - **Escrito sin compilar** (en esta sesión Gradle no puede bajar dependencias): compilar, probar en el Fold abierto y cerrado, y revisar que nada más use `min(w, h) / 400`.

Antes de lanzar: `UNLOCK_ALL = false` en `Data.kt` (y en `src/save.ts` de la web). Reglas de Firestore: `feedback`, `events` y `crashes` con `allow create: if request.auth != null; allow read: if false;`.

## APK entregados
- 0.13 (1 dic): tarjeta animada de jefe (Capitán, 5 jefes de mundo y Mega barco), música Suno con selector de ánimo, comentarios/eventos/fallos para testers y todo lo de la 0.12 pendiente:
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
- 0.12 (1 dic): jefes épicos, Costa por mundo, Bestiario de jefes, faros de nivel en 3D.
- 0.11 (1 dic): Asedio rediseñado, animaciones de final, criaturas que no se atraviesan.
- 0.10 (1 dic): HUD de la partida como la web + todos los menús.
