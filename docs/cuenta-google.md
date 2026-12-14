# Cuenta de Google y partida en la nube — pasos de Victor

El código ya está (src/cloud.ts, Ajustes → CUENTA). Para que el botón «Conectar con Google» funcione en el APK faltan estos pasos en Firebase (proyecto `faro-tormenta-4427b`):

1. **Activar Google**: Firebase Console → Authentication → Sign-in method → **Google** → Habilitar → correo de asistencia → Guardar.
2. **Registrar la app de Android**: Configuración del proyecto (⚙) → Tus apps → **Agregar app → Android**.
   - Nombre del paquete: `com.victordiaz.farotormenta`
   - **SHA-1 de depuración** (el que usa Android Studio al instalar desde el cable): en Android Studio, panel Gradle → `app` → Tasks → android → **signingReport**, copia el `SHA1` de la variante `debug`.
     (o en una terminal: `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android`)
3. **Descargar `google-services.json`** y ponerlo en `android/app/google-services.json`.
4. **Pegar las reglas nuevas** de `firestore.rules` (agregan `saves/{uid}`) en Firestore → Reglas → Publicar.
5. Recompilar en Android Studio.

Cuando tengas la **llave de firma** (keystore de la beta) y la subas a Play Console, agrega también en Firebase (Configuración → tu app Android → Agregar huella) el **SHA-1 de tu llave** y el **SHA-1 de «App signing» de Play Console** (Play Console → Configuración → Integridad de la app). Si falta, Google rechaza el inicio de sesión en la versión de la tienda.

Mientras no esté `google-services.json`, la app abre normal y el botón solo avisa «No se pudo conectar».

## Cómo funciona
- El jugador sigue con su cuenta anónima de siempre; al conectar, esa misma cuenta se **enlaza** a Google (mismo ranking, gremio y bando).
- Si esa cuenta de Google ya tenía partida (otro teléfono), entra en ella y pregunta cuál usar: **la de la nube** o **la de este teléfono**.
- Se guarda sola al terminar cada partida (máx. una vez cada 30 s) y al minimizar la app; también con el botón GUARDAR.
- BORRAR MIS DATOS (Privacidad) borra también la partida de la nube.
