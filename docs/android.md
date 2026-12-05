# Faro en la Tormenta: llevarlo a Android

El proyecto de Capacitor ya está en `android/` (appId `com.victordiaz.farotormenta`, minSdk 24, vertical). El ícono ya es el del juego.

## Qué cambió (28 nov, Fase 6)
- `npm run build:android` genera `dist-android/` con **archivos separados** (8,9 MB, sin imágenes en base64), en vez del HTML único de 11,2 MB que se usa para publicar la web. `capacitor.config.ts` ya apunta a `dist-android`.
- `npm run android:sync` = build:android + `cap sync android`.

## Probar en tu celular (necesitas Android Studio en tu computadora)
1. `git pull` y `npm install`.
2. `npm run android:sync`
3. `npm run android:open` (abre Android Studio; la primera vez baja el SDK y Gradle, tarda).
4. Celular: Ajustes → Acerca del teléfono → toca 7 veces «Número de compilación» → Opciones de desarrollador → activa **Depuración USB**. Conéctalo por cable y acepta el aviso.
5. En Android Studio elige tu celular arriba y pulsa ▶ (Run).

## Ajustes del 5 dic (versión 0.14-beta)
- Botón «atrás» del sistema: pausa/reanuda la partida, vuelve de cada pantalla y en el menú pide tocarlo otra vez para salir (@capacitor/app).
- Exportar progreso abre el menú de compartir de Android (@capacitor/filesystem + @capacitor/share).
- Pantalla completa (barras ocultas) y pantalla siempre encendida (`MainActivity.java`).
- Ajustes → COMENTARIOS (llegan a Firestore `feedback`) y número de versión abajo.
- Los testers empiezan desde cero; tú activas todo con 7 toques en el título de Ajustes.
- Antes de compilar: `npm install` (hay 3 plugins nuevos) y `npm run android:sync`.

## Revisar en el celular
- Toque y arrastrar en la barra de mejoras, mantener presionado para comprar repetido.
- Música y sonido (empiezan tras el primer toque).
- Que el menú, la Costa y el Asedio vayan fluidos (la calidad baja sola si no alcanza).
- Botón «atrás» del sistema (hoy cierra la app).

## Publicar en Google Play
1. En `android/app/build.gradle` sube `versionCode` (entero, +1 en cada subida) y `versionName`.
2. Android Studio → Build → **Generate Signed App Bundle / APK** → Android App Bundle → crea un keystore nuevo y **guárdalo con su contraseña en un lugar seguro y fuera del repositorio** (si lo pierdes no puedes actualizar la app).
3. Sube el `.aab` en Play Console (cuenta de desarrollador: pago único de 25 USD), con ficha, capturas, política de privacidad y clasificación de contenido.
