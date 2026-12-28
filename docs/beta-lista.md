# Lista para la beta (APK) — preparada el 5 dic 2026

Todo lo que se pudo hacer sin la consola de Firebase ya está hecho. Esto es lo que queda, **en orden**, para cuando Victor esté en casa.

## 1. Reglas de Firestore (5 min) — lo primero

1. Consola de Firebase → proyecto del juego → **Firestore Database → Reglas**.
2. Borra todo lo que hay y pega **el archivo completo [`firestore.rules`](../firestore.rules)** (está en la raíz del repo; incluye ranking, guardado de la app nativa, eventos, gremios, bandos, cacería y el borrado de datos).
3. **Publicar**. Si marca un error, copia el mensaje y me lo pasas.
4. Comprueba en el juego (web, con internet): ranking (juega una partida y mira tu fila), gremio (entra o funda), Cacería (una caza y mira el ranking), y en Ajustes → Privacidad → **Borrar mis datos** (dos toques: debe decir «N registros borrados»).

Cambios respecto a las reglas viejas: `scores`, `war`, `hunt` y `events/feedback/crashes` ahora dejan **borrar los propios** (lo pide Google para «borrar mis datos»); los eventos y comentarios deben llevar el `uid` del que los manda (la web y la app nativa ya lo mandan).

## 2. Página de privacidad con dirección pública (10 min)

Google Play pide un **enlace público** a la política. El archivo ya está hecho: [`public/privacidad.html`](../public/privacidad.html) (español e inglés, `#en` para inglés). Dentro del juego se abre en Ajustes → Privacidad → LEER (funciona sin internet en el APK).

Para el enlace público, cualquiera de estas:
- **Recomendado:** súbelo a portarts.dev, por ejemplo `https://portarts.dev/faro/privacidad` (es un solo archivo HTML, sin dependencias).
- O GitHub Pages del repo (si el repo es privado, Pages necesita plan de pago o un repo público aparte solo con ese archivo).
- O compartir el artifact del juego como público y usar `…/privacidad.html` (menos estable).

**Revisa antes de publicarla:** el correo de contacto que puse es `seekergospel@gmail.com` (el de la cuenta de Firebase) y el responsable «Victor · portarts.dev». Cámbialos en el HTML si prefieres otros.

## 3. Generar el APK firmado (20 min, en la computadora con Android Studio)

1. `git pull` · `npm install` · `npm run build:android` · `npx cap sync android` · `npm run android:open`.
2. Versión actual: **0.16-beta (code 4)** en `android/app/build.gradle`.
3. Android Studio → **Build → Generate Signed App Bundle / APK** → *Android App Bundle* (para Play) o *APK* (para pasarlo directo a testers).
4. La primera vez: **Create new keystore**. Guarda el archivo `.jks` y sus contraseñas en **dos lugares seguros fuera del repo** (si se pierde, no se puede actualizar la app en Play). No lo subas a GitHub.
5. Instala el APK en tu teléfono y prueba: abrir, jugar 1-1, botón atrás, exportar progreso, comentarios, privacidad.

## 4. Google Play Console — prueba interna (30-45 min, una sola vez)

Material ya preparado en [`assets/play/`](../assets/play/):
- `icono-512.png` (ícono 512 × 512)
- `grafico-1024x500.png` (gráfico de funciones)
- `captura-1-menu.png` … `captura-5-costa.png` (5 capturas de teléfono, 1080 × 2160)

Pasos: crear la app (nombre «Faro en la Tormenta», juego, gratis) → **Pruebas → Prueba interna** → subir el `.aab` → lista de testers (correos) → compartir el enlace de inscripción.

### Formulario «Seguridad de los datos» (respuestas sugeridas)
| Pregunta | Respuesta |
|---|---|
| ¿Recopila o comparte datos? | Recopila: **sí**. Comparte con terceros: **no** (Firebase es proveedor de servicio, no cuenta como compartir). |
| ¿Cifrado en tránsito? | Sí |
| ¿El usuario puede pedir que se borren? | Sí (Ajustes → Privacidad, y por correo) |
| Información personal | **Nombre de usuario** (apodo elegido): recopilado, para funciones de la app; opcional (hay uno al azar). **Correo y nombre**: solo si conecta Google; opcional, para gestión de la cuenta. |
| Mensajes / contenido del usuario | **Otro contenido**: comentarios de Ajustes (opcional). El chat de gremios son frases fijas. |
| Actividad en la app | **Interacciones en la app** (eventos de partidas y pantallas): analítica. **Otras acciones**: puntajes para rankings. |
| Información y rendimiento de la app | **Registros de fallos** y **diagnóstico** (versión, tipo de dispositivo): analítica. |
| Identificadores del dispositivo | **ID de usuario**: la cuenta de Firebase (anónima o enlazada a Google). No se usa el ID de publicidad. |
| Ubicación, contactos, fotos, salud, finanzas | No |

### Otros formularios
- **Anuncios:** no tiene anuncios.
- **Acceso a la app:** todo se puede usar sin iniciar sesión.
- **Público objetivo:** 13 años o más (no marcar «niños»: evita la política de Familias; la política ya lo dice).
- **Clasificación de contenido (IARC):** juego; violencia: fantasía/caricatura (criaturas marinas, barcos, sin sangre); los usuarios **pueden interactuar** (gremios con frases fijas, sin texto libre ni compartir ubicación); sin compras dentro de la app por ahora.
- **Política de privacidad:** el enlace público del paso 2.

## 5. Después de que entren los testers

- Mira `events` en Firestore: `app_open` con `day` 0 y 1 para la retención del primer día.
- Lee `feedback` (comentarios de Ajustes).
- Para el siguiente APK: sube `versionCode` (4, 5…) y `versionName` en `android/app/build.gradle`.
